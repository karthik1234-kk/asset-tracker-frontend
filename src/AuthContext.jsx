import { createContext, useContext, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('auth') || 'null'));
  const save = (d) => { localStorage.setItem('auth', JSON.stringify(d)); setAuth(d); return d; };
  const login = async (body) => save(await api('/auth/login', { method: 'POST', body }));
  const register = async (body) => save(await api('/auth/register', { method: 'POST', body }));
  const logout = () => { localStorage.removeItem('auth'); setAuth(null); };
  return <Ctx.Provider value={{ user: auth?.user, login, register, logout }}>{children}</Ctx.Provider>;
}
