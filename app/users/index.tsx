import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, EmptyState, GoldButton, Header, LoadingState, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getErrorMessage } from '@/src/lib/errors';
import { getProfiles, updateProfile } from '@/src/services/users';
import type { Profile } from '@/src/types/database';

export default function UsersScreen() {
  const { profile } = useAuth();
  const { data: users, loading, refresh } = useAsyncData(() => getProfiles(), []);
  if (profile?.role !== 'admin') {
    return <Screen><EmptyState icon="lock-closed-outline" title="Acceso restringido" message="Solo el administrador puede gestionar usuarios." /></Screen>;
  }

  const toggle = (user: Profile) => Alert.alert(
    user.is_active ? 'Desactivar usuario' : 'Activar usuario',
    `${user.full_name} ${user.is_active ? 'ya no podrá iniciar sesión.' : 'recuperará el acceso.'}`,
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            await updateProfile(user.id, { is_active: !user.is_active });
            refresh();
          } catch (error) {
            Alert.alert('No pudimos actualizarlo', getErrorMessage(error));
          }
        },
      },
    ],
  );

  return (
    <Screen>
      <Header title="Equipo" subtitle="Usuarios, roles y acceso" />
      <GoldButton title="Crear vendedor" icon="person-add-outline" onPress={() => router.push('/users/new')} />
      {loading ? <LoadingState /> : (
        <View style={styles.list}>
          {(users ?? []).map((user) => (
            <Card key={user.id} style={styles.user}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{user.full_name.slice(0, 2).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{user.full_name}</Text>
                <Text style={styles.email}>{user.email}</Text>
                <View style={styles.meta}>
                  <Text style={styles.role}>{user.role.toUpperCase()}</Text>
                  <View style={[styles.statusDot, { backgroundColor: user.is_active ? colors.success : colors.danger }]} />
                  <Text style={styles.status}>{user.is_active ? 'Activo' : 'Inactivo'}</Text>
                </View>
              </View>
              {user.id !== profile.id ? (
                <Pressable onPress={() => toggle(user)} style={styles.power}>
                  <Ionicons name="power-outline" size={20} color={user.is_active ? colors.danger : colors.success} />
                </Pressable>
              ) : null}
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  user: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  avatar: { width: 50, height: 50, borderRadius: 18, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.goldBright, fontWeight: '900' },
  name: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  email: { color: colors.muted, fontSize: 10, marginTop: 3 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 7 },
  role: { color: colors.goldDark, fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  status: { color: colors.muted, fontSize: 9 },
  power: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
});
