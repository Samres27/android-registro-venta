import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/LoginScreen';
import SalesListScreen from '../screens/SalesListScreen';
import VentaScreen from '../screens/VentaScreen';
import ProductSelectScreen from '../screens/ProductSelectScreen';
import ProductRegisterScreen from '../screens/ProductRegisterScreen';
import SaleSummaryScreen from '../screens/SaleSummaryScreen';
import { useAuth } from '../contexts/AuthContext';
import colors from '../constants/colors';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: colors.background },
        gestureEnabled: false,
      }}
    >
      {token ? (
        <>
          <Stack.Screen name="SalesList" component={SalesListScreen} />
          <Stack.Screen name="VentaScreen" component={VentaScreen} />
          <Stack.Screen name="ProductSelect" component={ProductSelectScreen} />
          <Stack.Screen name="ProductRegister" component={ProductRegisterScreen} />
          <Stack.Screen name="SaleSummary" component={SaleSummaryScreen} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
