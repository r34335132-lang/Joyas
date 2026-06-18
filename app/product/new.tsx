import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ProductForm, ProductFormValues } from '@/src/components/ProductForm';
import { Screen } from '@/src/components/ui';
import { useAuth } from '@/src/contexts/AuthContext';
import { getErrorMessage } from '@/src/lib/errors';
import { createProduct, uploadProductImage } from '@/src/services/products';

export default function NewProductScreen() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const submit = async (values: ProductFormValues, localImage?: string) => {
    if (!profile || profile.role !== 'admin') return;
    try {
      setLoading(true);
      const image_url = localImage ? await uploadProductImage(localImage, profile.id) : values.image_url;
      const product = await createProduct({ ...values, image_url: image_url || null } as any);
      Alert.alert('Producto creado', 'Ya está disponible en el inventario.');
      router.replace(`/product/${product.id}`);
    } catch (error) {
      Alert.alert('No pudimos crear el producto', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return <Screen><ProductForm onSubmit={submit} loading={loading} /></Screen>;
}
