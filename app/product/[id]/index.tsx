import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';

import { MovementCard, StockBadge } from '@/src/components/cards';
import { Card, GoldButton, LoadingState, Screen, SectionTitle } from '@/src/components/ui';
import { colors, formatMoney, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getErrorMessage } from '@/src/lib/errors';
import { getProduct, updateProduct } from '@/src/services/products';
import { getStockMovements } from '@/src/services/stockMovements';
import { useCart } from '@/src/stores/cart';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const add = useCart((state) => state.add);
  const { data, loading, refresh } = useAsyncData(async () => {
    const [product, movements] = await Promise.all([getProduct(id), getStockMovements(10, id)]);
    return { product, movements };
  }, [id]);

  if (loading || !data) return <Screen><LoadingState /></Screen>;
  const { product, movements } = data;
  const isAdmin = profile?.role === 'admin';
  const profit = product.sale_price - product.purchase_price;

  const toggleActive = () => Alert.alert(
    product.is_active ? 'Desactivar producto' : 'Activar producto',
    `¿Quieres ${product.is_active ? 'ocultar' : 'mostrar'} este producto en el catálogo de venta?`,
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            await updateProduct(product.id, { is_active: !product.is_active });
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
      <View style={styles.imageWrap}>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.image} />
        ) : (
          <LinearGradient colors={['#FFF9DF', '#E2C978']} style={styles.placeholder}>
            <Ionicons name="diamond-outline" size={70} color={colors.goldDark} />
          </LinearGradient>
        )}
        <View style={styles.badge}><StockBadge product={product} /></View>
      </View>

      <View>
        <Text style={styles.type}>{product.product_type || product.category}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.description}>{product.description || 'Sin descripción adicional.'}</Text>
      </View>

      <Card style={styles.priceCard}>
        <View>
          <Text style={styles.priceLabel}>PRECIO DE VENTA</Text>
          <Text style={styles.price}>{formatMoney(product.sale_price)}</Text>
        </View>
        {isAdmin ? (
          <View style={styles.profitBox}>
            <Text style={styles.profitLabel}>GANANCIA</Text>
            <Text style={styles.profit}>{formatMoney(profit)}</Text>
          </View>
        ) : null}
      </Card>

      <View style={styles.actions}>
        <GoldButton title="Vender" icon="bag-add-outline" style={{ flex: 1 }} onPress={() => { add(product); router.push('/sale/new'); }} />
        {isAdmin ? <GoldButton title="Stock" variant="dark" icon="swap-vertical-outline" style={{ flex: 1 }} onPress={() => router.push(`/product/${id}/stock`)} /> : null}
      </View>

      <SectionTitle title="Información" />
      <Card style={styles.details}>
        <Detail label="Stock actual" value={String(product.stock_quantity)} />
        <Detail label="Stock mínimo" value={String(product.min_stock_level)} />
        <Detail label="Material" value={product.material || '—'} />
        <Detail label="Categoría" value={product.category || '—'} />
        <Detail label="SKU" value={product.sku || '—'} />
        <Detail label="Proveedor" value={isAdmin ? product.supplier || '—' : 'Información restringida'} />
        {isAdmin ? <Detail label="Precio de compra" value={formatMoney(product.purchase_price)} /> : null}
      </Card>

      {isAdmin ? (
        <View style={styles.actions}>
          <GoldButton title="Editar" variant="outline" icon="create-outline" style={{ flex: 1 }} onPress={() => router.push(`/product/${id}/edit`)} />
          <GoldButton title={product.is_active ? 'Desactivar' : 'Activar'} variant="outline" icon="power-outline" style={{ flex: 1 }} onPress={toggleActive} />
        </View>
      ) : null}

      <SectionTitle title="Últimos movimientos" action="Ver todos" onAction={() => router.push('/movements')} />
      {movements.map((movement) => <MovementCard key={movement.id} movement={movement} />)}
      {!movements.length ? <Text style={styles.emptyText}>Aún no hay movimientos para este producto.</Text> : null}
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  imageWrap: { height: 330, borderRadius: radii.xl, overflow: 'hidden', position: 'relative' },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: 15, bottom: 15 },
  type: { color: colors.goldDark, fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.2 },
  name: { color: colors.ink, fontSize: 30, lineHeight: 36, fontWeight: '900', marginTop: 5 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  priceCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceLabel: { color: colors.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  price: { color: colors.ink, fontSize: 27, fontWeight: '900', marginTop: 4 },
  profitBox: { backgroundColor: colors.successSoft, padding: 12, borderRadius: 15, alignItems: 'flex-end' },
  profitLabel: { color: colors.success, fontSize: 8, fontWeight: '900' },
  profit: { color: colors.success, fontSize: 16, fontWeight: '900', marginTop: 3 },
  actions: { flexDirection: 'row', gap: 10 },
  details: { paddingVertical: 5 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.line },
  detailLabel: { color: colors.muted, fontSize: 12 },
  detailValue: { color: colors.ink, fontSize: 12, fontWeight: '800', maxWidth: '55%', textAlign: 'right' },
  emptyText: { color: colors.muted, textAlign: 'center', fontSize: 12, padding: 20 },
});
