import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import {
  getDatabase,
  ref,
  get,
  onValue,
  runTransaction,
} from 'firebase/database';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { finishCart } from '../domain/demoCheckout';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
 
// ── Config ────────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            'AIzaSyAVAmVeN9wV1bqBM64ev2MJqYJZk3n2tJE',
  authDomain:        'ziptap-69.firebaseapp.com',
  databaseURL:       'https://ziptap-69-default-rtdb.asia-southeast1.firebasedatabase.app/',
  projectId:         'ziptap-69',
  storageBucket:     'ziptap-69.firebasestorage.app',
  messagingSenderId: '363368075985',
  appId:             '1:363368075985:web:bda28b1472954d79bfebf0',
};
 
// ── App init (singleton guard) ────────────────────────────────────────────────
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
 
// ── Auth with AsyncStorage persistence (AsyncStorage warning fix) ─────────────
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
 
const db   = getFirestore(app);
const rtdb = getDatabase(app);
 
// This database holds demo carts, not real payments.
async function swapCart(groupId, reducer) {
  if (!/^[A-Z0-9]{6}$/.test(groupId)) throw new Error('Enter a six-character group code.');
  const target = ref(rtdb, `sharedCarts/${groupId}`);
  await get(target);
  const result = await runTransaction(target, reducer, { applyLocally: false });
  if (!result.committed) throw new Error('The shared cart changed or closed. Check the cart and try again.');
}

export async function createSharedCart(_displayName, items = []) {
  for (let tries = 0; tries < 4; tries += 1) {
    const id = Math.random().toString(36).slice(2, 8).toUpperCase();
    if (id.length !== 6) continue;
    const byId = Object.fromEntries(items.map(({ product, qty }) => [product.id, {
      productId: product.id, name: product.name, price: product.price, category: product.category, qty,
    }]));
    const result = await runTransaction(ref(rtdb, `sharedCarts/${id}`), current =>
      current == null ? { createdAt: Date.now(), status: 'idle', items: byId } : undefined,
      { applyLocally: false });
    if (result.committed) return id;
  }
  throw new Error('Could not reserve a group code.');
}

export async function joinSharedCart(id) {
  if (!/^[A-Z0-9]{6}$/.test(id)) throw new Error('Enter a six-character group code.');
  const snap = await get(ref(rtdb, `sharedCarts/${id}`));
  if (snap.val()?.status !== 'idle') throw new Error('This cart is closed or the code is invalid.');
  return snap.val();
}

export const addItemToSharedCart = (id, product) => swapCart(id, cart => {
  if (cart?.status !== 'idle') return;
  const items = { ...cart.items };
  items[product.id] = { productId: product.id, name: product.name, price: product.price, category: product.category, qty: (Number(items[product.id]?.qty) || 0) + 1 };
  return { ...cart, items };
});

export const changeItemQtyInSharedCart = (id, productId, delta) => swapCart(id, cart => {
  if (cart?.status !== 'idle' || !cart.items?.[productId]) return;
  const items = { ...cart.items }, item = items[productId];
  const qty = Number(item.qty) + delta;
  if (qty <= 0) delete items[productId]; else items[productId] = { ...item, qty };
  return { ...cart, items };
});

export const clearSharedCart = id => swapCart(id, cart => cart?.status === 'idle' ? { ...cart, items: null } : undefined);
export const commitSharedCheckout = (id, order) => swapCart(id, cart => finishCart(cart, order));
export const subscribeToCart = (id, callback, failed) => onValue(ref(rtdb, `sharedCarts/${id}`), snap => callback(snap.val()), failed);
export async function findSharedDemoReceipt(id, orderId) {
  if (!/^[A-Z0-9]{6}$/.test(id)) return null;
  const value = (await get(ref(rtdb, `sharedCarts/${id}`))).val();
  return value?.status === 'completed' && value.demoReceipt?.id === orderId ? value.demoReceipt : null;
}

export { auth, db, rtdb, ref, get };
