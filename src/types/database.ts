import { JewelryCategory, MovementType, PaymentMethod } from '@/src/types/jewelry';

export type Role = 'admin' | 'seller';

export type Branch = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  role: Role;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  branch_id: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductRow = {
  id: string;
  branch_id: string | null;
  name: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  category: JewelryCategory | null;
  material: string | null;
  product_type: string | null;
  purchase_price: number | string;
  sale_price: number | string;
  stock_quantity: number;
  min_stock_level: number;
  supplier: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type SaleRow = {
  id: string;
  user_id: string;
  branch_id: string | null;
  customer_name: string | null;
  subtotal: number | string;
  discount: number | string;
  total: number | string;
  payment_method: 'cash' | 'card' | 'transfer' | 'mercado_pago' | 'mixed';
  payment_status: 'paid' | 'pending' | 'rejected' | 'cancelled' | 'refunded';
  status: 'paid' | 'pending' | 'rejected' | 'cancelled' | 'refunded';
  created_at: string;
  updated_at: string;
};

export type StockMovementRow = {
  id: string;
  product_id: string;
  user_id: string;
  branch_id: string | null;
  sale_id: string | null;
  movement_type: 'entry' | 'exit' | 'manual_adjustment' | 'return' | 'damaged' | 'sold' | 'sale_cancelled' | 'correction';
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reason: string | null;
  created_at: string;
  product?: { name: string | null; sku: string | null } | null;
};

export const appPaymentToDb: Record<PaymentMethod, SaleRow['payment_method']> = {
  efectivo: 'cash',
  transferencia: 'transfer',
  mercado_pago: 'mercado_pago',
};

export const dbMovementToApp: Record<StockMovementRow['movement_type'], MovementType> = {
  entry: 'entrada',
  exit: 'salida',
  manual_adjustment: 'ajuste',
  return: 'entrada',
  damaged: 'salida',
  sold: 'venta',
  sale_cancelled: 'entrada',
  correction: 'ajuste',
};
