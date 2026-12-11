# FindUphone: Izipay, pedidos centrales y panel de administración

## Qué incluye
- El pago Izipay se crea en el Worker y el importe se calcula en el servidor.
- La IPN valida `kr-hash` y actualiza el pedido en D1.
- D1 guarda el pedido y los datos de contacto/facturación del comprador.
- `GET /api/admin/orders` devuelve los pedidos solo con `Authorization: Bearer <ADMIN_TOKEN>`.
- El panel privado se abre en `https://TU-DOMINIO/admin.61056581210707`.
- El historial «Mis compras» de la tienda sigue siendo local al navegador. El panel de administración es el registro central.

## Configuración inicial en Cloudflare

1. Rota las credenciales de Izipay que se expusieron en capturas. No reutilices esos valores.
2. Crea una base D1:
   `npx wrangler d1 create finduphone-orders`
3. Copia el `database_id` devuelto y configura en `wrangler.toml`:

   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "finduphone-orders"
   database_id = "TU_DATABASE_ID"
   ```

4. Para una base nueva, crea las tablas:
   `npx wrangler d1 execute finduphone-orders --remote --file=./schema.sql`

   Si ya tenías creada la tabla `orders` con el esquema anterior, ejecuta UNA SOLA VEZ:
   `npx wrangler d1 execute finduphone-orders --remote --file=./migration_add_customer_details.sql`
   No ejecutes la migración anterior sobre una base nueva creada con el `schema.sql` actualizado.

5. Configura los secretos del Worker (usa credenciales de TEST para las pruebas):
   - `IZIPAY_USERNAME`: usuario/identificador API REST.
   - `IZIPAY_PASSWORD`: contraseña API REST del entorno correspondiente.
   - `IZIPAY_PUBLIC_KEY`: clave pública JavaScript del mismo entorno.
   - `IZIPAY_HMAC_KEY`: clave HMAC-SHA-256 del mismo entorno, para validar el retorno.
   - `ADMIN_TOKEN`: token largo, aleatorio y privado para entrar al panel administrador.

   Puedes crear el token localmente con un generador criptográficamente seguro y cargarlo con:
   `npx wrangler secret put ADMIN_TOKEN`

   Nunca pongas `ADMIN_TOKEN`, contraseñas REST ni HMAC en `public/`, HTML o JavaScript del navegador.

6. En el Back Office Izipay, configura la URL de notificación al final del pago:
   `https://TU-DOMINIO/api/payment/ipn`
7. Despliega:
   `npx wrangler deploy`

## Panel de administración

- URL: `https://TU-DOMINIO/admin.61056581210707`
- Introduce el valor de `ADMIN_TOKEN`.
- Muestra pedidos, estado Izipay, importe, productos, fecha y datos del comprador.
- La API devuelve hasta 50 pedidos por página (máximo 100).
- El token solo se conserva en memoria mientras la página está abierta; al cerrar o recargar, se vuelve a solicitar.

## Seguridad y operación
- No solicites ni almacenes datos de tarjeta. Izipay captura esos datos en su formulario seguro.
- El estado pagado debe provenir de la IPN validada y guardada en D1, no del mensaje de retorno del navegador.
- Los datos de comprador (incluido DNI y dirección) son datos personales: restringe el acceso, usa el panel solo en equipos confiables y define un periodo de conservación.
- Este panel es un primer panel operativo, no un sistema completo de usuarios/roles ni de emisión de comprobantes.
- Antes de aceptar pagos reales, valida con Izipay que las credenciales, URL IPN y modalidad de afiliación son las correctas. Prueba pagos aprobados y rechazados en TEST.

## Catálogo
El catálogo del servidor está definido en `CATALOG` dentro de `worker.js`. Actualiza allí los identificadores, nombres y precios cuando modifiques el catálogo de `public/script.js`; no confíes en los precios enviados por el navegador.
