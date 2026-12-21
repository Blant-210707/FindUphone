const IZIPAY_API = "https://api.micuentaweb.pe/api-payment/V4/Charge/CreatePayment";
const CATALOG = {
  1: { name: "Motorola Signature 27", price: 6899 },
  2: { name: "Realme P4 Power", price: 1279 },
  3: { name: "Infinix Note 60 Pro", price: 1899 }
};

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const hex = (buffer) => [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, "0")).join("");
async function hmacHex(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
async function verifyHash(form, secret) {
  const answer = form.get("kr-answer");
  const received = form.get("kr-hash");
  if (!answer || !received) return false;
  return safeEqual((await hmacHex(secret, answer)).toLowerCase(), received.toLowerCase());
}
function validCustomer(c) {
  const required = ["firstName","lastName","email","phoneNumber","identityCode","address","city","state","zipCode"];
  return c && required.every(k => typeof c[k] === "string" && c[k].trim().length > 0 && c[k].length <= 140)
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)
    && /^[0-9]{8,12}$/.test(c.identityCode);
}

const REVIEW_PRODUCTS = { 1: "Motorola Signature 27", 2: "Realme P4 Power", 3: "Infinix Note 60 Pro" };
const REVIEW_MAX_IMAGE = 2 * 1024 * 1024;
function cleanText(value, max) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
async function listReviews(request, env) {
  if (!env.DB) return json({ error: "Base de datos no disponible." }, 503);
  const productId = Number(new URL(request.url).searchParams.get("productId"));
  if (!REVIEW_PRODUCTS[productId]) return json({ error: "Producto no válido." }, 400);
  const rows = await env.DB.prepare("SELECT id, product_id, name, avatar_key, rating, comment, created_at FROM reviews WHERE product_id = ? AND status = 'APPROVED' ORDER BY created_at DESC LIMIT 100").bind(productId).all();
  const summary = await env.DB.prepare("SELECT COUNT(*) AS count, AVG(rating) AS average FROM reviews WHERE product_id = ? AND status = 'APPROVED'").bind(productId).first();
  const reviews = (rows.results || []).map(r => ({ id:r.id, productId:r.product_id, name:r.name, avatarUrl:r.avatar_key ? `/api/reviews/avatar/${encodeURIComponent(r.avatar_key)}` : "", rating:r.rating, comment:r.comment, createdAt:r.created_at }));
  return json({ reviews, count:Number(summary?.count || 0), average: summary?.count ? Math.round(Number(summary.average)*10)/10 : 5 });
}
async function createReview(request, env) {
  if (!env.DB) return json({ error: "Base de datos no disponible." }, 503);
  const body = await request.json().catch(() => null);
  if (!body || body.website) return json({ error: "Solicitud no válida." }, 400);
  const productId = Number(body.productId), name = cleanText(body.name, 50), email = cleanText(body.email, 120).toLowerCase();
  const comment = cleanText(body.comment, 1200), rating = Number(body.rating);
  if (!REVIEW_PRODUCTS[productId] || name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 3) return json({ error: "Completa correctamente todos los campos." }, 400);
  let avatarKey = null;
  if (body.avatar) {
    if (!env.REVIEW_MEDIA) return json({ error: "Las fotos aún no están habilitadas. Puedes enviar tu reseña sin foto." }, 503);
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.avatar);
    if (!match) return json({ error: "La foto debe ser JPG, PNG o WEBP." }, 400);
    const binary = atob(match[2]);
    if (binary.length > REVIEW_MAX_IMAGE) return json({ error: "La foto supera el límite de 2 MB." }, 400);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    avatarKey = `${crypto.randomUUID()}.${match[1]}`;
    await env.REVIEW_MEDIA.put(avatarKey, bytes, { httpMetadata: { contentType: `image/${match[1]}` } });
  }
  await env.DB.prepare("INSERT INTO reviews (product_id,name,email,avatar_key,rating,comment,status) VALUES (?,?,?,?,?,?,'PENDING')")
    .bind(productId,name,email,avatarKey,rating,comment).run();
  return json({ message: "Tu reseña fue enviada y aparecerá cuando sea aprobada." }, 201);
}
async function getReviewAvatar(key, env) {
  if (!env.REVIEW_MEDIA || !/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp)$/i.test(key)) return new Response("Not found", {status:404});
  const obj = await env.REVIEW_MEDIA.get(key);
  if (!obj) return new Response("Not found", {status:404});
  const headers = new Headers(); obj.writeHttpMetadata(headers); headers.set("Cache-Control","public, max-age=86400"); headers.set("X-Content-Type-Options","nosniff");
  return new Response(obj.body,{headers});
}
async function adminReviews(request, env) {
  if (!env.ADMIN_TOKEN) return json({error:"Falta configurar ADMIN_TOKEN."},503);
  const auth=request.headers.get("Authorization")||"", supplied=auth.startsWith("Bearer ")?auth.slice(7):"";
  if(!safeEqual(supplied,env.ADMIN_TOKEN)) return json({error:"No autorizado."},401);
  if(!env.DB) return json({error:"Base de datos no disponible."},503);
  if(request.method==="GET") {
    const rows=await env.DB.prepare("SELECT id,product_id,name,email,avatar_key,rating,comment,status,created_at FROM reviews ORDER BY created_at DESC LIMIT 300").all();
    return json({reviews:(rows.results||[]).map(r=>({...r,avatarUrl:r.avatar_key?`/api/reviews/avatar/${encodeURIComponent(r.avatar_key)}`:""}))});
  }
  const body=await request.json().catch(()=>null), id=Number(body?.id), status=body?.status;
  if(!Number.isInteger(id)||id<1||!['APPROVED','REJECTED','DELETE'].includes(status)) return json({error:"Acción no válida."},400);
  const row=await env.DB.prepare("SELECT avatar_key FROM reviews WHERE id=?").bind(id).first();
  if(!row) return json({error:"Reseña no encontrada."},404);
  if(status==='DELETE') { await env.DB.prepare("DELETE FROM reviews WHERE id=?").bind(id).run(); if(row.avatar_key&&env.REVIEW_MEDIA) await env.REVIEW_MEDIA.delete(row.avatar_key); }
  else await env.DB.prepare("UPDATE reviews SET status=? WHERE id=?").bind(status,id).run();
  return json({ok:true});
}

