# BD Buenísimo Joyería & Accesorios - Web de pagos

Mini web para Vercel. No es la app móvil.

## Rutas

- `/`
- `/pago/exitoso`
- `/pago/error`
- `/pago/pendiente`
- `POST /api/mercadopago/create-preference`
- `POST /api/mercadopago/webhook`

## Variables de entorno en Vercel

```bash
NEXT_PUBLIC_APP_URL=https://joyas-six.vercel.app
APP_URL=https://joyas-six.vercel.app
EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
MERCADOPAGO_ACCESS_TOKEN=APP_USR_xxx
```

## Deploy

Configura `web/` como Root Directory en Vercel.
