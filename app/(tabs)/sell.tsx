import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';

import { Card, Field, IconButton, ProductPhoto, ScreenHeader, SectionTitle, SegmentedChips } from '@/src/components/ui';
import { colors, formatDate, formatMoney } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';
import { useJewelryStore } from '@/src/store/jewelry-store';
import { PaymentMethod, paymentLabels } from '@/src/types/jewelry';

const paymentOptions = Object.entries(paymentLabels).map(([value, label]) => ({ value: value as PaymentMethod, label }));
const paymentDetails: Record<PaymentMethod, { icon: keyof typeof Ionicons.glyphMap; title: string; hint: string }> = {
  efectivo: { icon: 'cash-outline', title: 'Pago en efectivo', hint: 'Confirma el monto recibido en mostrador.' },
  transferencia: { icon: 'swap-horizontal-outline', title: 'Transferencia', hint: 'Valida el comprobante antes de registrar.' },
  mercado_pago: { icon: 'qr-code-outline', title: 'Mercado Pago', hint: 'Cobra con QR o link y registra al confirmar.' },
};

export default function SellScreen() {
  const allProducts = useJewelryStore((state) => state.products);
  const sales = useJewelryStore((state) => state.sales);
  const registerSale = useJewelryStore((state) => state.registerSale);
  const createMercadoPagoCheckout = useJewelryStore((state) => state.createMercadoPagoCheckout);
  const refreshSaleStatus = useJewelryStore((state) => state.refreshSaleStatus);
  const selectedBranchId = useJewelryStore((state) => state.selectedBranchId);
  const loadData = useJewelryStore((state) => state.loadData);
  const { isAdmin, profile } = useAuth();
  const products = useMemo(() => allProducts.filter((item) => item.active && item.stock > 0), [allProducts]);
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [quantity, setQuantity] = useState('1');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [pendingSaleId, setPendingSaleId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const product = useMemo(() => products.find((item) => item.id === productId) ?? products[0], [productId, products]);
  const qty = Math.max(1, Number(quantity) || 1);
  const total = product ? product.price * qty : 0;
  const paymentInfo = paymentDetails[paymentMethod];

  const submit = async () => {
    if (!product) {
      Alert.alert('Sin productos', 'Agrega inventario activo antes de registrar ventas.');
      return;
    }
    const branchId = selectedBranchId ?? profile?.branch_id;
    if (!branchId || !profile?.id) {
      Alert.alert('Sin sucursal', 'Tu usuario no tiene sucursal asignada.');
      return;
    }
    setLoadingCheckout(true);
    try {
      if (paymentMethod === 'mercado_pago') {
        const checkout = await createMercadoPagoCheckout(product.id, branchId, qty);
        setPendingSaleId(checkout.saleId);
        setPendingStatus('pending');
        await Linking.openURL(checkout.checkoutUrl);
        return;
      }

      const ok = await registerSale(product.id, branchId, profile.id, qty, paymentMethod);
      if (!ok) {
        Alert.alert('Stock insuficiente', 'La cantidad supera el stock disponible.');
        return;
      }
      await loadData(branchId, isAdmin, profile.id);
      setQuantity('1');
      Alert.alert('Venta registrada', `Se desconto el stock de ${product.name}.`);
    } catch (error) {
      Alert.alert('No se pudo cobrar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setLoadingCheckout(false);
    }
  };

  const updatePendingStatus = async () => {
    if (!pendingSaleId) return;
    const branchId = selectedBranchId ?? profile?.branch_id;
    try {
      const status = await refreshSaleStatus(pendingSaleId);
      setPendingStatus(status);
      if (branchId) await loadData(branchId, isAdmin, profile?.id ?? null);
      Alert.alert('Estado actualizado', status === 'paid' ? 'Pago confirmado.' : `Estado: ${status}`);
    } catch (error) {
      Alert.alert('No se pudo actualizar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
      <ScreenHeader title="Ventas" subtitle="Selecciona una joya, revisa el cobro y registra la salida de stock." />

      <Card style={{ gap: 16 }}>
        <SectionTitle title="Producto seleccionado" />
        {product ? (
          <View style={{ backgroundColor: colors.ink, borderRadius: 22, gap: 14, padding: 14 }}>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <ProductPhoto uri={product.imageUri} />
              <View style={{ flex: 1, gap: 6 }}>
                <Text selectable style={{ color: colors.goldBright, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' }}>Lista para vender</Text>
                <Text selectable style={{ color: colors.white, fontSize: 20, fontWeight: '900' }}>{product.name}</Text>
                <Text selectable style={{ color: colors.beige, fontSize: 13 }}>Stock disponible: {product.stock}</Text>
                <Text selectable style={{ color: colors.goldBright, fontSize: 22, fontWeight: '900' }}>{formatMoney(product.price)}</Text>
              </View>
            </View>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', padding: 12 }}>
              <Text selectable style={{ color: colors.beige, fontSize: 13, fontWeight: '800' }}>Total a cobrar</Text>
              <Text selectable style={{ color: colors.white, fontSize: 18, fontVariant: ['tabular-nums'], fontWeight: '900' }}>{formatMoney(total)}</Text>
            </View>
          </View>
        ) : null}

        <View style={{ gap: 8 }}>
          <Text selectable style={{ color: colors.muted, fontSize: 12, fontWeight: '800' }}>Producto</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {products.map((item) => (
              <IconButton key={item.id} icon="diamond-outline" label={item.name} onPress={() => setProductId(item.id)} tone={item.id === product?.id ? 'gold' : 'light'} />
            ))}
          </ScrollView>
        </View>

        <Field label="Cantidad" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
      </Card>

      <Card style={{ gap: 14 }}>
        <SectionTitle title="Pasarela de pago" />
        <SegmentedChips value={paymentMethod} options={paymentOptions} onChange={setPaymentMethod} />
        <View style={{ alignItems: 'center', backgroundColor: colors.soft, borderColor: colors.line, borderRadius: 18, borderWidth: 1, flexDirection: 'row', gap: 12, padding: 14 }}>
          <View style={{ alignItems: 'center', backgroundColor: colors.white, borderRadius: 16, height: 48, justifyContent: 'center', width: 48 }}>
            <Ionicons name={paymentInfo.icon} color={colors.goldDark} size={24} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text selectable style={{ color: colors.ink, fontSize: 16, fontWeight: '900' }}>{paymentInfo.title}</Text>
            <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{paymentInfo.hint}</Text>
          </View>
        </View>
        <View style={{ backgroundColor: colors.ink, borderRadius: 18, gap: 5, padding: 16 }}>
          <Text selectable style={{ color: colors.beige, fontSize: 12, fontWeight: '800' }}>Total</Text>
          <Text selectable style={{ color: colors.goldBright, fontSize: 31, fontVariant: ['tabular-nums'], fontWeight: '900' }}>{formatMoney(total)}</Text>
        </View>
        {pendingSaleId ? (
          <View style={{ backgroundColor: colors.warningSoft, borderColor: colors.line, borderRadius: 18, borderWidth: 1, gap: 8, padding: 14 }}>
            <Text selectable style={{ color: colors.ink, fontSize: 16, fontWeight: '900' }}>Estamos confirmando tu pago</Text>
            <Text selectable style={{ color: colors.muted, fontSize: 13 }}>Venta: {pendingSaleId.slice(0, 8)} - Estado: {pendingStatus ?? 'pending'}</Text>
            <IconButton icon="refresh-outline" label="Actualizar estado" onPress={updatePendingStatus} tone="gold" />
          </View>
        ) : null}
        <IconButton
          icon={paymentMethod === 'mercado_pago' ? 'qr-code-outline' : 'bag-check-outline'}
          label={loadingCheckout ? 'Procesando...' : paymentMethod === 'mercado_pago' ? 'Cobrar con Mercado Pago' : 'Registrar venta'}
          onPress={submit}
          tone="dark"
        />
      </Card>

      <SectionTitle title="Ventas recientes" />
      {sales.slice(0, 8).map((sale) => (
        <Card key={sale.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text selectable style={{ color: colors.ink, fontSize: 16, fontWeight: '900' }}>{sale.productName}</Text>
            <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{sale.quantity} pieza(s) - {paymentLabels[sale.paymentMethod]} - {formatDate(sale.createdAt)}</Text>
          </View>
          {isAdmin ? <Text selectable style={{ color: colors.goldDark, fontSize: 16, fontWeight: '900' }}>{formatMoney(sale.total)}</Text> : null}
        </Card>
      ))}
    </ScrollView>
  );
}
