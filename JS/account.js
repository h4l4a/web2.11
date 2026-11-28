/* =========================================================
   Account page   (load order: api.js, books.js, nav.js, account.js)
   - sign in / create account  -> api.js (later: the PHP backend)
   - the user's name, orders   -> api.js
   - cart + favorites          -> the same localStorage the rest of the site uses,
                                  so what you add on any page shows up here
   ========================================================= */
(() => {
  const g = (id) => document.getElementById(id);
  if (!g("ordersList")) return;

  const FREE_SHIP = SHIPPING_RULE.freeFrom;
  const SHIP = SHIPPING_RULE.fee;
  const TABS = { cart: "t-cart", orders: "t-orders", favorites: "t-favs", recent: "t-recent", settings: "t-set", checkout: "t-checkout" };
  const STEPS = ["Placed", "Packed", "Shipped", "Delivered"];
  const STATUS = ["Processing", "Packed", "Shipped", "Delivered"];

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const money = (n) => n.toFixed(2) + " JOD";
  const addDays = (iso, d) => new Date(Date.parse(iso) + d * 864e5);
  const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "U";
  const cover = (b) => `<img src="${esc(b.cover)}" alt="" loading="lazy">`;
  const empty = (icon, title, link) =>
    `<div class="cd-empty"><i class="fa-solid ${icon}"></i><h3>${title}</h3>${link ? `<a href="${link[0]}" class="cd-btn">${link[1]}</a>` : ""}</div>`;
  const say = (el, text, ok) => { el.textContent = text; el.className = "msg " + (text ? (ok ? "ok" : "error") : ""); };

  let user = null;
  let orders = [];
  const B = {}; // books already loaded through getBook()
  const book = async (id) => (B[id] ??= await getBook(id));
  const load = (ids) => Promise.all([...new Set(ids)].map(book));

  /* ---------- Orders ---------- */
  const stepsHtml = (s) =>
    `<ol class="steps">${STEPS.map((n, i) => `<li class="${s === 3 || i < s ? "done" : i === s ? "now" : ""}">${n}</li>`).join("")}</ol>`;
  const itemCount = (o) => o.items.reduce((a, i) => a + i.qty, 0);
  const noteOf = (o) =>
    o.step === 3 ? "Delivered on " + fmtDate(addDays(o.placedAt, 3)) : "Expected delivery: " + fmtDate(addDays(o.placedAt, 4));
  const chipOf = (o) => `<span class="chip ${o.step === 3 ? "ok" : "ship"}">${STATUS[o.step]}</span>`;

  function renderOrders() {
    g("ordersList").innerHTML = orders.length
      ? orders.map((o) => {
          const n = itemCount(o);
          return `<div class="card order">
            <div class="ohead"><b>Order #${esc(o.no)}</b>${chipOf(o)}</div>
            <p class="muted">${fmtDate(o.placedAt)} · ${n} item${n > 1 ? "s" : ""} · <b>${money(o.total)}</b></p>
            ${o.step < 3 ? stepsHtml(o.step) : ""}
            <div class="mini">${o.items.map((i) => (B[i.id] ? cover(B[i.id]) : "")).join("")}</div>
            <button type="button" class="btn sm" data-view="${esc(o.id)}">View order</button></div>`;
        }).join("")
      : empty("fa-box-open", "No orders yet", ["search.html", "Start shopping"]);
  }

  function renderOrderDetail(o, fresh) {
    g("orderDetail").innerHTML = `
      <label for="t-orders" class="back"><i class="fa-solid fa-arrow-left"></i> Back to orders</label>
      ${fresh ? `<div class="notice"><i class="fa-solid fa-circle-check"></i> Thank you! Your order #${esc(o.no)} has been placed.</div>` : ""}
      <div class="card">
        <div class="ohead"><h2>Order #${esc(o.no)}</h2>${chipOf(o)}</div>
        <p class="muted">Placed on ${fmtDate(o.placedAt)} · ${noteOf(o)}</p>
        ${stepsHtml(o.step)}
      </div>
      <div class="card">
        ${o.items.map((i) => { const b = B[i.id]; return b ? `<div class="li">${cover(b)}
          <div><h3 dir="auto">${esc(b.title)}</h3><p class="muted" dir="auto">${esc(b.author)} · Qty ${i.qty}</p></div>
          <b>${money(i.price * i.qty)}</b></div>` : ""; }).join("")}
        <div class="sum">
          <p><span>Subtotal</span><span>${money(o.subtotal)}</span></p>
          <p><span>Shipping</span><span>${o.shipping ? money(o.shipping) : "Free"}</span></p>
          <p class="tot"><span>Total</span><span>${money(o.total)}</span></p>
        </div>
      </div>
      <div class="info">
        <div class="card"><h3>Delivery address</h3><p class="muted" dir="auto">${esc(o.address.name)}<br>${esc(o.address.line)}<br>${esc(o.address.phone)}${o.note ? `<br><i>“${esc(o.note)}”</i>` : ""}</p></div>
        <div class="card"><h3>Payment</h3><p class="muted">Cash on delivery<br>Amount due: ${money(o.total)}</p></div>
      </div>
      <div class="acts2"><button type="button" class="btn sm" data-print>Print invoice</button><a href="mailto:support@unibooks.com?subject=Order%20${esc(o.no)}" class="btn sm ghost">Need help?</a></div>`;
  }

  /* ---------- Recently bought / favorites: the same book cards as the rest of the site ---------- */
  function renderRecent() {
    const grid = g("recentGrid");
    const ids = [];
    orders.filter((o) => o.step === 3).forEach((o) => o.items.forEach((i) => ids.includes(String(i.id)) || ids.push(String(i.id))));
    const list = ids.map((id) => B[id]).filter(Boolean);
    list.length ? renderBooks(grid, list) : (grid.innerHTML = empty("fa-clock-rotate-left", "Nothing here yet", ["search.html", "Browse books"]));
  }
  function renderFavs(wish) {
    const grid = g("favsGrid");
    const list = wish.map((id) => B[id]).filter(Boolean);
    list.length ? renderBooks(grid, list) : (grid.innerHTML = empty("fa-heart", "No favorites yet", ["search.html", "Browse books"]));
  }

  /* ---------- Cart ---------- */
  const maxQty = (id) => Math.min(stockOf(B[id]), 10);
  const cartRows = (cart) => Object.entries(cart).filter(([id]) => B[id]).map(([id, qty]) => ({ id, qty, b: B[id] }));
  const totals = (rows) => {
    const sub = rows.reduce((a, r) => a + r.b.price * r.qty, 0);
    const ship = !rows.length || sub >= FREE_SHIP ? 0 : SHIP;
    return { sub, ship, tot: sub + ship, count: rows.reduce((a, r) => a + r.qty, 0) };
  };

  function renderCart(rows, t) {
    g("cartBox").innerHTML = !rows.length
      ? empty("fa-cart-shopping", "Your cart is empty", ["search.html", "Browse books"])
      : `<div class="cd-wrap"><div class="cd-list">
        ${rows.map(({ id, qty, b }) => `<div class="cd-item">${cover(b)}
          <div class="cd-info"><h3 dir="auto">${esc(b.title)}</h3><p dir="auto">${esc(b.author)} · ${money(b.price)}</p>
            <button type="button" class="cd-rm" data-rm="${esc(id)}">Remove</button></div>
          <div class="cd-qty"><button type="button" data-dec="${esc(id)}" aria-label="Less">−</button><span>${qty}</span><button type="button" data-inc="${esc(id)}" aria-label="More">+</button></div>
          <b class="cd-line">${money(b.price * qty)}</b></div>`).join("")}
        </div>
        <aside class="cd-sum"><h3>Order summary</h3>
          <p><span>Items (${t.count})</span><span>${money(t.sub)}</span></p>
          <p><span>Shipping</span><span>${t.ship ? money(t.ship) : "Free"}</span></p>
          <p class="tot"><span>Total</span><span>${money(t.tot)}</span></p>
          <div class="cd-bar"><i style="width:${Math.min(100, (t.sub / FREE_SHIP) * 100)}%"></i></div>
          <small>${t.sub >= FREE_SHIP ? "You get free shipping!" : "Add " + money(FREE_SHIP - t.sub) + " more for free shipping"}</small>
          <label for="t-checkout" class="cd-btn">Go to checkout</label>
          <a href="search.html" class="cd-link">Continue shopping</a></aside></div>`;
  }

  function renderCheckout(rows, t) {
    g("ckEmpty").hidden = rows.length > 0;
    g("ckWrap").hidden = !rows.length;
    g("ckSummary").innerHTML = `<h3>Your order</h3>
      ${rows.map(({ qty, b }) => `<p><span dir="auto">${esc(b.title)} × ${qty}</span><span>${money(b.price * qty)}</span></p>`).join("")}
      <p class="line"><span>Subtotal</span><span>${money(t.sub)}</span></p>
      <p><span>Shipping</span><span>${t.ship ? money(t.ship) : "Free"}</span></p>
      <p class="tot"><span>Total</span><span>${money(t.tot)}</span></p>
      <button type="submit" form="checkoutForm" class="cd-btn" id="ckBtn">Place order</button>
      <small>You pay in cash when the order arrives.</small>`;
  }

  function renderStats(count) {
    g("stOrders").textContent = orders.length;
    g("stFavs").textContent = store.get(KEYS.wish, []).length;
    g("stCart").textContent = count;
    g("cartCnt").textContent = count ? count : "";
  }

  /* Re-reads the cart and the wishlist (they live in localStorage, written by every page) */
  let lastWish = null;
  async function refresh() {
    if (!user) return;
    const cart = store.get(KEYS.cart, {});
    const wish = store.get(KEYS.wish, []).map(String);
    await load([...Object.keys(cart), ...wish]);
    const rows = cartRows(cart);
    const t = totals(rows);
    renderCart(rows, t);
    renderCheckout(rows, t);
    const sig = JSON.stringify(wish);
    if (sig !== lastWish) { lastWish = sig; renderFavs(wish); renderRecent(); } // keeps the hearts in sync
    renderStats(t.count);
  }
  window.addEventListener("unibooks:update", refresh);
  window.addEventListener("storage", refresh); // another tab changed the cart

  /* ---------- Show / hide the dashboard ---------- */
  function applyHash() {
    const tab = TABS[location.hash.slice(1)];
    if (user && tab) g(tab).checked = true;
  }

  function fillUser() {
    g("userAv").textContent = initials(user.name);
    g("userHello").textContent = "Welcome back, " + (user.name.trim().split(/\s+/)[0] || "reader") + "!";
    g("userSince").textContent = "Joined " + new Date(user.since).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    g("setName").value = g("ckName").value = user.name;
    g("setPhone").value = g("ckPhone").value = user.phone || "";
    g("setAddress").value = g("ckAddress").value = user.address || "";
    g("setEmail").value = user.email;
    g("setNews").checked = !!user.newsletter;
  }

  async function loadOrders() {
    orders = await getOrders();
    await load(orders.flatMap((o) => o.items.map((i) => i.id)));
    renderOrders();
    renderRecent();
  }

  async function enter() {
    fillUser();
    g("v-acc").checked = true;
    g("t-orders").checked = true;
    lastWish = null;
    await loadOrders();
    await refresh();
    applyHash();
  }

  function leave() {
    user = null;
    orders = [];
    g("v-in").checked = true;
    g("t-orders").checked = true;
  }

  /* ---------- Sign in / create account ---------- */
  function setupAuth(formId, emailId, msgId, handler) {
    const form = g(formId), email = g(emailId), msg = g(msgId);
    email.addEventListener("blur", () => {
      const v = email.value.trim();
      say(msg, v && !isEmail(v) ? "Please enter a valid email address." : "");
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const problem = await handler(msg);
        if (problem) say(msg, problem);
      } catch (err) {
        say(msg, { NO_ACCOUNT: "No account found with this email. Create one first.", BAD_PASSWORD: "Incorrect password.",
                   EXISTS: "An account with this email already exists. Try signing in." }[err.code] || "Something went wrong. Please try again.");
      }
      btn.disabled = false;
    });
  }

  setupAuth("loginForm", "loginEmail", "loginMsg", async () => {
    const e = g("loginEmail").value.trim(), p = g("loginPass").value;
    if (!isEmail(e)) return "Please enter a valid email address.";
    if (!p) return "Please enter your password.";
    user = await loginUser(e, p, g("loginRemember").checked);
    g("loginForm").reset();
    await enter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  setupAuth("signupForm", "signupEmail", "signupMsg", async () => {
    const n = g("signupName").value.trim(), e = g("signupEmail").value.trim(), p = g("signupPass").value;
    if (!n) return "Please enter your name.";
    if (!isEmail(e)) return "Please enter a valid email address.";
    if (p.length < 8) return "Password must be at least 8 characters.";
    if (!g("signupTerms").checked) return "Please agree to the Terms and Privacy Policy.";
    user = await registerUser({ name: n, email: e, password: p });
    g("signupForm").reset();
    await enter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  g("logoutBtn").addEventListener("click", async () => {
    await logoutUser();
    leave();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Settings ---------- */
  g("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = g("setMsg"), name = g("setName").value.trim();
    if (!name) return say(msg, "Please enter your name.");
    try {
      user = await updateUser({ name, phone: g("setPhone").value.trim(), address: g("setAddress").value.trim(), newsletter: g("setNews").checked });
      fillUser();
      say(msg, "Your changes were saved.", true);
    } catch {
      say(msg, "Could not save your changes. Please try again.");
    }
  });

  /* ---------- Checkout (demo: cash on delivery, no real payment) ---------- */
  g("checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = g("ckMsg");
    const name = g("ckName").value.trim(), phone = g("ckPhone").value.trim(), line = g("ckAddress").value.trim();
    const rows = cartRows(store.get(KEYS.cart, {}));
    if (!rows.length) return say(msg, "Your cart is empty.");
    if (!name) return say(msg, "Please enter your name.");
    if (phone.replace(/\D/g, "").length < 9) return say(msg, "Please enter a valid phone number.");
    if (line.length < 6) return say(msg, "Please enter your delivery address.");
    say(msg, "");
    const btn = g("ckBtn");
    btn.disabled = true;
    btn.textContent = "Placing order…";
    try {
      const o = await placeOrder({
        items: rows.map((r) => ({ id: r.id, qty: r.qty })),
        address: { name, phone, line }, payment: "cod", note: g("ckNote").value.trim(),
      });
      store.set(KEYS.cart, {}); // empties the cart (and triggers refresh)
      g("ckNote").value = "";
      await loadOrders();
      renderOrderDetail(o, true);
      g("t-od").checked = true;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      say(msg, "We couldn't place your order. Please try again.");
      btn.disabled = false;
      btn.textContent = "Place order";
    }
  });

  /* ---------- Buttons inside the dashboard ---------- */
  g("v-acc").closest(".acc").addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    const cart = store.get(KEYS.cart, {});
    if (d.view) {
      const o = orders.find((x) => x.id === d.view);
      if (o) { renderOrderDetail(o); g("t-od").checked = true; window.scrollTo({ top: 0, behavior: "smooth" }); }
    } else if (d.inc || d.dec) {
      const id = d.inc || d.dec;
      cart[id] = Math.max(1, Math.min((cart[id] || 1) + (d.inc ? 1 : -1), maxQty(id)));
      store.set(KEYS.cart, cart);
    } else if (d.rm) {
      delete cart[d.rm];
      store.set(KEYS.cart, cart);
    } else if ("print" in d) {
      window.print();
    }
  });

  /* ---------- Start ---------- */
  initBookGrid(g("favsGrid")); // cart button, heart and details popup: same code as the other pages
  initBookGrid(g("recentGrid"));
  window.addEventListener("hashchange", applyHash);
  (async () => {
    user = await getCurrentUser();
    user ? await enter() : leave();
  })();
})();



















// JS/account.js  (load it AFTER api.js)
// 1) email check on Sign in / Create account  2) builds the account lists from api.js books
document.addEventListener("DOMContentLoaded", async function () {
  /* ================= Email check ================= */
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function setupForm(formId, emailId, msgId, minPass) {
    const form = document.getElementById(formId);
    const emailInput = document.getElementById(emailId);
    const msg = document.getElementById(msgId);
    if (!form || !emailInput || !msg) return;
    const passInput = form.querySelector('input[type="password"]');
    const show = (t, color) => { msg.textContent = t; msg.style.color = color || ""; };

    emailInput.addEventListener("blur", function () {
      const v = emailInput.value.trim();
      if (v && !isEmail(v)) show("Please enter a valid email address.", "red");
      else show("");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!isEmail(emailInput.value.trim())) return show("Please enter a valid email address.", "red");
      if (passInput.value.length < minPass)
        return show(minPass > 1 ? "Password must be at least " + minPass + " characters." : "Please enter your password.", "red");
      show("");
      // DEMO: opens the dashboard. Replace with your real login request later.
      document.getElementById("v-acc").checked = true;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  setupForm("loginForm", "loginEmail", "loginMsg", 1);
  setupForm("signupForm", "signupEmail", "signupMsg", 8);

  /* ================= Account data ================= */
  const $ = (id) => document.getElementById(id);
  if (!$("ordersList") || typeof getBook !== "function") return;

  // Sample account data. Numbers are book ids from api.js. Backend later: fetch these.
  const ORDERS = [
    { id: "o1", no: "UB-20418", date: "25 Nov 2026", cls: "ship", label: "Shipped",   step: 2, note: "Expected delivery: 29 Nov 2026", items: [[1, 1], [6, 1]] },
    { id: "o2", no: "UB-20377", date: "12 Nov 2026", cls: "ok",   label: "Delivered", step: 3, note: "Delivered on 15 Nov 2026",       items: [[9, 1], [18, 1]] },
    { id: "o3", no: "UB-20291", date: "2 Oct 2026",  cls: "ok",   label: "Delivered", step: 3, note: "Delivered on 6 Oct 2026",        items: [[16, 2]] },
  ];
  const FAVS = [4, 23, 24];
  const CART = [{ id: 3, qty: 1 }, { id: 12, qty: 2 }, { id: 20, qty: 1 }];
  const FREE_SHIP = 15, SHIP = 2;

  const money = (n) => n.toFixed(2) + " JOD";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cover = (b) => `<img class="cov" src="${esc(b.cover)}" alt="">`;

  // load every book used on this page through api.js
  const ids = new Set([...FAVS, ...CART.map((c) => c.id), ...ORDERS.flatMap((o) => o.items.map((i) => i[0]))]);
  const B = {};
  await Promise.all([...ids].map(async (id) => { B[id] = await getBook(id); }));

  const totals = (o) => {
    const sub = o.items.reduce((a, [id, q]) => a + B[id].price * q, 0);
    const ship = sub >= FREE_SHIP ? 0 : SHIP;
    return { sub, ship, tot: sub + ship };
  };
  const steps = (s) => ["Placed", "Packed", "Shipped", "Delivered"]
    .map((n, i) => `<li class="${i < s || s === 3 ? "done" : i === s ? "now" : ""}">${n}</li>`).join("");

  /* ----- Orders + details ----- */
  $("ordersList").innerHTML = ORDERS.map((o) => {
    const t = totals(o), n = o.items.reduce((a, i) => a + i[1], 0);
    return `<div class="card order">
      <div class="ohead"><b>Order #${o.no}</b><span class="chip ${o.cls}">${o.label}</span></div>
      <p class="muted">${o.date} · ${n} item${n > 1 ? "s" : ""} · <b>${money(t.tot)}</b></p>
      ${o.step < 3 ? `<ol class="steps">${steps(o.step)}</ol>` : ""}
      <div class="mini">${o.items.map(([id]) => cover(B[id])).join("")}</div>
      <label for="t-${o.id}" class="btn sm" role="button">View order</label></div>`;
  }).join("");

  ORDERS.forEach((o) => {
    const t = totals(o);
    $("od-" + o.id).innerHTML = `
      <label for="t-orders" class="back"><i class="fa-solid fa-arrow-left"></i> Back to orders</label>
      <div class="card">
        <div class="ohead"><h2>Order #${o.no}</h2><span class="chip ${o.cls}">${o.label}</span></div>
        <p class="muted">Placed on ${o.date} · ${o.note}</p>
        <ol class="steps">${steps(o.step)}</ol>
      </div>
      <div class="card">
        ${o.items.map(([id, q]) => { const b = B[id]; return `<div class="li">${cover(b)}
          <div><h3 dir="auto">${esc(b.title)}</h3><p class="muted" dir="auto">${esc(b.author)} · Qty ${q}</p></div>
          <b>${money(b.price * q)}</b></div>`; }).join("")}
        <div class="sum">
          <p><span>Subtotal</span><span>${money(t.sub)}</span></p>
          <p><span>Shipping</span><span>${t.ship ? money(t.ship) : "Free"}</span></p>
          <p class="tot"><span>Total</span><span>${money(t.tot)}</span></p>
        </div>
      </div>
      <div class="info">
        <div class="card"><h3>Delivery address</h3><p class="muted">Lina Haddad<br>Abdoun, Amman, Jordan<br>+962 7 9000 0000</p></div>
        <div class="card"><h3>Payment</h3><p class="muted">Cash on delivery<br>Order total: ${money(t.tot)}</p></div>
      </div>
      <div class="acts2"><a href="#" class="btn sm">Download invoice</a><a href="#" class="btn sm ghost">Need help?</a></div>`;
  });

  /* ----- Recently bought (from delivered orders) ----- */
  const bought = [];
  ORDERS.filter((o) => o.step === 3).forEach((o) => o.items.forEach(([id]) => {
    if (!bought.some((x) => x.id === id)) bought.push({ id, date: o.date.replace(/ \d{4}$/, "") });
  }));
  $("recentGrid").innerHTML = bought.map(({ id, date }) => `
    <div class="card book">${cover(B[id])}
      <h3 dir="auto">${esc(B[id].title)}</h3><p class="muted">Bought ${date}</p>
      <button type="button" class="btn sm" data-add="${id}">Buy again</button></div>`).join("");

  /* ----- Favorites ----- */
  function renderFavs() {
    $("favsGrid").innerHTML = FAVS.length ? FAVS.map((id) => `
      <div class="card book">${cover(B[id])}
        <h3 dir="auto">${esc(B[id].title)}</h3><p class="muted">${money(B[id].price)}</p>
        <div class="acts"><button type="button" class="btn sm" data-add="${id}">Add to cart</button>
        <button type="button" class="heart" data-fav="${id}" aria-label="Remove from favorites"><i class="fa-solid fa-heart"></i></button></div></div>`).join("")
      : '<p class="muted">No favorites yet.</p>';
  }

  /* ----- Cart (detailed) ----- */
  const maxQty = (id) => Math.min(B[id].stock || 10, 10);
  function renderCart() {
    const sub = CART.reduce((a, c) => a + B[c.id].price * c.qty, 0);
    const ship = !CART.length || sub >= FREE_SHIP ? 0 : SHIP;
    const count = CART.reduce((a, c) => a + c.qty, 0);
    if (!CART.length) {
      $("cartBox").innerHTML = `<div class="cd-empty"><i class="fa-solid fa-cart-shopping"></i><h3>Your cart is empty</h3><a href="search.html" class="cd-btn">Browse books</a></div>`;
    } else {
      $("cartBox").innerHTML = `<div class="cd-wrap"><div class="cd-list">
        ${CART.map((c) => { const b = B[c.id]; return `<div class="cd-item">${cover(b)}
          <div class="cd-info"><h3 dir="auto">${esc(b.title)}</h3><p dir="auto">${esc(b.author)} · ${money(b.price)}</p>
            <button type="button" class="cd-rm" data-rm="${c.id}">Remove</button></div>
          <div class="cd-qty"><button type="button" data-dec="${c.id}" aria-label="Less">−</button><span>${c.qty}</span><button type="button" data-inc="${c.id}" aria-label="More">+</button></div>
          <b class="cd-line">${money(b.price * c.qty)}</b></div>`; }).join("")}
        </div>
        <aside class="cd-sum"><h3>Order summary</h3>
          <p><span>Items (${count})</span><span>${money(sub)}</span></p>
          <p><span>Shipping</span><span>${ship ? money(ship) : "Free"}</span></p>
          <p class="tot"><span>Total</span><span>${money(sub + ship)}</span></p>
          <div class="cd-bar"><i style="width:${Math.min(100, (sub / FREE_SHIP) * 100)}%"></i></div>
          <small>${sub >= FREE_SHIP ? "You get free shipping!" : "Add " + money(FREE_SHIP - sub) + " more for free shipping"}</small>
          <a href="cart.html" class="cd-btn">Go to checkout</a>
          <a href="search.html" class="cd-link">Continue shopping</a></aside></div>`;
    }
    stats(count);
  }

  function stats(count) {
    $("stOrders").textContent = ORDERS.length;
    $("stFavs").textContent = FAVS.length;
    $("stCart").textContent = count ?? CART.reduce((a, c) => a + c.qty, 0);
    $("cartCnt").textContent = $("stCart").textContent !== "0" ? $("stCart").textContent : "";
  }

  /* ----- Buttons ----- */
  document.querySelector(".dash").addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.add) {
      const id = +d.add, row = CART.find((c) => c.id === id);
      if (row) row.qty = Math.min(row.qty + 1, maxQty(id)); else CART.push({ id, qty: 1 });
      t.textContent = "Added ✓";
      renderCart();
    } else if (d.inc || d.dec) {
      const id = +(d.inc || d.dec), row = CART.find((c) => c.id === id);
      row.qty = Math.max(1, Math.min(row.qty + (d.inc ? 1 : -1), maxQty(id)));
      renderCart();
    } else if (d.rm) {
      CART.splice(CART.findIndex((c) => c.id === +d.rm), 1);
      renderCart();
    } else if (d.fav) {
      FAVS.splice(FAVS.indexOf(+d.fav), 1);
      renderFavs(); stats();
    }
  });

  renderFavs();
  renderCart();
});














// JS/account.js  
// 1) email check on Sign in / Create account  2) builds the account lists from api.js books
document.addEventListener("DOMContentLoaded", async function () {
  /* ================= Email check ================= */
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function setupForm(formId, emailId, msgId, minPass) {
    const form = document.getElementById(formId);
    const emailInput = document.getElementById(emailId);
    const msg = document.getElementById(msgId);
    if (!form || !emailInput || !msg) return;
    const passInput = form.querySelector('input[type="password"]');
    const show = (t, color) => { msg.textContent = t; msg.style.color = color || ""; };

    emailInput.addEventListener("blur", function () {
      const v = emailInput.value.trim();
      if (v && !isEmail(v)) show("Please enter a valid email address.", "red");
      else show("");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!isEmail(emailInput.value.trim())) return show("Please enter a valid email address.", "red");
      if (passInput.value.length < minPass)
        return show(minPass > 1 ? "Password must be at least " + minPass + " characters." : "Please enter your password.", "red");
      show("");
      // DEMO: opens the dashboard. Replace with your real login request later.
      document.getElementById("v-acc").checked = true;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  setupForm("loginForm", "loginEmail", "loginMsg", 1);
  setupForm("signupForm", "signupEmail", "signupMsg", 8);

  /* ================= Account data ================= */
  const $ = (id) => document.getElementById(id);
  if (!$("ordersList") || typeof getBook !== "function") return;

  /* ----- Open a tab from a link: account.html#cart ----- */
  const TABS = { cart: "t-cart", orders: "t-orders", favorites: "t-favs", membership: "t-member", settings: "t-set" };
  function openFromHash() {
    const tab = TABS[location.hash.slice(1)];
    if (!tab) return;
    // DEMO: skips the sign-in card. With a real login, only do this when the user is logged in.
    $("v-acc").checked = true;
    $(tab).checked = true;
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  // Sample account data. Numbers are book ids from api.js. Backend later: fetch these.
  const ORDERS = [
    { id: "o1", no: "UB-20418", date: "25 Nov 2026", cls: "ship", label: "Shipped",   step: 2, note: "Expected delivery: 29 Nov 2026", items: [[1, 1], [6, 1]] },
    { id: "o2", no: "UB-20377", date: "12 Nov 2026", cls: "ok",   label: "Delivered", step: 3, note: "Delivered on 15 Nov 2026",       items: [[9, 1], [18, 1]] },
    { id: "o3", no: "UB-20291", date: "2 Oct 2026",  cls: "ok",   label: "Delivered", step: 3, note: "Delivered on 6 Oct 2026",        items: [[16, 2]] },
  ];
  const FAVS = [4, 23, 24];
  const CART = [{ id: 3, qty: 1 }, { id: 12, qty: 2 }, { id: 20, qty: 1 }];
  const FREE_SHIP = 15, SHIP = 2;

  const money = (n) => n.toFixed(2) + " JOD";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cover = (b) => `<img class="cov" src="${esc(b.cover)}" alt="">`;

  // load every book used on this page through api.js
  const ids = new Set([...FAVS, ...CART.map((c) => c.id), ...ORDERS.flatMap((o) => o.items.map((i) => i[0]))]);
  const B = {};
  await Promise.all([...ids].map(async (id) => { B[id] = await getBook(id); }));

  const totals = (o) => {
    const sub = o.items.reduce((a, [id, q]) => a + B[id].price * q, 0);
    const ship = sub >= FREE_SHIP ? 0 : SHIP;
    return { sub, ship, tot: sub + ship };
  };
  const steps = (s) => ["Placed", "Packed", "Shipped", "Delivered"]
    .map((n, i) => `<li class="${i < s || s === 3 ? "done" : i === s ? "now" : ""}">${n}</li>`).join("");

  /* ----- Orders + details ----- */
  $("ordersList").innerHTML = ORDERS.map((o) => {
    const t = totals(o), n = o.items.reduce((a, i) => a + i[1], 0);
    return `<div class="card order">
      <div class="ohead"><b>Order #${o.no}</b><span class="chip ${o.cls}">${o.label}</span></div>
      <p class="muted">${o.date} · ${n} item${n > 1 ? "s" : ""} · <b>${money(t.tot)}</b></p>
      ${o.step < 3 ? `<ol class="steps">${steps(o.step)}</ol>` : ""}
      <div class="mini">${o.items.map(([id]) => cover(B[id])).join("")}</div>
      <label for="t-${o.id}" class="btn sm" role="button">View order</label></div>`;
  }).join("");

  ORDERS.forEach((o) => {
    const t = totals(o);
    $("od-" + o.id).innerHTML = `
      <label for="t-orders" class="back"><i class="fa-solid fa-arrow-left"></i> Back to orders</label>
      <div class="card">
        <div class="ohead"><h2>Order #${o.no}</h2><span class="chip ${o.cls}">${o.label}</span></div>
        <p class="muted">Placed on ${o.date} · ${o.note}</p>
        <ol class="steps">${steps(o.step)}</ol>
      </div>
      <div class="card">
        ${o.items.map(([id, q]) => { const b = B[id]; return `<div class="li">${cover(b)}
          <div><h3 dir="auto">${esc(b.title)}</h3><p class="muted" dir="auto">${esc(b.author)} · Qty ${q}</p></div>
          <b>${money(b.price * q)}</b></div>`; }).join("")}
        <div class="sum">
          <p><span>Subtotal</span><span>${money(t.sub)}</span></p>
          <p><span>Shipping</span><span>${t.ship ? money(t.ship) : "Free"}</span></p>
          <p class="tot"><span>Total</span><span>${money(t.tot)}</span></p>
        </div>
      </div>
      <div class="info">
        <div class="card"><h3>Delivery address</h3><p class="muted">Lina Haddad<br>Abdoun, Amman, Jordan<br>+962 7 9000 0000</p></div>
        <div class="card"><h3>Payment</h3><p class="muted">Cash on delivery<br>Order total: ${money(t.tot)}</p></div>
      </div>
      <div class="acts2"><a href="#" class="btn sm">Download invoice</a><a href="#" class="btn sm ghost">Need help?</a></div>`;
  });

  /* ----- Recently bought (from delivered orders) ----- */
  const bought = [];
  ORDERS.filter((o) => o.step === 3).forEach((o) => o.items.forEach(([id]) => {
    if (!bought.some((x) => x.id === id)) bought.push({ id, date: o.date.replace(/ \d{4}$/, "") });
  }));
  $("recentGrid").innerHTML = bought.map(({ id, date }) => `
    <div class="card book">${cover(B[id])}
      <h3 dir="auto">${esc(B[id].title)}</h3><p class="muted">Bought ${date}</p>
      <button type="button" class="btn sm" data-add="${id}">Buy again</button></div>`).join("");

  /* ----- Favorites ----- */
  function renderFavs() {
    $("favsGrid").innerHTML = FAVS.length ? FAVS.map((id) => `
      <div class="card book">${cover(B[id])}
        <h3 dir="auto">${esc(B[id].title)}</h3><p class="muted">${money(B[id].price)}</p>
        <div class="acts"><button type="button" class="btn sm" data-add="${id}">Add to cart</button>
        <button type="button" class="heart" data-fav="${id}" aria-label="Remove from favorites"><i class="fa-solid fa-heart"></i></button></div></div>`).join("")
      : '<p class="muted">No favorites yet.</p>';
  }

  /* ----- Cart (detailed) ----- */
  const maxQty = (id) => Math.min(B[id].stock || 10, 10);
  function renderCart() {
    const sub = CART.reduce((a, c) => a + B[c.id].price * c.qty, 0);
    const ship = !CART.length || sub >= FREE_SHIP ? 0 : SHIP;
    const count = CART.reduce((a, c) => a + c.qty, 0);
    if (!CART.length) {
      $("cartBox").innerHTML = `<div class="cd-empty"><i class="fa-solid fa-cart-shopping"></i><h3>Your cart is empty</h3><a href="search.html" class="cd-btn">Browse books</a></div>`;
    } else {
      $("cartBox").innerHTML = `<div class="cd-wrap"><div class="cd-list">
        ${CART.map((c) => { const b = B[c.id]; return `<div class="cd-item">${cover(b)}
          <div class="cd-info"><h3 dir="auto">${esc(b.title)}</h3><p dir="auto">${esc(b.author)} · ${money(b.price)}</p>
            <button type="button" class="cd-rm" data-rm="${c.id}">Remove</button></div>
          <div class="cd-qty"><button type="button" data-dec="${c.id}" aria-label="Less">−</button><span>${c.qty}</span><button type="button" data-inc="${c.id}" aria-label="More">+</button></div>
          <b class="cd-line">${money(b.price * c.qty)}</b></div>`; }).join("")}
        </div>
        <aside class="cd-sum"><h3>Order summary</h3>
          <p><span>Items (${count})</span><span>${money(sub)}</span></p>
          <p><span>Shipping</span><span>${ship ? money(ship) : "Free"}</span></p>
          <p class="tot"><span>Total</span><span>${money(sub + ship)}</span></p>
          <div class="cd-bar"><i style="width:${Math.min(100, (sub / FREE_SHIP) * 100)}%"></i></div>
          <small>${sub >= FREE_SHIP ? "You get free shipping!" : "Add " + money(FREE_SHIP - sub) + " more for free shipping"}</small>
          <a href="cart.html" class="cd-btn">Go to checkout</a>
          <a href="search.html" class="cd-link">Continue shopping</a></aside></div>`;
    }
    stats(count);
  }

  function stats(count) {
    $("stOrders").textContent = ORDERS.length;
    $("stFavs").textContent = FAVS.length;
    $("stCart").textContent = count ?? CART.reduce((a, c) => a + c.qty, 0);
    $("cartCnt").textContent = $("stCart").textContent !== "0" ? $("stCart").textContent : "";
  }

  /* ----- Buttons ----- */
  document.querySelector(".dash").addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.add) {
      const id = +d.add, row = CART.find((c) => c.id === id);
      if (row) row.qty = Math.min(row.qty + 1, maxQty(id)); else CART.push({ id, qty: 1 });
      t.textContent = "Added ✓";
      renderCart();
    } else if (d.inc || d.dec) {
      const id = +(d.inc || d.dec), row = CART.find((c) => c.id === id);
      row.qty = Math.max(1, Math.min(row.qty + (d.inc ? 1 : -1), maxQty(id)));
      renderCart();
    } else if (d.rm) {
      CART.splice(CART.findIndex((c) => c.id === +d.rm), 1);
      renderCart();
    } else if (d.fav) {
      FAVS.splice(FAVS.indexOf(+d.fav), 1);
      renderFavs(); stats();
    }
  });

  renderFavs();
  renderCart();
});