// Catálogo demonstrativo: edite nomes, descrições e preços conforme seu cardápio real.
const products = [
  {id:1,name:"The Burger Clássico",desc:"Pão macio, burger suculento, queijo, alface e molho especial.",price:24.90,category:"hamburguer",emoji:"🍔",tag:"MAIS PEDIDO"},
  {id:2,name:"Cheddar Bacon",desc:"Hambúrguer artesanal, cheddar cremoso e bacon crocante.",price:29.90,category:"hamburguer",emoji:"🍔",tag:""},
  {id:3,name:"Burger Duplo",desc:"Dois burgers, queijo derretido e molho da casa.",price:34.90,category:"hamburguer",emoji:"🍔",tag:""},
  {id:4,name:"Combo Clássico",desc:"The Burger Clássico + batata frita + refrigerante lata.",price:34.90,category:"combo",emoji:"🍔🍟🥤",tag:"COMBO"},
  {id:5,name:"Combo Duplo",desc:"Burger duplo + batata grande + 2 bebidas.",price:49.90,category:"combo",emoji:"🍔🍟🥤",tag:"PARA COMPARTILHAR"},
  {id:6,name:"Batata Frita",desc:"Porção crocante para acompanhar seu burger.",price:12.00,category:"acompanhamento",emoji:"🍟",tag:""},
  {id:7,name:"Refrigerante Lata",desc:"Escolha seu sabor na confirmação do pedido.",price:6.00,category:"bebida",emoji:"🥤",tag:""},
  {id:8,name:"Milk-shake",desc:"Cremoso e geladinho. Consulte os sabores disponíveis.",price:14.90,category:"bebida",emoji:"🥤",tag:""}
];
let cart = [];
const money = value => value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const productsEl = document.getElementById("products");
const cartItemsEl = document.getElementById("cart-items");
const drawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -35px 0px" })
  : null;

function observeRevealElements(elements) {
  elements.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add("is-visible");
  });
}

observeRevealElements(document.querySelectorAll(
  ".hero-content, .hero-art, .benefits > div, .section-heading, .filters, .combo-banner > div, .birthday-art, .birthday-copy, .hours-copy, .hours-card, .delivery-copy, .delivery-steps > div, .footer > *"
));

function renderProducts(filter="todos"){
  const visible = filter==="todos" ? products : products.filter(p=>p.category===filter);
  productsEl.innerHTML = visible.map(p=>`
    <article class="product-card">
      <div class="product-visual">${p.tag?`<small>${p.tag}</small>`:""}<span>${p.emoji}</span></div>
      <div class="product-info"><h3>${p.name}</h3><p>${p.desc}</p>
        <div class="product-buy"><strong class="price">${money(p.price)}</strong><button class="add-btn" onclick="addToCart(${p.id})">+ Adicionar</button></div>
      </div>
    </article>`).join("");
  observeRevealElements(productsEl.querySelectorAll(".product-card"));
}
function addToCart(id){
  const product=products.find(p=>p.id===id);
  const found=cart.find(item=>item.id===id);
  found?found.qty++:cart.push({...product,qty:1});
  renderCart(); showToast(`${product.name} adicionado ao pedido!`);
}
function changeQty(id,delta){
  const item=cart.find(p=>p.id===id); if(!item)return;
  item.qty+=delta; if(item.qty<=0)cart=cart.filter(p=>p.id!==id);
  renderCart();
}
function renderCart(){
  const count=cart.reduce((sum,item)=>sum+item.qty,0);
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  document.getElementById("cart-count").textContent=count;
  document.getElementById("subtotal").textContent=money(subtotal);
  cartItemsEl.innerHTML=cart.length?cart.map(item=>`
    <div class="cart-line"><div><strong>${item.name}</strong><small>${money(item.price)} cada</small></div>
      <div><div class="line-controls"><button onclick="changeQty(${item.id},-1)" aria-label="Diminuir">−</button><b>${item.qty}</b><button onclick="changeQty(${item.id},1)" aria-label="Aumentar">+</button></div><div class="line-price">${money(item.price*item.qty)}</div></div>
    </div>`).join(""):`<div class="empty-cart">Seu carrinho está vazio. Que tal escolher um burger? 🍔</div>`;
}
function openCart(){drawer.classList.add("open");overlay.classList.add("show");drawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden"}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");drawer.setAttribute("aria-hidden","true");document.body.style.overflow=""}
function showToast(message){const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2200)}

