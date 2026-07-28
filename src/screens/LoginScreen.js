import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import colors from '../constants/colors';
import { useAuth } from '../contexts/AuthContext';
import { getSucursales } from '../api/client';

export default function LoginScreen() {
  const { login } = useAuth();
  const [sucursales, setSucursales] = useState([]);
  const [selectedSucursal, setSelectedSucursal] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingSucursales, setLoadingSucursales] = useState(true);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await getSucursales();
        setSucursales(data);
      } catch (e) {
        setError('Error al cargar sucursales');
      } finally {
        setLoadingSucursales(false);
      }
    })();
  }, []);

  const handleLogin = async () => {
    if (!selectedSucursal || !password.trim()) {
      setError('Seleccione sucursal y escriba contraseña');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(selectedSucursal, password);
    } catch (e) {
      setError(e.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Sistema de Registro</Text>
        <Text style={styles.subtitle}>Tiendas</Text>

        <Text style={styles.fieldLabel}>Sucursal</Text>
        <TouchableOpacity
          style={styles.pickerBtn}
          onPress={() => setShowPicker(true)}
          disabled={loading || loadingSucursales}
          activeOpacity={0.7}
        >
          {loadingSucursales ? (
            <ActivityIndicator color={colors.textSecondary} size="small" />
          ) : (
            <Text
              style={[
                styles.pickerText,
                !selectedSucursal && styles.pickerPlaceholder,
              ]}
            >
              {selectedSucursal || 'Seleccionar sucursal'}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor={colors.placeholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
          onSubmitEditing={handleLogin}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.button, (loading || loadingSucursales) && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading || loadingSucursales}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.buttonText}>Iniciar Sesión</Text>
          )}
        </TouchableOpacity>
      </View>

      <Modal visible={showPicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seleccionar sucursal</Text>
            <FlatList
              data={sucursales}
              keyExtractor={(item) => item.nombre}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    selectedSucursal === item.nombre && styles.modalItemSelected,
                  ]}
                  onPress={() => {
                    setSelectedSucursal(item.nombre);
                    setShowPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      selectedSucursal === item.nombre && styles.modalItemTextSelected,
                    ]}
                  >
                    {item.nombre}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setShowPicker(false)}
            >
              <Text style={styles.modalCloseText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 32,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 32,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  pickerBtn: {
    backgroundColor: colors.background,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    minHeight: 48,
    justifyContent: 'center',
  },
  pickerText: {
    color: colors.text,
    fontSize: 16,
  },
  pickerPlaceholder: {
    color: colors.placeholder,
  },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 16,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  error: {
    color: colors.accent,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 10,
  },
  button: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    maxHeight: 400,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 4,
  },
  modalItemSelected: {
    backgroundColor: colors.background,
  },
  modalItemText: {
    color: colors.text,
    fontSize: 16,
  },
  modalItemTextSelected: {
    color: colors.accent,
    fontWeight: '700',
  },
  modalClose: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalCloseText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});
