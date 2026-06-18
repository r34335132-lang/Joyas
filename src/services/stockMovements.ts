import { supabase } from '@/src/lib/supabase';
import type { StockMovement, StockMovementType } from '@/src/types/database';

export async function getStockMovements(limit = 100, productId?: string) {
  let query = supabase
    .from('stock_movements')
    .select('*, product:products(name,sku), user:profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (productId) query = query.eq('product_id', productId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as StockMovement[];
}

export async function adjustStock(input: {
  productId: string;
  userId: string;
  quantity: number;
  movementType: StockMovementType;
  reason: string;
}) {
  const { data, error } = await supabase.rpc('adjust_product_stock', {
    p_product_id: input.productId,
    p_user_id: input.userId,
    p_quantity: input.quantity,
    p_movement_type: input.movementType,
    p_reason: input.reason,
  });
  if (error) throw error;
  return data;
}
