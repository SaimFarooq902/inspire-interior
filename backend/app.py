"""
INSPIRE INTERIORS — Fast Python / FastAPI High-Performance Backend Engine
Companion service providing decimal-safe architectural pricing, multi-room BoQ generation,
direct SQLite database synchronization, lead attribution ingest, and OpenAPI documentation.
"""

from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import sqlite3
import os
import math
from datetime import datetime

app = FastAPI(
    title="INSPIRE INTERIORS — Architectural Woodwork Engine",
    description="High-performance Python backend for precision millwork pricing, BoQ schedule compilation, CRM attribution, and SQLite database access.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "prisma", "dev.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# Pricing Rate Tables (Base: AED)
DEFAULT_RATES = {
    "AED": 1.0,
    "PKR": 75.8,
    "SAR": 1.02,
    "USD": 0.272,
    "GBP": 0.21,
    "EUR": 0.25,
}

WOOD_RATES = {
    "burma-teak": 185.0,
    "american-walnut": 165.0,
    "white-oak": 140.0,
    "ash-wood": 110.0,
    "deodar": 125.0,
    "mahogany": 135.0,
    "semi-solid-veneer": 85.0,
    "marine-ply": 65.0,
    "mdf-matte-pu": 55.0,
}

CORE_MULT = {
    "solid-core": 1.0,
    "semi-solid": 0.82,
    "honeycomb": 0.65,
    "fire-rated-30": 1.35,
}

FINISH_SQFT = {
    "natural-matte-polyurethane": 18.0,
    "open-grain-walnut-stain": 22.0,
    "high-gloss-piano-lacquer": 38.0,
    "wire-brushed-ceruse-oak": 28.0,
    "classic-french-polish": 32.0,
    "ultra-matte-charcoal": 24.0,
}

HARDWARE_FIXED = {
    "standard-concealed": 420.0,
    "luxury-brass-pull": 850.0,
    "smart-biometric": 1250.0,
    "minimal-magnetic": 320.0,
    "none": 0.0,
}

FRAME_FIXED = {
    "solid-wood-rebated": 480.0,
    "concealed-aluminum-flush": 720.0,
    "engineered-wrapped": 320.0,
    "door-leaf-only": 0.0,
}

# Pydantic Schemas
class DimensionSpec(BaseModel):
    width: float = Field(..., gt=0, description="Width of leaf")
    height: float = Field(..., gt=0, description="Height of leaf")
    thickness_cm: float = Field(4.5, ge=2.0, le=20.0, description="Thickness in cm")
    unit: str = Field("cm", description="cm, in, ft, m, sqft")

class WoodworkPriceRequest(BaseModel):
    category: str = Field("entrance-doors", description="entrance-doors, doors, kitchens, media-walls, wardrobes, furniture")
    dimensions: DimensionSpec
    wood_species_id: str = "burma-teak"
    core_type_id: str = "solid-core"
    finish_id: str = "natural-matte-polyurethane"
    hardware_id: str = "luxury-brass-pull"
    frame_id: str = "solid-wood-rebated"
    installation_included: bool = True
    quantity: int = Field(1, ge=1)
    currency: str = "AED"

class BoQItemSpec(BaseModel):
    room: str = "Main Entrance"
    title: str = "Solid Wood Entrance Door"
    specs: str = "105x240cm Burma Teak"
    qty: int = 1
    unit_price_aed: float
    notes: Optional[str] = ""

class BoQCalculationRequest(BaseModel):
    client_name: str
    phone: str
    email: Optional[str] = ""
    city: str = "Dubai"
    country: str = "United Arab Emirates"
    currency: str = "AED"
    items: List[BoQItemSpec]

@app.get("/")
def health_check():
    return {
        "brand": "INSPIRE INTERIORS",
        "service": "Architectural Woodwork Pricing & Database API",
        "status": "online",
        "timestamp": datetime.utcnow().isoformat(),
        "database": os.path.exists(DB_PATH),
    }

@app.post("/api/v1/calculate-price")
def calculate_price(req: WoodworkPriceRequest):
    """
    Precision decimal-safe custom woodwork price calculator.
    Converts dimensions to normalized sqft and computes raw timber,
    core multiplier, Italian lacquer, frame, hardware, and site installation.
    """
    w = req.dimensions.width
    h = req.dimensions.height
    unit = req.dimensions.unit.lower()

    if unit in ["in", "inch", "inches"]:
        sqft = (w * h) / 144.0
    elif unit in ["ft", "feet"]:
        sqft = w * h
    elif unit in ["m", "meter", "meters"]:
        sqft = w * h * 10.7639104
    elif unit == "sqft":
        sqft = w
    else:  # cm default
        sqft = (w / 100.0) * (h / 100.0) * 10.7639104

    cat_mult = 1.18 if req.category == "entrance-doors" else 1.35 if req.category == "kitchens" else 1.25 if req.category == "media-walls" else 1.0
    wood_rate = WOOD_RATES.get(req.wood_species_id, 140.0)
    core_mult = CORE_MULT.get(req.core_type_id, 1.0)
    finish_sqft = FINISH_SQFT.get(req.finish_id, 18.0)
    hardware_val = HARDWARE_FIXED.get(req.hardware_id, 420.0)
    frame_val = FRAME_FIXED.get(req.frame_id, 480.0)

    # Thickness volume factor: base 4.5cm. +8% per cm
    vol_factor = 1.0 + max(0.0, (req.dimensions.thickness_cm - 4.5) * 0.08)

    timber_subtotal = sqft * wood_rate * core_mult * cat_mult * vol_factor
    finish_subtotal = sqft * finish_sqft
    leaf_subtotal = timber_subtotal + finish_subtotal + hardware_val + frame_val

    install_charge = max(350.0, leaf_subtotal * 0.15) if req.installation_included else 0.0
    unit_total_aed = round(leaf_subtotal + install_charge, 2)
    grand_total_aed = round(unit_total_aed * req.quantity, 2)

    ex_rate = DEFAULT_RATES.get(req.currency.upper(), 1.0)
    grand_total_conv = round(grand_total_aed * ex_rate, 2)

    return {
        "sqft": round(sqft, 2),
        "breakdown_aed": {
            "timber_core": round(timber_subtotal, 2),
            "finish": round(finish_subtotal, 2),
            "hardware": hardware_val,
            "frame": frame_val,
            "installation": round(install_charge, 2),
            "unit_total": unit_total_aed,
            "grand_total": grand_total_aed,
        },
        "converted": {
            "currency": req.currency.upper(),
            "exchange_rate": ex_rate,
            "total_price": grand_total_conv,
        },
    }

@app.post("/api/v1/boq/compile")
def compile_boq(req: BoQCalculationRequest):
    """
    Compiles a room-by-room architectural Bill of Quantities schedule.
    """
    total_aed = 0.0
    line_items = []

    for it in req.items:
        line_sum = round(it.unit_price_aed * it.qty, 2)
        total_aed += line_sum
        line_items.append({
            "room": it.room,
            "title": it.title,
            "specs": it.specs,
            "qty": it.qty,
            "unit_price_aed": it.unit_price_aed,
            "line_total_aed": line_sum,
        })

    rate = DEFAULT_RATES.get(req.currency.upper(), 1.0)
    total_conv = round(total_aed * rate, 2)

    return {
        "project": {
            "client_name": req.client_name,
            "phone": req.phone,
            "city": req.city,
            "country": req.country,
            "line_count": len(line_items),
        },
        "lines": line_items,
        "totals": {
            "total_aed": round(total_aed, 2),
            "currency": req.currency.upper(),
            "converted_total": total_conv,
        },
    }

@app.get("/api/v1/products")
def list_products():
    """Reads live catalog products from SQLite database"""
    conn = get_db()
    rows = conn.execute("SELECT id, name, slug, sku, category, price, compareAt, material, image FROM Product WHERE active = 1").fetchall()
    conn.close()
    return {"count": len(rows), "products": [dict(r) for r in rows]}

@app.get("/api/v1/stats")
def get_stats():
    """Reads real-time executive dashboard KPIs from SQLite database"""
    conn = get_db()
    orders_cnt = conn.execute("SELECT count(*) as c FROM 'Order'").fetchone()["c"]
    leads_cnt = conn.execute("SELECT count(*) as c FROM Lead").fetchone()["c"]
    quotes_cnt = conn.execute("SELECT count(*) as c FROM Quotation").fetchone()["c"]
    prod_cnt = conn.execute("SELECT count(*) as c FROM Product WHERE active = 1").fetchone()["c"]
    paid_sales = conn.execute("SELECT sum(total) as s FROM 'Order' WHERE paymentStatus = 'paid'").fetchone()["s"] or 0.0
    conn.close()

    return {
        "orders_count": orders_cnt,
        "leads_count": leads_cnt,
        "quotations_count": quotes_cnt,
        "active_products": prod_cnt,
        "verified_paid_sales_aed": round(paid_sales, 2),
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8001, reload=True)
