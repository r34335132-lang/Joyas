# BD Buenísimo Joyería & Accesorios

App móvil interna para inventario, ventas, cobros, tickets, movimientos de stock, usuarios y reportes. Construida con Expo Router, React Native, TypeScript y Supabase.

## Funcionalidad incluida

- Autenticación persistente con perfiles `admin` y `seller`.
- Dashboard visual con KPIs, ventas recientes y gráficas.
- Catálogo de inventario, búsqueda, filtros, alta, edición, activación y fotografía.
- Detalle de producto con costos restringidos al admin y trazabilidad.
- Ajustes de stock auditados.
- Carrito, descuentos, cinco métodos de pago y venta transaccional.
- Ticket digital imprimible y compartible como PDF.
- Historial y cancelación de ventas con devolución automática de stock.
- Reportes de ventas, utilidad, métodos de pago e inventario valorizado.
- Gestión de usuarios mediante Edge Function, sin cerrar la sesión del admin.
- Preparación de Checkout Pro y webhook de Mercado Pago.

## Configuración

1. Instala dependencias:

```bash
npm install
```

2. Copia `.env.example` a `.env` y agrega URL y anon key de Supabase.

3. Ejecuta `supabase/schema.sql` en el SQL Editor de tu proyecto.

4. Crea el primer usuario desde Supabase Authentication y conviértelo en admin:

```sql
update public.profiles set role = 'admin' where email = 'tu-correo@ejemplo.com';
```

5. Despliega las funciones:

```bash
supabase functions deploy create-staff-user
supabase functions deploy create-mercado-pago-preference
supabase functions deploy mercado-pago-webhook --no-verify-jwt
```

6. Configura secretos de servidor:

```bash
supabase secrets set MERCADO_PAGO_ACCESS_TOKEN=APP_USR_xxx
supabase secrets set APP_PUBLIC_URL=https://tu-dominio.com
```

`MERCADO_PAGO_ACCESS_TOKEN` nunca debe agregarse al `.env` de Expo porque ese archivo se empaca en el cliente.

## Ejecutar

```bash
npm start
npm run android
npm run web
```

## Validación

```bash
npm run typecheck
npm run lint
```

## Notas de Mercado Pago

La app crea primero una venta `pending`, invoca una Edge Function para generar la preferencia y abre Checkout Pro. El webhook consulta el pago directamente a Mercado Pago y actualiza `payments` y `sales`. Para producción conviene agregar validación de la firma `x-signature` y definir URLs públicas reales de retorno.
