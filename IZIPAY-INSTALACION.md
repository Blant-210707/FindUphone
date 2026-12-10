# Integración Izipay para FindUphone

## Qué se añadió
- Carrito básico y formulario de datos del comprador.
- Endpoint Worker `POST /api/payment/create` que calcula el importe desde un catálogo fijo en servidor y solicita `formToken` a Izipay.
- Endpoint `POST /api/payment/ipn` que valida `kr-hash` con la contraseña API REST y actualiza el pedido en D1.
- Endpoint `POST /api/payment/return` que valida el retorno del navegador con la clave HMAC-SHA-256.
- Esquema D1 para guardar pedidos.

## Antes de desplegar
1. **Rota las credenciales de producción expuestas en capturas.** No uses las claves que aparecieron en la conversación.
2. En el Back Office, usa credenciales de TEST para las primeras pruebas. Configura en Cloudflare Workers estos secretos:
   - `IZIPAY_USERNAME`: identificador de usuario API REST de tu tienda.
   - `IZIPAY_PASSWORD`: contraseña API REST de TEST.
   - `IZIPAY_PUBLIC_KEY`: clave pública de TEST.
   - `IZIPAY_HMAC_KEY`: clave HMAC-SHA-256 de TEST.
3. Crea D1: `npx wrangler d1 create finduphone-orders`.
4. Copia el `database_id` que devuelve el comando y descomenta/ajusta el bloque `[[d1_databases]]` en `wrangler.toml`, usando `binding = "DB"`.
5. Aplica el esquema: `npx wrangler d1 execute finduphone-orders --remote --file=./schema.sql`.
6. Configura la IPN en el Back Office, en Configuración → Reglas de notificaciones → URL de notificación al final del pago:
   `https://TU-DOMINIO/api/payment/ipn`
7. Añade los secretos con `npx wrangler secret put NOMBRE_DEL_SECRETO` (uno por cada nombre de arriba), o desde la sección Settings → Variables and Secrets del Worker.
8. Despliega con `npx wrangler deploy`.

## Importante
- El backend rechaza el pago si no hay D1 o faltan secretos.
- Los importes y nombres de productos se calculan en `worker.js`, no se confía en precios enviados por el navegador.
- El catálogo inicial del backend contiene los productos id 1 y 2, con precios S/ 1,500 y S/ 1,900. Si cambias precios o productos en `public/script.js`, actualiza también `CATALOG` en `worker.js`.
- El formulario recoge DNI y datos de facturación. No solicites ni almacenes datos de tarjeta; Izipay los captura en su formulario.
- La confirmación definitiva del pedido debe basarse en el estado IPN `PAID` guardado en D1, no solo en el retorno del navegador.
- Esta integración es una base inicial para pruebas. Antes de aceptar pagos reales, realiza transacciones de prueba aprobadas y rechazadas, revisa las notificaciones IPN en el Back Office y confirma con Izipay que la modalidad de credenciales y endpoint corresponde a tu afiliación.
