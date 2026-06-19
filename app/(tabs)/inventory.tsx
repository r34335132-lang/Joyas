import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { ProductForm, emptyProductDraft } from '@/src/components/product-form';
import { Card, IconButton, ProductPhoto, ScreenHeader, SectionTitle, SegmentedChips } from '@/src/components/ui';
import { colors, formatMoney, radii } from '@/src/constants/theme';
import { useAuth } from '@/src/contexts/auth-context';
import { useJewelryStore } from '@/src/store/jewelry-store';
import { categoryLabels, JewelryCategory, JewelryItem, ProductDraft } from '@/src/types/jewelry';

const allCategories = [{ label: 'Todo', value: 'todo' as const }, ...Object.entries(categoryLabels).map(([value, label]) => ({ value: value as JewelryCategory, label }))];

export default function InventoryScreen() {
  const products = useJewelryStore((state) => state.products);
  const branches = useJewelryStore((state) => state.branches);
  const branchStock = useJewelryStore((state) => state.branchStock);
  const addProduct = useJewelryStore((state) => state.addProduct);
  const updateProduct = useJewelryStore((state) => state.updateProduct);
  const toggleProduct = useJewelryStore((state) => state.toggleProduct);
  const selectedBranchId = useJewelryStore((state) => state.selectedBranchId);
  const setSelectedBranchId = useJewelryStore((state) => state.setSelectedBranchId);
  const loadBranches = useJewelryStore((state) => state.loadBranches);
  const loadData = useJewelryStore((state) => state.loadData);
  const { isAdmin, profile } = useAuth();
  const [filter, setFilter] = useState<JewelryCategory | 'todo'>('todo');
  const [editing, setEditing] = useState<JewelryItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [productBranchId, setProductBranchId] = useState<string | null>(null);

  const visibleProducts = useMemo(
    () => products.filter((item) => filter === 'todo' || item.category === filter),
    [filter, products],
  );
  const totalPieces = branchStock.reduce((sum, item) => sum + item.pieces, 0);
  const totalValue = branchStock.reduce((sum, item) => sum + item.value, 0);
  const branchName = (branchId: string | null) => branches.find((branch) => branch.id === branchId)?.name ?? 'Sin sucursal';

  useEffect(() => {
    loadBranches(isAdmin, profile?.branch_id ?? null).catch(() => {});
    loadData(selectedBranchId ?? profile?.branch_id ?? null, isAdmin, profile?.id ?? null).catch(() => {});
  }, [isAdmin, loadBranches, loadData, profile?.branch_id, profile?.id, selectedBranchId]);

  const branchId = selectedBranchId ?? profile?.branch_id ?? null;

  const submitCreate = async (draft: ProductDraft) => {
    const targetBranchId = productBranchId ?? branchId;
    if (!targetBranchId) return;
    await addProduct(draft, targetBranchId);
    setSelectedBranchId(targetBranchId);
    await loadData(targetBranchId, isAdmin, profile?.id ?? null);
    setCreating(false);
  };

  const submitEdit = async (draft: ProductDraft) => {
    const targetBranchId = productBranchId ?? branchId;
    if (!editing || !targetBranchId) return;
    await updateProduct(editing.id, draft, targetBranchId);
    setSelectedBranchId(targetBranchId);
    await loadData(targetBranchId, isAdmin, profile?.id ?? null);
    setEditing(null);
  };

  const openCreate = () => {
    setProductBranchId(branchId);
    setCreating(true);
  };

  const openEdit = (item: JewelryItem) => {
    setProductBranchId(item.branchId ?? branchId);
    setEditing(item);
  };

  return (
    <>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 100 }}>
        <ScreenHeader title="Inventario" subtitle={isAdmin ? 'Administra joyas por sucursal.' : 'Consulta el stock disponible de tu sucursal.'} />
        {isAdmin ? (
          <>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Card style={{ flex: 1, gap: 5 }}>
                <Text selectable style={{ color: colors.muted, fontSize: 11, fontWeight: '900' }}>STOCK GENERAL</Text>
                <Text selectable style={{ color: colors.ink, fontSize: 27, fontVariant: ['tabular-nums'], fontWeight: '900' }}>{totalPieces}</Text>
                <Text selectable style={{ color: colors.goldDark, fontSize: 12, fontWeight: '800' }}>{formatMoney(totalValue)}</Text>
              </Card>
              <Card style={{ flex: 1, gap: 5 }}>
                <Text selectable style={{ color: colors.muted, fontSize: 11, fontWeight: '900' }}>SUCURSAL ACTUAL</Text>
                <Text selectable style={{ color: colors.ink, fontSize: 27, fontVariant: ['tabular-nums'], fontWeight: '900' }}>{products.reduce((sum, item) => sum + item.stock, 0)}</Text>
                <Text selectable style={{ color: colors.goldDark, fontSize: 12, fontWeight: '800' }}>{formatMoney(products.reduce((sum, item) => sum + item.stock * item.price, 0))}</Text>
              </Card>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {branchStock.map((item) => (
                <Card key={item.branchId ?? 'none'} style={{ gap: 5, minWidth: 150 }}>
                  <Text selectable style={{ color: colors.ink, fontSize: 14, fontWeight: '900' }}>{branchName(item.branchId)}</Text>
                  <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{item.products} productos</Text>
                  <Text selectable style={{ color: colors.goldDark, fontSize: 16, fontWeight: '900' }}>{item.pieces} piezas</Text>
                </Card>
              ))}
            </ScrollView>
          </>
        ) : null}
        {isAdmin ? <IconButton icon="add-circle-outline" label="Nueva joya" onPress={openCreate} tone="dark" /> : null}
        <SegmentedChips value={filter} options={allCategories} onChange={setFilter} />

        <SectionTitle title={`${visibleProducts.length} productos`} />
        {visibleProducts.map((item) => (
          <Card key={item.id} style={{ gap: 14, opacity: item.active ? 1 : 0.56 }}>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <ProductPhoto uri={item.imageUri} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Text selectable style={{ color: colors.goldDark, fontSize: 11, fontWeight: '900', textTransform: 'uppercase' }}>{categoryLabels[item.category]}</Text>
                  {!item.active ? <Text selectable style={{ color: colors.danger, fontSize: 11, fontWeight: '900' }}>Inactiva</Text> : null}
                </View>
                <Text selectable style={{ color: colors.ink, fontSize: 18, fontWeight: '900' }}>{item.name}</Text>
                <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{item.sku}</Text>
                {isAdmin ? <Text selectable style={{ color: colors.muted, fontSize: 12 }}>Sucursal: {branchName(item.branchId)}</Text> : null}
              {isAdmin ? <Text selectable style={{ color: colors.ink, fontSize: 18, fontWeight: '900' }}>{formatMoney(item.price)}</Text> : null}
                <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8 }}>
                  <Ionicons name={item.stock <= item.minStock ? 'alert-circle' : 'cube-outline'} color={item.stock <= item.minStock ? colors.danger : colors.success} size={17} />
                  <Text selectable style={{ color: item.stock <= item.minStock ? colors.danger : colors.muted, fontSize: 13, fontWeight: '800' }}>
                    Stock {item.stock} / minimo {item.minStock}
                  </Text>
                </View>
              </View>
            </View>
            {isAdmin ? <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButton icon="create-outline" label="Editar" onPress={() => openEdit(item)} />
              <IconButton
                icon={item.active ? 'eye-off-outline' : 'eye-outline'}
                label={item.active ? 'Desactivar' : 'Activar'}
                onPress={() => {
                  if (item.active) {
                    Alert.alert('Desactivar joya', 'La joya seguira en historial, pero no aparecera como disponible para ventas.', [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Desactivar', style: 'destructive', onPress: async () => { await toggleProduct(item.id, false); if (branchId) await loadData(branchId, isAdmin, profile?.id ?? null); } },
                    ]);
                  } else {
                    toggleProduct(item.id, true).then(() => branchId ? loadData(branchId, isAdmin, profile?.id ?? null) : undefined);
                  }
                }}
                tone={item.active ? 'danger' : 'gold'}
              />
            </View> : null}
          </Card>
        ))}
      </ScrollView>

      <Editor visible={creating} title="Nueva joya" onClose={() => setCreating(false)}>
        <BranchPicker branches={branches} value={productBranchId ?? branchId} onChange={setProductBranchId} />
        <ProductForm initialDraft={emptyProductDraft} submitLabel="Guardar joya" onSubmit={submitCreate} />
      </Editor>
      <Editor visible={Boolean(editing)} title="Editar joya" onClose={() => setEditing(null)}>
        {editing ? (
          <>
            <BranchPicker branches={branches} value={productBranchId ?? editing.branchId ?? branchId} onChange={setProductBranchId} />
            <ProductForm
              submitLabel="Guardar cambios"
              onSubmit={submitEdit}
              initialDraft={{
                name: editing.name,
                sku: editing.sku,
                category: editing.category,
                price: String(editing.price),
                cost: String(editing.cost),
                stock: String(editing.stock),
                minStock: String(editing.minStock),
                imageUri: editing.imageUri,
                description: editing.description,
              }}
            />
          </>
        ) : null}
      </Editor>
    </>
  );
}

function BranchPicker({
  branches,
  value,
  onChange,
}: {
  branches: { id: string; name: string }[];
  value: string | null;
  onChange: (branchId: string) => void;
}) {
  return (
    <Card style={{ gap: 10 }}>
      <SectionTitle title="Sucursal de la joya" />
      <View style={{ gap: 8 }}>
        {branches.map((branch) => (
          <IconButton
            key={branch.id}
            icon="business-outline"
            label={branch.name}
            onPress={() => onChange(branch.id)}
            tone={branch.id === value ? 'gold' : 'light'}
          />
        ))}
      </View>
    </Card>
  );
}

function Editor({ visible, title, children, onClose }: { visible: boolean; title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 18, padding: 18, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text selectable style={{ color: colors.ink, fontSize: 25, fontWeight: '900' }}>{title}</Text>
          <Pressable onPress={onClose} style={{ alignItems: 'center', backgroundColor: colors.soft, borderRadius: radii.pill, height: 42, justifyContent: 'center', width: 42 }}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
        </View>
        {children}
      </ScrollView>
    </Modal>
  );
}
