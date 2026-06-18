import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const accessToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN')!;
    const appUrl = Deno.env.get('APP_PUBLIC_URL') ?? 'https://example.com';
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const admin = createClient(supabaseUrl, serviceKey);
    const { data: authData } = await userClient.auth.getUser();
    if (!authData.user) throw new Error('No autorizado');

    const { saleId } = await req.json();
    const { data: sale, error } = await admin
      .from('sales')
      .select('*, sale_items(quantity,unit_price,product:products(name))')
      .eq('id', saleId)
      .single();
    if (error) throw error;
    if (sale.user_id !== authData.user.id) {
      const { data: profile } = await admin.from('profiles').select('role').eq('id', authData.user.id).single();
      if (profile?.role !== 'admin') throw new Error('No autorizado para cobrar esta venta');
    }

    const mpResponse = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: sale.sale_items.map((item: any) => ({
          title: item.product.name,
          quantity: item.quantity,
          unit_price: Number(item.unit_price),
          currency_id: 'MXN',
        })),
        external_reference: sale.id,
        notification_url: `${supabaseUrl}/functions/v1/mercado-pago-webhook`,
        back_urls: {
          success: `${appUrl}/payment/success`,
          pending: `${appUrl}/payment/pending`,
          failure: `${appUrl}/payment/failure`,
        },
        auto_return: 'approved',
      }),
    });
    const preference = await mpResponse.json();
    if (!mpResponse.ok) throw new Error(preference.message ?? 'Mercado Pago rechazó la preferencia');

    await admin.from('payments').insert({
      sale_id: sale.id,
      provider: 'mercado_pago',
      payment_id: preference.id,
      status: 'pending',
      amount: sale.total,
      payment_method: 'mercado_pago',
      raw_response: preference,
    });
    return new Response(JSON.stringify({
      preferenceId: preference.id,
      checkoutUrl: preference.init_point,
    }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
