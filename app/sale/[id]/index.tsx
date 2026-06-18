import { router, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { PaymentStatusBadge } from '@/src/components/cards';
import { Card, GoldButton, LoadingState, Screen, SectionTitle } from '@/src/components/ui';
import { colors, formatDate, formatMoney } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getErrorMessage } from '@/src/lib/errors';
import { cancelSale, getSale } from '@/src/services/sales';

export default function SaleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const { data: sale, loading, refresh } = useAsyncData(() => getSale(id), [id]);

  if (loading || !sale) return <Screen><LoadingState /></Screen>;
  const cancel = () => Alert.alert('Cancelar venta', 'El stock se devolverá automáticamente. Esta acción queda auditada.', [
    { text: 'Volver', style: 'cancel' },
    {
      text: 'Cancelar venta',
      style: 'destructive',
      onPress: async () => {
        try {
          await cancelSale(sale.id, profile!.id);
          refresh();
        } catch (error) {
          Alert.alert('No pudimos cancelar', getErrorMessage(error));
        }
      },
    },
  ]);

  return (
    <Screen>
      <Card style={styles.hero}>
        <Text style={styles.folio}>VENTA #{sale.id.slice(0, 8).toUpperCase()}</Text>
        <Text style={styles.total}>{formatMoney(sale.total)}</Text>
        <PaymentStatusBadge status={sale.payment_status} />
        <Text style={styles.date}>{formatDate(sale.created_at)}</Text>
      </Card>
      <SectionTitle title="Productos" />
      {(sale.sale_items ?? []).map((item) => (
        <Card key={item.id} style={styles.item}>
          <View style={{ flex: 1 }}>
            <Text style={styles.itemName}>{item.product?.name || 'Producto'}</Text>
            <Text style={styles.itemMeta}>{item.quantity} × {formatMoney(item.unit_price)}</Text>
          </View>
          <Text style={styles.itemTotal}>{formatMoney(item.subtotal)}</Text>
        </Card>
      ))}
      <Card style={{ gap: 11 }}>
        <Row label="Cliente" value={sale.customer_name || 'Venta de mostrador'} />
        <Row label="Vendedor" value={sale.seller?.full_name || '—'} />
        <Row label="Método de pago" value={sale.payment_method.replace('_', ' ')} />
        <Row label="Subtotal" value={formatMoney(sale.subtotal)} />
        <Row label="Descuento" value={formatMoney(sale.discount)} />
      </Card>
      <GoldButton title="Ver ticket digital" icon="receipt-outline" onPress={() => router.push(`/ticket/${sale.id}`)} />
      {profile?.role === 'admin' && sale.status !== 'cancelled' ? (
        <GoldButton title="Cancelar venta" variant="danger" icon="close-circle-outline" onPress={cancel} />
      ) : null}
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <View style={styles.row}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, paddingVertical: 25 },
  folio: { color: colors.goldDark, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  total: { color: colors.ink, fontSize: 38, fontWeight: '900' },
  date: { color: colors.muted, fontSize: 11 },
  item: { flexDirection: 'row', alignItems: 'center', padding: 13 },
  itemName: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  itemMeta: { color: colors.muted, fontSize: 10, marginTop: 4 },
  itemTotal: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 15 },
  label: { color: colors.muted, fontSize: 12 },
  value: { color: colors.ink, fontSize: 12, fontWeight: '800', textTransform: 'capitalize', textAlign: 'right', flex: 1 },
});
