export function toAED(n) {
  return "AED " + Number(n).toLocaleString("en-AE", { maximumFractionDigits: 0 });
}
export function discountPct(price, compareAt) {
  if (!compareAt || compareAt <= price) return null;
  return Math.round((1 - price / compareAt) * 100);
}
