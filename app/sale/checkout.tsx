import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Field, GoldButton, Screen, SectionTitle } from '@/src/components/ui';
import { colors, formatMoney, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { getErrorMessage } from '@/src/lib/errors';
import { createMercadoPagoPreference, openMercadoPagoCheckout } from '@/src/services/payments';
import { createSale } from '@/src/services/sales';
import { getCartTotals, useCart } from '@/src/stores/cart';
import type { PaymentMethod } from '@/src/types/database';

const methods: { label: string; value: PaymentMethod; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Efectivo', value: 'cash', icon: 'cash-outline' },
  { label: 'Tarjeta', value: 'card', icon: 'card-outline' },
  { label: 'Transferencia', value: 'transfer', icon: 'swap-horizontal-outline' },
  { label: 'Mercado Pago', value: 'mercado_pago', icon: 'phone-portrait-outline' },
  { label: 'Mixto', value: 'mixed', icon: 'layers-outline' },
];

export default function CheckoutScreen() {
  const { profile } = useAuth();
  const cart = useCart();
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [discountText, setDiscountText] = useState(String(cart.discount || ''));
  const [saving, setSaving] = useState(false);
  const discount = Number(discountText) || 0;
  const totals = getCartTotals(cart.items, discount);

  const confirm = async () => {
    if (!profile || !cart.items.length) return;
    if (discount > totals.subtotal) {
      Alert.alert('Descuento inválido', 'El descuento no puede ser mayor al subtotal.');
      return;
    }
    try {
      setSaving(true);
      const isMercadoPago = method === 'mercado_pago';
      const saleId = await createSale({
        userId: profile.id,
        customerName: cart.customerName,
        items: cart.items,
        discount,
        paymentMethod: method,
        paymentStatus: isMercadoPago ? 'pending' : 'paid',
      });
      cart.clear();

      if (isMercadoPago) {
        const preference = await createMercadoPagoPreference(saleId);
        await openMercadoPagoCheckout(preference.checkoutUrl);
        router.replace({ pathname: '/payment-result', params: { saleId } });
      } else {
        router.replace(`/ticket/${saleId}`);
      }
    } catch (error) {
      Alert.alert('No pudimos completar la venta', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (!cart.items.length) {
    return (
      <Screen>
        <View style={{ marginTop: 100 }}>
          <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
          <GoldButton title="Agregar productos" onPress={() => router.replace('/sale/new')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <SectionTitle title="Productos" />
      {cart.items.map((item) => (
        <Card key={item.product.id} style={styles.item}>
          {item.product.image_url ? (
            <Image source={{ uri: item.product.image_url }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}><Ionicons name="diamond-outline" size={24} color={colors.goldDark} /></View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.itemName}>{item.product.name}</Text>
            <Text style={styles.itemPrice}>{formatMoney(item.product.sale_price)} c/u</Text>
            <View style={styles.counter}>
              <Pressable onPress={() => item.quantity === 1 ? cart.remove(item.product.id) : cart.setQuantity(item.product.id, item.quantity - 1)} style={styles.counterButton}>
                <Ionicons name="remove" size={17} color={colors.ink} />
              </Pressable>
              <Text style={styles.quantity}>{item.quantity}</Text>
              <Pressable onPress={() => cart.setQuantity(item.product.id, item.quantity + 1)} style={styles.counterButton}>
                <Ionicons name="add" size={17} color={colors.ink} />
              </Pressable>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 14 }}>
            <Pressable onPress={() => cart.remove(item.product.id)}><Ionicons name="trash-outline" size={18} color={colors.danger} /></Pressable>
            <Text style={styles.lineTotal}>{formatMoney(item.product.sale_price * item.quantity)}</Text>
          </View>
        </Card>
      ))}

      <SectionTitle title="Cliente y descuento" />
      <Field label="Nombre del cliente (opcional)" value={cart.customerName} onChangeText={cart.setCustomerName} placeholder="Venta de mostrador" />
      <Field label="Descuento en pesos" value={discountText} onChangeText={setDiscountText} keyboardType="numeric" placeholder="0.00" />

      <SectionTitle title="Método de pago" />
      <View style={styles.methods}>
        {methods.map((item) => (
          <Pressable key={item.value} onPress={() => setMethod(item.value)} style={[styles.method, method === item.value && styles.methodSelected]}>
            <Ionicons name={item.icon} size={23} color={method === item.value ? colors.white : colors.goldDark} />
            <Text style={[styles.methodText, method === item.value && { color: colors.white }]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <Card style={styles.totals}>
        <TotalRow label="Subtotal" value={formatMoney(totals.subtotal)} />
        <TotalRow label="Descuento" value={`- ${formatMoney(discount)}`} />
        <View style={styles.totalDivider} />
        <TotalRow label="TOTAL" value={formatMoney(totals.total)} main />
      </Card>
      <GoldButton
        title={method === 'mercado_pago' ? 'Cobrar con Mercado Pago' : 'Confirmar y generar ticket'}
        icon={method === 'mercado_pago' ? 'phone-portrait-outline' : 'checkmark-circle-outline'}
        loading={saving}
        onPress={confirm}
      />
    </Screen>
  );
}

function TotalRow({ label, value, main }: { label: string; value: string; main?: boolean }) {
  return (
    <View style={styles.totalRow}>
      <Text style={[styles.totalLabel, main && styles.totalMain]}>{label}</Text>
      <Text style={[styles.totalValue, main && styles.totalMain]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12 },
  image: { width: 72, height: 72, borderRadius: 17 },
  imagePlaceholder: { width: 72, height: 72, borderRadius: 17, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center' },
  itemName: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  itemPrice: { color: colors.muted, fontSize: 10, marginTop: 3 },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  counterButton: { width: 28, height: 28, borderRadius: 9, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  quantity: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  lineTotal: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  methods: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  method: { width: '48%', minHeight: 78, borderRadius: radii.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, padding: 13, gap: 8 },
  methodSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  methodText: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  totals: { gap: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { color: colors.muted, fontSize: 13 },
  totalValue: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  totalDivider: { height: 1, backgroundColor: colors.line },
  totalMain: { color: colors.ink, fontSize: 21, fontWeight: '900' },
  emptyTitle: { color: colors.ink, fontSize: 25, fontWeight: '900', textAlign: 'center', marginBottom: 20 },
});
