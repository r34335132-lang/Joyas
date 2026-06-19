import { create } from 'zustand';

import { getPublicAppUrl } from '@/src/lib/app-url';
import { supabase } from '@/src/lib/supabase';
import { appPaymentToDb, Branch, dbMovementToApp, ProductRow, SaleRow, StockMovementRow } from '@/src/types/database';
import {
  JewelryItem,
  MovementType,
  PaymentMethod,
  ProductDraft,
  Sale,
  StockMovement,
} from '@/src/types/jewelry';

type JewelryState = {
  branches: Branch[];
  selectedBranchId: string | null;
  products: JewelryItem[];
  branchStock: { branchId: string | null; pieces: number; value: number; products: number }[];
  movements: StockMovement[];
  sales: Sale[];
  loading: boolean;
  error: string | null;
  setSelectedBranchId: (branchId: string | null) => void;
  loadBranches: (isAdmin: boolean, userBranchId: string | null) => Promise<void>;
  loadData: (branchId: string | null, isAdmin: boolean, userId: string | null) => Promise<void>;
  addBranch: (name: string, address: string, phone: string) => Promise<void>;
  addProduct: (draft: ProductDraft, branchId: string) => Promise<void>;
  updateProduct: (id: string, draft: ProductDraft, branchId: string) => Promise<void>;
  toggleProduct: (id: string, active: boolean) => Promise<void>;
  addMovement: (productId: string, branchId: string, userId: string, type: MovementType, quantity: number, note: string) => Promise<boolean>;
  registerSale: (productId: string, branchId: string, userId: string, quantity: number, paymentMethod: PaymentMethod) => Promise<boolean>;
  createMercadoPagoCheckout: (productId: string, branchId: string, quantity: number) => Promise<{ saleId: string; checkoutUrl: string }>;
  refreshSaleStatus: (saleId: string) => Promise<SaleRow['payment_status']>;
  createStaffUser: (input: { fullName: string; email: string; password: string; role: 'admin' | 'seller'; phone: string; branchId: string | null }) => Promise<void>;
};

const toNumber = (value: string | number | null | undefined) => Number(value ?? 0);
const draftNumber = (value: string, fallback = 0) => {
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : fallback;
};

const uploadProductImage = async (imageUri: string) => {
  if (!imageUri || imageUri.startsWith('http')) return imageUri || null;
  const response = await fetch(imageUri);
  const blob = await response.blob();
  const extension = imageUri.split('.').pop()?.split('?')[0] || 'jpg';
  const path = `products/${Date.now()}-${Math.random().toString(16).slice(2)}.${extension}`;
  const { error } = await supabase.storage.from('product-images').upload(path, blob, {
    contentType: blob.type || 'image/jpeg',
    upsert: true,
  });
  if (error) throw error;
  return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
};

