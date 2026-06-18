import { supabase } from '@/src/lib/supabase';
import type { ReportSummary, Sale } from '@/src/types/database';

const startOfDay = () => {
  const value = new Date();
  value.setHours(0, 0, 0, 0);
  return value;
};

export async function getReportData(userId?: string) {
  let salesQuery = supabase
    .from('sales')
    .select('*, sale_items(quantity,unit_price,product_id,product:products(name,purchase_price))')
    .neq('status', 'cancelled')
    .order('created_at', { ascending: false });
  if (userId) salesQuery = salesQuery.eq('user_id', userId);

  const [salesResult, productsResult] = await Promise.all([
    salesQuery,
    supabase.from('products').select('*').eq('is_active', true),
  ]);
  if (salesResult.error) throw salesResult.error;
  if (productsResult.error) throw productsResult.error;

  const sales = (salesResult.data ?? []) as Sale[];
  const products = productsResult.data ?? [];
  const now = new Date();
  const todayStart = startOfDay();
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const totalSince = (date: Date) =>
    sales.filter((sale) => new Date(sale.created_at) >= date).reduce((sum, sale) => sum + Number(sale.total), 0);
  const allItems = sales.flatMap((sale) => sale.sale_items ?? []);

  const summary: ReportSummary = {
    today: totalSince(todayStart),
    week: totalSince(weekStart),
    month: totalSince(monthStart),
    profit: allItems.reduce((sum, item: any) => {
      const cost = Number(item.product?.purchase_price ?? 0);
      return sum + (Number(item.unit_price) - cost) * Number(item.quantity);
    }, 0),
    inventoryValue: products.reduce(
      (sum, product) => sum + Number(product.purchase_price) * Number(product.stock_quantity),
      0,
    ),
    lowStock: products.filter((product) => product.stock_quantity <= product.min_stock_level).length,
    productsSold: allItems.reduce((sum, item) => sum + Number(item.quantity), 0),
    salesCount: sales.length,
  };

  return { summary, sales, products };
}
