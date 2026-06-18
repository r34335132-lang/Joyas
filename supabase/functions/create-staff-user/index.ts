import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { data: authData } = await userClient.auth.getUser();
    if (!authData.user) throw new Error('No autorizado');
    const { data: requester } = await adminClient.from('profiles').select('role,is_active').eq('id', authData.user.id).single();
    if (requester?.role !== 'admin' || !requester.is_active) throw new Error('Solo un administrador puede crear usuarios');

    const { email, password, fullName, phone, role = 'seller' } = await req.json();
    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone, role },
    });
    if (error) throw error;
    const { error: profileError } = await adminClient
      .from('profiles')
      .update({ full_name: fullName, phone: phone || null, role })
      .eq('id', data.user.id);
    if (profileError) throw profileError;
    return new Response(JSON.stringify({ id: data.user.id }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
