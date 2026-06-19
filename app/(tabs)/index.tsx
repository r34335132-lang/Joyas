import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Card, ScreenHeader, SectionTitle } from '@/src/components/ui';
import { colors, formatMoney, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';
import { useJewelryStore } from '@/src/store/jewelry-store';
import { movementLabels } from '@/src/types/jewelry';

const isToday = (date: string) => new Date(date).toDateString() === new Date().toDateString();

export default function DashboardScreen() {
  const products = useJewelryStore((state) => state.products);
  const sales = useJewelryStore((state) => state.sales);
  const movements = useJewelryStore((state) => state.movements);
  const selectedBranchId = useJewelryStore((state) => state.selectedBranchId);
  const loadBranches = useJewelryStore((state) => state.loadBranches);
  const loadData = useJewelryStore((state) => state.loadData);
  const { isAdmin, profile, branch } = useAuth();

  useEffect(() => {
    loadBranches(isAdmin, profile?.branch_id ?? null).catch(() => {});
  }, [isAdmin, loadBranches, profile?.branch_id]);

  useEffect(() => {
    loadData(selectedBranchId ?? profile?.branch_id ?? null, isAdmin, profile?.id ?? null).catch(() => {});
  }, [isAdmin, loadData, profile?.branch_id, profile?.id, selectedBranchId]);

  const todaySales = sales.filter((sale) => isToday(sale.createdAt));
  const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const inventoryValue = products.reduce((sum, item) => sum + item.stock * item.price, 0);
  const lowStock = products.filter((item) => item.active && item.stock <= item.minStock);
  const chartDays = Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (4 - index));
    const value = sales.filter((sale) => new Date(sale.createdAt).toDateString() === date.toDateString()).reduce((sum, sale) => sum + sale.total, 0);
    return { date, value };
  });
  const maxDay = Math.max(...chartDays.map((day) => day.value), 1);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
      <ScreenHeader title={isAdmin ? 'Panel admin' : 'Panel vendedor'} subtitle={`Sucursal: ${branch?.name ?? 'Selecciona una sucursal'}`} />

      <LinearGradient
        colors={[colors.ink, '#342916', colors.goldDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: radii.xl, borderCurve: 'continuous', gap: 18, overflow: 'hidden', padding: 20 }}>
        <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text selectable style={{ color: colors.goldBright, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' }}>{isAdmin ? 'Ventas del dia' : 'Piezas del dia'}</Text>
            <Text selectable style={{ color: colors.white, fontSize: 35, fontWeight: '900', marginTop: 6 }}>{isAdmin ? formatMoney(todayTotal) : String(todaySales.reduce((sum, sale) => sum + sale.quantity, 0))}</Text>
          </View>
          <View style={{ alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, height: 58, justifyContent: 'center', width: 58 }}>
            <Ionicons name="sparkles" size={28} color={colors.goldBright} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Metric label="Piezas vendidas" value={String(todaySales.reduce((sum, sale) => sum + sale.quantity, 0))} />
          <Metric label={isAdmin ? 'Inventario' : 'Productos'} value={isAdmin ? formatMoney(inventoryValue) : String(products.length)} />
        </View>
      </LinearGradient>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Kpi title="Productos activos" value={String(products.filter((item) => item.active).length)} icon="diamond-outline" />
        <Kpi title="Stock bajo" value={String(lowStock.length)} icon="alert-circle-outline" tone="warning" />
        <Kpi title={isAdmin ? 'Ventas totales' : 'Mis ventas'} value={String(sales.length)} icon="receipt-outline" />
        <Kpi title="Movimientos" value={String(movements.length)} icon="swap-vertical-outline" />
      </View>

      <SectionTitle title="Ritmo reciente" />
      <Card>
        <View style={{ alignItems: 'flex-end', flexDirection: 'row', gap: 10, height: 120 }}>
          {chartDays.map((day) => (
            <View key={day.date.toISOString()} style={{ alignItems: 'center', flex: 1, gap: 8 }}>
              <View style={{ backgroundColor: colors.gold, borderRadius: 8, height: Math.max(12, (day.value / maxDay) * 92), width: '100%' }} />
              <Text selectable style={{ color: colors.muted, fontSize: 11, fontWeight: '800' }}>{day.date.toLocaleDateString('es-MX', { weekday: 'short' }).slice(0, 3)}</Text>
            </View>
          ))}
        </View>
      </Card>

      <SectionTitle title="Productos con bajo stock" />
      {lowStock.slice(0, 3).map((item) => (
        <Card key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text selectable style={{ color: colors.ink, fontSize: 16, fontWeight: '900' }}>{item.name}</Text>
            <Text selectable style={{ color: colors.muted, fontSize: 13 }}>{item.sku}</Text>
          </View>
          <Text selectable style={{ color: colors.danger, fontSize: 18, fontVariant: ['tabular-nums'], fontWeight: '900' }}>{item.stock}</Text>
        </Card>
      ))}

      <SectionTitle title="Ultimos movimientos" />
      {movements.slice(0, 5).map((movement) => (
        <Card key={movement.id} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ alignItems: 'center', backgroundColor: colors.warningSoft, borderRadius: 16, height: 42, justifyContent: 'center', width: 42 }}>
            <Ionicons name="swap-vertical" color={colors.goldDark} size={20} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text selectable style={{ color: colors.ink, fontSize: 15, fontWeight: '900' }}>{movement.productName}</Text>
            <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{movementLabels[movement.type]} - {movement.quantity} pieza(s)</Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: radii.lg, flex: 1, gap: 4, padding: 12 }}>
      <Text selectable style={{ color: colors.beige, fontSize: 11, fontWeight: '800' }}>{label}</Text>
      <Text selectable style={{ color: colors.white, fontSize: 18, fontWeight: '900' }}>{value}</Text>
    </View>
  );
}

function Kpi({ title, value, icon, tone = 'gold' }: { title: string; value: string; icon: keyof typeof Ionicons.glyphMap; tone?: 'gold' | 'warning' }) {
  return (
    <Card style={{ flexBasis: '48%', flexGrow: 1, gap: 8 }}>
      <Ionicons name={icon} color={tone === 'warning' ? colors.danger : colors.goldDark} size={22} />
      <Text selectable style={{ color: colors.ink, fontSize: 24, fontVariant: ['tabular-nums'], fontWeight: '900' }}>{value}</Text>
      <Text selectable style={{ color: colors.muted, fontSize: 12, fontWeight: '800' }}>{title}</Text>
    </Card>
  );
}
