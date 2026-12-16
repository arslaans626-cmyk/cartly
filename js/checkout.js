// Checkout and order history
PAGES.checkout = () => {
  const user = store.get("user", null), t = totals();
  if (!t.items.length) return $("#main").innerHTML = empty("Your cart is empty");
  if (!user) return location.replace("login.html?next=checkout.html");
  $("#main").innerHTML = `<h1>Checkout</h1><div class="split"><form class="panel" id="order">
  ${field("name", "Full name", "text", `value="${esc(user.name)}"`)}${field("phone", "Mobile number", "tel", 'pattern="[6-9][0-9]{9}" title="10-digit mobile number"')}${field("address", "Delivery address", "text", 'minlength="10"')}${field("city", "City")}${field("pin", "PIN code", "text", 'pattern="[1-9][0-9]{5}" title="6-digit PIN code"')}
  <label><input type="radio" name="pay" value="Cash on Delivery" checked> Cash on Delivery</label><label><input type="radio" name="pay" value="UPI (demo)"> UPI (demo)</label>
  <label id="upibox" hidden>UPI ID<input name="upi" placeholder="name@bank" pattern="[\\w.\\-]+@[a-zA-Z]+"></label><button class="btn">Place order</button></form>
  <aside class="panel">${t.items.map(i => `<p><span>${esc(i.name)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></p>`).join("")}<hr>${summary(t)}</aside></div>`;
  const form = $("#order");
  form.onchange = () => { const upi = form.pay.value !== "Cash on Delivery"; $("#upibox").hidden = !upi; form.upi.required = upi; if (!upi) form.upi.value = ""; };
  form.onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const order = { id: "CT" + Date.now(), email: user.email, date: new Date().toISOString(), status: "Confirmed", total: t.total, pay: d.pay, ship: `${d.name}, ${d.address}, ${d.city} ${d.pin}`,
      items: t.items.map(({ id, name, qty, price }) => ({ id, name, qty, price })) };
    store.set("orders", [order, ...store.get("orders")]); store.set("cart", []); badges();
    $("#main").innerHTML = `<div class="empty"><div class="tick">✓</div><h1>Order placed</h1><p>Order ID ${order.id}. You paid nothing: this is a demo.</p><a class="btn" href="orders.html">View your orders</a></div>`;
    scrollTo(0, 0);
  };
};
PAGES.orders = () => {
  const user = store.get("user", null);
  if (!user) return location.replace("login.html?next=orders.html");
  const list = store.get("orders").filter(o => o.email === user.email);
  $("#main").innerHTML = list.length ? `<h1>Your orders</h1>${list.map(o => `<div class="panel"><h3>${o.id} <em>${o.status}</em></h3><p>${new Date(o.date).toLocaleString("en-IN")} · ${o.pay}</p>${o.items.map(i => `<div class="row">${img(byId(i.id))}<div><a href="${link(i)}">${esc(i.name)}</a><p>${i.qty} × ${money(i.price)}</p></div></div>`).join("")}<p>Ship to: ${esc(o.ship)}</p><b>Total ${money(o.total)}</b></div>`).join("")}` : empty("No orders yet");
};
