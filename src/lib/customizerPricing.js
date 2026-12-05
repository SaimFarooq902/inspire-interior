export const CUSTOMIZER_TYPE_MULTIPLIERS = {
  "Solid Wood Door": 1,
  Wardrobe: 1.15,
  "Kitchen Unit": 1.3,
  "Wall Paneling": 0.9,
  "Furniture Piece": 1.1,
};

export const CUSTOMIZER_FEATURES = [
  ["CNC carved detailing", 1200],
  ["Brass inlay", 900],
  ["Tempered glass panel", 1500],
  ["Concealed hinges", 350],
  ["Smart lock preparation", 500],
  ["Sound insulation core", 800],
];

export function calculateCustomCommissionPrice({
  materialRate,
  type,
  width,
  height,
  thickness,
  qty,
  features = [],
}) {
  const widthValue = Number(width);
  const heightValue = Number(height);
  const thicknessValue = Number(thickness);
  const rateValue = Number(materialRate);
  const quantity = Math.max(1, Math.floor(Number(qty) || 1));
  const sqft = (widthValue / 100) * (heightValue / 100) * 10.7639;
  const typeMultiplier = Object.prototype.hasOwnProperty.call(CUSTOMIZER_TYPE_MULTIPLIERS, type)
    ? CUSTOMIZER_TYPE_MULTIPLIERS[type]
    : 1;
  const featureTotal = features.reduce(
    (total, feature) => total + (CUSTOMIZER_FEATURES.find(([name]) => name === feature)?.[1] || 0),
    0,
  );
  const base = sqft * rateValue * typeMultiplier * (1 + (thicknessValue - 4.5) * 0.08);
  const total = (base + featureTotal) * quantity;

  return {
    sqft,
    featureTotal,
    total: Number.isFinite(total) ? Math.round(total * 100) / 100 : 0,
  };
}