async function createPayment(request, env) {
  if (!env.IZIPAY_USERNAME || !env.IZIPAY_PASSWORD || !env.IZIPAY_PUBLIC_KEY) {
    return json({ error: "Faltan secretos de Izipay en Cloudflare Workers." }, 503);
  }
  if (!env.DB) return json({ error: "Falta configurar la base de datos D1 para registrar pedidos." }, 503);
  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.items) || !validCustomer(body.customer)) return json({ error: "Revisa los productos y los datos del comprador." }, 400);

  const normalized = [];
  let total = 0;
  for (const item of body.items) {
    const product = CATALOG[Number(item.id)];
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return json({ error: "El carrito contiene un producto o cantidad no válida." }, 400);
    normalized.push({ id: Number(item.id), name: product.name, quantity, unitPrice: product.price });
    total += product.price * quantity;
  }
  if (!total || total > 200000) return json({ error: "El total del pedido no es válido." }, 400);

  const orderId = `FU-${crypto.randomUUID()}`;
  const c = body.customer;
  await env.DB.prepare(`INSERT INTO orders
    (order_id, status, amount_pennies, currency, customer_email, customer_first_name, customer_last_name,
     customer_phone, customer_identity_code, customer_address, customer_city, customer_state, customer_zip_code,
     items_json, created_at)
    VALUES (?, 'PENDING', ?, 'PEN', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`)
    .bind(orderId, total * 100, c.email.trim(), c.firstName.trim(), c.lastName.trim(), c.phoneNumber.trim(),
      c.identityCode.trim(), c.address.trim(), c.city.trim(), c.state.trim(), c.zipCode.trim(), JSON.stringify(normalized)).run();

  const payload = {
    amount: total * 100,
    currency: "PEN",
    orderId,
    customer: {
      email: c.email.trim(),
      billingDetails: {
        firstName: c.firstName.trim(), lastName: c.lastName.trim(),
        phoneNumber: c.phoneNumber.trim(), identityType: "DNI",
        identityCode: c.identityCode.trim(), address: c.address.trim(),
        country: "PE", city: c.city.trim(), state: c.state.trim(),
        zipCode: c.zipCode.trim()
      }
    }
  };
  const authorization = "Basic " + btoa(`${env.IZIPAY_USERNAME}:${env.IZIPAY_PASSWORD}`);
  const gatewayResponse = await fetch(IZIPAY_API, {
    method: "POST",
    headers: { "Authorization": authorization, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await gatewayResponse.json().catch(() => ({}));
  if (!gatewayResponse.ok || result.status !== "SUCCESS" || !result.answer?.formToken) {
    await env.DB.prepare("UPDATE orders SET status = 'TOKEN_ERROR' WHERE order_id = ?").bind(orderId).run();
    console.error("Izipay CreatePayment failed", result.status, result.answer?.errorCode, result.answer?.errorMessage);
    return json({ error: "Izipay no pudo generar el formulario. Verifica tus credenciales de prueba y la afiliación." }, 502);
  }
  return json({ orderId, formToken: result.answer.formToken, publicKey: env.IZIPAY_PUBLIC_KEY });
}
async function handleIpn(request, env) {
  if (!env.IZIPAY_PASSWORD || !env.DB) return new Response("Configuration error", { status: 503 });
  const form = await request.formData();
  if (!await verifyHash(form, env.IZIPAY_PASSWORD)) return new Response("Invalid signature", { status: 400 });
  let answer;
  try { answer = JSON.parse(form.get("kr-answer")); } catch { return new Response("Invalid answer", { status: 400 }); }
  const orderId = answer?.orderDetails?.orderId;
  const status = answer?.orderStatus;
  const transaction = answer?.transactions?.[0];
  if (!orderId || !["PAID", "UNPAID"].includes(status)) return new Response("Invalid payment data", { status: 400 });
  await env.DB.prepare("UPDATE orders SET status = ?, transaction_uuid = ?, updated_at = datetime('now') WHERE order_id = ?")
    .bind(status, transaction?.uuid || null, orderId).run();
  return new Response("OK", { status: 200 });
}
async function handleReturn(request, env) {
  if (!env.IZIPAY_HMAC_KEY) return Response.redirect(new URL("/?pago=pendiente", request.url), 303);
  const form = await request.formData();
  const valid = await verifyHash(form, env.IZIPAY_HMAC_KEY);
  let orderId = "";
  if (valid) {
    try {
      const answer = JSON.parse(form.get("kr-answer"));
      orderId = typeof answer?.orderDetails?.orderId === "string" ? answer.orderDetails.orderId : "";
    } catch {}
  }
  const destination = new URL(orderId ? "/?pago=retorno" : "/?pago=pendiente", request.url);
  if (orderId) destination.searchParams.set("pedido", orderId);
  return Response.redirect(destination, 303);
}

async function handleAdminOrders(request, env) {
  if (!env.ADMIN_TOKEN) return json({ error: "Falta configurar ADMIN_TOKEN en Cloudflare Workers." }, 503);
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!safeEqual(supplied, env.ADMIN_TOKEN)) return json({ error: "No autorizado." }, 401);
  if (!env.DB) return json({ error: "Base de datos no disponible." }, 503);
  const url = new URL(request.url);
  const limit = Math.min(100, Math.max(1, Number.parseInt(url.searchParams.get("limit") || "50", 10) || 50));
  const offset = Math.max(0, Number.parseInt(url.searchParams.get("offset") || "0", 10) || 0);
  const requestedStatus = (url.searchParams.get("status") || "ALL").toUpperCase();
  const allowedStatuses = ["ALL", "PAID", "PENDING", "UNPAID"];
  const statusFilter = allowedStatuses.includes(requestedStatus) ? requestedStatus : "ALL";
  const where = statusFilter === "ALL" ? "" : " WHERE status = ?";
  const query = `SELECT order_id, status, amount_pennies, currency, customer_email,
    customer_first_name, customer_last_name, customer_phone, customer_identity_code, customer_address,
    customer_city, customer_state, customer_zip_code, items_json, transaction_uuid, created_at, updated_at
    FROM orders${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  const result = statusFilter === "ALL"
    ? await env.DB.prepare(query).bind(limit, offset).all()
    : await env.DB.prepare(query).bind(statusFilter, limit, offset).all();
  const filteredCount = statusFilter === "ALL"
    ? await env.DB.prepare("SELECT COUNT(*) AS total FROM orders").first()
    : await env.DB.prepare("SELECT COUNT(*) AS total FROM orders WHERE status = ?").bind(statusFilter).first();
  const summary = await env.DB.prepare(`SELECT COUNT(*) AS total,
    SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paid_count,
    SUM(CASE WHEN status = 'PAID' THEN amount_pennies ELSE 0 END) AS paid_amount_pennies
    FROM orders`).first();
  const orders = (result.results || []).map(row => {
    let items = [];
    try { items = JSON.parse(row.items_json || "[]"); } catch {}
    return {
      orderId: row.order_id, status: row.status,
      amount: Number(row.amount_pennies || 0) / 100, currency: row.currency,
      customer: {
        firstName: row.customer_first_name || "", lastName: row.customer_last_name || "",
        email: row.customer_email || "", phone: row.customer_phone || "",
        identityCode: row.customer_identity_code || "", address: row.customer_address || "",
        city: row.customer_city || "", state: row.customer_state || "", zipCode: row.customer_zip_code || ""
      },
      items, transactionUuid: row.transaction_uuid || "", createdAt: row.created_at, updatedAt: row.updated_at
    };
  });
  return json({ orders, total: Number(filteredCount?.total || 0), summary: {
    paidCount: Number(summary?.paid_count || 0),
    paidAmount: Number(summary?.paid_amount_pennies || 0) / 100
  }, limit, offset });
}

async function getOrderStatus(request, env) {
  if (!env.DB) return json({ error: "Base de datos no disponible." }, 503);
  const orderId = new URL(request.url).searchParams.get("orderId") || "";
  if (!/^FU-[a-f0-9-]{20,}$/i.test(orderId)) return json({ error: "Pedido no válido." }, 400);
  const row = await env.DB.prepare("SELECT order_id, status, amount_pennies, currency, items_json, created_at FROM orders WHERE order_id = ? LIMIT 1").bind(orderId).first();
  if (!row) return json({ error: "Pedido no encontrado." }, 404);
  let items = [];
  try { items = JSON.parse(row.items_json || "[]"); } catch {}
  return json({ orderId: row.order_id, status: row.status, amount: Number(row.amount_pennies || 0) / 100, currency: row.currency, items, createdAt: row.created_at });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/api/payment/create") return createPayment(request, env);
    if (request.method === "POST" && url.pathname === "/api/payment/ipn") return handleIpn(request, env);
    if (request.method === "POST" && url.pathname === "/api/payment/return") return handleReturn(request, env);
    if (request.method === "GET" && url.pathname === "/api/orders/status") return getOrderStatus(request, env);
    if (request.method === "GET" && url.pathname === "/api/admin/orders") return handleAdminOrders(request, env);
    if (request.method === "GET" && url.pathname === "/api/reviews") return listReviews(request, env);
    if (request.method === "POST" && url.pathname === "/api/reviews") return createReview(request, env);
    if (url.pathname.startsWith("/api/reviews/avatar/")) return getReviewAvatar(decodeURIComponent(url.pathname.split("/").pop()), env);
    if (url.pathname === "/api/admin/reviews" && (request.method === "GET" || request.method === "POST")) return adminReviews(request, env);
    if (url.pathname === "/admin.61056581210707") return env.ASSETS.fetch(new URL("/admin.html", request.url));
    return env.ASSETS.fetch(request);
  }
};
