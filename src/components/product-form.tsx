import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { colors } from '@/src/constants/theme';
import { Field, IconButton, ProductPhoto, SegmentedChips } from '@/src/components/ui';
import { categoryLabels, JewelryCategory, ProductDraft } from '@/src/types/jewelry';

const categoryOptions = Object.entries(categoryLabels).map(([value, label]) => ({ value: value as JewelryCategory, label }));

export const emptyProductDraft: ProductDraft = {
  name: '',
  sku: '',
  category: 'anillos',
  price: '',
  cost: '',
  stock: '',
  minStock: '2',
  imageUri: '',
  description: '',
};

export function ProductForm({
  initialDraft = emptyProductDraft,
  onSubmit,
  submitLabel,
}: {
  initialDraft?: ProductDraft;
  onSubmit: (draft: ProductDraft) => void;
  submitLabel: string;
}) {
  const [draft, setDraft] = useState<ProductDraft>(initialDraft);
  const update = (key: keyof ProductDraft, value: string) => setDraft((current) => ({ ...current, [key]: value }));

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (!result.canceled) update('imageUri', result.assets[0]?.uri ?? '');
  };

  const handleSubmit = () => {
    if (!draft.name.trim() || !draft.price.trim()) {
      Alert.alert('Faltan datos', 'Agrega al menos nombre y precio para guardar la joya.');
      return;
    }
    onSubmit(draft);
  };

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: 'center', flexDirection: 'row', gap: 14 }}>
        <ProductPhoto uri={draft.imageUri} />
        <View style={{ flex: 1, gap: 10 }}>
          <IconButton icon="image-outline" label="Foto" onPress={pickImage} tone="gold" />
          <Field label="URL de foto" value={draft.imageUri} onChangeText={(value) => update('imageUri', value)} autoCapitalize="none" />
        </View>
      </View>

      <Field label="Nombre de la joya" value={draft.name} onChangeText={(value) => update('name', value)} placeholder="Anillo Lucero 14K" />
      <Field label="SKU" value={draft.sku} onChangeText={(value) => update('sku', value)} placeholder="ANI-LUC-14K" autoCapitalize="characters" />
      <SegmentedChips value={draft.category} options={categoryOptions} onChange={(value) => update('category', value)} />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Field label="Precio" value={draft.price} onChangeText={(value) => update('price', value)} keyboardType="decimal-pad" style={{ flex: 1 }} />
        <Field label="Costo" value={draft.cost} onChangeText={(value) => update('cost', value)} keyboardType="decimal-pad" style={{ flex: 1 }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Field label="Stock actual" value={draft.stock} onChangeText={(value) => update('stock', value)} keyboardType="number-pad" style={{ flex: 1 }} />
        <Field label="Stock bajo" value={draft.minStock} onChangeText={(value) => update('minStock', value)} keyboardType="number-pad" style={{ flex: 1 }} />
      </View>
      <Field
        label="Descripcion"
        value={draft.description}
        onChangeText={(value) => update('description', value)}
        multiline
        placeholder="Materiales, acabado, talla o notas internas"
        style={{ minHeight: 84, paddingTop: 12, textAlignVertical: 'top' }}
      />
      <IconButton icon="checkmark-circle-outline" label={submitLabel} onPress={handleSubmit} tone="dark" />
      <View style={{ height: 6, backgroundColor: colors.gold, borderRadius: 999, opacity: 0.24 }} />
    </View>
  );
}
