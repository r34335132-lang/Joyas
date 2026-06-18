import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Card, Field, GoldButton, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { getErrorMessage } from '@/src/lib/errors';
import { updateProfile } from '@/src/services/users';

export default function ProfileScreen() {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!profile) return;
    try {
      setSaving(true);
      await updateProfile(profile.id, { full_name: name, phone });
      await refreshProfile();
      Alert.alert('Perfil actualizado', 'Tus cambios se guardaron correctamente.');
    } catch (error) {
      Alert.alert('No pudimos guardar', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Card style={styles.hero}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{profile?.full_name.slice(0, 2).toUpperCase()}</Text></View>
        <Text style={styles.name}>{profile?.full_name}</Text>
        <Text style={styles.role}>{profile?.role.toUpperCase()}</Text>
      </Card>
      <Field label="Nombre completo" value={name} onChangeText={setName} />
      <Field label="Correo" value={profile?.email ?? ''} editable={false} />
      <Field label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <GoldButton title="Guardar perfil" icon="checkmark-outline" loading={saving} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: 27 },
  avatar: { width: 82, height: 82, borderRadius: 29, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.goldBright, fontSize: 25, fontWeight: '900' },
  name: { color: colors.ink, fontSize: 21, fontWeight: '900', marginTop: 13 },
  role: { color: colors.goldDark, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginTop: 4 },
});
