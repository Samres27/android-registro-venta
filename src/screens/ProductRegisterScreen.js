import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import colors from '../constants/colors';
import { getSales, saveSales } from '../storage/asyncStorage';

export default function ProductRegisterScreen({ navigation, route }) {
  const { saleId, producto, editIndex } = route.params;
  const isEditing = editIndex !== -1;

  const [pesoNeto, setPesoNeto] = useState(
    producto.peso_neto > 0 ? producto.peso_neto.toString() : ''
  );
  const [precio, setPrecio] = useState(producto.precio.toString());

  const peso = parseFloat(pesoNeto) || 0;
  const p = parseFloat(precio) || 0;
  const total = peso * p;

  const handleSave = async () => {
    if (!pesoNeto.trim() || parseFloat(pesoNeto) <= 0) {
      Alert.alert('Campo requerido', 'Ingrese el peso neto');
      return;
    }
    if (!precio.trim() || parseFloat(precio) <= 0) {
      Alert.alert('Campo requerido', 'Ingrese el precio');
      return;
    }

    const entry = {
      producto_id: producto.producto_id,
      nombre: producto.nombre,
      peso_neto: parseFloat(pesoNeto),
      precio: parseFloat(precio),
      total: parseFloat(total.toFixed(2)),
    };

    const sales = await getSales();
    const saleIdx = sales.findIndex((s) => s.id === saleId);
    if (saleIdx === -1) {
      Alert.alert('Error', 'Venta no encontrada');
      navigation.goBack();
      return;
    }

    if (isEditing) {
      sales[saleIdx].productos[editIndex] = entry;
    } else {
      sales[saleIdx].productos.push(entry);
    }

    sales[saleIdx].total_general = sales[saleIdx].productos.reduce(
      (sum, p) => sum + p.total,
      0
    );

    await saveSales(sales);
    navigation.navigate('VentaScreen', { saleId });
  };

  const handleDelete = async () => {
    if (!isEditing) {
      navigation.goBack();
      return;
    }

    Alert.alert('Eliminar producto', `¿Quitar "${producto.nombre}" de la venta?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const sales = await getSales();
          const saleIdx = sales.findIndex((s) => s.id === saleId);
          if (saleIdx !== -1) {
            sales[saleIdx].productos.splice(editIndex, 1);
            sales[saleIdx].total_general = sales[saleIdx].productos.reduce(
              (sum, p) => sum + p.total,
              0
            );
            await saveSales(sales);
          }
          navigation.navigate('VentaScreen', { saleId });
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {producto.nombre}
        </Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.form}>
        <Text style={styles.productLabel}>{producto.nombre}</Text>
        <Text style={styles.productPriceLabel}>
          Precio base: ${producto.precio.toFixed(2)}
        </Text>

        <Text style={styles.fieldLabel}>Peso Neto</Text>
        <TextInput
          style={styles.input}
          placeholder="0.000"
          placeholderTextColor={colors.placeholder}
          value={pesoNeto}
          onChangeText={setPesoNeto}
          keyboardType="decimal-pad"
        />

        <Text style={styles.fieldLabel}>Precio</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor={colors.placeholder}
          value={precio}
          onChangeText={setPrecio}
          keyboardType="decimal-pad"
        />

        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveBtnText}>Aceptar</Text>
        </TouchableOpacity>

        {isEditing && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <Text style={styles.deleteBtnText}>Eliminar producto</Text>
          </TouchableOpacity>
        )}
      </View>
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
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  form: {
    padding: 24,
  },
  productLabel: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  productPriceLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 28,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
    textAlign: 'center',
  },
  totalBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  totalLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  totalValue: {
    color: colors.success,
    fontSize: 32,
    fontWeight: '800',
  },
  saveBtn: {
    backgroundColor: colors.accent,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveBtnText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  deleteBtnText: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '600',
  },
});
