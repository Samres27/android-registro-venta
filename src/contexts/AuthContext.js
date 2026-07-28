import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { getToken, saveToken, saveSucursal, getSucursal, removeToken, removeSales } from '../storage/asyncStorage';
import { login as apiLogin, onUnauthorized } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [sucursal, setSucursal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const storedToken = await getToken();
      const storedSucursal = await getSucursal();
      if (storedToken) setToken(storedToken);
      if (storedSucursal) setSucursal(storedSucursal);
      setLoading(false);
    })();

    onUnauthorized(async () => {
      await removeSales();
      setToken(null);
      setSucursal(null);
    });
  }, []);

  const login = useCallback(async (nombre, password) => {
    const jwt = await apiLogin(nombre, password);
    await saveToken(jwt);
    await saveSucursal(nombre);
    setToken(jwt);
    setSucursal(nombre);
  }, []);

  const logout = useCallback(async () => {
    await removeToken();
    await removeSales();
    setToken(null);
    setSucursal(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, sucursal, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
