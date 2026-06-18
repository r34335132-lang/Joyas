import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandMark, Card, Header, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { getErrorMessage } from '@/src/lib/errors';

const entries = [
  { title: 'Movimientos de stock', subtitle: 'Entradas, salidas y ajustes', icon: 'swap-vertical-outline', route: '/movements' },
  { title: 'Usuarios', subtitle: 'Equipo, roles y vendedores', icon: 'people-outline', route: '/users', admin: true },
  { title: 'Mi perfil', subtitle: 'Datos de tu cuenta', icon: 'person-outline', route: '/profile' },
  { title: 'Configuración', subtitle: 'Preferencias e integraciones', icon: 'settings-outline', route: '/settings' },
] as const;

export default function MoreScreen() {
  const { profile, signOut } = useAuth();
  const logout = () => Alert.alert('Cerrar sesión', '¿Quieres salir de BD Buenísimo?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Salir', style: 'destructive', onPress: () => signOut().catch((error) => Alert.alert('Error', getErrorMessage(error))) },
  ]);

  return (
    <Screen>
      <Header title="Más" subtitle="Tu espacio de administración" />
      <Card style={styles.profile}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{profile?.full_name?.slice(0, 2).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{profile?.full_name}</Text>
          <Text style={styles.role}>{profile?.role === 'admin' ? 'ADMINISTRADOR' : 'VENDEDOR'}</Text>
        </View>
        <Ionicons name="shield-checkmark-outline" size={25} color={colors.goldDark} />
      </Card>
      <View style={styles.list}>
        {entries.filter((entry) => !('admin' in entry) || profile?.role === 'admin').map((entry) => (
          <Pressable key={entry.title} onPress={() => router.push(entry.route as any)}>
            <Card style={styles.row}>
              <View style={styles.icon}><Ionicons name={entry.icon} size={22} color={colors.goldDark} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{entry.title}</Text>
                <Text style={styles.subtitle}>{entry.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </Card>
          </Pressable>
        ))}
      </View>
      <Pressable onPress={logout} style={styles.logout}>
        <Ionicons name="log-out-outline" size={21} color={colors.danger} />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </Pressable>
      <View style={styles.brand}><BrandMark compact /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  avatar: { width: 56, height: 56, borderRadius: 20, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.goldBright, fontSize: 18, fontWeight: '900' },
  name: { color: colors.ink, fontSize: 17, fontWeight: '900' },
  role: { color: colors.goldDark, fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 4 },
  list: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  icon: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  subtitle: { color: colors.muted, fontSize: 10, marginTop: 3 },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 15 },
  logoutText: { color: colors.danger, fontWeight: '800' },
  brand: { alignItems: 'center', marginTop: 15, opacity: 0.65 },
});
