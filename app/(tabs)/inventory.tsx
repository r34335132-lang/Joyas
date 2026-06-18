import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ProductCard } from '@/src/components/cards';
import { EmptyState, FilterChip, Header, LoadingState, Screen, SearchBar } from '@/src/components/ui';
import { colors, shadows } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getProducts } from '@/src/services/products';

export default function InventoryScreen() {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const { data: products, loading } = useAsyncData(() => getProducts(), []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return (products ?? []).filter((product) => {
      const matchesSearch = [product.name, product.sku, product.barcode, product.category, product.material]
        .some((value) => value?.toLowerCase().includes(term));
      const matchesFilter =
        filter === 'Todos' ||
        (filter === 'Stock bajo' && product.stock_quantity <= product.min_stock_level) ||
        (filter === 'Activos' && product.is_active) ||
        product.material === filter;
      return matchesSearch && matchesFilter;
    });
  }, [filter, products, search]);

  return (
    <Screen>
      <Header
        title="Inventario"
        subtitle={`${filtered.length} productos en catálogo`}
        action={profile?.role === 'admin' ? (
          <Pressable onPress={() => router.push('/product/new')} style={styles.fab}>
            <Ionicons name="add" size={28} color={colors.white} />
          </Pressable>
        ) : null}
      />
      <SearchBar value={search} onChangeText={setSearch} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {['Todos', 'Activos', 'Stock bajo', 'Oro', 'Plata', 'Acero inoxidable'].map((item) => (
          <FilterChip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
        ))}
      </ScrollView>
      {loading ? <LoadingState label="Abriendo el catálogo..." /> : (
        <View style={styles.grid}>
          {filtered.map((product) => (
            <View key={product.id} style={styles.item}>
              <ProductCard product={product} onPress={() => router.push(`/product/${product.id}`)} />
            </View>
          ))}
        </View>
      )}
      {!loading && !filtered.length ? (
        <EmptyState
          icon="search-outline"
          title="No encontramos productos"
          message="Prueba con otro filtro o crea un nuevo producto para comenzar."
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fab: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', ...shadows.card },
  filters: { gap: 8, paddingBottom: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  item: { width: '48%' },
});
