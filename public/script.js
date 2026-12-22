// AGREGA O MODIFICA LOS CELULARES EN ESTE ARREGLO.
// offer: true muestra el producto en Ofertas. Puedes agregar todos los que quieras.
// image debe ser la ruta de una sola imagen, por ejemplo: "images/phone.jpg".
const products = [
  {
    id: 1,
    name: "Motorola Signature 27",
    brand: "MOTOROLA",
    ram: "12 GB",
    rom: "512 GB",
    price: 6899,
    image: "images/adri.png",
    detailPage: "",
    offer: false,
    colors: "",
    camera: "",
    battery: "",
    description: ""
  },
  {
    id: 2,
    name: "Realme P4 Power",
    brand: "REALME",
    ram: "12 GB",
    rom: "256 GB",
    price: 1279,
    image: "images/realme-p4-power.png",
    detailPage: "realme-p4-power.html",
    offer: false,
    colors: "",
    camera: "",
    battery: "",
    description: ""
  },
  {
    id: 3,
    name: "Infinix Note 60 Pro",
    brand: "INFINIX",
    ram: "8 GB",
    rom: "256 GB",
    price: 1899,
    image: "images/infinix-note-60-pro.png",
    detailPage: "infinix-note-60-pro.html",
    offer: false,
    colors: "Orange, Black, Blue, Silver",
    camera: "50MP",
    battery: "6000mAh",
    description: "Lo más nuevo y futurista de la gama media. Camara ultra HD + Pantalla trasera LED"
  }
];
const STORE_WHATSAPP = "51914015379";
let currentFilter = "Todos", featuredPage = 0;
let cart = JSON.parse(localStorage.getItem("finduphone_cart") || "[]");
let purchases = JSON.parse(localStorage.getItem("finduphone_purchases") || "[]");
let pendingOrders = JSON.parse(localStorage.getItem("finduphone_pending_orders") || "[]");
const catalogGrid=document.querySelector("#catalogGrid"), featuredGrid=document.querySelector("#featuredGrid"), searchInput=document.querySelector("#searchInput"), emptyState=document.querySelector("#emptyState");
const PER_PAGE=10;
function money(n){return "S/ "+Number(n||0).toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2});}
function whatsappUrl(message){return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function productCard(p){
 const price=p.offer&&p.offerPrice?`<div class="price"><del>${money(p.oldPrice)}</del> ${money(p.offerPrice)}</div>`:`<div class="price">${money(p.price)}</div>`;
 const hasInfinixColors=p.id===3;
 const image=p.image?`<img class="product-image" data-card-product-image="${p.id}" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`:`<span class="product-emoji">📱</span>`;
 const swatches=hasInfinixColors?`<div class="product-color-swatches" role="group" aria-label="Seleccionar color de ${escapeHtml(p.name)}"><button class="product-color-arrow" type="button" data-color-step="-1" data-product-color="${p.id}" aria-label="Color anterior">‹</button>${[
  ["F18646","#F18646","Naranja"],["2D519C","#2D519C","Azul"],["9D9996","#9D9996","Gris"],["5F4C43","#5F4C43","Marrón"],["DFDFDF","#DFDFDF","Blanco"],["242627","#242627","Negro"]
 ].map(([code,hex,label],i)=>`<button class="product-color-dot ${i===0?"is-selected":""}" type="button" data-product-color="${p.id}" data-color-code="${code}" data-color-label="${label}" aria-label="${label}" aria-pressed="${i===0}"><span style="--swatch-color:${hex}"></span></button>`).join("")}<button class="product-color-arrow" type="button" data-color-step="1" data-product-color="${p.id}" aria-label="Color siguiente">›</button></div>`:"";
 return `<article class="product-card" data-product="${p.id}" tabindex="0" role="button" aria-label="Ver detalles de ${escapeHtml(p.name)}"><div class="product-visual">${image}${p.offer?'<span class="product-tag">Oferta</span>':''}</div><div class="product-info"><small class="product-brand">${escapeHtml(p.brand)}</small><h3>${escapeHtml(p.name)}</h3><div class="specs">${escapeHtml((p.ram||"")+" RAM · "+(p.rom||"")+" ROM")}</div>${price}<div class="review-product-stars" data-review-card="${p.id}">★★★★★ <small>5.0 · 0 reseñas</small></div>${swatches}<button class="add-cart-btn" type="button" data-add-cart="${p.id}">Añadir al carrito</button><a class="wa-product" target="_blank" rel="noopener" href="${whatsappUrl(`Hola, estoy interesado/a en ${p.name}. ¿Está disponible?`)}">Consultar por WhatsApp</a></div></article>`;
}
function render(){
 const offers=products.filter(p=>p.offer), pages=Math.max(1,Math.ceil(offers.length/PER_PAGE)); featuredPage=Math.min(featuredPage,pages-1);
 featuredGrid.innerHTML=offers.slice(featuredPage*PER_PAGE,(featuredPage+1)*PER_PAGE).map(productCard).join("");
 const pagination=document.getElementById("featuredPagination");pagination.hidden=offers.length<=PER_PAGE;
 document.getElementById("featuredPageLabel").textContent=`${featuredPage+1} / ${pages}`;
 document.getElementById("featuredPrev").disabled=featuredPage===0;document.getElementById("featuredNext").disabled=featuredPage>=pages-1;
 const query=searchInput.value.trim().toLowerCase();const shown=products.filter(p=>(currentFilter==="Todos"||p.brand===currentFilter)&&(`${p.name} ${p.brand} ${p.ram||""} ${p.rom||""}`.toLowerCase().includes(query)));
 catalogGrid.innerHTML=shown.map(productCard).join("");emptyState.hidden=shown.length>0;
 renderFilters();bindCards();document.querySelectorAll("[data-review-card]").forEach(async el=>{const d=await window.FindUphoneReviews?.summary(Number(el.dataset.reviewCard));if(d)el.innerHTML=`★★★★★ <small>${d.average.toFixed(1)} · ${d.count} reseñas</small>`;});
 const featured=offers[0];const hero=document.getElementById("heroProduct");hero.innerHTML="";if(featured){hero.innerHTML=`<button class="hero-offer" type="button" data-product="${featured.id}" aria-label="Ver oferta de ${escapeHtml(featured.name)}">${featured.image?`<img class="hero-featured-image" src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.name)}">`:`<span class="hero-phone-placeholder">📱</span>`}<span class="hero-offer-label"><small>EN OFERTA</small><strong>${escapeHtml(featured.name)}</strong><b>${money(featured.offerPrice||featured.price)}</b></span></button>`;}
}
function renderFilters(){const filters=document.getElementById("filters"),brands=[...new Set(products.map(p=>p.brand).filter(Boolean))];filters.innerHTML=`<button class="filter ${currentFilter==="Todos"?"active":""}" data-filter="Todos">Todas las marcas</button>`+brands.map(b=>`<button class="filter ${currentFilter===b?"active":""}" data-filter="${escapeHtml(b)}">${escapeHtml(b)}</button>`).join("");filters.querySelectorAll("button").forEach(b=>b.onclick=()=>{currentFilter=b.dataset.filter;render();});}
function bindCards(){
 document.querySelectorAll("[data-color-step]").forEach(arrow=>{arrow.onclick=e=>{
  e.preventDefault();e.stopPropagation();
  const group=arrow.closest(".product-color-swatches");
  const dots=[...(group?.querySelectorAll(".product-color-dot")||[])];
  if(!dots.length)return;
  const current=Math.max(0,dots.findIndex(dot=>dot.classList.contains("is-selected")));
  const step=Number(arrow.dataset.colorStep)||1;
  dots[(current+step+dots.length)%dots.length].click();
 };});
 document.querySelectorAll("[data-add-cart]").forEach(btn=>{btn.onclick=e=>{e.stopPropagation();addToCart(btn.dataset.addCart);};});
 document.querySelectorAll("[data-product-color]").forEach(btn=>{btn.onclick=e=>{
  e.preventDefault();e.stopPropagation();
  const card=btn.closest(".product-card"),img=card?.querySelector(`[data-card-product-image="${btn.dataset.productColor}"]`);
  if(!img)return;
  const nextSrc=`images/infinix/note60pro/${btn.dataset.colorCode}.png`;
  if(img.getAttribute("src")!==nextSrc){
   img.classList.add("color-image-fading");
   window.setTimeout(()=>{img.onload=()=>img.classList.remove("color-image-fading");img.onerror=()=>{img.src="images/infinix-note-60-pro.png";img.classList.remove("color-image-fading");};img.src=nextSrc;},140);
  }
  card.querySelectorAll("[data-product-color]").forEach(dot=>{const active=dot===btn;dot.classList.toggle("is-selected",active);dot.setAttribute("aria-pressed",String(active));});
 };});
 document.querySelectorAll("[data-product]").forEach(card=>{const open=()=>{const p=products.find(x=>x.id===Number(card.dataset.product));if(p&&p.detailPage){window.location.href=p.detailPage;}else if(p){showDetails(p.id);}};card.onclick=e=>{if(e.target.closest("a,button"))return;open();};card.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){if(e.target!==card)return;e.preventDefault();open();}};});
}
function showDetails(id){const p=products.find(x=>x.id===id);if(!p)return;const panel=document.getElementById("productDetails");document.querySelector("main").hidden=true;document.querySelector("footer").hidden=true;document.querySelector(".floating-whatsapp").hidden=true;panel.hidden=false;panel.innerHTML=`<button class="details-close" type="button" id="detailsClose">← Volver al catálogo</button><div class="details-layout"><div class="details-image">${p.image?`<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`:'📱'}</div><div><small class="product-brand">${escapeHtml(p.brand)}</small><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.description||"")}</p><div class="details-price">${money(p.offer?p.offerPrice:p.price)}</div><dl><dt>RAM</dt><dd>${escapeHtml(p.ram||"No especificada")}</dd><dt>Almacenamiento</dt><dd>${escapeHtml(p.rom||"No especificado")}</dd><dt>Colores</dt><dd>${escapeHtml(p.colors||"Consultar disponibilidad")}</dd><dt>Cámara</dt><dd>${escapeHtml(p.camera||"No especificada")}</dd><dt>Batería</dt><dd>${escapeHtml(p.battery||"No especificada")}</dd></dl><a class="btn btn-cyan" target="_blank" rel="noopener" href="${whatsappUrl(`Hola, quiero consultar por ${p.name}.`)}">Consultar por WhatsApp</a></div></div>`;const reviewSection=window.FindUphoneReviews?.createSection(id);if(reviewSection)panel.append(reviewSection);panel.scrollIntoView({behavior:"smooth"});document.getElementById("detailsClose").onclick=()=>{panel.hidden=true;document.querySelector("main").hidden=false;document.querySelector("footer").hidden=false;document.querySelector(".floating-whatsapp").hidden=false;document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});};}

