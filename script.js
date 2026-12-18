
var WHATS = "5542999999999";
var money = function(v){ return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); };

/* abertura */
setTimeout(function(){ document.body.classList.add("open"); }, 60);
document.getElementById("intro").addEventListener("click", function(){ this.style.display = "none"; });

/* letreiro */
(function(){
  var phrases = ["Onde cada mordida conta uma história","Preparado com precisão","Feito à perfeição",
    "Sabor em cada detalhe","Feito quente, servido mais fresco","Mais que uma refeição","Sua mesa espera"];
  var html = phrases.map(function(p){ return "<span>" + p + " <b>✦</b></span>"; }).join("");
  document.getElementById("marquee").innerHTML = html + html;
})();

/* header + progresso + parallax */
var header = document.getElementById("header"), progress = document.getElementById("progress");
var parallaxEls = Array.prototype.slice.call(document.querySelectorAll(".parallax"));
var ticking = false;
function onScroll(){
  var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle("scrolled", y > 40);
  progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  parallaxEls.forEach(function(img){
    var r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    var offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.12;
    img.style.transform = "translateY(" + offset + "px)";
  });
  ticking = false;
}
window.addEventListener("scroll", function(){ if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
onScroll();

/* revelações */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
}, {threshold:.16});
document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });

/* ---------- cardápio + pedido ---------- */
var MENU = {
  chines: { label:"Chinês", img:"chines.jpg", desc:"Wok em chamas, molhos intensos e o chowmein mais pedido da casa.",
    items:[
      {name:"Chowmein da Casa", desc:"Macarrão salteado na wok com legumes crocantes, frango e molho especial.", price:42.90, tag:"Mais pedido"},
      {name:"Chilli Paneer", desc:"Cubos de queijo paneer dourados, pimentões e molho agridoce apimentado.", price:48.90, tag:"Picante"},
      {name:"Wok Flambado de Legumes", desc:"Legumes da estação salteados no fogo alto com gengibre e gergelim.", price:39.90, tag:"Vegetariano"},
      {name:"Rolinho Primavera (6 un.)", desc:"Massa crocante recheada de legumes, com molho agridoce da casa.", price:28.90}
    ]},
  lanches: { label:"Lanches", img:"burger.jpg", desc:"Burger alto, fritas carregadas e a samosa que virou lenda do bairro.",
    items:[
      {name:"Burger Conto", desc:"Blend 180g, queijo derretido, salada fresca e maionese da casa no brioche.", price:44.90, tag:"Assinatura"},
      {name:"Fritas Trufadas com Queijo", desc:"Batatas crocantes, creme de queijo, bacon e cebolinha.", price:32.90},
      {name:"Samosa Crocante (4 un.)", desc:"Pastéis indianos de batata temperada, com chutney de hortelã.", price:26.90, tag:"Vegetariano"},
      {name:"Club da Casa", desc:"Frango grelhado, ovo, queijo, alface e tomate em pão tostado.", price:36.90}
    ]},
  pizza: { label:"Pizza", img:"pizza.jpg", desc:"Massa de fermentação lenta, borda aerada e forno a lenha a 450°C.",
    items:[
      {name:"Margherita", desc:"Molho de tomate pelado, mussarela de búfala e manjericão fresco.", price:54.90, tag:"Clássica"},
      {name:"Pizza do Forno a Lenha", desc:"Calabresa artesanal, cebola roxa e um fio de mel picante.", price:62.90, tag:"Mais pedida"},
      {name:"Quatro Queijos", desc:"Mussarela, gorgonzola, parmesão e catupiry sobre massa fina.", price:64.90},
      {name:"Vegetariana da Estação", desc:"Legumes grelhados, pesto de manjericão e queijo de cabra.", price:58.90, tag:"Vegetariana"}
    ]},
  doces: { label:"Doces & Sobremesas", img:"doces.jpg", desc:"O final feliz da refeição: do jalebi dourado ao chocolate do chef.",
    items:[
      {name:"Jalebi Dourado", desc:"Espirais crocantes banhadas em calda de açafrão e cardamomo.", price:22.90, tag:"Tradicional"},
      {name:"Sobremesa de Chocolate do Chef", desc:"Chocolate 70%, crocante de cacau e flor de sal, empratada à mesa.", price:34.90, tag:"Assinatura"},
      {name:"Cheesecake de Frutas Vermelhas", desc:"Base amanteigada, creme leve e calda de frutas da estação.", price:29.90},
      {name:"Petit Gâteau", desc:"Bolinho quente de chocolate com sorvete de creme e farofa de castanhas.", price:32.90}
    ]},
  bebidas: { label:"Bebidas", img:"cafe-gelado.jpg", desc:"Café gelado cremoso, limonada com hortelã e sucos feitos na hora.",
    items:[
      {name:"Café Gelado Cremoso", desc:"Espresso duplo, leite vaporizado frio e gelo de café.", price:18.90, tag:"Mais pedido"},
      {name:"Limonada com Hortelã", desc:"Limão-siciliano, hortelã fresca e água com gás.", price:16.90},
      {name:"Suco Natural do Dia", desc:"Fruta da estação batida na hora, sem açúcar refinado.", price:14.90},
      {name:"Chá Gelado de Hibisco", desc:"Hibisco, frutas vermelhas e um toque de gengibre.", price:15.90}
    ]}
};
var cart = {}; /* nome -> {price, qty} */
var currentCat = "chines";
var catsEl = document.getElementById("cats"), dishList = document.getElementById("dishList");

