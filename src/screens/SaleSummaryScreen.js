import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import colors from '../constants/colors';
import { getSales, saveSales } from '../storage/asyncStorage';
import { createVenta } from '../api/client';

export default function SaleSummaryScreen({ navigation, route }) {
  const { saleId } = route.params;
  const [sale, setSale] = useState(null);
  const [metodoPago, setMetodoPago] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadSale = useCallback(async () => {
    const sales = await getSales();
    const found = sales.find((s) => s.id === saleId);
    if (found) setSale(found);
  }, [saleId]);

  useEffect(() => {
    loadSale();
  }, [loadSale]);

  const updateSaleLocally = async (updates) => {
    const sales = await getSales();
    const idx = sales.findIndex((s) => s.id === saleId);
    if (idx !== -1) {
      Object.assign(sales[idx], updates);
      await saveSales(sales);
      setSale(sales[idx]);
    }
  };

  const handleSubmit = async () => {
    if (!metodoPago) {
      Alert.alert('Seleccione método de pago', 'Elija efectivo o QR');
      return;
    }
    if (!sale || sale.productos.length === 0) {
      Alert.alert('Error', 'La venta no tiene productos');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        metodo_pago: metodoPago,
        productos: sale.productos.map((p) => ({
          producto_id: p.producto_id,
          peso_neto: p.peso_neto,
          precio: p.precio,
          total: p.total,
        })),
      };

      const result = await createVenta(payload);

      const sales = await getSales();
      const filtered = sales.filter((s) => s.id !== saleId);
      await saveSales(filtered);

      Alert.alert(
        'Venta registrada',
        `Número de registro: ${result.numero_registro}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (e) {
      await updateSaleLocally({
        estado: 'completada',
        metodo_pago: metodoPago,
      });
      Alert.alert('Error', e.message || 'No se pudo registrar la venta');
      navigation.popToTop();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    await updateSaleLocally({
      metodo_pago: metodoPago,
    });
    navigation.navigate('SalesList');
  };

  if (!sale) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const totalGeneral = sale.productos.reduce((sum, p) => sum + p.total, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Resumen de Venta</Text>
      </View>

      <FlatList
        data={sale.productos}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <View style={styles.productRow}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.nombre}</Text>
              <Text style={styles.productDetail}>
                {item.peso_neto} kg × ${item.precio.toFixed(2)}
              </Text>
            </View>
            <Text style={styles.productTotal}>
              ${item.total.toFixed(2)}
            </Text>
          </View>
        )}
        ListFooterComponent={
          <View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total General</Text>
              <Text style={styles.totalValue}>${totalGeneral.toFixed(2)}</Text>
            </View>

            <Text style={styles.sectionTitle}>Método de Pago</Text>
            <View style={styles.paymentRow}>
              <TouchableOpacity
                style={[
                  styles.paymentBtn,
                  metodoPago === 'efectivo' && styles.paymentBtnSelected,
                ]}
                onPress={() => setMetodoPago('efectivo')}
              >
                <Text
                  style={[
                    styles.paymentBtnText,
                    metodoPago === 'efectivo' && styles.paymentBtnTextSelected,
                  ]}
                >
                  Efectivo
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.paymentBtn,
                  metodoPago === 'qr' && styles.paymentBtnSelected,
                ]}
                onPress={() => setMetodoPago('qr')}
              >
                <Text
                  style={[
                    styles.paymentBtnText,
                    metodoPago === 'qr' && styles.paymentBtnTextSelected,
                  ]}
                >
                  QR
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.text} />
                ) : (
                  <Text style={styles.submitBtnText}>Enviar Venta</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.draftBtn}
                onPress={handleSaveDraft}
                disabled={submitting}
              >
                <Text style={styles.draftBtnText}>Guardar como borrador</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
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
    marginTop: 8,
    marginBottom: 24,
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
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  paymentBtn: {
    flex: 1,
    padding: 18,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  paymentBtnSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  paymentBtnText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '700',
  },
  paymentBtnTextSelected: {
    color: colors.accent,
  },
  actionRow: {
    marginTop: 8,
    gap: 12,
  },
  submitBtn: {
    backgroundColor: colors.success,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  draftBtn: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  draftBtnText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});
