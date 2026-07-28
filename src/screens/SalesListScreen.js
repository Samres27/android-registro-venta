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
import { useAuth } from '../contexts/AuthContext';
import { getSales, saveSales, generateSaleId } from '../storage/asyncStorage';
import { createVenta } from '../api/client';

export default function SalesListScreen({ navigation }) {
  const { sucursal, logout } = useAuth();
  const [sales, setSales] = useState([]);
  const [submittingId, setSubmittingId] = useState(null);

  const loadSales = useCallback(async () => {
    const data = await getSales();
    setSales(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSales();
    }, [loadSales])
  );

  const handleNewSale = async () => {
    const newSale = {
      id: generateSaleId(),
      fecha: new Date().toISOString(),
      productos: [],
      total_general: 0,
      metodo_pago: null,
      imagen_qr: null,
      estado: 'borrador',
      numero_registro: null,
    };
    const current = await getSales();
    await saveSales([newSale, ...current]);
    navigation.navigate('VentaScreen', { saleId: newSale.id });
  };

  const handleResumeSale = (sale) => {
    if (sale.estado === 'borrador') {
      navigation.navigate('VentaScreen', { saleId: sale.id });
    }
  };

  const handleDeleteSale = (sale) => {
    Alert.alert(
      'Eliminar venta',
      `¿Eliminar venta del ${formatDate(sale.fecha)}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const updated = await getSales();
            const filtered = updated.filter((s) => s.id !== sale.id);
            await saveSales(filtered);
            setSales(filtered);
          },
        },
      ]
    );
  };

  const handleSubmitSale = async (sale) => {
    if (sale.productos.length === 0) {
      Alert.alert('Error', 'La venta no tiene productos');
      return;
    }
    setSubmittingId(sale.id);
    try {
      const payload = {
        metodo_pago: sale.metodo_pago,
        productos: sale.productos.map((p) => ({
          producto_id: p.producto_id,
          peso_neto: p.peso_neto,
          precio: p.precio,
          total: p.total,
        })),
      };
      const result = await createVenta(payload);
      const updated = await getSales();
      const filtered = updated.filter((s) => s.id !== sale.id);
      await saveSales(filtered);
      setSales(filtered);
      Alert.alert(
        'Venta registrada',
        `Número de registro: ${result.numero_registro}`
      );
    } catch (e) {
      Alert.alert('Error', e.message || 'No se pudo registrar la venta');
    } finally {
      setSubmittingId(null);
    }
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

  const renderSale = ({ item }) => {
    const isSubmitting = submittingId === item.id;
    const isCompletable =
      item.estado === 'completada' && item.productos.length > 0;

    return (
      <TouchableOpacity
        style={styles.saleCard}
        onPress={() => handleResumeSale(item)}
        activeOpacity={item.estado === 'borrador' ? 0.7 : 1}
      >
        <View style={styles.saleInfo}>
          <Text style={styles.saleDate}>{formatDate(item.fecha)}</Text>
          <Text style={styles.saleMeta}>
            {item.productos.length} producto{item.productos.length !== 1 ? 's' : ''}
          </Text>
          {item.numero_registro && (
            <Text style={styles.saleRegistro}>
              #Registro: {item.numero_registro}
            </Text>
          )}
          <View
            style={[
              styles.statusBadge,
              item.estado === 'borrador'
                ? styles.statusDraft
                : styles.statusCompleted,
            ]}
          >
            <Text style={styles.statusText}>
              {item.estado === 'borrador' ? 'Borrador' : 'Completada'}
            </Text>
          </View>
        </View>

        {isCompletable && (
          <TouchableOpacity
            style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
            onPress={() => handleSubmitSale(item)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.text} size="small" />
            ) : (
              <Text style={styles.submitBtnText}>Enviar</Text>
            )}
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.deleteSaleBtn}
          onPress={() => handleDeleteSale(item)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.deleteSaleBtnText}>✕</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Ventas</Text>
          {sucursal ? (
            <Text style={styles.headerSub}>{sucursal}</Text>
          ) : null}
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={sales}
        keyExtractor={(item) => item.id}
        renderItem={renderSale}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No hay ventas</Text>
            <Text style={styles.emptySub}>
              Presione "Nueva Venta" para comenzar
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={handleNewSale}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+ Nueva Venta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  headerSub: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  logoutBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  logoutText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
    flexGrow: 1,
  },
  saleCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  saleInfo: {
    flex: 1,
  },
  saleDate: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  saleMeta: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  saleRegistro: {
    color: colors.success,
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  statusDraft: {
    backgroundColor: colors.border,
  },
  statusCompleted: {
    backgroundColor: colors.successBadge,
  },
  statusText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  submitBtn: {
    backgroundColor: colors.success,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginLeft: 12,
  },
  deleteSaleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  deleteSaleBtnText: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '700',
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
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
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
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
  fabText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
});
