import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './config';

let unauthorizedCallback = null;

export const onUnauthorized = (callback) => {
  unauthorizedCallback = callback;
};

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('@auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (res) => {
  if (res.status === 401) {
    await AsyncStorage.multiRemove(['@auth_token', '@sucursal_nombre']);
    if (unauthorizedCallback) unauthorizedCallback();
    throw new Error('Sesión expirada');
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Error de conexión');
  }
  return res;
};

export const login = async (nombre, password) => {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, password }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Credenciales inválidas');
  }
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    return data.token || data.access_token || text;
  } catch {
    return text;
  }
};

export const getProductos = async () => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE_URL}/productos`, { headers });
  const handled = await handleResponse(res);
  return handled.json();
};

export const getSucursales = async () => {
  const res = await fetch(`${API_BASE_URL}/sucursales`);
  if (!res.ok) throw new Error('Error al cargar sucursales');
  return res.json();
};

export const createVenta = async (ventaData) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE_URL}/ventas`, {
    method: 'POST',
    headers,
    body: JSON.stringify(ventaData),
  });
  const handled = await handleResponse(res);
  return handled.json();
};
