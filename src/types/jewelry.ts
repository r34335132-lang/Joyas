export type JewelryCategory = 'anillos' | 'cadenas' | 'pulseras' | 'aretes' | 'relojes' | 'otros';

export type PaymentMethod = 'efectivo' | 'transferencia' | 'mercado_pago';

export type MovementType = 'entrada' | 'salida' | 'venta' | 'ajuste';

export type JewelryItem = {
  id: string;
  branchId: string | null;
  name: string;
  sku: string;
  category: JewelryCategory;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  imageUri: string;
  active: boolean;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type StockMovement = {
  id: string;
  productId: string;
  productName: string;
  type: MovementType;
  quantity: number;
  note: string;
  createdAt: string;
};

export type Sale = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending' | 'rejected' | 'cancelled' | 'refunded';
  createdAt: string;
};

export type ProductDraft = {
  name: string;
  sku: string;
  category: JewelryCategory;
  price: string;
  cost: string;
  stock: string;
  minStock: string;
  imageUri: string;
  description: string;
};

export const categoryLabels: Record<JewelryCategory, string> = {
  anillos: 'Anillos',
  cadenas: 'Cadenas',
  pulseras: 'Pulseras',
  aretes: 'Aretes',
  relojes: 'Relojes',
  otros: 'Otros',
};

export const paymentLabels: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  mercado_pago: 'Mercado Pago',
};

export const movementLabels: Record<MovementType, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  venta: 'Venta',
  ajuste: 'Ajuste',
};
