import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';
import { getSales, saveSales } from '../storage/asyncStorage';

export default function VentaScreen({ navigation, route }) {
  const { saleId } = route.params;
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSale = useCallback(async () => {
    setLoading(true);
    const sales = await getSales();
    const found = sales.find((s) => s.id === saleId);
    setSale(found || null);
    setLoading(false);
  }, [saleId]);

  useFocusEffect(
    useCallback(() => {
      loadSale();
    }, [loadSale])
  );

  const handleDeleteProduct = (index) => {
    if (!sale) return;
    Alert.alert('Eliminar producto', `¿Quitar "${sale.productos[index].nombre}" de la venta?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const sales = await getSales();
          const idx = sales.findIndex((s) => s.id === saleId);
          if (idx !== -1) {
            sales[idx].productos.splice(index, 1);
            sales[idx].total_general = sales[idx].productos.reduce(
              (sum, p) => sum + p.total, 0
            );
            await saveSales(sales);
            setSale(sales[idx]);
          }
        },
      },
    ]);
  };

  const handleEditProduct = (product, index) => {
    navigation.navigate('ProductRegister', {
      saleId,
      producto: {
        producto_id: product.producto_id,
        nombre: product.nombre,
        precio: product.precio,
        peso_neto: product.peso_neto,
        total: product.total,
      },
      editIndex: index,
    });
  };

  const handleAddProduct = () => {
    navigation.navigate('ProductSelect', { saleId });
  };

  const handleGoToSummary = () => {
    if (!sale || sale.productos.length === 0) {
      Alert.alert('Sin productos', 'Agregue al menos un producto');
      return;
    }
    navigation.navigate('SaleSummary', { saleId });
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!sale) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Venta no encontrada</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>← Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const totalGeneral = sale.productos.reduce((sum, p) => sum + p.total, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Venta</Text>
          <Text style={styles.headerDate}>{formatDate(sale.fecha)}</Text>
        </View>
        <View style={{ width: 50 }} />
      </View>

      <FlatList
        data={sale.productos}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.productRow}
            onPress={() => handleEditProduct(item, index)}
            activeOpacity={0.7}
          >
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.nombre}</Text>
              <Text style={styles.productDetail}>
                {item.peso_neto} kg × ${item.precio.toFixed(2)}
              </Text>
            </View>
            <Text style={styles.productTotal}>${item.total.toFixed(2)}</Text>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDeleteProduct(index)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.deleteBtnText}>✕</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Sin productos</Text>
            <Text style={styles.emptySub}>
              Presione "Agregar Producto" para añadir
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total General</Text>
              <Text style={styles.totalValue}>
                ${totalGeneral.toFixed(2)}
              </Text>
            </View>
          </View>
        }
      />

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={handleAddProduct}
          activeOpacity={0.8}
        >
          <Text style={styles.addBtnText}>+ Agregar Producto</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.summaryBtn,
            sale.productos.length === 0 && styles.summaryBtnDisabled,
          ]}
          onPress={handleGoToSummary}
          disabled={sale.productos.length === 0}
          activeOpacity={0.8}
        >
          <Text style={styles.summaryBtnText}>Ver Resumen</Text>
        </TouchableOpacity>
      </View>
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
  errorText: {
    color: colors.accent,
    fontSize: 16,
    marginBottom: 12,
  },
  backLink: {
    color: colors.accent,
    fontSize: 16,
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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  headerDate: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  list: {
    padding: 16,
    paddingBottom: 180,
    flexGrow: 1,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 8,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  productDetail: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  productTotal: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 12,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    color: colors.textSecondary,
    fontSize: 18,
    fontWeight: '600',
  },
  emptySub: {
    color: colors.placeholder,
    fontSize: 14,
    marginTop: 6,
  },
  footer: {
    marginTop: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  totalLabel: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  totalValue: {
    color: colors.accent,
    fontSize: 24,
    fontWeight: '800',
  },
  actions: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    gap: 10,
  },
  addBtn: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  addBtnText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  summaryBtn: {
    backgroundColor: colors.success,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  summaryBtnDisabled: {
    opacity: 0.4,
  },
  summaryBtnText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
});
