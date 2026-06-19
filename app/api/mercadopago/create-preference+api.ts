import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type PreferenceResponse = {
  init_point?: string;
  sandbox_init_point?: string;
  id?: string;
};

function getEnv(name: string) {
  const value =
    name === 'EXPO_PUBLIC_SUPABASE_URL'
      ? process.env.EXPO_PUBLIC_SUPABASE_URL
      : name === 'EXPO_PUBLIC_SUPABASE_ANON_KEY'
        ? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
        : name === 'SUPABASE_SERVICE_ROLE_KEY'
          ? process.env.SUPABASE_SERVICE_ROLE_KEY
          : name === 'MERCADOPAGO_ACCESS_TOKEN'
            ? process.env.MERCADOPAGO_ACCESS_TOKEN
            : undefined;
  if (!value) throw new Error(`Falta variable ${name}`);
  return value;
}

function getAppUrl() {
  return (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
}

export function OPTIONS() {
  return new Response(null, { headers: corsHeaders });
}

export async function POST(request: Request) {
  try {
    const appUrl = getAppUrl();
    if (!appUrl || appUrl.includes('localhost')) {
      throw new Error('Configura APP_URL o NEXT_PUBLIC_APP_URL con un dominio publicado, no localhost.');
    }

    const supabaseUrl = getEnv('EXPO_PUBLIC_SUPABASE_URL');
    const anonKey = getEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY');
    const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
    const mercadoPagoToken = getEnv('MERCADOPAGO_ACCESS_TOKEN');
    const authHeader = request.headers.get('Authorization') ?? '';

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) throw new Error('No autorizado');

    const body = await request.json();
    const productId = String(body.product_id ?? '');
    const branchId = String(body.branch_id ?? '');
    const quantity = Math.max(1, Number(body.quantity ?? 1));

    if (!productId || !branchId) throw new Error('Producto y sucursal son obligatorios');

    const { data: product, error: productError } = await adminClient
      .from('products')
      .select('id,name,sale_price,branch_id,is_active,stock_quantity')
      .eq('id', productId)
      .eq('branch_id', branchId)
      .eq('is_active', true)
      .single();

    if (productError || !product) throw new Error('Producto no disponible');
    if (Number(product.stock_quantity) < quantity) throw new Error('Stock insuficiente');

    const { data: saleId, error: saleError } = await userClient.rpc('create_sale_with_items', {
      p_user_id: authData.user.id,
      p_branch_id: branchId,
      p_customer_name: '',
      p_discount: 0,
      p_payment_method: 'mercado_pago',
      p_payment_status: 'pending',
      p_items: [{ product_id: productId, quantity, unit_price: Number(product.sale_price) }],
    });

    if (saleError || !saleId) throw saleError ?? new Error('No se pudo crear la venta');

    const { data: sale, error: saleFetchError } = await adminClient
      .from('sales')
      .select('id,total')
      .eq('id', saleId)
      .single();

    if (saleFetchError || !sale) throw saleFetchError ?? new Error('No se pudo leer la venta');

    const preferencePayload = {
      items: [
        {
          id: product.id,
          title: product.name,
          quantity,
          currency_id: 'MXN',
          unit_price: Number(product.sale_price),
        },
      ],
      external_reference: sale.id,
      back_urls: {
        success: `${appUrl}/pago/exitoso`,
        failure: `${appUrl}/pago/error`,
        pending: `${appUrl}/pago/pendiente`,
      },
      notification_url: `${appUrl}/api/mercadopago/webhook`,
      auto_return: 'approved',
      metadata: {
        sale_id: sale.id,
        branch_id: branchId,
        user_id: authData.user.id,
      },
    };

    const preferenceResponse = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mercadoPagoToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(preferencePayload),
    });

    const preference = (await preferenceResponse.json()) as PreferenceResponse & { message?: string };
    if (!preferenceResponse.ok) {
      console.error('[mercadopago:create-preference] error', preference);
      throw new Error(preference.message || 'No se pudo crear preferencia de Mercado Pago');
    }

    return Response.json(
      {
        sale_id: sale.id,
        total: Number(sale.total),
        init_point: preference.init_point,
        sandbox_init_point: preference.sandbox_init_point,
        preference_id: preference.id,
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    console.error('[mercadopago:create-preference]', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Error desconocido' },
      { status: 400, headers: corsHeaders },
    );
  }
}
