import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ProductCard } from '@/src/components/cards';
import { EmptyState, FilterChip, GoldButton, Header, LoadingState, Screen, SearchBar } from '@/src/components/ui';
import { colors, formatMoney, radii, shadows } from '@/src/constants/theme';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getProducts } from '@/src/services/products';
import { getCartTotals, useCart } from '@/src/stores/cart';

export default function NewSaleScreen() {
  const [search, setSearch] = useState('');
  const [material, setMaterial] = useState('Todos');
  const { data: products, loading } = useAsyncData(() => getProducts({ activeOnly: true }), []);
  const { items, discount, add } = useCart();
  const totals = getCartTotals(items, discount);

  const filtered = useMemo(() => (products ?? []).filter((product) => {
    const term = search.toLowerCase();
    return product.stock_quantity > 0 &&
      (material === 'Todos' || product.material === material) &&
      [product.name, product.sku, product.barcode, product.material].some((value) => value?.toLowerCase().includes(term));
  }), [material, products, search]);

  return (
    <Screen style={{ paddingBottom: items.length ? 210 : 40 }}>
      <Header title="Nueva venta" subtitle="Selecciona las piezas para el carrito" />
      <SearchBar value={search} onChangeText={setSearch} autoFocus={false} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {['Todos', 'Oro', 'Plata', 'Acero inoxidable', 'Fantasía'].map((item) => (
          <FilterChip key={item} label={item} selected={material === item} onPress={() => setMaterial(item)} />
        ))}
      </ScrollView>
      {loading ? <LoadingState label="Preparando productos disponibles..." /> : (
        <View style={styles.grid}>
          {filtered.map((product) => (
            <View key={product.id} style={styles.item}>
              <ProductCard product={product} onPress={() => router.push(`/product/${product.id}`)} onAdd={() => add(product)} />
            </View>
          ))}
        </View>
      )}
      {!loading && !filtered.length ? <EmptyState title="Sin productos disponibles" message="No hay coincidencias con existencia para vender." /> : null}

      {items.length ? (
        <View style={styles.cartBar}>
          <View style={styles.cartInfo}>
            <View style={styles.cartCount}><Text style={styles.cartCountText}>{items.reduce((sum, item) => sum + item.quantity, 0)}</Text></View>
            <View>
              <Text style={styles.cartLabel}>TOTAL DEL CARRITO</Text>
              <Text style={styles.cartTotal}>{formatMoney(totals.total)}</Text>
            </View>
          </View>
          <GoldButton title="Ver carrito" icon="arrow-forward" style={{ minWidth: 145 }} onPress={() => router.push('/sale/checkout')} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 8, paddingBottom: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  item: { width: '48%' },
  cartBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 15,
    minHeight: 86,
    borderRadius: radii.lg,
    backgroundColor: colors.ink,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.floating,
  },
  cartInfo: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  cartCount: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  cartCountText: { color: colors.white, fontWeight: '900' },
  cartLabel: { color: '#BDB8AC', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  cartTotal: { color: colors.white, fontSize: 19, fontWeight: '900', marginTop: 3 },
});
