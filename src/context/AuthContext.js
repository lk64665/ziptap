import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);
const DEMO_USER = { id: 'demo-shopper', name: 'Demo shopper', username: 'demo' };
const SESSION = '@zt_demo_role_v2';

export function AuthProvider({ children }) {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        // Legacy credentials are not valid in the demo. Keep profile fields, strip passwords.
        for (const [key, kind] of [['@zt_users', 'users'], ['@zt_session', 'session']]) {
          const raw = await AsyncStorage.getItem(key);
          if (!raw) continue;
          if (kind === 'session') { await AsyncStorage.removeItem(key); continue; }
          try {
            const profiles = JSON.parse(raw);
            if (Array.isArray(profiles)) {
              await AsyncStorage.setItem(key, JSON.stringify(profiles.filter(p => p && typeof p === 'object').map(({ password, ...profile }) => profile)));
            } else await AsyncStorage.removeItem(key);
          } catch {
            await AsyncStorage.removeItem(key);
          }
        }
        const saved = await AsyncStorage.getItem(SESSION);
        if (active && ['shopper', 'guest', 'staff'].includes(saved)) setRole(saved);
      } catch (err) { console.warn('Could not load demo profile', err); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  async function select(next) {
    setRole(next);
    try {
      if (next) await AsyncStorage.setItem(SESSION, next);
      else await AsyncStorage.removeItem(SESSION);
    } catch (err) { console.warn('Could not persist demo profile', err); }
  }

  return <AuthContext.Provider value={{
    user: role === 'shopper' ? DEMO_USER : null,
    isGuest: role === 'guest',
    isAdmin: role === 'staff',
    loading,
    displayName: role === 'shopper' ? DEMO_USER.name : 'Guest',
    loginAsGuest: () => select('guest'),
    loginAsShopper: () => select('shopper'),
    loginAsAdmin: () => select('staff'),
    logout: () => select(null),
  }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
