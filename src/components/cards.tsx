import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui';
import { colors, formatDate, formatMoney, radii } from '@/src/constants/theme';
import type { Product, Sale, StockMovement } from '@/src/types/database';

export function KpiCard({
  label,
  value,
  icon,
  tone = 'gold',
  detail,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: 'gold' | 'dark' | 'success';
  detail?: string;
}) {
  const gradient =
    tone === 'dark'
      ? [colors.ink, '#3B3B3B']
      : tone === 'success'
        ? ['#277558', '#45A27C']
        : [colors.goldBright, colors.goldDark];
  return (
    <LinearGradient colors={gradient as [string, string]} style={styles.kpi}>
      <View style={styles.kpiIcon}>
        <Ionicons name={icon} size={21} color={colors.white} />
      </View>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={styles.kpiValue}>{value}</Text>
      {detail ? <Text style={styles.kpiDetail}>{detail}</Text> : null}
    </LinearGradient>
  );
}

export function StockBadge({ product }: { product: Pick<Product, 'stock_quantity' | 'min_stock_level'> }) {
  const empty = product.stock_quantity <= 0;
  const low = product.stock_quantity <= product.min_stock_level;
  const tone = empty ? colors.dangerSoft : low ? colors.warningSoft : colors.successSoft;
  const text = empty ? colors.danger : low ? colors.warning : colors.success;
  return (
    <View style={[styles.badge, { backgroundColor: tone }]}>
      <View style={[styles.dot, { backgroundColor: text }]} />
      <Text style={[styles.badgeText, { color: text }]}>
        {empty ? 'Sin stock' : low ? `Bajo · ${product.stock_quantity}` : `Stock · ${product.stock_quantity}`}
      </Text>
    </View>
  );
}

export function PaymentStatusBadge({ status }: { status: Sale['payment_status'] }) {
  const map = {
    paid: ['Pagado', colors.successSoft, colors.success],
    pending: ['Pendiente', colors.warningSoft, colors.warning],
    cancelled: ['Cancelado', colors.dangerSoft, colors.danger],
    refunded: ['Reembolsado', '#E7EEF4', colors.info],
  } as const;
  const [label, bg, color] = map[status] ?? map.pending;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function ProductCard({
  product,
  onPress,
  onAdd,
}: {
  product: Product;
  onPress: () => void;
  onAdd?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.product, pressed && { opacity: 0.88 }]}>
      <View style={styles.productImageWrap}>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.productImage} />
        ) : (
          <LinearGradient colors={['#FFF9DF', '#E9D394']} style={styles.productImagePlaceholder}>
            <Ionicons name="diamond-outline" size={38} color={colors.goldDark} />
          </LinearGradient>
        )}
        {!product.is_active ? (
          <View style={styles.inactive}>
            <Text style={styles.inactiveText}>INACTIVO</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.productBody}>
        <View style={styles.productMeta}>
          <Text style={styles.productCategory}>{product.product_type || product.category || 'Joyería'}</Text>
          <StockBadge product={product} />
        </View>
        <Text numberOfLines={2} style={styles.productName}>{product.name}</Text>
        <Text style={styles.productMaterial}>{product.material || 'Material sin especificar'}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>{formatMoney(product.sale_price)}</Text>
          {onAdd ? (
            <Pressable onPress={onAdd} style={styles.addButton}>
              <Ionicons name="add" size={21} color={colors.white} />
            </Pressable>
          ) : (
            <Ionicons name="chevron-forward" size={19} color={colors.goldDark} />
          )}
        </View>
      </View>
    </Pressable>
  );
}