function saveCart(){localStorage.setItem("finduphone_cart",JSON.stringify(cart));updateCartCount();}
function updateCartCount(){const el=document.getElementById("cartCount");if(el)el.textContent=cart.reduce((n,x)=>n+x.quantity,0);const bought=document.getElementById("purchasesCount");if(bought)bought.textContent=purchases.length;}
function savePurchases(){localStorage.setItem("finduphone_purchases",JSON.stringify(purchases));updateCartCount();}
function savePendingOrders(){localStorage.setItem("finduphone_pending_orders",JSON.stringify(pendingOrders));}
function renderPurchases(){
 const box=document.getElementById("purchasesContents");if(!box)return;
 if(!purchases.length){box.innerHTML='<p class="cart-empty">Todavía no tienes compras confirmadas.</p>';return;}
 box.innerHTML=[...purchases].reverse().map(order=>{
  const items=(order.items||[]).map(item=>`<div class="purchase-item"><span>${escapeHtml(item.name)} × ${Number(item.quantity)||1}</span><strong>${money((Number(item.unitPrice)||0)*(Number(item.quantity)||1))}</strong></div>`).join("");
  return `<article class="purchase-card"><div class="purchase-card-head"><strong>Pedido ${escapeHtml(order.orderId)}</strong><span class="purchase-status">PAGADO</span></div>${items}<div class="purchase-meta">Total: ${money(order.amount)} · ${escapeHtml(order.date||"")}</div></article>`;
 }).join("");
}
let modalScrollY=0;
function lockModalBackground(){
 if(document.body.classList.contains("modal-scroll-locked"))return;
 modalScrollY=window.scrollY||window.pageYOffset||0;
 document.body.style.top=`-${modalScrollY}px`;
 document.body.classList.add("modal-scroll-locked","checkout-open");
}
function unlockModalBackground(){
 if(!document.body.classList.contains("modal-scroll-locked"))return;
 document.body.classList.remove("modal-scroll-locked","checkout-open");
 document.body.style.top="";
 window.scrollTo(0,modalScrollY);
}
// Evita que los gestos táctiles se propaguen a la página cuando un modal está abierto.
document.addEventListener("touchmove",e=>{
 const active=document.querySelector(".checkout-modal:not([hidden]),.purchases-modal:not([hidden])");
 if(!active)return;
 const panel=e.target.closest(".checkout-panel,.purchases-panel");
 if(!panel)e.preventDefault();
},{passive:false});

