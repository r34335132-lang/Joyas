import { StyleSheet, Text, View } from 'react-native';

import { KpiCard, MiniBarChart } from '@/src/components/cards';
import { Card, EmptyState, Header, LoadingState, Screen, SectionTitle } from '@/src/components/ui';
import { colors, formatMoney } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getReportData } from '@/src/services/reports';

export default function ReportsScreen() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const { data, loading } = useAsyncData(() => getReportData(isAdmin ? undefined : profile?.id), [isAdmin, profile?.id]);

  if (loading) return <Screen><LoadingState label="Construyendo reportes..." /></Screen>;
  if (!data) return <Screen><EmptyState title="Reportes no disponibles" message="No pudimos consultar la información de ventas." /></Screen>;

  const paymentTotals = data.sales.reduce<Record<string, number>>((acc, sale) => {
    acc[sale.payment_method] = (acc[sale.payment_method] ?? 0) + Number(sale.total);
    return acc;
  }, {});
  const methodLabels: Record<string, string> = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia', mercado_pago: 'Mercado Pago', mixed: 'Mixto' };
  const chartData = Object.entries(paymentTotals).map(([label, value]) => ({ label: methodLabels[label]?.slice(0, 5) || label, value }));

  return (
    <Screen>
      <Header title="Reportes" subtitle={isAdmin ? 'Inteligencia clara para decidir mejor' : 'El desempeño de tus ventas'} />
      <View style={styles.kpis}>
        <KpiCard label="HOY" value={formatMoney(data.summary.today)} icon="today-outline" />
        <KpiCard label="SEMANA" value={formatMoney(data.summary.week)} icon="calendar-outline" tone="dark" />
        <KpiCard label="MES" value={formatMoney(data.summary.month)} icon="stats-chart-outline" tone="success" />
        <KpiCard label="OPERACIONES" value={String(data.summary.salesCount)} icon="receipt-outline" />
      </View>

      <SectionTitle title="Métodos de pago" />
      {chartData.length ? <MiniBarChart data={chartData} /> : <EmptyState title="Sin información todavía" message="Los métodos de pago aparecerán al registrar ventas." />}

      {isAdmin ? (
        <>
          <SectionTitle title="Salud del negocio" />
          <Card style={styles.metrics}>
            <Metric label="Ganancia estimada" value={formatMoney(data.summary.profit)} icon="trending-up" />
            <Metric label="Inventario valorizado" value={formatMoney(data.summary.inventoryValue)} icon="diamond" />
            <Metric label="Productos vendidos" value={String(data.summary.productsSold)} icon="bag-check" />
            <Metric label="Productos con stock bajo" value={String(data.summary.lowStock)} icon="alert-circle" />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricDot} />
      <View style={{ flex: 1 }}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metrics: { gap: 3 },
  metric: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12 },
  metricDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold },
  metricLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  metricValue: { color: colors.ink, fontSize: 18, fontWeight: '900', marginTop: 2 },
});
