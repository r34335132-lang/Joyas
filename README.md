# BD Buenísimo Joyería & Accesorios

App móvil de joyería hecha con Expo, React Native y TypeScript para controlar inventario, movimientos de stock y ventas de BD Buenísimo Joyería & Accesorios.

## Funciones

- Dashboard admin con ventas del dia, total vendido, stock bajo, ultimos movimientos y grafica visual.
- Inventario con alta, edicion, desactivacion, stock, precio, categoria y foto de producto.
- Movimientos de entrada, salida, venta y ajuste manual con historial por producto.
- Ventas con seleccion de producto, cantidad, metodo de pago, total y descuento automatico de stock.
- Datos locales persistentes con `AsyncStorage` y store preparado para reemplazarse por Supabase despues.

## Ejecutar

```bash
npm install
npx expo start
```

## Mercado Pago Checkout Pro

Para producción no uses localhost. Configura un dominio publicado en:

```bash
EXPO_PUBLIC_APP_URL=https://TU-DOMINIO.com
APP_URL=https://TU-DOMINIO.com
MERCADOPAGO_ACCESS_TOKEN=APP_USR_xxx
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
```

Corre en Supabase:

```sql
-- supabase/add-branches.sql
-- supabase/fix-admin-profile-updates.sql
-- supabase/mercado-pago-checkout.sql
```

Rutas creadas:

- `POST /api/mercadopago/create-preference`
- `POST /api/mercadopago/webhook`
- `/pago/exitoso`
- `/pago/error`
- `/pago/pendiente`

## Scripts utiles

```bash
npm run typecheck
npm run lint
```

## Estructura principal

- `app/(tabs)/`: pantallas moviles con navegacion inferior.
- `src/store/jewelry-store.ts`: estado local, persistencia y reglas de stock.
- `src/types/jewelry.ts`: entidades de productos, ventas y movimientos.
- `src/data/mock-jewelry.ts`: datos demo iniciales.
- `src/components/`: UI compartida y formulario de producto.
