/* UniBooks - cart page
   The cart lives in localStorage under "ub_cart" as [{ id, t, a, p, c, qty }].
   Other pages can add to it with:  UBCart.add({ id, t, a, p, c })
   Sample items are used the first time so the page is not empty: delete SAMPLE once your shop fills the cart. */
(() => {
  const $ = (s) => document.querySelector(s);
  const KEY = "ub_cart", FEE = 2, FREE_OVER = 25, MAX = 20; // placeholders: set your own delivery rules
  const PROMOS = { UNI10: 0.1 };
  const JOD = (n) => n.toFixed(2) + " JOD";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const SAMPLE = [
    { id: 1, t: "The Silent Orchard", a: "Lina Haddad", p: 12.5, c: "#8f6bd6", qty: 1 },
    { id: 4, t: "A Brief Habit of Growing", a: "Sami Rahal", p: 14.5, c: "#d19a1f", qty: 2 },
    { id: 8, t: "Notebook of Ordinary Days", a: "UniBooks", p: 4.5, c: "#e0833a", qty: 1 },
  ];

  let cart;
  try { cart = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!Array.isArray(cart)) cart = SAMPLE;
  let promo = sessionStorage.getItem("ub_promo") || "";
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  save();

  window.UBCart = {
    add(b) {
      const row = cart.find((x) => x.id === b.id);
      if (row) row.qty = Math.min(MAX, row.qty + 1); else cart.push({ ...b, qty: 1 });
      save();
    },
  };

  function toast(text, undo) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Undo</button>' : ""}`;
    if (undo) t.querySelector("button").onclick = () => { undo(); t.classList.remove("show"); };
    t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 4500);
  }

  function totals() {
    const sub = cart.reduce((n, i) => n + i.p * i.qty, 0);
    const off = sub * (PROMOS[promo] || 0);
    const after = sub - off;
    const fee = !cart.length || after >= FREE_OVER ? 0 : FEE;
    return { sub, off, after, fee, total: after + fee };
  }

  function render() {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    $("#cartCount").textContent = count ? `${count} ${count === 1 ? "book" : "books"}` : "";
    $("#cartGrid").hidden = !cart.length; $("#empty").hidden = !!cart.length;
    if (!cart.length) return;

    $("#items").innerHTML = cart.map((i) => `<li class="item" data-id="${i.id}">
      <div class="cover" style="--c:${i.c}"><span>${esc(i.t)}</span></div>
      <div><h2>${esc(i.t)}</h2><p class="muted">${esc(i.a)}</p>
        <div class="qty" role="group" aria-label="Quantity of ${esc(i.t)}">
          <button type="button" data-d="-1" aria-label="Decrease quantity" ${i.qty <= 1 ? "disabled" : ""}>&minus;</button>
          <output>${i.qty}</output>
          <button type="button" data-d="1" aria-label="Increase quantity" ${i.qty >= MAX ? "disabled" : ""}>+</button>
        </div></div>
      <div class="item_side"><p class="item_price">${JOD(i.p * i.qty)}${i.qty > 1 ? `<small>${JOD(i.p)} each</small>` : ""}</p>
        <button class="remove" type="button" data-rm>Remove</button></div></li>`).join("");

    const t = totals(), left = Math.max(0, FREE_OVER - t.after);
    $("#ship").innerHTML = (left ? `Add <strong>${JOD(left)}</strong> more for free delivery.` : "Your order gets free delivery.") +
      `<div class="bar"><i style="width:${Math.min(100, (t.after / FREE_OVER) * 100)}%"></i></div>`;
    $("#sum").innerHTML = `<dt>Subtotal</dt><dd>${JOD(t.sub)}</dd>` +
      (t.off ? `<dt>Promo ${esc(promo)}</dt><dd class="save">&minus;${JOD(t.off)}</dd>` : "") +
      `<dt>Delivery</dt><dd>${t.fee ? JOD(t.fee) : "Free"}</dd><dt class="total">Total</dt><dd>${JOD(t.total)}</dd>`;
  }

  $("#items").onclick = (e) => {
    const li = e.target.closest(".item"); if (!li) return;
    const idx = cart.findIndex((x) => x.id === +li.dataset.id), row = cart[idx], d = e.target.closest("[data-d]");
    if (d) { row.qty = Math.max(1, Math.min(MAX, row.qty + +d.dataset.d)); }
    else if (e.target.closest("[data-rm]")) {
      cart.splice(idx, 1);
      toast(`Removed ${row.t}`, () => { cart.splice(idx, 0, row); save(); render(); });
    } else return;
    save(); render();
  };

  $("#promoForm").onsubmit = (e) => {
    e.preventDefault();
    const code = $("#promo").value.trim().toUpperCase(), m = $("#promoMsg");
    if (!code) { m.className = "msg"; m.textContent = "Enter a promo code."; return; }
    if (!PROMOS[code]) { m.className = "msg"; m.textContent = "That code isn't valid."; return; }
    promo = code; sessionStorage.setItem("ub_promo", code);
    m.className = "msg ok"; m.textContent = `Code ${code} applied: ${PROMOS[code] * 100}% off.`;
    render();
  };

  $("#checkout").onclick = () => {
    let user = null;
    try { user = JSON.parse(localStorage.getItem("ub_user") || sessionStorage.getItem("ub_user")); } catch (e) {}
    location.href = user ? "checkout.html" : "account.html"; // TODO: build checkout.html or call your payment API
  };

  render();
})();