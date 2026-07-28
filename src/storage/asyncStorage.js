import AsyncStorage from '@react-native-async-storage/async-storage';

export const saveToken = (token) => AsyncStorage.setItem('@auth_token', token);
export const getToken = () => AsyncStorage.getItem('@auth_token');
export const removeToken = () => AsyncStorage.removeItem('@auth_token');

export const saveSucursal = (nombre) => AsyncStorage.setItem('@sucursal_nombre', nombre);
export const getSucursal = () => AsyncStorage.getItem('@sucursal_nombre');

export const saveProductsCache = (products) =>
  AsyncStorage.setItem('@products_cache', JSON.stringify(products));

export const getProductsCache = async () => {
  const data = await AsyncStorage.getItem('@products_cache');
  return data ? JSON.parse(data) : null;
};

export const getSales = async () => {
  const data = await AsyncStorage.getItem('@sales');
  return data ? JSON.parse(data) : [];
};

export const saveSales = (sales) =>
  AsyncStorage.setItem('@sales', JSON.stringify(sales));

export const removeSales = () => AsyncStorage.removeItem('@sales');

export const generateSaleId = () =>
  `sale_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
