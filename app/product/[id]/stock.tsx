import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Card, Field, FilterChip, GoldButton, LoadingState, Screen } from '@/src/components/ui';
import { colors, formatMoney } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getErrorMessage } from '@/src/lib/errors';
import { getProduct } from '@/src/services/products';
import { adjustStock } from '@/src/services/stockMovements';
import type { StockMovementType } from '@/src/types/database';

const types: { label: string; value: StockMovementType }[] = [
  { label: 'Entrada', value: 'entry' },
  { label: 'Salida', value: 'exit' },
  { label: 'Ajuste', value: 'manual_adjustment' },
  { label: 'Dañado', value: 'damaged' },
  { label: 'Devolución', value: 'return' },
  { label: 'Corrección', value: 'correction' },
];

export default function StockAdjustScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const { data: product, loading } = useAsyncData(() => getProduct(id), [id]);
  const [type, setType] = useState<StockMovementType>('entry');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!profile || !product) return;
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount <= 0) {
      Alert.alert('Cantidad inválida', 'Escribe una cantidad entera mayor a cero.');
      return;
    }
    const signed = ['exit', 'damaged'].includes(type) ? -amount : amount;
    try {
      setSaving(true);
      await adjustStock({ productId: product.id, userId: profile.id, quantity: signed, movementType: type, reason });
      Alert.alert('Stock actualizado', 'El movimiento quedó registrado.');
      router.back();
    } catch (error) {
      Alert.alert('No pudimos ajustar el stock', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !product) return <Screen><LoadingState /></Screen>;
  return (
    <Screen>
      <Card style={styles.summary}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{formatMoney(product.sale_price)}</Text>
        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Existencia actual</Text>
          <Text style={styles.stock}>{product.stock_quantity}</Text>
        </View>
      </Card>
      <Text style={styles.label}>Tipo de movimiento</Text>
      <View style={styles.chips}>
        {types.map((item) => (
          <FilterChip key={item.value} label={item.label} selected={type === item.value} onPress={() => setType(item.value)} />
        ))}
      </View>
      <Field label="Cantidad" value={quantity} onChangeText={setQuantity} keyboardType="numeric" placeholder="0" />
      <Field label="Motivo" value={reason} onChangeText={setReason} multiline placeholder="Explica brevemente el ajuste" />
      <GoldButton title="Registrar movimiento" icon="swap-vertical-outline" loading={saving} onPress={submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 5 },
  name: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  price: { color: colors.goldDark, fontSize: 15, fontWeight: '800' },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 13, paddingTop: 13, borderTopWidth: 1, borderTopColor: colors.line },
  stockLabel: { color: colors.muted, fontSize: 12 },
  stock: { color: colors.ink, fontSize: 25, fontWeight: '900' },
  label: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
