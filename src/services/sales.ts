import { supabase } from '@/src/lib/supabase';
import type { CartItem, PaymentMethod, Sale } from '@/src/types/database';

export async function getSales(options?: { userId?: string; limit?: number }) {
  let query = supabase
    .from('sales')
    .select('*, seller:profiles(full_name), sale_items(*, product:products(name,sku,image_url))')
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 100);
  if (options?.userId) query = query.eq('user_id', options.userId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Sale[];
}

export async function getSale(id: string) {
  const { data, error } = await supabase
    .from('sales')
    .select('*, seller:profiles(full_name), sale_items(*, product:products(name,sku,image_url))')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as Sale;
}

export async function createSale(input: {
  userId: string;
  customerName?: string;
  items: CartItem[];
  discount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending';
}) {
  const { data, error } = await supabase.rpc('create_sale_with_items', {
    p_user_id: input.userId,
    p_customer_name: input.customerName || null,
    p_discount: input.discount,
    p_payment_method: input.paymentMethod,
    p_payment_status: input.paymentStatus,
    p_items: input.items.map((item) => ({
      product_id: item.product.id,
      quantity: item.quantity,
      unit_price: item.product.sale_price,
    })),
  });
  if (error) throw error;
  return data as string;
}

export async function cancelSale(saleId: string, userId: string) {
  const { data, error } = await supabase.rpc('cancel_sale', {
    p_sale_id: saleId,
    p_user_id: userId,
  });
  if (error) throw error;
  return data;
}
