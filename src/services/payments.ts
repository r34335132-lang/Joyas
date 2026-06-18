import * as WebBrowser from 'expo-web-browser';

import { supabase } from '@/src/lib/supabase';

export async function createMercadoPagoPreference(saleId: string) {
  const { data, error } = await supabase.functions.invoke('create-mercado-pago-preference', {
    body: { saleId },
  });
  if (error) throw error;
  if (!data?.checkoutUrl) throw new Error('Mercado Pago no devolvió una URL de pago.');
  return data as { checkoutUrl: string; preferenceId: string };
}

export async function openMercadoPagoCheckout(checkoutUrl: string) {
  return WebBrowser.openAuthSessionAsync(checkoutUrl, 'joyeria://payment-result');
}
