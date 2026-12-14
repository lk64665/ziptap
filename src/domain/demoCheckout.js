export const CONVENIENCE_FEE = 15;
const cents = value => Math.round(Number(value) * 100) || 0;
export const calcSubtotal = items => items.reduce((sum, { product, qty }) => sum + cents(product.price) * qty, 0) / 100;
export const calcTax = sub => Math.round(cents(sub) * 0.05) / 100;
export const calcTotal = sub => sub > 0 ? (cents(sub) + cents(calcTax(sub)) + CONVENIENCE_FEE * 100) / 100 : 0;
export const calcZCoins = total => Math.floor((Number(total) || 0) / 10);
export const cartKey = items => JSON.stringify(items.map(({ product, qty }) => [String(product.id), cents(product.price), Number(qty)]).sort((a,b) => a[0].localeCompare(b[0])));
export function toCartItems(items) {
  return Object.values(items ?? {}).filter(i => Number(i.qty) > 0).map(i => ({
    product: { id: i.productId, name: i.name, price: Number(i.price) || 0, category: i.category || 'GEN' },
    qty: Number(i.qty), addedBy: i.addedBy || '',
  }));
}
export function buildDemoOrder({ id, items, groupId = null, paymentMethod, now = new Date() }) {
  if (!items.length || !['upi', 'card', 'cash'].includes(paymentMethod)) throw new Error('Choose a demo payment method and add an item.');
  const subtotal = calcSubtotal(items), total = calcTotal(subtotal);
  return {
    id, groupId, date: now.toISOString(), items: JSON.parse(JSON.stringify(items)),
    subtotal, tax: calcTax(subtotal), convenienceFee: CONVENIENCE_FEE, total, paymentMethod,
    status: paymentMethod === 'cash' ? 'pending' : 'simulated',
    zCoinsEarned: paymentMethod === 'cash' ? 0 : calcZCoins(total), userName: 'Demo shopper',
  };
}
export function finishCart(current, order) {
  if (!current || current.status !== 'idle' || cartKey(toCartItems(current.items)) !== cartKey(order.items)) return undefined;
  return { ...current, items: null, status: 'completed', demoReceipt: order };
}
export function readReceipt(data) {
  const p = JSON.parse(data);
  if (p?.app !== 'ZipTapDemo' || typeof p.orderId !== 'string' || !/^[a-z0-9-]{10,48}$/i.test(p.orderId)) throw new Error('Not a ZipTap demo QR.');
  if (p.groupId != null && !/^[A-Z0-9]{6}$/.test(p.groupId)) throw new Error('Invalid demo cart code.');
  return { orderId: p.orderId, groupId: p.groupId ?? null };
}
export function matchBarcode(products, raw) {
  const s = String(raw ?? '').trim();
  return products.find(p => p.barcode === s || (/^0\d{12}$/.test(p.barcode) && s.length === 12 && p.barcode.slice(1) === s));
}
export const withReceiptDate = order => ({ ...order, date: new Date(order.date) });
