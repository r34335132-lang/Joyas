import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AuthProvider } from '@/src/contexts/AuthContext';
import { colors } from '@/src/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.cream },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.cream },
        }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/new" options={{ title: 'Nuevo producto', presentation: 'modal' }} />
        <Stack.Screen name="product/[id]/index" options={{ title: 'Detalle del producto' }} />
        <Stack.Screen name="product/[id]/edit" options={{ title: 'Editar producto' }} />
        <Stack.Screen name="product/[id]/stock" options={{ title: 'Ajustar stock', presentation: 'modal' }} />
        <Stack.Screen name="sale/new" options={{ title: 'Nueva venta' }} />
        <Stack.Screen name="sale/checkout" options={{ title: 'Confirmar cobro' }} />
        <Stack.Screen name="sale/[id]/index" options={{ title: 'Detalle de venta' }} />
        <Stack.Screen name="ticket/[id]" options={{ title: 'Ticket digital' }} />
        <Stack.Screen name="movements" options={{ title: 'Movimientos de stock' }} />
        <Stack.Screen name="users/index" options={{ title: 'Usuarios' }} />
        <Stack.Screen name="users/new" options={{ title: 'Nuevo vendedor', presentation: 'modal' }} />
        <Stack.Screen name="profile" options={{ title: 'Mi perfil' }} />
        <Stack.Screen name="settings" options={{ title: 'Configuración' }} />
        <Stack.Screen name="payment-result" options={{ title: 'Resultado del pago' }} />
      </Stack>
    </AuthProvider>
  );
}
