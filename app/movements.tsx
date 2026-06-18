import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';

import { MovementCard } from '@/src/components/cards';
import { EmptyState, FilterChip, Header, LoadingState, Screen, SearchBar } from '@/src/components/ui';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getStockMovements } from '@/src/services/stockMovements';

export default function MovementsScreen() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('Todos');
  const { data: movements, loading } = useAsyncData(() => getStockMovements(200), []);

  const filtered = useMemo(() => (movements ?? []).filter((movement) => {
    const matchesSearch = [movement.product?.name, movement.product?.sku, movement.user?.full_name, movement.reason]
      .some((value) => value?.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (type === 'Todos' || movement.movement_type === type);
  }), [movements, search, type]);

  return (
    <Screen>
      <Header title="Movimientos" subtitle="Trazabilidad completa del inventario" />
      <SearchBar value={search} onChangeText={setSearch} placeholder="Producto, SKU, usuario o motivo" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {[
          ['Todos', 'Todos'],
          ['Entradas', 'entry'],
          ['Ventas', 'sold'],
          ['Ajustes', 'manual_adjustment'],
          ['Dañados', 'damaged'],
          ['Cancelaciones', 'sale_cancelled'],
        ].map(([label, value]) => (
          <FilterChip key={value} label={label} selected={type === value} onPress={() => setType(value)} />
        ))}
      </ScrollView>
      {loading ? <LoadingState /> : filtered.map((movement) => <MovementCard key={movement.id} movement={movement} />)}
      {!loading && !filtered.length ? <EmptyState title="Sin movimientos" message="Los cambios de inventario aparecerán aquí automáticamente." /> : null}
    </Screen>
  );
}
