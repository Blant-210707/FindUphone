# FindUphone

Tienda estática servida mediante Cloudflare Workers, con pagos Izipay y pedidos centralizados en Cloudflare D1.

Consulta `IZIPAY-INSTALACION.md` para configurar D1, los secretos de Izipay, la IPN y el panel privado de administración.

## Sistema de reseñas

1. Ejecuta la migración en la misma base D1: `npx wrangler d1 execute finduphone-orders --remote --file=./reviews-schema.sql`.
2. Crea el bucket de fotos: `npx wrangler r2 bucket create finduphone-review-media` (el binding `REVIEW_MEDIA` ya está declarado en `wrangler.toml`). Si no activas R2, las reseñas sin foto siguen funcionando.
3. Despliega de nuevo: `npx wrangler deploy`.
4. En `/admin.61056581210707`, entra con tu `ADMIN_TOKEN` y pulsa **Ver reseñas** para aprobarlas o rechazarlas.

Las reseñas empiezan con promedio visual de 5.0 cuando aún no hay opiniones aprobadas. Después se muestra el promedio real de las reseñas aprobadas. Nombre, correo y foto opcional se recuerdan localmente en el navegador; el correo no se publica. Las reseñas quedan pendientes de aprobación antes de mostrarse.
