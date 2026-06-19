import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type MercadoPagoPayment = {
  id: number;
  status: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
  payment_method_id?: string;
  date_approved?: string;
};

function getEnv(name: string) {
  const value =
    name === 'EXPO_PUBLIC_SUPABASE_URL'
      ? process.env.EXPO_PUBLIC_SUPABASE_URL
      : name === 'SUPABASE_SERVICE_ROLE_KEY'
        ? process.env.SUPABASE_SERVICE_ROLE_KEY
        : name === 'MERCADOPAGO_ACCESS_TOKEN'
          ? process.env.MERCADOPAGO_ACCESS_TOKEN
          : undefined;
  if (!value) throw new Error(`Falta variable ${name}`);
  return value;
}

function mapStatus(status: string) {
  if (status === 'approved') return 'paid';
  if (status === 'rejected') return 'rejected';
  if (status === 'cancelled' || status === 'canceled') return 'cancelled';
  if (status === 'refunded') return 'refunded';
  return 'pending';
}

export function OPTIONS() {
  return new Response(null, { headers: corsHeaders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const url = new URL(request.url);
    const paymentId = body?.data?.id || body?.id || url.searchParams.get('data.id') || url.searchParams.get('id');
    const topic = body?.type || body?.topic || url.searchParams.get('type') || url.searchParams.get('topic');

    console.log('[mercadopago:webhook] received', { paymentId, topic, body });

    if (!paymentId || !String(topic).includes('payment')) {
      return Response.json({ ok: true, ignored: true }, { headers: corsHeaders });
    }

    const mercadoPagoToken = getEnv('MERCADOPAGO_ACCESS_TOKEN');
    const supabaseUrl = getEnv('EXPO_PUBLIC_SUPABASE_URL');
    const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const paymentResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${mercadoPagoToken}` },
    });
    const payment = (await paymentResponse.json()) as MercadoPagoPayment & { message?: string };

    if (!paymentResponse.ok) {
      console.error('[mercadopago:webhook] payment fetch failed', payment);
      return Response.json({ ok: true, error: payment.message || 'payment_fetch_failed' }, { headers: corsHeaders });
    }

    const saleId = payment.external_reference;
    if (!saleId) {
      console.error('[mercadopago:webhook] missing external_reference', payment);
      return Response.json({ ok: true, error: 'missing_external_reference' }, { headers: corsHeaders });
    }

    const nextStatus = mapStatus(payment.status);
    const { data: sale, error: saleError } = await adminClient
      .from('sales')
      .select('id,user_id,branch_id,status,total')
      .eq('id', saleId)
      .single();

    if (saleError || !sale) {
      console.error('[mercadopago:webhook] sale not found', { saleId, saleError });
      return Response.json({ ok: true, error: 'sale_not_found' }, { headers: corsHeaders });
    }

    const shouldRestoreStock = ['rejected', 'cancelled'].includes(nextStatus) && !['rejected', 'cancelled', 'refunded'].includes(sale.status);

    if (shouldRestoreStock) {
      const { data: items, error: itemsError } = await adminClient
        .from('sale_items')
        .select('product_id,quantity')
        .eq('sale_id', sale.id);

      if (itemsError) throw itemsError;

      for (const item of items ?? []) {
        const { data: product, error: productError } = await adminClient
          .from('products')
          .select('stock_quantity')
          .eq('id', item.product_id)
          .single();
        if (productError || !product) throw productError ?? new Error('Producto no encontrado');
        const previousStock = Number(product.stock_quantity ?? 0);
        const newStock = previousStock + Number(item.quantity);
        await adminClient.from('products').update({ stock_quantity: newStock }).eq('id', item.product_id);
        await adminClient.from('stock_movements').insert({
          product_id: item.product_id,
          user_id: sale.user_id,
          branch_id: sale.branch_id,
          sale_id: sale.id,
          movement_type: 'sale_cancelled',
          quantity: item.quantity,
          previous_stock: previousStock,
          new_stock: newStock,
          reason: `Mercado Pago ${nextStatus}`,
        });
      }
    }

    const paidAt = nextStatus === 'paid' ? payment.date_approved ?? new Date().toISOString() : null;
    const { error: updateError } = await adminClient
      .from('sales')
      .update({
        payment_status: nextStatus,
        status: nextStatus,
        mercado_pago_payment_id: String(payment.id),
        mercado_pago_status: payment.status,
        external_reference: saleId,
        paid_at: paidAt,
      })
      .eq('id', sale.id);

    if (updateError) throw updateError;

    const { error: paymentUpsertError } = await adminClient.from('payments').upsert({
      sale_id: sale.id,
      provider: 'mercado_pago',
      payment_id: String(payment.id),
      status: nextStatus,
      mercado_pago_status: payment.status,
      amount: payment.transaction_amount ?? sale.total,
      payment_method: payment.payment_method_id,
      external_reference: saleId,
      paid_at: paidAt,
      raw_response: payment,
    }, { onConflict: 'payment_id' });

    if (paymentUpsertError) throw paymentUpsertError;

    console.log('[mercadopago:webhook] updated sale', { saleId, paymentId, nextStatus });
    return Response.json({ ok: true, sale_id: saleId, status: nextStatus }, { headers: corsHeaders });
  } catch (error) {
    console.error('[mercadopago:webhook] error', error);
    return Response.json(
      { ok: true, error: error instanceof Error ? error.message : 'Error desconocido' },
      { headers: corsHeaders },
    );
  }
}
