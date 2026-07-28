import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import colors from '../constants/colors';
import { getProductos } from '../api/client';
import {
  getProductsCache,
  saveProductsCache,
} from '../storage/asyncStorage';

export default function ProductSelectScreen({ navigation, route }) {
  const { saleId } = route.params;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let cached = await getProductsCache();
      if (cached) {
        setProducts(cached);
        setLoading(false);
        return;
      }

      const fresh = await getProductos();
      setProducts(fresh);
      await saveProductsCache(fresh);
    } catch (e) {
      const cached = await getProductsCache();
      if (cached) {
        setProducts(cached);
      } else {
        setError(e.message || 'Error al cargar productos');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectProduct = (product) => {
    navigation.navigate('ProductRegister', {
      saleId,
      producto: {
        producto_id: product.id,
        nombre: product.nombre,
        precio: product.precio,
        peso_neto: 0,
        total: 0,
      },
      editIndex: -1,
    });
  };

  if (loading && products.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </View>
    );
  }

  if (error && products.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
          <Text style={styles.retryText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Productos</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productBtn}
            onPress={() => handleSelectProduct(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.productName}>{item.nombre}</Text>
            <Text style={styles.productPrice}>${item.precio.toFixed(2)}</Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <View style={{ height: 40 }} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: colors.textSecondary,
    marginTop: 12,
    fontSize: 15,
  },
  errorText: {
    color: colors.accent,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backText: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  grid: {
    padding: 12,
  },
  row: {
    justifyContent: 'space-between',
  },
  productBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    margin: 6,
    minHeight: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  productPrice: {
    color: colors.success,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
  },
});
