import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';

import { colors, shadows } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';

const tabBarStyle = {
  height: 76,
  paddingTop: 8,
  backgroundColor: colors.white,
  borderTopWidth: 0,
  ...shadows.floating,
};

const tabBarLabelStyle = { fontSize: 10, fontWeight: '800' as const };

function TabIcon({ name, color }: { name: keyof typeof Ionicons.glyphMap; color: string }) {
  return <Ionicons name={name} size={23} color={color} />;
}

export default function TabLayout() {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (!session) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.goldDark,
        tabBarInactiveTintColor: '#96928A',
        tabBarLabelStyle,
        tabBarStyle,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: ({ color }) => <TabIcon name="grid-outline" color={color} /> }} />
      <Tabs.Screen name="inventory" options={{ title: 'Inventario', tabBarIcon: ({ color }) => <TabIcon name="diamond-outline" color={color} /> }} />
      <Tabs.Screen name="sell" options={{ title: 'Vender', tabBarIcon: ({ color }) => <TabIcon name="bag-handle-outline" color={color} /> }} />
      <Tabs.Screen name="movements" options={{ title: 'Movimientos', tabBarIcon: ({ color }) => <TabIcon name="swap-vertical-outline" color={color} /> }} />
      <Tabs.Screen name="more" options={{ title: 'Mas', tabBarIcon: ({ color }) => <TabIcon name="menu-outline" color={color} /> }} />
    </Tabs>
  );
}
