// Cart and wishlist
function addToCart(id) {
  const cart = store.get("cart"), item = cart.find(i => i.id === id);
  item ? item.qty++ : cart.push({ id, qty: 1 });
  store.set("cart", cart); badges();
}
function changeQty(id, d) { // d = 0 removes the item
  store.set("cart", store.get("cart").map(i => i.id === id ? { id, qty: d ? i.qty + d : 0 } : i).filter(i => i.qty > 0));
  badges(); PAGES.cart();
}
function toggleWish(id, btn) {
  const list = store.get("wish"), has = list.includes(id);
  store.set("wish", has ? list.filter(i => i !== id) : [...list, id]);
  badges(); toast(has ? "Removed from wishlist" : "Added to wishlist");
  if (btn.classList.contains("heart")) btn.textContent = has ? "♡" : "♥";
  if (document.body.dataset.page === "wishlist") PAGES.wishlist();
}
function totals() {
  const items = store.get("cart").map(i => ({ ...byId(i.id), qty: i.qty }));
  const sum = key => items.reduce((n, i) => n + i[key] * i.qty, 0);
  const subtotal = sum("mrp"), net = sum("price"), delivery = net >= 999 || !net ? 0 : 49;
  return { items, subtotal, discount: subtotal - net, delivery, total: net + delivery };
}
const summary = t => `<p><span>Subtotal (MRP)</span><span>${money(t.subtotal)}</span></p><p><span>Discount</span><span>−${money(t.discount)}</span></p><p><span>Delivery</span><span>${t.delivery ? money(t.delivery) : "Free"}</span></p><p class="price"><span>Total</span><span>${money(t.total)}</span></p>`;

PAGES.cart = () => {
  const t = totals();
  $("#main").innerHTML = t.items.length ? `<h1>Your cart</h1><div class="split"><div>${t.items.map(i => `<div class="row">${img(i)}<div><a href="${link(i)}">${esc(i.name)}</a><p>${money(i.price)}</p>
  <button onclick="changeQty(${i.id},-1)" aria-label="Decrease">−</button> <b>${i.qty}</b> <button onclick="changeQty(${i.id},1)" aria-label="Increase">+</button> <button onclick="changeQty(${i.id},0)">Remove</button></div></div>`).join("")}</div>
  <aside class="panel">${summary(t)}<a class="btn" href="checkout.html">Proceed to checkout</a></aside></div>` : empty("Your cart is empty");
};
PAGES.wishlist = () => {
  const list = store.get("wish").map(byId);
  $("#main").innerHTML = list.length ? `<h1>Your wishlist</h1><div class="grid">${list.map(p => `<div>${card(p)}<button class="btn alt" onclick="moveToCart(${p.id})">Move to cart</button></div>`).join("")}</div>` : empty("Your wishlist is empty");
};
function moveToCart(id) {
  addToCart(id); store.set("wish", store.get("wish").filter(i => i !== id));
  badges(); PAGES.wishlist(); toast("Moved to cart");
}
