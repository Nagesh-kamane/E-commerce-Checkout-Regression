// Prices use whole rupees. The original build deliberately reproduces QA-01 and QA-02.
function price(raw, code, fixed) {
  const qty = Number(raw);
  if (!Number.isInteger(qty) || qty < 1 || qty > 5)
    return {result: 'Invalid quantity'};
  const coupon = code.trim();
  const key = fixed ? coupon.toUpperCase() : coupon;
  if (key && key !== 'SAVE10') return {result: 'Invalid coupon'};
  const subtotal = 250 * qty;
  const discount = key ? subtotal / 10 : 0;
  const free = fixed ? subtotal >= 500 : subtotal > 500;
  const shipping = free ? 0 : 49;
  return {subtotal, discount, shipping, result: String(subtotal - discount + shipping)};
}

function quote(raw, code, fixed) {
  return price(raw, code, fixed).result;
}
