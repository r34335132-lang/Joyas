import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { KpiCard, MiniBarChart, SaleCard } from '@/src/components/cards';
import { Card, EmptyState, Header, LoadingState, Screen, SectionTitle } from '@/src/components/ui';
import { colors, formatMoney, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getReportData } from '@/src/services/reports';

const quickActions = [
  { label: 'Nueva venta', icon: 'bag-add-outline', route: '/sale/new' },
  { label: 'Producto', icon: 'diamond-outline', route: '/product/new', admin: true },
  { label: 'Movimientos', icon: 'swap-vertical-outline', route: '/movements' },
  { label: 'Usuarios', icon: 'people-outline', route: '/users', admin: true },
] as const;

export default function DashboardScreen() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const { data, loading, error } = useAsyncData(
    () => getReportData(isAdmin ? undefined : profile?.id),
    [isAdmin, profile?.id],
  );

  if (loading) return <Screen><LoadingState label="Calculando tus indicadores..." /></Screen>;

  const summary = data?.summary;
  const sales = data?.sales ?? [];
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const value = sales
      .filter((sale) => new Date(sale.created_at).toDateString() === date.toDateString())
      .reduce((sum, sale) => sum + Number(sale.total), 0);
    return { label: date.toLocaleDateString('es-MX', { weekday: 'short' }).slice(0, 2), value };
  });

  return (
    <Screen>
      <Header
        title={`Hola, ${profile?.full_name?.split(' ')[0] || 'equipo'}`}
        subtitle={isAdmin ? 'Mira cómo está brillando tu negocio.' : 'Listo para una gran jornada de ventas.'}
        action={
          <Pressable onPress={() => router.push('/profile')} style={styles.avatar}>
            <Text style={styles.avatarText}>{profile?.full_name?.slice(0, 2).toUpperCase() || 'BD'}</Text>
          </Pressable>
        }
      />

      {error ? (
        <EmptyState icon="cloud-offline-outline" title="No pudimos cargar el dashboard" message="Revisa tu conexión y la configuración de Supabase." />
      ) : (
        <>
          <View style={styles.kpiGrid}>
            <KpiCard label="VENTAS HOY" value={formatMoney(summary?.today)} icon="sparkles-outline" />
            <KpiCard label={isAdmin ? 'VENTAS DEL MES' : 'MIS VENTAS'} value={formatMoney(isAdmin ? summary?.month : summary?.today)} icon="trending-up-outline" tone="dark" />
            <KpiCard label="PRODUCTOS VENDIDOS" value={String(summary?.productsSold ?? 0)} icon="bag-check-outline" tone="success" />
            <KpiCard label="STOCK BAJO" value={String(summary?.lowStock ?? 0)} icon="alert-circle-outline" tone="gold" />
          </View>

          <SectionTitle title="Accesos rápidos" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actions}>
            {quickActions.filter((action) => !('admin' in action) || isAdmin).map((action) => (
              <Pressable key={action.label} onPress={() => router.push(action.route as any)} style={styles.action}>
                <View style={styles.actionIcon}>
                  <Ionicons name={action.icon} size={24} color={colors.goldDark} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <SectionTitle title="Ritmo de ventas" action="Ver reportes" onAction={() => router.push('/(tabs)/reports')} />
          <MiniBarChart data={chartData} />

          {isAdmin ? (
            <View style={styles.summaryRow}>
              <Card style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>GANANCIA ESTIMADA</Text>
                <Text style={styles.summaryValue}>{formatMoney(summary?.profit)}</Text>
                <Text style={styles.summaryHint}>Sobre ventas registradas</Text>
              </Card>
              <Card style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>INVENTARIO</Text>
                <Text style={styles.summaryValue}>{formatMoney(summary?.inventoryValue)}</Text>
                <Text style={styles.summaryHint}>Valorizado a costo</Text>
              </Card>
            </View>
          ) : null}

          <SectionTitle title="Últimas ventas" action="Ver todas" onAction={() => router.push('/(tabs)/sell')} />
          {sales.slice(0, 5).map((sale) => (
            <SaleCard key={sale.id} sale={sale} onPress={() => router.push(`/sale/${sale.id}`)} />
          ))}
          {!sales.length ? <EmptyState title="Aún no hay ventas" message="Tu primera venta aparecerá aquí con todos sus detalles." /> : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.goldBright, fontWeight: '900' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actions: { gap: 11, paddingBottom: 4 },
  action: { width: 94, backgroundColor: colors.white, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, alignItems: 'center', padding: 13, gap: 9 },
  actionIcon: { width: 48, height: 48, borderRadius: 17, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { color: colors.ink, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  summaryRow: { flexDirection: 'row', gap: 12 },
  summaryCard: { flex: 1, padding: 15 },
  summaryLabel: { color: colors.goldDark, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  summaryValue: { color: colors.ink, fontSize: 18, fontWeight: '900', marginTop: 7 },
  summaryHint: { color: colors.muted, fontSize: 9, marginTop: 4 },
});