Object.keys(MENU).forEach(function(key){
  var b = document.createElement("button");
  b.type = "button"; b.className = "cat" + (key === currentCat ? " active" : "");
  b.textContent = MENU[key].label; b.setAttribute("role","tab");
  b.addEventListener("click", function(){ selectCat(key); });
  catsEl.appendChild(b);
});

function selectCat(key){
  currentCat = key;
  Array.prototype.forEach.call(catsEl.children, function(b, i){
    b.classList.toggle("active", Object.keys(MENU)[i] === key);
  });
  var cat = MENU[key], img = document.getElementById("menuImg");
  img.style.opacity = 0;
  setTimeout(function(){
    img.src = cat.img; img.alt = "Destaque da categoria " + cat.label;
    img.onload = function(){ img.style.opacity = 1; };
    setTimeout(function(){ img.style.opacity = 1; }, 350);
  }, 220);
  document.getElementById("menuCatTitle").textContent = cat.label;
  document.getElementById("menuCatDesc").textContent = cat.desc;
  renderDishes();
}

function qtyControl(name){
  var q = cart[name] ? cart[name].qty : 0;
  if (!q) return '<button class="add" type="button" data-add="' + name + '">Adicionar +</button>';
  return '<span class="qty"><button type="button" data-dec="' + name + '" aria-label="Diminuir">−</button>' +
         '<b>' + q + '</b><button type="button" data-inc="' + name + '" aria-label="Aumentar">+</button></span>';
}

function renderDishes(){
  dishList.innerHTML = MENU[currentCat].items.map(function(item, i){
    return '<article class="dish" style="animation-delay:' + (i * 0.07) + 's">' +
      '<div><h3>' + item.name + '</h3><p>' + item.desc + '</p>' +
      (item.tag ? '<span class="tag">' + item.tag + '</span>' : '') + '</div>' +
      '<div class="dish-side"><div class="price">' + money(item.price) + '</div>' + qtyControl(item.name) + '</div></article>';
  }).join("");
  bindQtyButtons(dishList);
}

function findItem(name){
  for (var k in MENU) for (var i = 0; i < MENU[k].items.length; i++)
    if (MENU[k].items[i].name === name) return MENU[k].items[i];
  return null;
}
function setQty(name, qty){
  var item = findItem(name);
  if (qty <= 0) delete cart[name];
  else cart[name] = {price:item.price, qty:qty};
  renderDishes(); renderCart();
}
function bindQtyButtons(scope){
  scope.querySelectorAll("[data-add]").forEach(function(b){
    b.addEventListener("click", function(){ setQty(b.dataset.add, 1); toast(b.dataset.add + " entrou no pedido"); });
  });
  scope.querySelectorAll("[data-inc]").forEach(function(b){
    b.addEventListener("click", function(){ setQty(b.dataset.inc, (cart[b.dataset.inc]||{qty:0}).qty + 1); });
  });
  scope.querySelectorAll("[data-dec]").forEach(function(b){
    b.addEventListener("click", function(){ setQty(b.dataset.dec, (cart[b.dataset.dec]||{qty:0}).qty - 1); });
  });
}

