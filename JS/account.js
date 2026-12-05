/* =========================================================
   Account page   (load order: config, api, core, include, nav, promo, books, account)
   - sign in (email, Google, Apple)      -> api.js
   - orders (current + previous), profile, checkout -> api.js
   - cart + favorites                    -> localStorage, per user (core.js), the same ones every page uses
   - prices, offers, delivery rule       -> UBPricing (promo.js)
   ========================================================= */
(() => {
  if (!$("ordersList")) return;

  const TABS = {
    cart: "t-cart",
    orders: "t-orders",
    favorites: "t-favs",
    recent: "t-recent",
    settings: "t-set",
    checkout: "t-checkout",
  };
  const STEPS = ["Placed", "Packed", "Shipped", "Delivered"];
  const STATUSES = ["placed", "packed", "shipped", "delivered"];
  const LABELS = {
    placed: "Processing",
    packed: "Packed",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  const NEXT = safeNext(new URLSearchParams(location.search).get("next"));
  const PHONE = UB_CONFIG.phones[0];

  const addDays = (iso, d) => new Date(Date.parse(iso) + d * 864e5);
  const fmtDate = (d) =>
    new Date(d).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const cover = (src) => `<img src="${esc(src || "")}" alt="" loading="lazy">`;
  const empty = (icon, title, link) =>
    `<div class="cd-empty"><i class="fa-solid ${icon}"></i><h3>${title}</h3>${link ? `<a href="${link[0]}" class="cd-btn">${link[1]}</a>` : ""}</div>`;
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  let user = null;
  let orders = [];
  const B = {}; // books already loaded through getBook() (cart, favorites)
  const book = async (id) => (B[id] ??= await getBook(id).catch(() => null));
  const load = (ids) => Promise.all([...new Set(ids.map(String))].map(book));

  /* ---------- Orders: current (on the way) and previous (delivered) ---------- */
  const stepOf = (o) => STATUSES.indexOf(o.status);
  const isCurrent = (o) => o.status !== "delivered" && o.status !== "cancelled";
  const awaiting = (o) =>
    o.paymentMethod === "cliq" && !o.isPaid && o.status !== "cancelled";
  const bookCount = (o) =>
    o.items
      .filter((i) => i.type !== "subscription")
      .reduce((a, i) => a + i.quantity, 0);
  const itemCount = (o) => o.items.reduce((a, i) => a + i.quantity, 0);

  const stepsHtml = (o) => {
    const s = stepOf(o);
    return `<ol class="steps">${STEPS.map((n, i) => `<li class="${s === 3 || i < s ? "done" : i === s ? "now" : ""}">${n}</li>`).join("")}</ol>`;
  };
  const chipOf = (o) =>
    awaiting(o)
      ? '<span class="chip ship">Awaiting payment</span>'
      : `<span class="chip ${o.status === "delivered" ? "ok" : o.status === "cancelled" ? "off" : "ship"}">${LABELS[o.status] || o.status}</span>`;
  const noteOf = (o) =>
    o.status === "cancelled"
      ? "This order was cancelled"
      : awaiting(o)
        ? "We start as soon as your payment is confirmed"
        : o.status === "delivered"
          ? "Delivered"
          : "Expected delivery: " + fmtDate(addDays(o.placedAt, 4));
  const waReceipt = (o) =>
    waLink(
      `Hello Uni Books, here is the payment receipt for order #${o.orderNo} (${money(o.total)}).`,
    );
  const govName = (o) => (o.governorate ? UBGov.find(o.governorate).name : "");

  /* the books of an order, as they were when it was placed */
  const itemsHtml = (o) =>
    `<ul class="o-items">${o.items
      .map(
        (i) => `<li>${cover(i.cover || B[i.bookId]?.cover)}
        <div><b>${esc(i.title)}</b><span>${esc(i.author || "")}</span></div>
        <em>${i.quantity} × ${money(i.unitPrice)}</em><strong>${money(i.quantity * i.unitPrice)}</strong></li>`,
      )
      .join("")}</ul>`;

  function orderCard(o) {
    const n = itemCount(o);
    return `<div class="card order">
      <div class="ohead"><b>Order #${esc(o.orderNo)}</b>${chipOf(o)}</div>
      <p class="muted">${fmtDate(o.placedAt)} · ${n} item${n > 1 ? "s" : ""} · <b>${money(o.total)}</b> · ${noteOf(o)}</p>
      ${isCurrent(o) && !o.hasSubscription ? stepsHtml(o) : ""}
      ${itemsHtml(o)}
      <div class="o-actions"><button type="button" class="btn sm" data-view="${esc(o.id)}">View details</button>
      ${o.status === "delivered" ? '<button type="button" class="btn sm ghost" data-rate><i class="fa-regular fa-star"></i> Rate Uni Books</button>' : ""}</div></div>`;
  }

  function renderOrders() {
    if (!orders.length)
      return ($("ordersList").innerHTML = empty(
        "fa-box-open",
        "No orders yet",
        ["search.html", "Start shopping"],
      ));
    const now = orders.filter(isCurrent);
    const before = orders.filter((o) => !isCurrent(o));
    const block = (title, list, none) =>
      `<section class="o-sec"><h3>${title} <span>${list.length}</span></h3>
       <div class="stack">${list.length ? list.map(orderCard).join("") : `<p class="o-none">${none}</p>`}</div></section>`;
    $("ordersList").innerHTML =
      block("Current orders", now, "No orders on the way right now.") +
      block("Previous orders", before, "No previous orders yet.");
  }

  function renderOrderDetail(o, fresh) {
    const cliq = o.paymentMethod === "cliq";
    $("orderDetail").innerHTML = `
      <label for="t-orders" class="back"><i class="fa-solid fa-arrow-left"></i> Back to orders</label>
      ${fresh ? `<div class="notice"><i class="fa-solid fa-circle-check"></i> Thank you! Your order #${esc(o.orderNo)} has been placed.</div>` : ""}
      ${
        awaiting(o)
          ? `<div class="notice notice--pay"><i class="fa-brands fa-whatsapp"></i>
        <div><b>One last step:</b> transfer <b>${money(o.total)}</b> with CliQ or your e-wallet, then send us the receipt on WhatsApp (${esc(PHONE)}).
        ${o.hasSubscription ? "Your Diamond membership starts as soon as we confirm it." : ""}
        <a class="btn sm" href="${waReceipt(o)}" target="_blank" rel="noopener">Send the receipt</a></div></div>`
          : ""
      }
      <div class="card">
        <div class="ohead"><h2>Order #${esc(o.orderNo)}</h2>${chipOf(o)}</div>
        <p class="muted">Placed on ${fmtDate(o.placedAt)} · ${noteOf(o)}</p>
        ${o.status === "cancelled" || o.hasSubscription ? "" : stepsHtml(o)}
      </div>
      <div class="card">
        <h3>Items (${itemCount(o)})</h3>
        ${itemsHtml(o)}
        <div class="sum">
          <p><span>Subtotal</span><span>${money(o.subtotal)}</span></p>
          ${o.discountAmount > 0 ? `<p class="save"><span>${esc(o.discountLabel)}</span><span>−${money(o.discountAmount)}</span></p>` : ""}
          ${bookCount(o) ? `<p><span>Delivery${govName(o) ? " to " + esc(govName(o)) : ""}</span><span>${o.shippingFee ? money(o.shippingFee) : "Free"}</span></p>` : ""}
          <p class="tot"><span>Total</span><span>${money(o.total)}</span></p>
        </div>
      </div>
      <div class="info">
        <div class="card"><h3>${bookCount(o) ? "Delivery address" : "Contact"}</h3><p class="muted" dir="auto">${esc(o.customerName)}<br>${[govName(o), o.address].filter(Boolean).map(esc).join(" · ")}${govName(o) || o.address ? "<br>" : ""}${esc(o.phone)}${o.note ? `<br><i>“${esc(o.note)}”</i>` : ""}</p></div>
        <div class="card"><h3>Payment</h3><p class="muted">${cliq ? "CliQ / e-wallet" : "Cash on delivery"}<br>${o.isPaid ? "Paid" : "Amount due: " + money(o.total)}</p></div>
      </div>
      <div class="acts2"><button type="button" class="btn sm" data-print>Print invoice</button><a href="${waLink("Hello Uni Books, I need help with order #" + o.orderNo)}" target="_blank" rel="noopener" class="btn sm ghost">Need help?</a></div>`;
  }

  /* ---------- Recently bought / favorites: the same book cards as the rest of the site ---------- */
  function renderRecent() {
    const grid = $("recentGrid");
    const ids = [];
    orders
      .filter((o) => o.status === "delivered")
      .forEach((o) =>
        o.items.forEach(
          (i) =>
            i.type === "subscription" ||
            ids.includes(String(i.bookId)) ||
            ids.push(String(i.bookId)),
        ),
      );
    const list = ids.map((id) => B[id]).filter(Boolean);
    list.length
      ? renderBooks(grid, list)
      : (grid.innerHTML = empty("fa-clock-rotate-left", "Nothing here yet", [
          "search.html",
          "Browse books",
        ]));
  }
  function renderFavs(wish) {
    const grid = $("favsGrid");
    const list = wish.map((id) => B[id]).filter(Boolean);
    list.length
      ? renderBooks(grid, list)
      : (grid.innerHTML = empty("fa-heart", "No favorites yet", [
          "search.html",
          "Browse books",
        ]));
  }

  /* ---------- Cart ---------- */
  const maxQty = (id) =>
    Math.min(stockOf(B[id]), B[id]?.type === "subscription" ? 1 : 10);
  const cartRows = (cart) =>
    Object.entries(cart)
      .filter(([id]) => B[id])
      .map(([id, qty]) => ({ id, qty, b: B[id] }));
  const priceOf = (rows) => UBPricing.price(rows);

  const perkLine = (t) =>
    t.discount
      ? `<p class="save"><span>${esc(t.discountLabel)}</span><span>−${money(t.discount)}</span></p>`
      : "";
  const shipLine = (t) =>
    t.bookCount
      ? `<p><span>Delivery to ${esc(t.governorate.name)}</span><span>${t.freeBy === "offer" ? "Free (offer)" : t.shipping ? money(t.shipping) : "Free"}</span></p>`
      : "";
  const hint = (t) => {
    if (!t.bookCount) return "";
    if (t.member)
      return "<small>Delivery is added to every Diamond purchase.</small>";
    if (t.freeBy === "offer")
      return "<small>Free delivery offer applied.</small>";
    if (t.freeBy === "books")
      return `<div class="cd-bar"><i style="width:100%"></i></div><small>You get free delivery to ${esc(t.governorate.name)}!</small>`;
    const need = t.governorate.freeFromBooks;
    return `<div class="cd-bar"><i style="width:${Math.min(100, (t.bookCount / need) * 100)}%"></i></div>
      <small>Add ${t.booksLeft} more book${t.booksLeft > 1 ? "s" : ""} for free delivery to ${esc(t.governorate.name)}.</small>`;
  };
  function offerNote(t) {
    if (t.member)
      return '<small class="offer-note"><i class="fa-solid fa-gem"></i> Your Diamond discount is included. It can’t be combined with offers.</small>';
    const o = UBPromo.offer;
    if (o?.kind === "percent" && t.subtotal)
      return `<small class="offer-note"><i class="fa-solid fa-tag"></i> ${o.value}% offer included.</small>`;
    if (o?.kind === "shipping" && t.bookCount)
      return '<small class="offer-note"><i class="fa-solid fa-truck-fast"></i> Free delivery offer included.</small>';
    return "";
  }

  function renderCart(rows, t) {
    $("cartBox").innerHTML = !rows.length
      ? empty("fa-cart-shopping", "Your cart is empty", [
          "search.html",
          "Browse books",
        ])
      : `<div class="cd-wrap"><div class="cd-list">
        ${rows
          .map(
            ({ id, qty, b }) => `<div class="cd-item">${cover(b.cover)}
          <div class="cd-info"><h3>${esc(b.title)}</h3><p>${esc(b.author)} · ${money(b.price)}</p>
            <button type="button" class="cd-rm" data-rm="${esc(id)}">Remove</button></div>
          <div class="cd-qty"><button type="button" data-dec="${esc(id)}" aria-label="Less">−</button><span>${qty}</span><button type="button" data-inc="${esc(id)}" aria-label="More">+</button></div>
          <b class="cd-line">${money(b.price * qty)}</b></div>`,
          )
          .join("")}
        </div>
        <aside class="cd-sum"><h3>Order summary</h3>
          ${t.bookCount ? `<label class="cd-gov">Deliver to <select id="cartGov">${UBGov.options(t.governorate.slug)}</select></label>` : ""}
          <p><span>Items (${t.count})</span><span>${money(t.subtotal + t.subscription)}</span></p>
          ${perkLine(t)}${shipLine(t)}
          <p class="tot"><span>Total</span><span>${money(t.total)}</span></p>
          ${hint(t)}
          ${offerNote(t)}
          <label for="t-checkout" class="cd-btn">Go to checkout</label>
          <a href="search.html" class="cd-link">Continue shopping</a></aside></div>`;
  }

  function renderCheckout(rows, t) {
    $("ckEmpty").hidden = rows.length > 0;
    $("ckWrap").hidden = !rows.length;
    $("ckSummary").innerHTML = `<h3>Your order</h3>
      ${rows.map(({ qty, b }) => `<p><span dir="auto">${esc(b.title)} × ${qty}</span><span>${money(b.price * qty)}</span></p>`).join("")}
      <p class="line"><span>Subtotal</span><span>${money(t.subtotal + t.subscription)}</span></p>
      ${perkLine(t)}${shipLine(t)}
      <p class="tot"><span>Total</span><span>${money(t.total)}</span></p>
      ${hint(t)}
      <button type="submit" form="checkoutForm" class="cd-btn" id="ckBtn">Place order</button>
      <small id="ckHint"></small>`;
    if ($("ckGov").value !== t.governorate.slug)
      $("ckGov").value = t.governorate.slug;
    syncPayment(rows);
  }

  /* The Diamond Subscription can only be paid with CliQ / an e-wallet, and needs no delivery address */
  function syncPayment(rows) {
    const sub = rows.some((r) => r.b.type === "subscription");
    const subOnly =
      rows.length > 0 && rows.every((r) => r.b.type === "subscription");
    const cod = document.querySelector("#payCod input");
    const cliq = document.querySelector("#payCliq input");
    cod.disabled = sub;
    $("payCod").classList.toggle("off", sub);
    if (sub) cliq.checked = true;
    const pick = document.querySelector('input[name="pay"]:checked');
    $("payCod").classList.toggle("on", pick === cod);
    $("payCliq").classList.toggle("on", pick === cliq);
    const note = $("payNote");
    note.hidden = !sub;
    note.textContent = sub
      ? "The Diamond Subscription is paid with CliQ or an e-wallet. Your membership starts once we confirm the payment."
      : "";
    const hintEl = $("ckHint");
    if (hintEl)
      hintEl.textContent =
        pick === cliq
          ? "You pay by CliQ / e-wallet after placing the order."
          : "You pay in cash when the order arrives.";
    $("ckAddress").closest(".fld").hidden = subOnly;
    $("ckGov").closest(".fld").hidden = subOnly;
  }
  document.querySelector(".p-checkout")?.addEventListener("change", (e) => {
    if (e.target.name === "pay")
      syncPayment(cartRows(store.get(KEYS.cart, {})));
    if (e.target.id === "ckGov") UBGov.set(e.target.value); // refresh() runs from the store event
  });
  $("cartBox").addEventListener(
    "change",
    (e) => e.target.id === "cartGov" && UBGov.set(e.target.value),
  );

  function renderStats(count) {
    $("stOrders").textContent = orders.length;
    $("stFavs").textContent = store.get(KEYS.wish, []).length;
    $("stCart").textContent = count;
    $("cartCnt").textContent = count ? count : "";
  }

  /* Re-reads the cart and the favorites (written by every page) and redraws */
  let lastWish = null;
  async function refresh() {
    if (!user) return;
    const cart = store.get(KEYS.cart, {});
    const wish = store.get(KEYS.wish, []).map(String);
    await load([...Object.keys(cart), ...wish]);
    /* an item that can't be sold any more (e.g. the Diamond Subscription after December) leaves the cart */
    const gone = Object.keys(cart).filter((id) => !B[id]);
    if (gone.length) {
      gone.forEach((id) => delete cart[id]);
      return store.set(KEYS.cart, cart); // triggers refresh again
    }
    const rows = cartRows(cart);
    const t = priceOf(rows);
    renderCart(rows, t);
    renderCheckout(rows, t);
    const sig = JSON.stringify(wish);
    if (sig !== lastWish) {
      lastWish = sig;
      renderFavs(wish);
      renderRecent();
    }
    renderStats(t.count);
  }
  window.addEventListener("unibooks:update", refresh);
  window.addEventListener("storage", refresh);
  window.addEventListener("ub:promo", refresh);

  /* ---------- Show / hide the dashboard ---------- */
  function applyHash() {
    const tab = TABS[location.hash.slice(1)];
    if (user && tab) $(tab).checked = true;
  }

  function fillUser() {
    $("userAv").textContent = initialsOf(user.name);
    $("userHello").textContent =
      "Welcome back, " + (user.name.trim().split(/\s+/)[0] || "reader") + "!";
    $("userSince").textContent =
      "Joined " +
      new Date(user.createdAt).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      });
    const gem = $("userGem");
    gem.hidden = !user.diamond;
    if (user.diamond)
      gem.querySelector("span").textContent =
        `Diamond member · ${user.diamond.percent}% off until ${fmtDate(user.diamond.until)}`;
    $("setName").value = $("ckName").value = user.name;
    $("setPhone").value = $("ckPhone").value = user.phone || "";
    $("setAddress").value = $("ckAddress").value = user.address || "";
    $("setEmail").value = user.email;
    $("setNews").checked = !!user.newsletter;
    $("setGov").innerHTML = $("ckGov").innerHTML = UBGov.options(
      user.governorate || UBGov.get(),
    );
    $("setGov").value = user.governorate || UBGov.get();
    $("ckGov").value = UBGov.get();
  }

  async function loadOrders() {
    try {
      orders = await getOrders();
    } catch {
      orders = [];
    }
    await load(
      orders.flatMap((o) =>
        o.items.filter((i) => i.type !== "subscription").map((i) => i.bookId),
      ),
    );
    renderOrders();
    renderRecent();
  }

  async function enter() {
    fillUser();
    $("v-acc").checked = true;
    $("t-orders").checked = true;
    lastWish = null;
    await loadOrders();
    await refresh();
    applyHash();
  }
  function leave() {
    user = null;
    orders = [];
    $("v-in").checked = true;
    $("t-orders").checked = true;
  }

  /* ---------- Sign in ---------- */
  const finish = async (u) => {
    user = u;
    Session.set(u);
    if (NEXT) return (location.href = NEXT); // back to what they were doing
    await enter();
    scrollTop();
  };

  $("loginEmail").addEventListener("blur", () => {
    const v = $("loginEmail").value.trim();
    say(
      $("loginMsg"),
      v && !isEmail(v) ? "Please enter a valid email address." : "",
    );
  });
  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("loginMsg");
    const em = $("loginEmail").value.trim();
    const pw = $("loginPass").value;
    if (!isEmail(em)) return say(msg, "Please enter a valid email address.");
    if (!pw) return say(msg, "Please enter your password.");
    const btn = e.submitter || e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const u = await loginUser(em, pw, $("loginRemember").checked);
      $("loginForm").reset();
      say(msg, "");
      await finish(u);
    } catch (err) {
      say(
        msg,
        {
          NO_ACCOUNT: "No account found with this email. Sign up first.",
          BAD_PASSWORD: "Incorrect password.",
        }[err.code] || "Something went wrong. Please try again.",
      );
    }
    btn.disabled = false;
  });

  bindSocial($("socialBox"), {
    next: NEXT,
    onUser: finish,
    onError: () =>
      say($("loginMsg"), "We couldn't sign you in. Please try again."),
  });

  if (NEXT) {
    $("signupLink").href = "register.html?next=" + encodeURIComponent(NEXT);
    $("nextNote").hidden = false;
    $("nextNote").textContent = "Sign in to continue.";
  }

  $("logoutBtn").addEventListener("click", async () => {
    try {
      await logoutUser();
    } catch {}
    Session.set(null);
    leave();
    scrollTop();
  });

  /* ---------- Settings ---------- */
  $("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("setMsg");
    const name = $("setName").value.trim();
    if (!name) return say(msg, "Please enter your name.");
    try {
      user = await updateUser({
        name,
        phone: $("setPhone").value.trim(),
        governorate: $("setGov").value,
        address: $("setAddress").value.trim(),
        newsletter: $("setNews").checked,
      });
      Session.set(user);
      UBGov.set($("setGov").value);
      fillUser();
      say(msg, "Your changes were saved.", true);
    } catch {
      say(msg, "Could not save your changes. Please try again.");
    }
  });

  /* ---------- Checkout ---------- */
  $("checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("ckMsg");
    const name = $("ckName").value.trim();
    const phone = $("ckPhone").value.trim();
    const line = $("ckAddress").value.trim();
    const rows = cartRows(store.get(KEYS.cart, {}));
    const physical = rows.some((r) => r.b.type !== "subscription");
    const paymentMethod = document.querySelector(
      'input[name="pay"]:checked',
    ).value;
    if (!rows.length) return say(msg, "Your cart is empty.");
    if (!name) return say(msg, "Please enter your name.");
    if (phone.replace(/\D/g, "").length < 9)
      return say(msg, "Please enter a valid phone number.");
    if (physical && line.length < 6)
      return say(msg, "Please enter your delivery address.");
    say(msg, "");
    const btn = $("ckBtn");
    btn.disabled = true;
    btn.textContent = "Placing order…";
    try {
      const o = await placeOrder({
        items: rows.map((r) => ({ bookId: r.id, quantity: r.qty })),
        customerName: name,
        phone,
        governorate: physical ? $("ckGov").value : "",
        address: physical ? line : "",
        paymentMethod,
        note: $("ckNote").value.trim(),
      });
      store.set(KEYS.cart, {}); // empties the cart (and triggers refresh)
      $("ckNote").value = "";
      await loadOrders();
      renderOrderDetail(o, true);
      $("t-od").checked = true;
      scrollTop();
    } catch (err) {
      const text = {
        LOGIN: "Your session ended. Please sign in again.",
        STOCK:
          "One of the books just ran out of stock. Please check your cart.",
        CLOSED: "The Diamond Subscription is only available in December.",
        GONE: "One of the items isn't available any more.",
        ALREADY_MEMBER: "You already have an active Diamond membership.",
        PAYMENT: "Please choose another payment method.",
      }[err.code];
      if (err.code === "LOGIN") {
        Session.set(null);
        leave();
      }
      say(msg, text || "We couldn't place your order. Please try again.");
      btn.disabled = false;
      btn.textContent = "Place order";
      refresh();
    }
  });

  /* ---------- Buttons inside the dashboard ---------- */
  $("v-acc")
    .closest(".acc")
    .addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      const d = t.dataset;
      const cart = store.get(KEYS.cart, {});
      if (d.view) {
        const o = orders.find((x) => String(x.id) === d.view);
        if (o) {
          renderOrderDetail(o);
          $("t-od").checked = true;
          scrollTop();
        }
      } else if (d.inc || d.dec) {
        const id = d.inc || d.dec;
        cart[id] = Math.max(
          1,
          Math.min((cart[id] || 1) + (d.inc ? 1 : -1), maxQty(id)),
        );
        store.set(KEYS.cart, cart);
      } else if (d.rm) {
        delete cart[d.rm];
        store.set(KEYS.cart, cart);
      } else if ("print" in d) {
        window.print();
      }
    });

  /* ---------- Start ---------- */
  initBookGrid($("favsGrid")); // cart button, heart and details popup: same code as the other pages
  initBookGrid($("recentGrid"));
  window.addEventListener("hashchange", applyHash);
  (async () => {
    user = await Session.ready;
    if (user && NEXT) return (location.href = NEXT); // already signed in (the page is leaving)
    user ? await enter() : leave();
    document.querySelector(".acc").classList.remove("is-loading"); // now we know which one to show
    await UBPromo.loaded;
    refresh();
  })();
})();
