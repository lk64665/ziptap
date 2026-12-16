// src/context/AuthContext.js
// ─── ZipTap  •  Z-Coins  •  Z-Wallet ────────────────────────────────────────
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Admin code ────────────────────────────────────────────────────────────────
export const ADMIN_CODE = null;

// ── AsyncStorage keys (ZipTap namespace) ─────────────────────────────────────
const KEYS = {
  SESSION: '@zt_session',
  USERS:   '@zt_users',
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.removeItem(KEYS.USERS);
        const raw = await AsyncStorage.getItem(KEYS.SESSION);
        if (raw) {
          const s = JSON.parse(raw);
          if (s.isGuest) setIsGuest(true);
          else await AsyncStorage.removeItem(KEYS.SESSION);
          
        }
      } catch (_) {}
      setLoading(false);
    })();
  }, []);

  // ── Email login ───────────────────────────────────────────────────────────
  async function loginWithEmail() { throw new Error('Account login is unavailable in the public demo. Continue as guest.'); }

  // ── Sign up ───────────────────────────────────────────────────────────────
  async function signup() { throw new Error('Registration is unavailable in the public demo. Continue as guest.'); }

  // ── Social login (mock — wire up expo-auth-session in prod) ───────────────
  async function loginWithSocial() { throw new Error('Social login is not configured. Continue as guest.'); }

  async function loginAsGuest() { setUser(null); setIsAdmin(false); setIsGuest(true); try { await _save({isGuest:true}); } catch (_) { /* storage is optional for guest access */ } }
  async function loginAsAdmin() { throw new Error('Admin access disabled until server authorization is configured.'); }

  async function logout() {
    setUser(null); setIsGuest(false); setIsAdmin(false);
    try { await AsyncStorage.removeItem(KEYS.SESSION); } catch (_) {}
  }

  // ── Update Z-Coins balance ────────────────────────────────────────────────
  async function updateZCoins(delta) {
    if (!user) return;
    const updated = { ...user, zCoins: (user.zCoins || 0) + delta };
    setUser(updated);
    await _save({ user: updated });
    const raw = await AsyncStorage.getItem(KEYS.USERS);
    if (raw) {
      const users = JSON.parse(raw);
      const idx   = users.findIndex(u => u.id === user.id);
      if (idx !== -1) {
        users[idx] = updated;
        await AsyncStorage.setItem(KEYS.USERS, JSON.stringify(users));
      }
    }
  }

  async function _save(payload) {
    await AsyncStorage.setItem(KEYS.SESSION, JSON.stringify(payload));
  }

  const displayName = isGuest ? 'Guest' : (user?.name || user?.username || '');

  return (
    <AuthContext.Provider value={{
      user, isGuest, isAdmin, loading, displayName,
      loginWithEmail, signup, loginWithSocial,
      loginAsGuest, loginAsAdmin, logout, updateZCoins,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
