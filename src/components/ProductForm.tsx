import * as ImagePicker from 'expo-image-picker';
import React from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';

import { Field, FilterChip, GoldButton } from '@/src/components/ui';
import { colors, radii } from '@/src/constants/theme';
import type { Product } from '@/src/types/database';

const schema = z.object({
  name: z.string().min(2, 'Escribe el nombre del producto.'),
  description: z.string(),
  sku: z.string(),
  barcode: z.string(),
  category: z.string().min(1, 'Selecciona una categoría.'),
  material: z.string().min(1, 'Selecciona un material.'),
  product_type: z.string().min(1, 'Selecciona un tipo.'),
  purchase_price: z.coerce.number().min(0),
  sale_price: z.coerce.number().positive('El precio de venta debe ser mayor a cero.'),
  stock_quantity: z.coerce.number().int().min(0),
  min_stock_level: z.coerce.number().int().min(0),
  supplier: z.string(),
  image_url: z.string(),
  is_active: z.boolean(),
});

export type ProductFormValues = z.infer<typeof schema>;
const materials = ['Oro', 'Plata', 'Acero inoxidable', 'Fantasía', 'Chapa', 'Bisutería', 'Otro'];
const types = ['Anillo', 'Collar', 'Pulsera', 'Aretes', 'Dije', 'Reloj', 'Accesorio', 'Otro'];

export function ProductForm({
  product,
  onSubmit,
  loading,
}: {
  product?: Product;
  onSubmit: (values: ProductFormValues, localImage?: string) => void;
  loading?: boolean;
}) {
  const [localImage, setLocalImage] = React.useState<string>();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: product?.name ?? '',
      description: product?.description ?? '',
      sku: product?.sku ?? '',
      barcode: product?.barcode ?? '',
      category: product?.category ?? '',
      material: product?.material ?? '',
      product_type: product?.product_type ?? '',
      purchase_price: product?.purchase_price ?? 0,
      sale_price: product?.sale_price ?? 0,
      stock_quantity: product?.stock_quantity ?? 0,
      min_stock_level: product?.min_stock_level ?? 5,
      supplier: product?.supplier ?? '',
      image_url: product?.image_url ?? '',
      is_active: product?.is_active ?? true,
    },
  });
  const material = useWatch({ control, name: 'material' });
  const productType = useWatch({ control, name: 'product_type' });
  const imageUrl = useWatch({ control, name: 'image_url' });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setLocalImage(result.assets[0].uri);
  };

  const renderField = (
    name: keyof ProductFormValues,
    label: string,
    props?: { keyboardType?: 'numeric' | 'default'; multiline?: boolean; placeholder?: string },
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <Field
          label={label}
          value={String(value ?? '')}
          onChangeText={onChange}
          error={errors[name]?.message as string}
          keyboardType={props?.keyboardType}
          multiline={props?.multiline}
          placeholder={props?.placeholder}
        />
      )}
    />
  );

  return (
    <View style={{ gap: 18 }}>
      <Pressable onPress={pickImage} style={styles.imagePicker}>
        {localImage || imageUrl ? (
          <Image source={{ uri: localImage || imageUrl }} style={styles.image} />
        ) : (
          <>
            <View style={styles.imageIcon}>
              <Ionicons name="camera-outline" size={28} color={colors.goldDark} />
            </View>
            <Text style={styles.imageTitle}>Agregar fotografía</Text>
            <Text style={styles.imageText}>Una imagen cuadrada luce mejor en el catálogo</Text>
          </>
        )}
      </Pressable>
      {renderField('name', 'Nombre *', { placeholder: 'Ej. Collar Destello Dorado' })}
      {renderField('description', 'Descripción', { multiline: true, placeholder: 'Detalles, medidas y acabado' })}
      <View style={styles.twoColumns}>
        <View style={{ flex: 1 }}>{renderField('sku', 'SKU')}</View>
        <View style={{ flex: 1 }}>{renderField('barcode', 'Código')}</View>
      </View>
      {renderField('category', 'Categoría *', { placeholder: 'Ej. Joyería fina' })}

      <Text style={styles.label}>Material *</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {materials.map((item) => (
          <FilterChip key={item} label={item} selected={material === item} onPress={() => setValue('material', item)} />
        ))}
      </ScrollView>
      {errors.material ? <Text style={styles.error}>{errors.material.message}</Text> : null}

      <Text style={styles.label}>Tipo de producto *</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {types.map((item) => (
          <FilterChip key={item} label={item} selected={productType === item} onPress={() => setValue('product_type', item)} />
        ))}
      </ScrollView>
      {errors.product_type ? <Text style={styles.error}>{errors.product_type.message}</Text> : null}

      <View style={styles.twoColumns}>
        <View style={{ flex: 1 }}>{renderField('purchase_price', 'Precio compra', { keyboardType: 'numeric' })}</View>
        <View style={{ flex: 1 }}>{renderField('sale_price', 'Precio venta *', { keyboardType: 'numeric' })}</View>
      </View>
      <View style={styles.twoColumns}>
        <View style={{ flex: 1 }}>{renderField('stock_quantity', 'Stock inicial', { keyboardType: 'numeric' })}</View>
        <View style={{ flex: 1 }}>{renderField('min_stock_level', 'Stock mínimo', { keyboardType: 'numeric' })}</View>
      </View>
      {renderField('supplier', 'Proveedor')}
      <GoldButton
        title={product ? 'Guardar cambios' : 'Crear producto'}
        icon="checkmark-circle-outline"
        loading={loading}
        onPress={handleSubmit((values) => onSubmit(values, localImage))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  imagePicker: {
    height: 210,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: 7,
  },
  image: { width: '100%', height: '100%' },
  imageIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center' },
  imageTitle: { color: colors.ink, fontWeight: '900', fontSize: 15 },
  imageText: { color: colors.muted, fontSize: 11 },
  twoColumns: { flexDirection: 'row', gap: 12 },
  label: { color: colors.ink, fontWeight: '800', fontSize: 13 },
  chips: { gap: 8 },
  error: { color: colors.danger, fontSize: 12 },
});