var drawer = document.getElementById("drawer"), overlay = document.getElementById("overlay"), cartBar = document.getElementById("cartBar");
function cartTotals(){
  var count = 0, sub = 0;
  for (var name in cart){ count += cart[name].qty; sub += cart[name].qty * cart[name].price; }
  return {count:count, sub:sub, total: sub ? sub + 7.90 : 0};
}
function renderCart(){
  var t = cartTotals(), body = document.getElementById("cartBody");
  cartBar.classList.toggle("show", t.count > 0 && !drawer.classList.contains("show"));
  document.getElementById("cartBarText").textContent = "Ver pedido · " + t.count + (t.count === 1 ? " item" : " itens");
  document.getElementById("cartBarTotal").textContent = money(t.total);
  if (!t.count){
    body.innerHTML = '<div class="cart-empty"><b>Ainda nada por aqui…</b>Escolha um prato no cardápio e comece a sua história.</div>';
  } else {
    body.innerHTML = Object.keys(cart).map(function(name){
      var c = cart[name];
      return '<div class="cart-item"><div><h4>' + name + '</h4><span class="unit">' + money(c.price) +
        ' cada · <b style="color:var(--gold2)">' + money(c.price * c.qty) + '</b></span></div>' + qtyControl(name) + '</div>';
    }).join("");
    bindQtyButtons(body);
  }
  document.getElementById("subtotal").textContent = money(t.sub);
  document.getElementById("grandTotal").textContent = money(t.total);
  var lines = ["Olá, Conto Culinário! Quero fazer um pedido:", ""];
  for (var name in cart) lines.push(cart[name].qty + "x " + name + " — " + money(cart[name].qty * cart[name].price));
  lines.push("", "Subtotal: " + money(t.sub), "Entrega: R$ 7,90", "Total: " + money(t.total), "", "Nome:", "Endereço:");
  document.getElementById("checkout").href = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(lines.join("\n"));
}
function openDrawer(){ drawer.classList.add("show"); overlay.classList.add("show"); cartBar.classList.remove("show"); }
function closeDrawer(){ drawer.classList.remove("show"); overlay.classList.remove("show"); renderCart(); }
cartBar.addEventListener("click", openDrawer);
document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
overlay.addEventListener("click", closeDrawer);
document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeDrawer(); });

var toastTimer;
function toast(msg){
  var el = document.getElementById("toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.classList.remove("show"); }, 2400);
}

selectCat("chines");
renderCart();

/* ---------- reserva ---------- */
var dateInput = document.getElementById("rDate");
dateInput.min = new Date().toISOString().split("T")[0];
document.getElementById("reserveForm").addEventListener("submit", function(e){
  e.preventDefault();
  var name = document.getElementById("rName").value.trim();
  var err = document.getElementById("reserveError");
  if (!name){ err.textContent = "Conte pra gente o seu nome para guardar a mesa."; return; }
  if (!dateInput.value){ err.textContent = "Escolha a data da reserva."; return; }
  err.textContent = "";
  var d = dateInput.value.split("-");
  var msg = ["Olá, Conto Culinário! Quero reservar uma mesa:", "",
    "Nome: " + name,
    "Data: " + d[2] + "/" + d[1] + "/" + d[0],
    "Horário: " + document.getElementById("rTime").value,
    "Pessoas: " + document.getElementById("rPeople").value,
    "Ocasião: " + document.getElementById("rOccasion").value].join("\n");
  window.open("https://wa.me/" + WHATS + "?text=" + encodeURIComponent(msg), "_blank");
  toast("Reserva pronta — é só enviar no WhatsApp");
});
