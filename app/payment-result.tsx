import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { GoldButton, Screen } from '@/src/components/ui';
import { colors } from '@/src/constants/theme';

export default function PaymentResultScreen() {
  const { saleId } = useLocalSearchParams<{ saleId: string }>();
  return (
    <Screen style={styles.screen}>
      <View style={styles.icon}><Ionicons name="time-outline" size={50} color={colors.warning} /></View>
      <Text style={styles.title}>Pago en verificación</Text>
      <Text style={styles.copy}>Mercado Pago notificará el resultado al webhook. Puedes consultar el estado actualizado desde el detalle de la venta.</Text>
      <GoldButton title="Ver detalle de venta" onPress={() => router.replace(`/sale/${saleId}`)} />
      <GoldButton title="Volver al inicio" variant="outline" onPress={() => router.replace('/(tabs)')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', alignItems: 'stretch' },
  icon: { width: 100, height: 100, borderRadius: 35, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { color: colors.ink, fontSize: 30, fontWeight: '900', textAlign: 'center', marginTop: 22 },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginBottom: 20 },
});
