// Shared helpers, layout and browsing pages
const $ = s => document.querySelector(s);
const store = {
  get(k, d = []) { try { return JSON.parse(localStorage.getItem("cartly_" + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem("cartly_" + k, JSON.stringify(v)); }
};
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => "₹" + n.toLocaleString("en-IN");
const byId = id => PRODUCTS.find(p => p.id === +id);
const params = new URLSearchParams(location.search);
const PAGES = {}; // each page registers its renderer here
const img = p => `<img src="${p.img}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='images/fallback.svg'">`;
const link = p => `product-details.html?id=${p.id}`;

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.className = "show";
  clearTimeout(t.timer); t.timer = setTimeout(() => t.className = "", 2200);
}
const card = p => `<article class="card">
  <a class="pic" href="${link(p)}">${img(p)}</a><span class="off">${p.off}% off</span>
  <button class="heart" data-wish="${p.id}" aria-label="Toggle wishlist">${store.get("wish").includes(p.id) ? "♥" : "♡"}</button>
  <h3>${esc(p.name)}</h3><p class="stars">★ ${p.rating.toFixed(1)}</p>
  <p><b>${money(p.price)}</b> <s>${money(p.mrp)}</s></p>
  <button class="btn" data-add="${p.id}">Add to cart</button><a href="${link(p)}">View details</a></article>`;
const grid = list => `<div class="grid">${list.map(card).join("")}</div>`;
const section = (title, list) => list.length ? `<section><h2>${title}</h2>${grid(list)}</section>` : "";
const empty = text => `<div class="empty"><h2>${text}</h2><a class="btn" href="products.html">Browse products</a></div>`;

function layout() {
  const user = store.get("user", null);
  $("#header").innerHTML = `<a class="logo" href="index.html">Cartly</a>
  <form class="search" action="products.html"><input name="q" id="q" placeholder="Search products" autocomplete="off" value="${esc(params.get("q") || "")}"><button>Search</button><div id="suggest"></div></form>
  <button id="menu" aria-label="Menu">☰</button>
  <nav><a href="products.html">Shop</a><a href="wishlist.html">Wishlist <i id="wcount"></i></a><a href="cart.html">Cart <i id="ccount"></i></a><a href="orders.html">Orders</a>
  ${user ? `<button id="logout">Log out ${esc(user.name.split(" ")[0])}</button>` : `<a href="login.html">Log in</a>`}<button id="theme" aria-label="Toggle dark mode">◐</button></nav>`;
  $("#footer").innerHTML = `<b>Cartly</b>${Object.keys(RAW).map(c => `<a href="products.html?cat=${encodeURIComponent(c)}">${c}</a>`).join("")}<a href="orders.html">Your orders</a><a href="signup.html">Create account</a><small>A college demo project. No real payments or deliveries.</small>`;
  badges();
}
function badges() {
  $("#ccount").textContent = store.get("cart").reduce((n, i) => n + i.qty, 0);
  $("#wcount").textContent = store.get("wish").length;
}

PAGES.index = () => {
  const hero = byId(4);
  $("#main").innerHTML = `<div class="hero"><div><h1>Big deals, small cart total.</h1><p>Save up to ${Math.max(...PRODUCTS.map(p => p.off))}% today. Free delivery above ₹999.</p><a class="btn" href="products.html">Shop all deals</a></div><a href="${link(hero)}">${img(hero)}</a></div>
  <div class="cats">${Object.keys(RAW).map(c => `<a href="products.html?cat=${encodeURIComponent(c)}">${c}</a>`).join("")}</div>
  ${section("Featured products", [1, 11, 17, 21].map(byId))}
  ${section("Trending deals", [...PRODUCTS].sort((a, b) => b.off - a.off).slice(0, 4))}
  ${section("Best sellers", [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 4))}
  ${section("Today’s special offers", [9, 16, 23, 32].map(byId))}
  ${section("Recently viewed", store.get("recent").map(byId))}`;
};

PAGES.products = () => {
  $("#main").innerHTML = `<h1>Shop</h1><div class="filters"><select id="cat" aria-label="Category"><option value="">All categories</option>${Object.keys(RAW).map(c => `<option>${c}</option>`).join("")}</select>
  <select id="sort" aria-label="Sort"><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rate">Top rated</option></select></div><div id="results"></div>`;
  $("#cat").value = params.get("cat") || "";
  const draw = () => {
    const q = $("#q").value.trim().toLowerCase(), cat = $("#cat").value, s = $("#sort").value;
    const list = PRODUCTS.filter(p => (!cat || p.cat === cat) && (p.name + " " + p.cat).toLowerCase().includes(q));
    if (s) list.sort((a, b) => s === "low" ? a.price - b.price : s === "high" ? b.price - a.price : b.rating - a.rating);
    $("#results").innerHTML = list.length ? grid(list) : "<p>No matches. Try another word or category.</p>";
  };
  $("#cat").onchange = $("#sort").onchange = draw;
  $("#q").addEventListener("input", draw); draw();
};

PAGES["product-details"] = () => {
  const p = byId(params.get("id"));
  if (!p) return $("#main").innerHTML = empty("Product not found");
  store.set("recent", [p.id, ...store.get("recent").filter(i => i !== p.id)].slice(0, 4));
  $("#main").innerHTML = `<div class="detail">${img(p)}<div><h1>${esc(p.name)}</h1><p class="stars">★ ${p.rating.toFixed(1)}</p><p class="price">${money(p.price)} <s>${money(p.mrp)}</s> <em>${p.off}% off</em></p><p>${p.cat}. Sold by Cartly with a 7-day demo return policy.</p><button class="btn" data-add="${p.id}">Add to cart</button> <button class="btn alt" data-wish="${p.id}">Add or remove wishlist</button></div></div>
  ${section("You may also like", PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4))}`;
};

document.addEventListener("DOMContentLoaded", () => {
  if (store.get("dark", false)) document.body.classList.add("dark");
  layout();
  setTimeout(() => PAGES[document.body.dataset.page](), 200); // brief loading animation
  $("#q").addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    $("#suggest").innerHTML = q && document.body.dataset.page !== "products" ? PRODUCTS.filter(p => p.name.toLowerCase().includes(q)).slice(0, 5).map(p => `<a href="${link(p)}">${esc(p.name)}</a>`).join("") : "";
  });
  onscroll = () => $("#top").classList.toggle("show", scrollY > 400);
});

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.add) { addToCart(+b.dataset.add); toast("Added to cart"); }
  if (b.dataset.wish) toggleWish(+b.dataset.wish, b);
  if (b.id === "top") scrollTo({ top: 0, behavior: "smooth" });
  if (b.id === "menu") $("nav").classList.toggle("open");
  if (b.id === "theme") store.set("dark", document.body.classList.toggle("dark"));
  if (b.id === "logout") { localStorage.removeItem("cartly_user"); location.href = "index.html"; }
});
