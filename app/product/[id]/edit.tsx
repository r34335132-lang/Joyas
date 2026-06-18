import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ProductForm, ProductFormValues } from '@/src/components/ProductForm';
import { LoadingState, Screen } from '@/src/components/ui';
import { useAuth } from '@/src/contexts/AuthContext';
import { useAsyncData } from '@/src/hooks/useAsyncData';
import { getErrorMessage } from '@/src/lib/errors';
import { getProduct, updateProduct, uploadProductImage } from '@/src/services/products';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const [saving, setSaving] = useState(false);
  const { data: product, loading } = useAsyncData(() => getProduct(id), [id]);

  const submit = async (values: ProductFormValues, localImage?: string) => {
    if (!profile || !product || profile.role !== 'admin') return;
    try {
      setSaving(true);
      const image_url = localImage ? await uploadProductImage(localImage, profile.id) : values.image_url;
      await updateProduct(product.id, { ...values, image_url: image_url || null } as any);
      Alert.alert('Cambios guardados', 'El producto se actualizó correctamente.');
      router.back();
    } catch (error) {
      Alert.alert('No pudimos guardar', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !product) return <Screen><LoadingState /></Screen>;
  return <Screen><ProductForm product={product} onSubmit={submit} loading={saving} /></Screen>;
}