export function SaleCard({ sale, onPress }: { sale: Sale; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Card style={styles.sale}>
        <View style={styles.saleIcon}>
          <Ionicons name="receipt-outline" size={22} color={colors.goldDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.saleTitle}>{sale.customer_name || 'Venta de mostrador'}</Text>
          <Text style={styles.saleMeta}>
            {sale.seller?.full_name || 'Vendedor'} · {formatDate(sale.created_at)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <Text style={styles.saleTotal}>{formatMoney(sale.total)}</Text>
          <PaymentStatusBadge status={sale.payment_status} />
        </View>
      </Card>
    </Pressable>
  );
}

export function MovementCard({ movement }: { movement: StockMovement }) {
  const positive = movement.new_stock >= movement.previous_stock;
  return (
    <Card style={styles.sale}>
      <View style={[styles.saleIcon, { backgroundColor: positive ? colors.successSoft : colors.dangerSoft }]}>
        <Ionicons
          name={positive ? 'arrow-up-outline' : 'arrow-down-outline'}
          size={22}
          color={positive ? colors.success : colors.danger}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.saleTitle}>{movement.product?.name || 'Producto'}</Text>
        <Text style={styles.saleMeta}>{movement.reason || movement.movement_type}</Text>
        <Text style={styles.movementDate}>{formatDate(movement.created_at)}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.movementQty, { color: positive ? colors.success : colors.danger }]}>
          {positive ? '+' : ''}{movement.quantity}
        </Text>
        <Text style={styles.saleMeta}>{movement.previous_stock} → {movement.new_stock}</Text>
      </View>
    </Card>
  );
}

export function MiniBarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <Card>
      <View style={styles.chart}>
        {data.map((item) => (
          <View key={item.label} style={styles.chartColumn}>
            <Text style={styles.chartValue}>{item.value ? formatMoney(item.value).replace('.00', '') : '$0'}</Text>
            <View style={styles.chartTrack}>
              <LinearGradient
                colors={[colors.goldBright, colors.goldDark]}
                style={[styles.chartBar, { height: `${Math.max(8, (item.value / max) * 100)}%` }]}
              />
            </View>
            <Text style={styles.chartLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  kpi: { flex: 1, minWidth: 155, minHeight: 145, borderRadius: radii.lg, padding: 16 },
  kpiIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  kpiLabel: { color: 'rgba(255,255,255,0.78)', fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  kpiValue: { color: colors.white, fontSize: 22, fontWeight: '900', marginTop: 4 },
  kpiDetail: { color: 'rgba(255,255,255,0.75)', fontSize: 10, marginTop: 4 },
  badge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 10, fontWeight: '900' },
  product: {
    flex: 1,
    minWidth: 160,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  productImageWrap: { height: 154, position: 'relative' },
  productImage: { width: '100%', height: '100%' },
  productImagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  inactive: { position: 'absolute', top: 10, left: 10, backgroundColor: colors.ink, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  inactiveText: { color: colors.white, fontSize: 8, fontWeight: '900' },
  productBody: { padding: 13 },
  productMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  productCategory: { color: colors.goldDark, fontSize: 9, fontWeight: '900', textTransform: 'uppercase', flex: 1 },
  productName: { color: colors.ink, fontSize: 16, fontWeight: '900', lineHeight: 20, marginTop: 8 },
  productMaterial: { color: colors.muted, fontSize: 11, marginTop: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  productPrice: { color: colors.ink, fontSize: 17, fontWeight: '900' },
  addButton: { width: 34, height: 34, borderRadius: 13, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  sale: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  saleIcon: { width: 45, height: 45, borderRadius: 16, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center' },
  saleTitle: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  saleMeta: { color: colors.muted, fontSize: 10, marginTop: 3 },
  saleTotal: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  movementDate: { color: colors.muted, fontSize: 9, marginTop: 4 },
  movementQty: { fontSize: 18, fontWeight: '900' },
  chart: { flexDirection: 'row', height: 210, alignItems: 'flex-end', justifyContent: 'space-around', gap: 8 },
  chartColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  chartTrack: { width: 24, height: 140, borderRadius: 12, backgroundColor: colors.soft, overflow: 'hidden', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderRadius: 12 },
  chartValue: { fontSize: 8, color: colors.muted, marginBottom: 5, fontWeight: '700' },
  chartLabel: { fontSize: 9, color: colors.muted, marginTop: 8, fontWeight: '800' },
});
