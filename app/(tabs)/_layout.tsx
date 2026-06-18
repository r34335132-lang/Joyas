import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { colors, shadows } from '@/src/constants/theme';

const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'grid-outline',
  inventory: 'diamond-outline',
  sell: 'bag-handle-outline',
  reports: 'bar-chart-outline',
  more: 'menu-outline',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.goldDark,
        tabBarInactiveTintColor: '#96928A',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '800', marginBottom: 5 },
        tabBarStyle: { height: 76, paddingTop: 8, backgroundColor: colors.white, borderTopWidth: 0, ...shadows.floating },
        tabBarIcon: ({ color, focused }) => (
          <Ionicons name={focused ? icons[route.name].replace('-outline', '') as any : icons[route.name]} size={23} color={color} />
        ),
      })}>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="inventory" options={{ title: 'Inventario' }} />
      <Tabs.Screen name="sell" options={{ title: 'Vender' }} />
      <Tabs.Screen name="reports" options={{ title: 'Reportes' }} />
      <Tabs.Screen name="more" options={{ title: 'Más' }} />
    </Tabs>
  );
}
