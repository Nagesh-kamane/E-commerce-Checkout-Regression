// The original build contains two deliberate faults to practice retesting.
function quote(raw, code, fixed) {
  const qty = Number(raw);
  if (!Number.isInteger(qty) || qty < 1 || qty > 5) return 'Invalid quantity';
  const coupon = code.trim();
  const key = fixed ? coupon.toUpperCase() : coupon;
  if (key && key !== 'SAVE10') return 'Invalid coupon';
  const subtotal = 250 * qty;
  const free = fixed ? subtotal >= 500 : subtotal > 500;
  return String(subtotal - (key ? subtotal / 10 : 0) + (free ? 0 : 49));
}
