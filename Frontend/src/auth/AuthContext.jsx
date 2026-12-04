import { createContext, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refreshUser() {
    try {
      const current = await authApi.getMe();
      setUser(current);
    } catch (error) {
      setUser(null);
      if (error.status !== 401) throw error;
    }
  }

  useEffect(() => {
    refreshUser()
      .catch(() => setError('Aanmeldstatus ophalen mislukt. Controleer of de API draait.'))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    await authApi.login(credentials);
    await refreshUser();
    setError('');
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  const canEdit = user?.roles.some(role => ['Editor', 'Admin'].includes(role)) ?? false;

  return <AuthContext.Provider value={{ user, loading, error, canEdit, login, logout }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
