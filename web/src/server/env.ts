export function getRequiredEnv(name: string) {
  const value =
    name === 'APP_URL'
      ? process.env.APP_URL
      : name === 'NEXT_PUBLIC_APP_URL'
        ? process.env.NEXT_PUBLIC_APP_URL
        : name === 'EXPO_PUBLIC_SUPABASE_URL'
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

export function getAppUrl() {
  const appUrl = (process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
  if (!appUrl || appUrl.includes('localhost')) {
    throw new Error('Configura APP_URL o NEXT_PUBLIC_APP_URL con un dominio publicado, no localhost.');
  }
  return appUrl;
}
