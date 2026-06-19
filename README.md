# BD Buenísimo Joyería & Accesorios

App móvil de joyería hecha con Expo, React Native y TypeScript para controlar inventario, movimientos, sucursales, ventas y pagos de BD Buenísimo Joyería & Accesorios.

## Ejecutar

```bash
npm install
npx expo start
```

## Mercado Pago Checkout Pro

La app móvil Expo consume el backend publicado en Vercel. Configura en la app móvil:

```bash
EXPO_PUBLIC_APP_URL=https://joyas-six.vercel.app
```

URLs usadas por Mercado Pago:

- Success: `https://joyas-six.vercel.app/pago/exitoso`
- Failure: `https://joyas-six.vercel.app/pago/error`
- Pending: `https://joyas-six.vercel.app/pago/pendiente`
- Webhook: `https://joyas-six.vercel.app/api/mercadopago/webhook`

Secretos necesarios en el hosting/backend:

```bash
APP_URL=https://joyas-six.vercel.app
NEXT_PUBLIC_APP_URL=https://joyas-six.vercel.app
MERCADOPAGO_ACCESS_TOKEN=APP_USR_xxx
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

En Vercel usa `web/` como Root Directory. Esa mini web contiene:

- Landing mínima: `/`
- Retornos: `/pago/exitoso`, `/pago/error`, `/pago/pendiente`
- API: `/api/mercadopago/create-preference`, `/api/mercadopago/webhook`

SQL que debe estar corrido en Supabase:

```sql
-- supabase/add-branches.sql
-- supabase/fix-admin-profile-updates.sql
-- supabase/mercado-pago-checkout.sql
```

## Scripts útiles

```bash
npm run typecheck
npm run lint
```
