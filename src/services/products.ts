import { supabase } from '@/src/lib/supabase';
import type { Product } from '@/src/types/database';

export type ProductInput = Omit<Product, 'id' | 'created_at' | 'updated_at'>;

export async function getProducts(options?: { activeOnly?: boolean; search?: string }) {
  let query = supabase.from('products').select('*').order('created_at', { ascending: false });
  if (options?.activeOnly) query = query.eq('is_active', true);
  if (options?.search?.trim()) {
    const term = options.search.trim();
    query = query.or(
      `name.ilike.%${term}%,sku.ilike.%${term}%,barcode.ilike.%${term}%,category.ilike.%${term}%,material.ilike.%${term}%`,
    );
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function getProduct(id: string) {
  const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Product;
}

export async function createProduct(input: ProductInput) {
  const { data, error } = await supabase.from('products').insert(input).select().single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(id: string, input: Partial<ProductInput>) {
  const { data, error } = await supabase
    .from('products')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function uploadProductImage(uri: string, userId: string) {
  const response = await fetch(uri);
  const blob = await response.blob();
  const extension = uri.split('.').pop()?.split('?')[0] || 'jpg';
  const path = `${userId}/${Date.now()}.${extension}`;
  const { error } = await supabase.storage.from('product-images').upload(path, blob, {
    contentType: blob.type || 'image/jpeg',
    upsert: false,
  });
  if (error) throw error;
  return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
}
