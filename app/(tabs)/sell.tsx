import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SaleCard } from '@/src/components/cards';
import { EmptyState, GoldButton, Header, LoadingState, Screen, SectionTitle } from '@/src/components/ui';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getSales } from '@/src/services/sales';

export default function SellScreen() {
  const { profile } = useAuth();
  const { data: sales, loading } = useAsyncData(
    () => getSales({ userId: profile?.role === 'seller' ? profile.id : undefined }),
    [profile?.id, profile?.role],
  );

  return (
    <Screen>
      <Header title="Ventas" subtitle={profile?.role === 'admin' ? 'Todas las operaciones del equipo' : 'Tus ventas y tickets'} />
      <GoldButton title="Comenzar nueva venta" icon="bag-add-outline" onPress={() => router.push('/sale/new')} />
      <SectionTitle title="Historial reciente" />
      {loading ? <LoadingState label="Buscando ventas..." /> : (
        <View style={styles.list}>
          {(sales ?? []).map((sale) => (
            <SaleCard key={sale.id} sale={sale} onPress={() => router.push(`/sale/${sale.id}`)} />
          ))}
        </View>
      )}
      {!loading && !sales?.length ? (
        <EmptyState title="Sin ventas registradas" message="Comienza una venta y aquí podrás consultar su ticket y estado de pago." />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: 10 } });