async function openPurchases(){document.getElementById("purchasesModal").hidden=false;lockModalBackground();await refreshPendingPurchases();renderPurchases();}
async function refreshPendingPurchases(){
 for(const orderId of [...pendingOrders]){
  try{const r=await fetch(`/api/orders/status?orderId=${encodeURIComponent(orderId)}`,{cache:"no-store"});if(!r.ok)continue;const data=await r.json();if(data.status==="PAID")applyPaidOrder(data);else if(data.status==="UNPAID"){pendingOrders=pendingOrders.filter(x=>x!==orderId);savePendingOrders();}}
  catch{}
 }
}
function closePurchases(){document.getElementById("purchasesModal").hidden=true;unlockModalBackground();}
function applyPaidOrder(order){
 if(purchases.some(x=>x.orderId===order.orderId))return;
 const bought=(order.items||[]).map(x=>({id:Number(x.id),name:x.name,quantity:Number(x.quantity)||1,unitPrice:Number(x.unitPrice)||0}));
 for(const item of bought){const inCart=cart.find(x=>x.id===item.id);if(inCart){inCart.quantity=Math.max(0,inCart.quantity-item.quantity);}}
 cart=cart.filter(x=>x.quantity>0);saveCart();
 purchases.push({orderId:order.orderId,items:bought,amount:Number(order.amount)||0,date:new Date().toLocaleString("es-PE")});savePurchases();pendingOrders=pendingOrders.filter(x=>x!==order.orderId);savePendingOrders();
}
async function verifyReturnedOrder(orderId){
 const status=document.getElementById("checkoutStatus");let attempts=0;
 while(attempts<30){
  attempts++;
  try{const r=await fetch(`/api/orders/status?orderId=${encodeURIComponent(orderId)}`,{cache:"no-store"});const data=await r.json();
   if(r.ok&&data.status==="PAID"){applyPaidOrder(data);document.getElementById("cartContents").innerHTML='<p class="cart-empty">¡Pago confirmado! Tu compra ya está en «Mis compras».</p>';status.textContent="Pago confirmado por Izipay. Los productos comprados se retiraron del carrito.";document.getElementById("checkoutForm").hidden=true;document.getElementById("izipayPayment").hidden=true;return;}
   if(r.ok&&data.status==="UNPAID"){status.textContent="Izipay informa que el pago no fue aprobado. Tus productos siguen en el carrito.";return;}
   status.textContent="Pago recibido. Esperando la confirmación segura de Izipay…";
  }catch{status.textContent="No se pudo consultar el estado del pedido. Puedes revisarlo en unos momentos desde Mis compras.";}
  await new Promise(resolve=>setTimeout(resolve,2000));
 }
 status.textContent="El pago todavía está pendiente de confirmación. No vuelvas a pagar; tus productos siguen en el carrito. Revisa Mis compras más tarde.";
}
function addToCart(id){
 const p=products.find(x=>x.id===Number(id));if(!p)return;
 const found=cart.find(x=>x.id===p.id);
 if(found)found.quantity=Math.min(found.quantity+1,10);else cart.push({id:p.id,quantity:1});
 saveCart();renderCart();
 const btn=document.querySelector(`[data-add-cart="${p.id}"]`);
 if(btn){const old=btn.textContent;btn.textContent="Añadido ✓";setTimeout(()=>{btn.textContent=old;},1200);}
}
function cartTotal(){return cart.reduce((sum,item)=>{const p=products.find(x=>x.id===item.id);return sum+(p?Number(p.price)*item.quantity:0);},0);}
function renderCart(){
 const box=document.getElementById("cartContents");
 if(!box)return;
 if(!cart.length){box.innerHTML='<p class="cart-empty">Tu carrito está vacío.</p>';document.getElementById("checkoutForm").hidden=true;}
 else{
  document.getElementById("checkoutForm").hidden=false;
  box.innerHTML=cart.map(item=>{const p=products.find(x=>x.id===item.id);if(!p)return "";return `<div class="cart-row"><div><strong>${escapeHtml(p.name)}</strong><small>${money(p.price)} c/u</small></div><div class="cart-qty"><button type="button" data-qty="${p.id}" data-delta="-1" aria-label="Quitar uno">−</button><span>${item.quantity}</span><button type="button" data-qty="${p.id}" data-delta="1" aria-label="Añadir uno">+</button><button type="button" class="cart-remove" data-remove="${p.id}">Eliminar</button></div></div>`;}).join("")+`<div class="cart-total"><strong>Total</strong><strong>${money(cartTotal())}</strong></div>`;
 }
 box.querySelectorAll("[data-qty]").forEach(b=>b.onclick=()=>{const id=Number(b.dataset.qty),item=cart.find(x=>x.id===id);if(!item)return;item.quantity=Math.max(0,Math.min(10,item.quantity+Number(b.dataset.delta)));cart=cart.filter(x=>x.quantity>0);saveCart();renderCart();});
 box.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==Number(b.dataset.remove));saveCart();renderCart();});
}
function openCart(){document.getElementById("checkoutModal").hidden=false;lockModalBackground();document.getElementById("izipayPayment").hidden=true;document.getElementById("checkoutForm").hidden=!cart.length;document.getElementById("checkoutStatus").textContent="";renderCart();}
function closeCart(){document.getElementById("checkoutModal").hidden=true;unlockModalBackground();}
document.getElementById("cartTrigger").addEventListener("click",openCart);
document.getElementById("checkoutClose").addEventListener("click",closeCart);
document.getElementById("purchasesTrigger").addEventListener("click",openPurchases);
document.getElementById("purchasesClose").addEventListener("click",closePurchases);
document.getElementById("checkoutForm").addEventListener("submit",async e=>{
 e.preventDefault();
 if(!cart.length)return;
 const form=e.currentTarget,button=document.getElementById("checkoutPay"),status=document.getElementById("checkoutStatus");
 button.disabled=true;button.textContent="Preparando pago…";status.textContent="Conectando con Izipay…";
 const customer=Object.fromEntries(new FormData(form).entries());
 try{
  const response=await fetch("/api/payment/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:cart,customer})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"No se pudo iniciar el pago.");
  if(data.orderId&&!pendingOrders.includes(data.orderId)){pendingOrders.push(data.orderId);savePendingOrders();}
  document.getElementById("checkoutForm").hidden=true;
  status.textContent=`Pedido ${data.orderId}. Completa el pago en Izipay.`;
  const payment=document.getElementById("izipayPayment");payment.hidden=false;
  payment.innerHTML='<div class="kr-smart-form kr-card-form-expanded"></div>';
  const formNode=payment.querySelector(".kr-smart-form");formNode.setAttribute("kr-form-token",data.formToken);
  const css=document.createElement("link");css.rel="stylesheet";css.href="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/neon-reset.min.css";document.head.appendChild(css);
  const neon=document.createElement("script");neon.src="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/neon.js";document.head.appendChild(neon);
  const gateway=document.createElement("script");gateway.src="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/stable/kr-payment-form.min.js";gateway.setAttribute("kr-public-key",data.publicKey);gateway.setAttribute("kr-post-url-success",`${location.origin}/api/payment/return`);document.head.appendChild(gateway);
 }catch(err){status.textContent=err.message||"Ocurrió un error al iniciar el pago.";button.disabled=false;button.textContent="Reintentar pago";}
});
updateCartCount();
const paymentParams=new URLSearchParams(location.search);
if(paymentParams.get("pago")==="retorno"){const m=document.getElementById("checkoutModal");m.hidden=false;lockModalBackground();document.getElementById("cartContents").innerHTML="";document.getElementById("checkoutForm").hidden=true;document.getElementById("izipayPayment").hidden=true;const orderId=paymentParams.get("pedido");document.getElementById("checkoutStatus").textContent="Izipay recibió tu retorno. Verificando el pago…";history.replaceState({},document.title,location.pathname);if(orderId)verifyReturnedOrder(orderId);else document.getElementById("checkoutStatus").textContent="No se recibió la referencia del pedido. No vuelvas a pagar; consulta el estado en Izipay.";}
if(paymentParams.get("pago")==="pendiente"){const m=document.getElementById("checkoutModal");m.hidden=false;lockModalBackground();document.getElementById("checkoutStatus").textContent="No se pudo verificar el retorno del pago. No vuelvas a pagar todavía; revisa el estado en Izipay.";history.replaceState({},document.title,location.pathname);}

searchInput.addEventListener("input",render);
document.getElementById("featuredPrev").onclick=()=>{featuredPage--;render();};document.getElementById("featuredNext").onclick=()=>{featuredPage++;render();};
const genericMessage="Hola, quisiera consultar sobre los celulares de la tienda.";["headerWhatsApp","footerWhatsApp","floatingWhatsApp"].forEach(id=>{const el=document.getElementById(id);if(el){el.href=whatsappUrl(genericMessage);el.target="_blank";}});
const menuToggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");menuToggle.onclick=()=>{const opened=nav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",opened);};nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));document.getElementById("year").textContent=new Date().getFullYear();render();
