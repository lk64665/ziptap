import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../src/data/products.js';
import { buildDemoOrder, calcTotal, calcZCoins, finishCart, matchBarcode, readReceipt, withReceiptDate } from '../src/domain/demoCheckout.js';

const product = PRODUCTS[0];
const items = [{ product, qty: 2 }];
const id = 'demo-order-1000', groupId = 'ABC123';
test('demo checkout never marks UPI or card as paid; cash stays pending', () => {
  for (const paymentMethod of ['upi', 'card', 'cash']) {
    const order = buildDemoOrder({ id, items, paymentMethod });
    assert.equal(order.status, paymentMethod === 'cash' ? 'pending' : 'simulated');
    assert.equal(order.zCoinsEarned, paymentMethod === 'cash' ? 0 : calcZCoins(order.total));
    assert.equal(order.total, 193.5);
    assert.equal(order.convenienceFee, 15);
    assert.equal(withReceiptDate(JSON.parse(JSON.stringify(order))).date instanceof Date, true);
  }
  assert.equal(calcTotal(0), 0);
  assert.throws(() => buildDemoOrder({ id, items: [], paymentMethod: 'cash' }));
});

test('shared checkout closes the cart and commits its receipt together', () => {
  const cart = { status: 'idle', items: { [product.id]: { productId: product.id, name: product.name, category: product.category, price: product.price, qty: 2 } } };
  const order = buildDemoOrder({ id, items, groupId, paymentMethod: 'upi' });
  const completed = finishCart(cart, order);
  assert.equal(completed.status, 'completed');
  assert.equal(completed.items, null);
  assert.deepEqual(completed.demoReceipt, order);
  assert.equal(finishCart(completed, order), undefined);
  const changed = { ...cart, items: { [product.id]: { ...cart.items[product.id], qty: 3 } } };
  assert.equal(finishCart(changed, order), undefined);
});

test('all catalog barcodes are distinct, valid and match normalized camera input', () => {
  assert.equal(new Set(PRODUCTS.map(p => p.barcode)).size, PRODUCTS.length);
  for (const p of PRODUCTS) {
    assert.match(p.barcode, /^\d{13}$/);
    const check = [...p.barcode].reduce((n,v,i) => n + Number(v)*(i%2 ? 3 : 1), 0);
    assert.equal(check % 10, 0);
    assert.equal(matchBarcode(PRODUCTS, p.barcode), p);
    assert.equal(matchBarcode(PRODUCTS, p.barcode.slice(1)), p);
  }
  assert.equal(matchBarcode(PRODUCTS, '12345'), undefined);
});

test('staff barcode lookup accepts only demo receipt identifiers', () => {
  assert.deepEqual(readReceipt(JSON.stringify({ app: 'ZipTapDemo', orderId:id, groupId })), { orderId:id, groupId });
  assert.throws(() => readReceipt(JSON.stringify({ app:'ZipTap', orderId:id, status:'paid' })));
  assert.throws(() => readReceipt(JSON.stringify({ app:'ZipTapDemo', orderId:id, groupId:'../stuff' })));
});
