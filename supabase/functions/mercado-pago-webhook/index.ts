import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const accessToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN')!;
  const admin = createClient(supabaseUrl, serviceKey);

  try {
    const payload = await req.json();
    const paymentId = payload?.data?.id ?? new URL(req.url).searchParams.get('data.id');
    if (!paymentId) return new Response('ignored', { status: 200 });

    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const payment = await response.json();
    if (!response.ok) throw new Error(payment.message ?? 'No se pudo consultar el pago');
    const saleId = payment.external_reference;
    const mappedStatus = payment.status === 'approved' ? 'paid' : 'pending';

    await admin.from('payments').upsert({
      sale_id: saleId,
      provider: 'mercado_pago',
      payment_id: String(payment.id),
      status: payment.status,
      amount: payment.transaction_amount,
      payment_method: payment.payment_type_id,
      raw_response: payment,
    }, { onConflict: 'payment_id' });
    const { data: sale } = await admin.from('sales').select('status').eq('id', saleId).single();
    if (sale?.status !== 'cancelled') {
      await admin.from('sales').update({
        mercado_pago_payment_id: String(payment.id),
        mercado_pago_status: payment.status,
        payment_status: mappedStatus,
        status: mappedStatus,
      }).eq('id', saleId);
    }
    return new Response('ok', { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response('error', { status: 500 });
  }
});
