import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { BrandMark, Card, GoldButton, LoadingState, Screen } from '@/src/components/ui';
import { colors, formatDate, formatMoney } from '@/src/constants/theme';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getErrorMessage } from '@/src/lib/errors';
import { getSale } from '@/src/services/sales';

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: sale, loading } = useAsyncData(() => getSale(id), [id]);

  if (loading || !sale) return <Screen><LoadingState label="Generando ticket..." /></Screen>;

  const html = `
    <html><body style="font-family:Arial;padding:32px;color:#1F1F1F">
      <h1 style="color:#9D7C19">BD Buenísimo</h1><p>Joyería & Accesorios</p><hr/>
      <p><b>Folio:</b> ${sale.id.slice(0, 8).toUpperCase()}</p>
      <p><b>Fecha:</b> ${formatDate(sale.created_at)}</p>
      <p><b>Vendedor:</b> ${sale.seller?.full_name || ''}</p>
      ${(sale.sale_items ?? []).map((item) => `<p>${item.quantity} x ${item.product?.name} — ${formatMoney(item.subtotal)}</p>`).join('')}
      <hr/><p>Subtotal: ${formatMoney(sale.subtotal)}</p><p>Descuento: ${formatMoney(sale.discount)}</p>
      <h2>Total: ${formatMoney(sale.total)}</h2><p>Pago: ${sale.payment_method}</p>
      <p style="margin-top:40px">Gracias por elegir una pieza que brilla contigo.</p>
    </body></html>`;

  const share = async () => {
    try {
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: 'Compartir ticket' });
    } catch (error) {
      Alert.alert('No pudimos compartir el ticket', getErrorMessage(error));
    }
  };

  return (
    <Screen>
      <Card style={styles.ticket}>
        <View style={styles.brand}><BrandMark /></View>
        <Text style={styles.folio}>TICKET #{sale.id.slice(0, 8).toUpperCase()}</Text>
        <Text style={styles.date}>{formatDate(sale.created_at)}</Text>
        <View style={styles.divider} />
        <TicketRow label="Vendedor" value={sale.seller?.full_name || '—'} />
        <TicketRow label="Cliente" value={sale.customer_name || 'Venta de mostrador'} />
        <View style={styles.divider} />
        {(sale.sale_items ?? []).map((item) => (
          <View key={item.id} style={styles.product}>
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{item.product?.name}</Text>
              <Text style={styles.productMeta}>{item.quantity} × {formatMoney(item.unit_price)}</Text>
            </View>
            <Text style={styles.productTotal}>{formatMoney(item.subtotal)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <TicketRow label="Subtotal" value={formatMoney(sale.subtotal)} />
        <TicketRow label="Descuento" value={`- ${formatMoney(sale.discount)}`} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.total}>{formatMoney(sale.total)}</Text>
        </View>
        <Text style={styles.payment}>{sale.payment_method.replace('_', ' ').toUpperCase()} · {sale.payment_status.toUpperCase()}</Text>
        <Text style={styles.thanks}>Gracias por elegir una pieza que brilla contigo.</Text>
      </Card>
      <GoldButton title="Compartir ticket" icon="logo-whatsapp" onPress={share} />
      <GoldButton title="Imprimir / guardar PDF" variant="outline" icon="print-outline" onPress={() => Print.printAsync({ html })} />
    </Screen>
  );
}

function TicketRow({ label, value }: { label: string; value: string }) {
  return <View style={styles.row}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  ticket: { padding: 22 },
  brand: { alignItems: 'center', marginBottom: 25 },
  folio: { color: colors.goldDark, textAlign: 'center', fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  date: { color: colors.muted, textAlign: 'center', fontSize: 10, marginTop: 5 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 17 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 5, gap: 10 },
  label: { color: colors.muted, fontSize: 11 },
  value: { color: colors.ink, fontSize: 11, fontWeight: '800', textAlign: 'right', flex: 1 },
  product: { flexDirection: 'row', marginVertical: 8 },
  productName: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  productMeta: { color: colors.muted, fontSize: 10, marginTop: 3 },
  productTotal: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 13 },
  totalLabel: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  total: { color: colors.ink, fontSize: 28, fontWeight: '900' },
  payment: { color: colors.goldDark, textAlign: 'right', fontSize: 9, fontWeight: '900', marginTop: 5 },
  thanks: { color: colors.muted, textAlign: 'center', fontSize: 11, lineHeight: 17, marginTop: 30, fontStyle: 'italic' },
});
