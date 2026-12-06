// AGREGA O MODIFICA LOS CELULARES EN ESTE ARREGLO.
// offer: true muestra el producto en Ofertas. Puedes agregar todos los que quieras.
// image debe ser la ruta de una sola imagen, por ejemplo: "images/phone.jpg".
const products = [
  {
    id: 1,
    name: "realme P4 Power",
    brand: "REALME",
    ram: "12 GB",
    rom: "256 GB",
    price: 1500,
    image: "images/realme-p4-power.png",
    detailPage: "realme-p4-power.html",
    offer: false,
    colors: "",
    camera: "",
    battery: "",
    description: ""
  },
  {
    id: 2,
    name: "Infinix Note 60 Pro",
    brand: "INFINIX",
    ram: "8 GB",
    rom: "256 GB",
    price: 1900,
    image: "images/infinix-note-60-pro.png",
    detailPage: "infinix-note-60-pro.html",
    offer: false,
    colors: "",
    camera: "",
    battery: "",
    description: ""
  }
];
const STORE_WHATSAPP = "51914015379";
let currentFilter = "Todos", featuredPage = 0;
const catalogGrid=document.querySelector("#catalogGrid"), featuredGrid=document.querySelector("#featuredGrid"), searchInput=document.querySelector("#searchInput"), emptyState=document.querySelector("#emptyState");
const PER_PAGE=10;
function money(n){return "S/ "+Number(n||0).toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2});}
function whatsappUrl(message){return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function productCard(p){const price=p.offer&&p.offerPrice?`<div class="price"><del>${money(p.oldPrice)}</del> ${money(p.offerPrice)}</div>`:`<div class="price">${money(p.price)}</div>`;const image=p.image?`<img class="product-image" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`:`<span class="product-emoji">📱</span>`;return `<article class="product-card" data-product="${p.id}" tabindex="0" role="button" aria-label="Ver detalles de ${escapeHtml(p.name)}"><div class="product-visual">${image}${p.offer?'<span class="product-tag">Oferta</span>':''}</div><div class="product-info"><small class="product-brand">${escapeHtml(p.brand)}</small><h3>${escapeHtml(p.name)}</h3><div class="specs">${escapeHtml((p.ram||"")+" RAM · "+(p.rom||"")+" ROM")}</div>${price}<a class="wa-product" target="_blank" rel="noopener" href="${whatsappUrl(`Hola, estoy interesado/a en ${p.name}. ¿Está disponible?`)}">Consultar por WhatsApp</a></div></article>`;}
function render(){
 const offers=products.filter(p=>p.offer), pages=Math.max(1,Math.ceil(offers.length/PER_PAGE)); featuredPage=Math.min(featuredPage,pages-1);
 featuredGrid.innerHTML=offers.slice(featuredPage*PER_PAGE,(featuredPage+1)*PER_PAGE).map(productCard).join("");
 const pagination=document.getElementById("featuredPagination");pagination.hidden=offers.length<=PER_PAGE;
 document.getElementById("featuredPageLabel").textContent=`${featuredPage+1} / ${pages}`;
 document.getElementById("featuredPrev").disabled=featuredPage===0;document.getElementById("featuredNext").disabled=featuredPage>=pages-1;
 const query=searchInput.value.trim().toLowerCase();const shown=products.filter(p=>(currentFilter==="Todos"||p.brand===currentFilter)&&(`${p.name} ${p.brand} ${p.ram||""} ${p.rom||""}`.toLowerCase().includes(query)));
 catalogGrid.innerHTML=shown.map(productCard).join("");emptyState.hidden=shown.length>0;
 renderFilters();bindCards();
 const featured=offers[0];const hero=document.getElementById("heroProduct");hero.innerHTML="";if(featured){hero.innerHTML=`<button class="hero-offer" type="button" data-product="${featured.id}" aria-label="Ver oferta de ${escapeHtml(featured.name)}">${featured.image?`<img class="hero-featured-image" src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.name)}">`:`<span class="hero-phone-placeholder">📱</span>`}<span class="hero-offer-label"><small>EN OFERTA</small><strong>${escapeHtml(featured.name)}</strong><b>${money(featured.offerPrice||featured.price)}</b></span></button>`;}
}
function renderFilters(){const filters=document.getElementById("filters"),brands=[...new Set(products.map(p=>p.brand).filter(Boolean))];filters.innerHTML=`<button class="filter ${currentFilter==="Todos"?"active":""}" data-filter="Todos">Todas las marcas</button>`+brands.map(b=>`<button class="filter ${currentFilter===b?"active":""}" data-filter="${escapeHtml(b)}">${escapeHtml(b)}</button>`).join("");filters.querySelectorAll("button").forEach(b=>b.onclick=()=>{currentFilter=b.dataset.filter;render();});}
function bindCards(){document.querySelectorAll("[data-product]").forEach(card=>{const open=()=>{const p=products.find(x=>x.id===Number(card.dataset.product));if(p&&p.detailPage){window.location.href=p.detailPage;}else if(p){showDetails(p.id);}};card.onclick=e=>{if(e.target.closest("a"))return;open();};card.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}};});}
function showDetails(id){const p=products.find(x=>x.id===id);if(!p)return;const panel=document.getElementById("productDetails");document.querySelector("main").hidden=true;document.querySelector("footer").hidden=true;document.querySelector(".floating-whatsapp").hidden=true;panel.hidden=false;panel.innerHTML=`<button class="details-close" type="button" id="detailsClose">← Volver al catálogo</button><div class="details-layout"><div class="details-image">${p.image?`<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`:'📱'}</div><div><small class="product-brand">${escapeHtml(p.brand)}</small><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.description||"")}</p><div class="details-price">${money(p.offer?p.offerPrice:p.price)}</div><dl><dt>RAM</dt><dd>${escapeHtml(p.ram||"No especificada")}</dd><dt>Almacenamiento</dt><dd>${escapeHtml(p.rom||"No especificado")}</dd><dt>Colores</dt><dd>${escapeHtml(p.colors||"Consultar disponibilidad")}</dd><dt>Cámara</dt><dd>${escapeHtml(p.camera||"No especificada")}</dd><dt>Batería</dt><dd>${escapeHtml(p.battery||"No especificada")}</dd></dl><a class="btn btn-cyan" target="_blank" rel="noopener" href="${whatsappUrl(`Hola, quiero consultar por ${p.name}.`)}">Consultar por WhatsApp</a></div></div>`;panel.scrollIntoView({behavior:"smooth"});document.getElementById("detailsClose").onclick=()=>{panel.hidden=true;document.querySelector("main").hidden=false;document.querySelector("footer").hidden=false;document.querySelector(".floating-whatsapp").hidden=false;document.getElementById("catalogo").scrollIntoView({behavior:"smooth"});};}
searchInput.addEventListener("input",render);
document.getElementById("featuredPrev").onclick=()=>{featuredPage--;render();};document.getElementById("featuredNext").onclick=()=>{featuredPage++;render();};
const genericMessage="Hola, quisiera consultar sobre los celulares de la tienda.";["headerWhatsApp","footerWhatsApp","floatingWhatsApp"].forEach(id=>{const el=document.getElementById(id);if(el){el.href=whatsappUrl(genericMessage);el.target="_blank";}});
const menuToggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");menuToggle.onclick=()=>{const opened=nav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",opened);};nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));document.getElementById("year").textContent=new Date().getFullYear();render();
