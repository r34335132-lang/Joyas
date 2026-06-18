import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BrandMark, Card, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';
import { isSupabaseConfigured } from '@/src/lib/supabase';

export default function SettingsScreen() {
  const entries = [
    { label: 'Supabase', value: isSupabaseConfigured ? 'Configurado' : 'Pendiente', ok: isSupabaseConfigured },
    { label: 'Mercado Pago', value: process.env.EXPO_PUBLIC_MERCADO_PAGO_PUBLIC_KEY ? 'Clave pública lista' : 'Pendiente', ok: Boolean(process.env.EXPO_PUBLIC_MERCADO_PAGO_PUBLIC_KEY) },
    { label: 'Moneda', value: 'Peso mexicano (MXN)', ok: true },
    { label: 'Versión', value: '1.0.0', ok: true },
  ];
  return (
    <Screen>
      <View style={styles.brand}><BrandMark /></View>
      <Text style={styles.title}>Estado del sistema</Text>
      <Card>
        {entries.map((entry) => (
          <View key={entry.label} style={styles.row}>
            <View style={[styles.icon, { backgroundColor: entry.ok ? colors.successSoft : colors.warningSoft }]}>
              <Ionicons name={entry.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'} size={20} color={entry.ok ? colors.success : colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{entry.label}</Text>
              <Text style={styles.value}>{entry.value}</Text>
            </View>
          </View>
        ))}
      </Card>
      <Text style={styles.help}>Las claves privadas, como MERCADO_PAGO_ACCESS_TOKEN, deben vivir únicamente en Supabase Edge Functions y nunca dentro de la app móvil.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', paddingVertical: 20 },
  title: { color: colors.ink, fontSize: 21, fontWeight: '900' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.line },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  label: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  value: { color: colors.muted, fontSize: 10, marginTop: 3 },
  help: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', paddingHorizontal: 15 },
});
