/* =========================================================
   UniBooks - offers bar + pricing  (load after core.js, on every page)

   - the bar at the very top: a limited-time offer (15% / 30% / free delivery) that is taken off
     automatically at checkout, and in December the Diamond Subscription ad (click it for the details
     and to add it to the cart)
   - UBPricing: the same price rules the server uses, so the cart and checkout show the right total
   ========================================================= */
const UBPromo = {
  offer: null, // the limited-time offer (15% / 30% / free delivery), or null
  diamond: null, // the Diamond Subscription ad (December), or null
  skew: 0, // server clock minus this computer's clock
  loaded: null,
};

/* ---------- Where the order goes (the delivery rule depends on it) ---------- */
const UBGov = {
  list: () => GOVERNORATES,
  find: (slug) => GOVERNORATES.find((g) => g.slug === slug) || GOVERNORATES[0],
  key: () => Session.key("governorate"),
  /* the last one chosen on this device, else the one saved on the account, else Amman */
  get: () =>
    UBGov.find(store.get(UBGov.key(), "") || Session.user?.governorate).slug,
  set: (slug) => store.set(UBGov.key(), UBGov.find(slug).slug),
  options: (selected) =>
    GOVERNORATES.map(
      (g) =>
        `<option value="${g.slug}"${g.slug === selected ? " selected" : ""}>${esc(g.name)}</option>`,
    ).join(""),
};

/* ---------- Pricing ----------
   rows = [{ b: book, qty }]   (b.type === "subscription" for the Diamond Subscription)

   Discounts: only the random limited-time offer (15% / 30% / free delivery) is applied automatically.
              A Diamond member gets their fixed discount instead (offers can't be combined with it).
   Delivery:  free from 3 books in Amman / Zarqa, from 4 books anywhere else (GOVERNORATES in config.js).
              Free delivery offer = free everywhere. A Diamond member always pays delivery on each purchase.
   The server uses the same rules; this only shows them. */
const UBPricing = {
  isMember: (user) => !!user?.diamond,
  price(
    rows,
    {
      offer = UBPromo.offer,
      user = Session.user,
      governorate = UBGov.get(),
    } = {},
  ) {
    const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
    const books = rows.filter((r) => r.b.type !== "subscription");
    const subs = rows.filter((r) => r.b.type === "subscription");
    const subtotal = r2(books.reduce((a, r) => a + r.b.price * r.qty, 0));
    const subscription = r2(subs.reduce((a, r) => a + r.b.price * r.qty, 0));
    const bookCount = books.reduce((a, r) => a + r.qty, 0);
    const member = UBPricing.isMember(user);

    let percent = 0;
    let label = "";
    let freeByOffer = false;
    if (member) {
      percent = user.diamond.percent;
      label = `Diamond member ${percent}%`;
    } else if (offer?.kind === "percent") {
      percent = offer.value;
      label = `${offer.value}% offer`;
    } else if (offer?.kind === "shipping") {
      freeByOffer = true;
    }
    const discount = r2((subtotal * percent) / 100);

    const gov = UBGov.find(governorate);
    const freeByBooks = !member && bookCount >= gov.freeFromBooks;
    const shipping =
      !bookCount || freeByOffer || freeByBooks ? 0 : UB_CONFIG.delivery.fee;
    return {
      subtotal,
      discount,
      discountLabel: label,
      shipping,
      freeShipping: shipping === 0 && bookCount > 0,
      freeBy: !bookCount
        ? null
        : freeByOffer
          ? "offer"
          : freeByBooks
            ? "books"
            : null,
      subscription,
      total: r2(subtotal - discount + shipping + subscription),
      count: rows.reduce((a, r) => a + r.qty, 0),
      bookCount,
      hasSubscription: subs.length > 0,
      member,
      governorate: gov,
      booksLeft: Math.max(0, gov.freeFromBooks - bookCount),
    };
  },
};

