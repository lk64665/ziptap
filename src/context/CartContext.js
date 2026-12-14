import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { createSharedCart, joinSharedCart as joinFirebase, addItemToSharedCart, changeItemQtyInSharedCart,
  clearSharedCart, commitSharedCheckout, subscribeToCart, findSharedDemoReceipt } from '../firebase/firebaseConfig';
import { calcSubtotal, calcTax, calcTotal, buildDemoOrder, toCartItems, withReceiptDate } from '../domain/demoCheckout';
export { calcSubtotal, calcTax, calcTotal, calcZCoins, CONVENIENCE_FEE } from '../domain/demoCheckout';

const KEY = '@zt_demo_orders_v2';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [budget, setBudget] = useState(0);
  const [localItems, setLocalItems] = useState([]);
  const [sharedItems, setSharedItems] = useState([]);
  const [groupId, setGroupId] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [groupLoading, setGroupLoading] = useState(false);
  const [groupError, setGroupError] = useState(null);
  const [saved, setSaved] = useState([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const ledger = useRef([]), groupRef = useRef(null), busy = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(KEY).then(raw => {
      if (!active) return;
      const value = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(value)) throw new Error('Invalid local history');
      ledger.current = value;
      setSaved(value);
    }).catch(() => { if (active) setHistoryError(true); })
      .finally(() => { if (active) setHistoryReady(true); });
    return () => { active = false; };
  }, []);

  const leaveSharedCartMode = useCallback(() => {
    groupRef.current = null;
    setGroupId(null);
    setSharedItems([]);
    setIsHost(false);
    setGroupError(null);
  }, []);

  useEffect(() => {
    if (!groupId) return;
    return subscribeToCart(groupId, cart => {
      if (groupRef.current !== groupId) return;
      if (cart?.status === 'completed') { leaveSharedCartMode(); return; }
      setSharedItems(toCartItems(cart?.items));
      setGroupError(null);
    }, () => {
      if (groupRef.current === groupId) setGroupError('Shared cart could not sync.');
    });
  }, [groupId, leaveSharedCartMode]);

  const addSharedItem = useCallback(async product => {
    const id = groupRef.current;
    if (id) return addItemToSharedCart(id, product);
    setLocalItems(prev => prev.some(i => i.product.id === product.id)
      ? prev.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      : [...prev, { product, qty: 1 }]);
  }, []);
  const addToCart = useCallback(p => {
    addSharedItem(p).catch(err => Alert.alert('Could not add item', err.message));
  }, [addSharedItem]);
  function changeQty(id, delta) {
    if (groupRef.current) {
      changeItemQtyInSharedCart(groupRef.current, id, delta).catch(err => Alert.alert('Could not update cart', err.message));
    } else {
      setLocalItems(prev => prev.map(i => i.product.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0));
    }
  }
  async function clearCart() {
    if (groupRef.current) {
      try { await clearSharedCart(groupRef.current); }
      catch (e) { Alert.alert('Could not clear cart', e.message); }
    } else setLocalItems([]);
  }
  function setGroup(id, host, items) {
    groupRef.current = id;
    setGroupId(id);
    setIsHost(host);
    setSharedItems(items);
    setGroupError(null);
  }
  async function startSharedCart(name) {
    if (groupRef.current) throw new Error('Leave your current group first.');
    setGroupLoading(true);
    try {
      const id = await createSharedCart(name, localItems);
      setGroup(id, true, localItems);
      setLocalItems([]);
      return id;
    } finally { setGroupLoading(false); }
  }
  async function joinSharedCart(id) {
    if (groupRef.current) throw new Error('Leave your current group first.');
    setGroupLoading(true);
    try { const cart = await joinFirebase(id); setGroup(id, false, toCartItems(cart.items)); return true; }
    finally { setGroupLoading(false); }
  }

  const cartItems = groupId ? sharedItems : localItems;
  const subtotal = calcSubtotal(cartItems), tax = calcTax(subtotal), total = calcTotal(subtotal);
  const itemCount = cartItems.reduce((n, i) => n + i.qty, 0);
  const orders = saved.map(withReceiptDate);
  const coinHistory = orders.filter(o => o.zCoinsEarned).map(o => ({ coins: o.zCoinsEarned, orderId: o.id, date: o.date, amount: o.total }));
  const zCoins = coinHistory.reduce((n, entry) => n + entry.coins, 0);

  async function completeCheckout({ paymentMethod, expectedGroupId = groupId }) {
    if (busy.current) throw new Error('Checkout is already running.');
    if (!historyReady || historyError) throw new Error('Local receipt history is not available.');
    const id = groupRef.current;
    if (id !== expectedGroupId) throw new Error('The checkout group changed. Review your cart.');
    if (id && (!isHost || groupError)) throw new Error(groupError || 'Only the shared cart host can check out.');
    const order = buildDemoOrder({
      id: [Date.now().toString(36), Math.random().toString(36).slice(2, 14)].join('-'),
      groupId: id, items: cartItems, paymentMethod,
    });
    busy.current = true;
    try {
      if (id) await commitSharedCheckout(id, order);
      const next = [order, ...ledger.current];
      try { await AsyncStorage.setItem(KEY, JSON.stringify(next)); }
      catch (err) {
        if (!id) throw new Error('Could not save the demo receipt. Your cart is unchanged.');
        Alert.alert('Receipt saved to shared cart only', 'This device could not save a local copy.');
      }
      ledger.current = next;
      setSaved(next);
      if (!id) setLocalItems([]);
      else leaveSharedCartMode();
      return withReceiptDate(order);
    } finally { busy.current = false; }
  }

  async function findOrder(id, cartId) {
    const local = ledger.current.find(o => o.id === id && (o.groupId ?? null) === (cartId ?? null));
    if (local) return withReceiptDate(local);
    const remote = cartId ? await findSharedDemoReceipt(cartId, id) : null;
    return remote ? withReceiptDate(remote) : null;
  }

  return <CartContext.Provider value={{
    budget, setBudget, cartItems, subtotal, tax, total, itemCount, groupId, isHost, groupLoading, groupError,
    addToCart, addSharedItem, changeQty, clearCart, startSharedCart, joinSharedCart, leaveSharedCartMode,
    orders, transactions: orders, coinHistory, zCoins, completeCheckout, findOrder, historyReady, historyError,
  }}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