const mapProduct = (row: ProductRow): JewelryItem => ({
  id: row.id,
  branchId: row.branch_id,
  name: row.name,
  sku: row.sku ?? '',
  category: row.category ?? 'otros',
  price: toNumber(row.sale_price),
  cost: toNumber(row.purchase_price),
  stock: row.stock_quantity,
  minStock: row.min_stock_level,
  imageUri: row.image_url ?? '',
  active: row.is_active,
  description: row.description ?? '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapSale = (row: SaleRow & { sale_items?: { quantity: number; product?: { name: string | null } | null }[] | null }): Sale => {
  const firstItem = row.sale_items?.[0];
  return {
    id: row.id,
    productId: '',
    productName: firstItem?.product?.name ?? row.customer_name ?? 'Venta',
    quantity: row.sale_items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    unitPrice: 0,
    total: toNumber(row.total),
    paymentMethod: row.payment_method === 'cash' ? 'efectivo' : row.payment_method === 'transfer' ? 'transferencia' : 'mercado_pago',
    paymentStatus: row.payment_status,
    createdAt: row.created_at,
  };
};

const mapMovement = (row: StockMovementRow): StockMovement => ({
  id: row.id,
  productId: row.product_id,
  productName: row.product?.name ?? 'Producto',
  type: dbMovementToApp[row.movement_type],
  quantity: Math.abs(row.quantity),
  note: row.reason ?? '',
  createdAt: row.created_at,
});

const movementToDb = (type: MovementType, quantity: number) => {
  if (type === 'entrada') return { movement_type: 'entry', quantity };
  if (type === 'salida') return { movement_type: 'exit', quantity: -quantity };
  return { movement_type: 'manual_adjustment', quantity };
};

export const useJewelryStore = create<JewelryState>((set, get) => ({
  branches: [],
  selectedBranchId: null,
  products: [],
  branchStock: [],
  movements: [],
  sales: [],
  loading: false,
  error: null,
  setSelectedBranchId: (branchId) => set({ selectedBranchId: branchId }),
  loadBranches: async (isAdmin, userBranchId) => {
    const query = supabase.from('branches').select('*').eq('is_active', true).order('name');
    const { data, error } = isAdmin || !userBranchId ? await query : await query.eq('id', userBranchId);
    if (error) throw error;
    const branches = (data ?? []) as Branch[];
    set((state) => ({
      branches,
      selectedBranchId: state.selectedBranchId && branches.some((branch) => branch.id === state.selectedBranchId)
        ? state.selectedBranchId
        : branches[0]?.id ?? userBranchId,
    }));
  },
  loadData: async (branchId, isAdmin, userId) => {
    if (!branchId) {
      set({ products: [], movements: [], sales: [], branchStock: [] });
      return;
    }
    set({ loading: true, error: null });
    try {
      const productsQuery = supabase.from('products').select('*').eq('branch_id', branchId).order('created_at', { ascending: false });
      const branchStockQuery = isAdmin ? supabase.from('products').select('branch_id, stock_quantity, sale_price').eq('is_active', true) : null;
      const salesQuery = supabase
        .from('sales')
        .select('*, sale_items(quantity, product:products(name))')
        .eq('branch_id', branchId)
        .order('created_at', { ascending: false })
        .limit(60);
      const movementsQuery = supabase
        .from('stock_movements')
        .select('*, product:products(name,sku)')
        .eq('branch_id', branchId)
        .order('created_at', { ascending: false })
        .limit(80);

      const [productsResult, salesResult, movementsResult, branchStockResult] = await Promise.all([
        productsQuery,
        isAdmin || !userId ? salesQuery : salesQuery.eq('user_id', userId),
        isAdmin || !userId ? movementsQuery : movementsQuery.eq('user_id', userId),
        branchStockQuery,
      ]);

      if (productsResult.error) throw productsResult.error;
      if (salesResult.error) throw salesResult.error;
      if (movementsResult.error) throw movementsResult.error;
      if (branchStockResult?.error) throw branchStockResult.error;

      const branchStockMap = new Map<string | null, { branchId: string | null; pieces: number; value: number; products: number }>();
      for (const item of (branchStockResult?.data ?? []) as { branch_id: string | null; stock_quantity: number; sale_price: number | string }[]) {
        const current = branchStockMap.get(item.branch_id) ?? { branchId: item.branch_id, pieces: 0, value: 0, products: 0 };
        current.pieces += item.stock_quantity;
        current.value += item.stock_quantity * Number(item.sale_price ?? 0);
        current.products += 1;
        branchStockMap.set(item.branch_id, current);
      }

      set({
        products: ((productsResult.data ?? []) as ProductRow[]).map(mapProduct),
        sales: ((salesResult.data ?? []) as any[]).map(mapSale),
        movements: ((movementsResult.data ?? []) as StockMovementRow[]).map(mapMovement),
        branchStock: Array.from(branchStockMap.values()),
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'No se pudo cargar la informacion' });
      throw error;
    } finally {
      set({ loading: false });
    }
  },
  addBranch: async (name, address, phone) => {
    const { error } = await supabase.from('branches').insert({ name: name.trim(), address: address.trim() || null, phone: phone.trim() || null });
    if (error) throw error;
  },
  addProduct: async (draft, branchId) => {
    const imageUrl = await uploadProductImage(draft.imageUri.trim());
    const { error } = await supabase.from('products').insert({
      branch_id: branchId,
      name: draft.name.trim(),
      description: draft.description.trim() || null,
      sku: draft.sku.trim() || null,
      category: draft.category,
      purchase_price: draftNumber(draft.cost),
      sale_price: draftNumber(draft.price),
      stock_quantity: Math.max(0, Math.floor(draftNumber(draft.stock))),
      min_stock_level: Math.max(0, Math.floor(draftNumber(draft.minStock, 2))),
      image_url: imageUrl,
      is_active: true,
    });
    if (error) throw error;
  },
  updateProduct: async (id, draft, branchId) => {
    const imageUrl = await uploadProductImage(draft.imageUri.trim());
    const { error } = await supabase
      .from('products')
      .update({
        branch_id: branchId,
        name: draft.name.trim(),
        description: draft.description.trim() || null,
        sku: draft.sku.trim() || null,
        category: draft.category,
        purchase_price: draftNumber(draft.cost),
        sale_price: draftNumber(draft.price),
        stock_quantity: Math.max(0, Math.floor(draftNumber(draft.stock))),
        min_stock_level: Math.max(0, Math.floor(draftNumber(draft.minStock, 2))),
        image_url: imageUrl,
      })
      .eq('id', id);
    if (error) throw error;
  },
  toggleProduct: async (id, active) => {
    const { error } = await supabase.from('products').update({ is_active: active }).eq('id', id);
    if (error) throw error;
  },
  addMovement: async (productId, branchId, userId, type, quantity, note) => {
    const dbMovement = movementToDb(type, quantity);
    const { error } = await supabase.rpc('adjust_product_stock', {
      p_product_id: productId,
      p_user_id: userId,
      p_branch_id: branchId,
      p_quantity: dbMovement.quantity,
      p_movement_type: dbMovement.movement_type,
      p_reason: note || 'Movimiento manual',
    });
    if (error) throw error;
    await get().loadData(branchId, true, userId);
    return true;
  },
  registerSale: async (productId, branchId, userId, quantity, paymentMethod) => {
    const product = get().products.find((item) => item.id === productId && item.active);
    if (!product || quantity <= 0 || product.stock < quantity) return false;
    const { error } = await supabase.rpc('create_sale_with_items', {
      p_user_id: userId,
      p_branch_id: branchId,
      p_customer_name: '',
      p_discount: 0,
      p_payment_method: appPaymentToDb[paymentMethod],
      p_payment_status: 'paid',
      p_items: [{ product_id: productId, quantity, unit_price: product.price }],
    });
    if (error) throw error;
    await get().loadData(branchId, true, userId);
    return true;
  },
  createMercadoPagoCheckout: async (productId, branchId, quantity) => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error('Sesion expirada');
    const response = await fetch(`${getPublicAppUrl()}/api/mercadopago/create-preference`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ product_id: productId, branch_id: branchId, quantity }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'No se pudo crear checkout');
    const checkoutUrl = payload.sandbox_init_point || payload.init_point;
    if (!checkoutUrl) throw new Error('Mercado Pago no devolvio checkout');
    return { saleId: payload.sale_id, checkoutUrl };
  },
  refreshSaleStatus: async (saleId) => {
    const { data, error } = await supabase.from('sales').select('payment_status').eq('id', saleId).single();
    if (error) throw error;
    return data.payment_status as SaleRow['payment_status'];
  },
  createStaffUser: async (input) => {
    const { error } = await supabase.functions.invoke('create-staff-user', {
      body: {
        full_name: input.fullName,
        email: input.email,
        password: input.password,
        role: input.role,
        phone: input.phone,
        branch_id: input.branchId,
      },
    });
    if (error) throw error;
  },
}));
