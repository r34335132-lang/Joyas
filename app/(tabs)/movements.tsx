import { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';

import { Card, Field, IconButton, ScreenHeader, SectionTitle, SegmentedChips } from '@/src/components/ui';
import { colors, formatDate } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';
import { useJewelryStore } from '@/src/store/jewelry-store';
import { MovementType, movementLabels } from '@/src/types/jewelry';

const movementOptions: { label: string; value: MovementType }[] = [
  { label: 'Entrada', value: 'entrada' },
  { label: 'Salida', value: 'salida' },
  { label: 'Ajuste', value: 'ajuste' },
];

export default function MovementsScreen() {
  const allProducts = useJewelryStore((state) => state.products);
  const movements = useJewelryStore((state) => state.movements);
  const addMovement = useJewelryStore((state) => state.addMovement);
  const selectedBranchId = useJewelryStore((state) => state.selectedBranchId);
  const loadData = useJewelryStore((state) => state.loadData);
  const { isAdmin, profile } = useAuth();
  const products = useMemo(() => allProducts.filter((item) => item.active), [allProducts]);
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [type, setType] = useState<MovementType>('entrada');
  const [quantity, setQuantity] = useState('1');
  const [note, setNote] = useState('');
  const selected = useMemo(() => products.find((item) => item.id === productId) ?? products[0], [productId, products]);

  const submit = async () => {
    if (!selected) return;
    if (!isAdmin) {
      Alert.alert('Solo admin', 'Los vendedores pueden consultar movimientos, pero no ajustar stock.');
      return;
    }
    const branchId = selectedBranchId ?? profile?.branch_id;
    if (!branchId || !profile?.id) return;
    const ok = await addMovement(selected.id, branchId, profile.id, type, Math.max(1, Number(quantity) || 1), note);
    if (!ok) {
      Alert.alert('No se pudo aplicar', 'Revisa que el producto tenga stock suficiente.');
      return;
    }
    await loadData(branchId, isAdmin, profile.id);
    setQuantity('1');
    setNote('');
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
      <ScreenHeader title="Movimientos" subtitle="Registra entradas, salidas, ventas historicas y ajustes manuales por producto." />

      {isAdmin ? <Card style={{ gap: 16 }}>
        <SectionTitle title="Nuevo movimiento" />
        <View style={{ gap: 8 }}>
          <Text selectable style={{ color: colors.muted, fontSize: 12, fontWeight: '800' }}>Producto</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {products.map((item) => (
              <IconButton key={item.id} icon="cube-outline" label={`${item.name} (${item.stock})`} onPress={() => setProductId(item.id)} tone={item.id === selected?.id ? 'gold' : 'light'} />
            ))}
          </ScrollView>
        </View>
        <SegmentedChips value={type} options={movementOptions} onChange={setType} />
        <Field label="Cantidad" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
        <Field label="Nota" value={note} onChangeText={setNote} placeholder="Proveedor, merma, conteo fisico..." />
        <IconButton icon="save-outline" label="Guardar movimiento" onPress={submit} tone="dark" />
      </Card> : null}

      <SectionTitle title="Historial" />
      {movements.map((movement) => (
        <Card key={movement.id} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
            <Text selectable style={{ color: colors.ink, flex: 1, fontSize: 16, fontWeight: '900' }}>{movement.productName}</Text>
            <Text selectable style={{ color: colors.goldDark, fontSize: 13, fontWeight: '900' }}>{movementLabels[movement.type]}</Text>
          </View>
          <Text selectable style={{ color: colors.muted, fontSize: 13 }}>{movement.quantity} pieza(s) - {movement.note}</Text>
          <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{formatDate(movement.createdAt)}</Text>
        </Card>
      ))}
    </ScrollView>
  );
}
