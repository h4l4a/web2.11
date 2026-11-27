document.addEventListener("DOMContentLoaded", function () {
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function setupForm(formId, emailId, msgId, minPass) {
    const form = document.getElementById(formId);
    const emailInput = document.getElementById(emailId);
    const msg = document.getElementById(msgId);
    if (!form || !emailInput || !msg) return;

    const passInput = form.querySelector('input[type="password"]');
    const show = (text, color) => {
      msg.textContent = text;
      msg.style.color = color || "";
    };

    // check the email when the person leaves the field
    emailInput.addEventListener("blur", function () {
      const v = emailInput.value.trim();
      if (v && !isEmail(v)) show("Please enter a valid email address.", "red");
      else show("");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!isEmail(emailInput.value.trim())) {
        show("Please enter a valid email address.", "red");
        return;
      }
      if (passInput.value.length < minPass) {
        show(
          minPass > 1
            ? "Password must be at least " + minPass + " characters."
            : "Please enter your password.",
          "red"
        );
        return;
      }

      show("");
      // DEMO: opens the dashboard. Replace with your real login request later.
      document.getElementById("v-acc").checked = true;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  setupForm("loginForm", "loginEmail", "loginMsg", 1);
  setupForm("signupForm", "signupEmail", "signupMsg", 8);
});





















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