document.getElementById("filters").addEventListener("click",e=>{
  const button=e.target.closest("[data-filter]");if(!button)return;
  document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));button.classList.add("active");renderProducts(button.dataset.filter);
});
document.getElementById("open-cart").addEventListener("click",openCart);
document.getElementById("close-cart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("menu-toggle").addEventListener("click",()=>document.getElementById("nav").classList.toggle("show"));
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("nav").classList.remove("show")));
document.querySelectorAll('input[name="fulfillment"]').forEach(radio=>radio.addEventListener("change",()=>{
  document.getElementById("address-fields").style.display=radio.value==="Delivery"&&radio.checked?"grid":"none";
}));

document.getElementById("checkout-form").addEventListener("submit",e=>{
  e.preventDefault();
  if(!cart.length){showToast("Adicione pelo menos um produto ao carrinho.");return;}
  const name=document.getElementById("customer-name").value.trim();
  const fulfillment=document.querySelector('input[name="fulfillment"]:checked').value;
  const address=document.getElementById("customer-address").value.trim();
  const reference=document.getElementById("reference").value.trim();
  const note=document.getElementById("customer-note").value.trim();
  if(!name){showToast("Informe seu nome para continuar.");return;}
  if(fulfillment==="Delivery"&&!address){showToast("Informe o endereço para entrega.");document.getElementById("customer-address").focus();return;}
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  const order={
    order_id:`TB-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`,
    created_at:new Date().toISOString(), customer_name:name, fulfillment,
    delivery_address:fulfillment==="Delivery"?address:"", reference:fulfillment==="Delivery"?reference:"",
    items:cart.map(item=>({product_id:item.id,product_name:item.name,category:item.category,quantity:item.qty,unit_price:Number(item.price.toFixed(2)),line_total:Number((item.price*item.qty).toFixed(2))})),
    subtotal:Number(subtotal.toFixed(2)), delivery_fee:0, discount:0, total:Number(subtotal.toFixed(2)),
    payment_method:"A confirmar", status:"pendente_confirmacao", source:"site_whatsapp", note
  };
  try {
    const orders=JSON.parse(localStorage.getItem("theBurgerOrders")||"[]");
    orders.push(order);
    localStorage.setItem("theBurgerOrders",JSON.stringify(orders));
  } catch(error) { console.warn("Não foi possível salvar o pedido neste navegador.",error); }
  let message=`Olá! Quero fazer um pedido na The Burger Belém.%0A%0A*Nome:* ${encodeURIComponent(name)}%0A*Recebimento:* ${encodeURIComponent(fulfillment)}%0A`;
  if(fulfillment==="Delivery")message+=`*Endereço:* ${encodeURIComponent(address)}%0A*Referência:* ${encodeURIComponent(reference||"Não informado")}%0A`;
  message+="%0A*Itens do pedido:*%0A";
  cart.forEach(item=>{message+=`• ${encodeURIComponent(item.name)} x${item.qty} — ${encodeURIComponent(money(item.price*item.qty))}%0A`;});
  message+=`%0A*Subtotal:* ${encodeURIComponent(money(subtotal))}%0A*Observações:* ${encodeURIComponent(note||"Nenhuma")}%0A%0APode confirmar o pedido e a taxa de entrega?`;
  // IMPORTANTE: substitua pelo WhatsApp oficial da hamburgueria, com código do país e DDD.
  const whatsappNumber="5591989388361";
  window.open(`https://wa.me/${whatsappNumber}?text=${message}`,"_blank");
});
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("close-order-notice").addEventListener("click",()=>document.getElementById("order-notice").remove());
renderProducts();renderCart();