(() => {
  /* ---------- Time left ---------- */
  const left = (iso) => {
    const ms = Date.parse(iso) - (Date.now() + UBPromo.skew);
    if (ms <= 0) return "";
    const m = Math.floor(ms / 60000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    if (d >= 1) return `${d}d ${h}h left`;
    if (h >= 1) return `${h}h ${m % 60}m left`;
    return `${Math.max(1, m)}m left`;
  };

  /* ---------- The bar ---------- */
  /* The bar can hold two rows at once: the limited-time offer (green) on top, and the Diamond ad (pearl + shine)
     under it. A Diamond member sees only their own line (offers can't be combined with the membership). */
  function renderBar() {
    const bar = $("promoBar");
    if (!bar) return;
    const { offer: o, diamond: d } = UBPromo;
    let user = Session.user;
    if (!Session.loaded) {
      try {
        user = JSON.parse(localStorage.getItem("ub_user_hint")); // the last known user, until the server answers
      } catch {}
    }

    const rows = [];
    if (UBPricing.isMember(user)) {
      rows.push(`<div class="promo-row promo-row--diamond"><p class="promo-bar__in"><i class="fa-solid fa-gem" aria-hidden="true"></i>
        <span><strong>Diamond member</strong> &middot; ${user.diamond.percent}% off every book, taken off automatically at checkout.</span></p></div>`);
    } else {
      if (o) {
        const text =
          o.kind === "percent"
            ? `<strong>${o.value}% off</strong> every book`
            : `<strong>Free delivery</strong> on every order`;
        const t = left(o.endsAt);
        rows.push(`<div class="promo-row promo-row--offer"><p class="promo-bar__in"><i class="fa-solid ${o.kind === "percent" ? "fa-tag" : "fa-truck-fast"}" aria-hidden="true"></i>
          <span>${text}, taken off automatically at checkout.</span>${t ? `<em>${t}</em>` : ""}</p></div>`);
      }
      if (d) {
        rows.push(`<div class="promo-row promo-row--diamond"><button class="promo-bar__in promo-bar__btn" type="button" data-diamond aria-haspopup="dialog">
          <i class="fa-solid fa-gem" aria-hidden="true"></i>
          <span><strong>Diamond Subscription</strong> &middot; ${d.percent}% off every book for a whole year, ${d.price} JOD once.</span>
          <em>See details</em></button></div>`);
      }
    }
    bar.className = "promo-bar";
    bar.innerHTML = rows.join("");
    bar.hidden = !rows.length;
  }

  /* ---------- Diamond details ---------- */
  const COPY = {
    en: {
      title: "Diamond Subscription 2026",
      lead: "A year of 40% off every book, with a month on us.",
      price: "50 JOD, paid once",
      perks: [
        "A fixed 40% off every book from Uni Books.",
        "It applies to every purchase for a full year, plus one month free.",
        "Unlimited number of purchases.",
        "It lives on your account: your discount is taken off automatically at checkout.",
      ],
      rulesHead: "Good to know",
      rules: [
        "The membership is personal and can only be used by the account holder.",
        "It can't be combined with the store's other limited-time discount offers.",
        "Delivery is added to every purchase.",
        "Paid with CliQ or an e-wallet. Send the receipt on WhatsApp and we activate it once the payment is confirmed.",
        "Available to buy in December only.",
      ],
    },
    ar: {
      title: "الاشتراك الماسي 2026",
      lead: "خصم 40% على جميع الكُتب لمدة عام كامل، مع شهر مجاني.",
      price: "50 د.أ تُدفع مرّة واحدة فقط",
      perks: [
        "خصم ثابت 40% على جميع الكتب من Uni Books.",
        "الخصم يسري على كل عملية شراء طوال عام كامل + شهر مجانًا.",
        "وعدد عمليات الشراء غير محدود.",
        "الاشتراك مرتبط بحسابك: يُخصم الخصم تلقائيًا عند الدفع.",
      ],
      rulesHead: "شروط الاشتراك",
      rules: [
        "الاشتراك شخصي، ولا يجوز استخدامه إلّا من قبل صاحب الحساب.",
        "لا يجوز الجمع بين ميزة الاشتراك وعروض الخصومات المحدودة الأخرى التي يعلن عنها المتجر.",
        "تضاف تكلفة التوصيل لكل عملية شراء.",
        "يُدفع الاشتراك عبر المحافظ الإلكترونية / كليك، وتُرسل صورة الإيصال عبر واتساب ليتم التفعيل بعد التأكد من الدفع.",
        "الاشتراك متاح للشراء في شهر 12 فقط.",
      ],
    },
  };

  let lang = "en";
  function dialog() {
    let d = $("diamondDialog");
    if (d) return d;
    d = document.createElement("dialog");
    d.className = "dm";
    d.id = "diamondDialog";
    d.setAttribute("aria-labelledby", "dmTitle");
    d.innerHTML = `
      <button class="dm__x" type="button" aria-label="Close" data-close>×</button>
      <div class="dm__head">
        <img src="../assets/image/diamond.svg" alt="" width="96" height="144" />
        <div>
          <div class="dm__lang" role="group" aria-label="Language">
            <button type="button" data-lang="en">EN</button><button type="button" data-lang="ar">عربي</button>
          </div>
          <h2 id="dmTitle"></h2>
          <p class="dm__lead" id="dmLead"></p>
          <p class="dm__price" id="dmPrice"></p>
        </div>
      </div>
      <ul class="dm__perks" id="dmPerks"></ul>
      <h3 id="dmRulesHead"></h3>
      <ul class="dm__rules" id="dmRules"></ul>
      <div class="dm__foot">
        <button class="dm__buy" id="dmBuy" type="button"></button>
        <a class="dm__link" id="dmCart" href="account.html#cart" hidden>View cart</a>
      </div>`;
    d.addEventListener("click", (e) => {
      if (e.target === d) return d.close();
      const l = e.target.closest("[data-lang]");
      if (l) {
        lang = l.dataset.lang;
        fillDialog();
      }
      if (e.target.closest("#dmBuy")) buy();
    });
    document.body.append(d);
    return d;
  }

  const inCart = () => !!store.get(KEYS.cart, {}).diamond;
  function fillDialog() {
    const c = COPY[lang];
    const d = $("diamondDialog");
    d.dir = lang === "ar" ? "rtl" : "ltr";
    d.lang = lang;
    $("dmTitle").textContent = c.title;
    $("dmLead").textContent = c.lead;
    $("dmPrice").textContent = c.price;
    $("dmPerks").innerHTML = c.perks
      .map(
        (t) =>
          `<li><i class="fa-solid fa-gem" aria-hidden="true"></i>${esc(t)}</li>`,
      )
      .join("");
    $("dmRulesHead").textContent = c.rulesHead;
    $("dmRules").innerHTML = c.rules.map((t) => `<li>${esc(t)}</li>`).join("");
    d.querySelectorAll("[data-lang]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.lang === lang),
    );

    const member = UBPricing.isMember(Session.user);
    const added = inCart();
    const buyBtn = $("dmBuy");
    buyBtn.disabled = member || added;
    buyBtn.textContent = member
      ? lang === "ar"
        ? "أنت مشترك بالفعل"
        : "You are already a member"
      : added
        ? lang === "ar"
          ? "في السلة"
          : "In your cart"
        : lang === "ar"
          ? "أضف إلى السلة · 50 د.أ"
          : "Add to cart · 50 JOD";
    const link = $("dmCart");
    link.hidden = !added;
    link.textContent = lang === "ar" ? "عرض السلة" : "View cart";
  }

  async function buy() {
    if (
      !(await Session.guard(
        "Sign in to subscribe. Your Diamond membership is linked to your account.",
      ))
    )
      return;
    const cart = store.get(KEYS.cart, {});
    cart.diamond = 1;
    store.set(KEYS.cart, cart);
    fillDialog();
    toast("Diamond Subscription added to your cart.");
  }

  function openDiamond() {
    const d = dialog();
    fillDialog();
    if (!d.open) d.showModal();
  }
  window.openDiamond = openDiamond;

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-diamond]")) openDiamond();
  });

  /* ---------- Start ----------
     The bar is drawn at once from the last offer this browser saw (so the page does not jump when the answer
     arrives), then redrawn with the fresh answer. */
  const SAVED = "ub_promo";
  try {
    const old = JSON.parse(localStorage.getItem(SAVED));
    const live = (x) =>
      x && (!x.endsAt || Date.parse(x.endsAt) > Date.now()) ? x : null;
    if (old) {
      UBPromo.offer = live(old.offer);
      UBPromo.diamond = live(old.diamond);
    }
  } catch {}

  async function load() {
    try {
      const p = await getPromotion();
      UBPromo.offer = p?.offer || null;
      UBPromo.diamond = p?.diamond || null;
      if (p?.serverNow) UBPromo.skew = Date.parse(p.serverNow) - Date.now();
      try {
        localStorage.setItem(
          SAVED,
          JSON.stringify({ offer: UBPromo.offer, diamond: UBPromo.diamond }),
        );
      } catch {}
    } catch (err) {
      console.error(err);
      UBPromo.offer = UBPromo.diamond = null;
    }
    await Session.ready;
    renderBar();
    window.dispatchEvent(new Event("ub:promo"));
  }
  UBPromo.loaded = load();

  const draw = () => $("promoBar") && renderBar();
  window.addEventListener("ub:layout", () => {
    draw(); // from the saved offer, right away
    UBPromo.loaded.then(renderBar);
  });
  if (window.UB_LAYOUT_READY) draw();
  window.addEventListener("ub:session", renderBar);
  window.addEventListener(
    "unibooks:update",
    () => $("diamondDialog")?.open && fillDialog(),
  );
  setInterval(renderBar, 60000); // keeps "2d 5h left" fresh
})();
