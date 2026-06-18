export type UserRole = 'admin' | 'seller';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'mercado_pago' | 'mixed';
export type PaymentStatus = 'paid' | 'pending' | 'cancelled' | 'refunded';
export type StockMovementType =
  | 'entry'
  | 'exit'
  | 'manual_adjustment'
  | 'return'
  | 'damaged'
  | 'sold'
  | 'sale_cancelled'
  | 'correction';

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  category: string | null;
  material: string | null;
  product_type: string | null;
  purchase_price: number;
  sale_price: number;
  stock_quantity: number;
  min_stock_level: number;
  supplier: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  user_id: string;
  customer_name: string | null;
  subtotal: number;
  discount: number;
  total: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  mercado_pago_payment_id: string | null;
  mercado_pago_status: string | null;
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
  seller?: Pick<Profile, 'full_name'> | null;
  sale_items?: SaleItem[];
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
  product?: Pick<Product, 'name' | 'sku' | 'image_url'> | null;
}

export interface StockMovement {
  id: string;
  product_id: string;
  user_id: string;
  sale_id: string | null;
  movement_type: StockMovementType;
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reason: string | null;
  created_at: string;
  product?: Pick<Product, 'name' | 'sku'> | null;
  user?: Pick<Profile, 'full_name'> | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ReportSummary {
  today: number;
  week: number;
  month: number;
  profit: number;
  inventoryValue: number;
  lowStock: number;
  productsSold: number;
  salesCount: number;
}
