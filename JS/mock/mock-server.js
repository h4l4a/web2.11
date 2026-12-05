/* =========================================================
   MOCK SERVER  (delete the JS/mock/ folder when the real API is live)

   Pretends to be the backend, endpoint by endpoint, so every screen can be tested
   before the database exists. api.js hands every call to UBMock.handle() instead of the network.
   The answers have exactly the fields the real database will send (see later-database/API.md).
   Everything is kept in localStorage.

   Handy while testing (add to any page address, it sticks for the browser tab):
     ?promo=p15 | p30 | ship | diamond | none | auto     which bars the top shows. Combine with +, e.g. ?promo=p30+diamond (both rows)
     ?auction=none | live                                   hide / show the live auction
   In the browser console:
     UBMock.activateDiamond()    gives the signed-in user an active Diamond membership
     UBMock.deliverMyOrders()    marks the signed-in user's new orders as delivered (so the "rate us" card appears)
     UBMock.approveMyReview()    approves the signed-in user's review (it then shows in the carousel + footer average)
     UBMock.reset()              clears every mock user, order and bid
   ========================================================= */
(() => {
  const D = UBMockData;
  const S = UBMockSearch;

  const LS = {
    users: "unibooks_users",
    session: "unibooks_session",
    orders: (email) => "unibooks_orders:" + String(email).toLowerCase(),
    auction: "unibooks_mock_auction",
    alerts: "unibooks_mock_alerts",
    news: "unibooks_mock_newsletter",
    reviews: "unibooks_mock_reviews",
  };
  const DEMO = { promo: "ub_demo_promo", auction: "ub_demo_auction" };

  /* ---------- tiny helpers ---------- */
  const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const fail = (status, code, message, extra) => Object.assign(new Error(message || code), { status, code }, extra);
  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
  const ship = () => window.UB_CONFIG.shipping;

  const read = (store, key, fallback) => {
    try {
      const v = JSON.parse(store.getItem(key));
      return v ?? fallback;
    } catch {
      return fallback;
    }
  };
  const write = (store, key, value) => {
    try {
      store.setItem(key, JSON.stringify(value));
    } catch {}
  };

  /* ?promo= and ?auction= in the address are remembered for this browser tab */
  try {
    const q = new URLSearchParams(location.search);
    if (q.get("promo")) sessionStorage.setItem(DEMO.promo, q.get("promo"));
    if (q.get("auction")) sessionStorage.setItem(DEMO.auction, q.get("auction"));
  } catch {}
  const demo = (key, fallback) => {
    try {
      return sessionStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  };

  /* =========================================================
     Offers (top bar)
     Real backend: the admin picks one offer at a time (15%, 30% or free delivery, for a limited time),
     and in December the Diamond Subscription takes over the bar.
     ========================================================= */
  /* ?promo= accepts one or several words joined by "+", e.g.  ?promo=p30+diamond  (both bars)
       p15 | p30 | ship   the limited-time offer        diamond   the Diamond ad        none   nothing
       auto               a different offer each week, and the Diamond ad in December */
  function promotion() {
    const words = demo(DEMO.promo, "auto").split(/[+ ]/);
    const now = new Date();
    const auto = words.includes("auto");
    let offer = null;
    let diamond = null;

    const week = 7 * 864e5;
    const start = Math.floor(Date.now() / week) * week;
    const rotation = [{ kind: "percent", value: 15 }, { kind: "percent", value: 30 }, { kind: "shipping" }];
    const pickWord = { p15: rotation[0], p30: rotation[1], ship: rotation[2] };
    const w = words.find((x) => pickWord[x]);
    if (w || auto) {
      const pick = w ? pickWord[w] : rotation[Math.floor(Date.now() / week) % rotation.length];
      offer = { id: "offer-" + start + "-" + pick.kind + (pick.value || ""), ...pick, endsAt: new Date(auto ? start + week : Date.now() + 3 * 864e5).toISOString() };
    }
    if (words.includes("diamond") || (auto && now.getMonth() === 11)) {
      diamond = { id: "diamond-" + now.getFullYear(), percent: D.DIAMOND.percent, price: D.DIAMOND.price, months: D.DIAMOND.months, productId: D.DIAMOND.id, endsAt: new Date(now.getFullYear(), 11, 31, 23, 59, 59).toISOString() };
    }
    return { offer, diamond, serverNow: now.toISOString() };
  }
  const diamondOpen = () => !!promotion().diamond;

  /* =========================================================
     Users and sessions
     ========================================================= */
  const users = () => {
    let u = read(localStorage, LS.users, null);
    if (!u) {
      u = clone(D.USERS);
      write(localStorage, LS.users, u);
    }
    return u;
  };
  const saveUsers = (u) => write(localStorage, LS.users, u);
  const findUser = (email) => users().find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());

  const memberOf = (u) => (u?.diamond && Date.parse(u.diamond.until) > Date.now() ? { percent: u.diamond.percent, until: u.diamond.until } : null);
  const pub = ({ password, since, ...u }) => ({ ...u, createdAt: since, diamond: memberOf(u) });

  function startSession(email, remember) {
    try {
      sessionStorage.removeItem(LS.session);
      localStorage.removeItem(LS.session);
      (remember ? localStorage : sessionStorage).setItem(LS.session, email);
    } catch {}
  }
  const sessionEmail = () => {
    try {
      return sessionStorage.getItem(LS.session) || localStorage.getItem(LS.session);
    } catch {
      return null;
    }
  };
  const currentUser = () => {
    const email = sessionEmail();
    return email ? findUser(email) : null;
  };
  const requireUser = () => {
    const u = currentUser();
    if (!u) throw fail(401, "LOGIN", "Not signed in");
    return u;
  };

  /* =========================================================
     Pricing (the server is the only place that decides the real total)
     ========================================================= */
  function priceOrder(lines, user, promo, governorate) {
    const physical = lines.filter((l) => l.type !== "subscription");
    const subs = lines.filter((l) => l.type === "subscription");
    const books = round2(physical.reduce((a, l) => a + l.price * l.qty, 0));
    const subscription = round2(subs.reduce((a, l) => a + l.price * l.qty, 0));
    const bookCount = physical.reduce((a, l) => a + l.qty, 0);
    const member = memberOf(user);
    let percent = 0, label = "", freeByOffer = false;
    if (member) { percent = member.percent; label = "Diamond member " + percent + "%"; }
    else if (promo?.kind === "percent") { percent = promo.value; label = promo.value + "% offer"; }
    else if (promo?.kind === "shipping") freeByOffer = true;
    const discount = round2((books * percent) / 100);
    const gov = GOVERNORATES.find((g) => g.slug === governorate) || GOVERNORATES[0];
    const freeByBooks = !member && bookCount >= gov.freeFromBooks;
    const shipping = !bookCount || freeByOffer || freeByBooks ? 0 : UB_CONFIG.delivery.fee;
    return { subtotal: round2(books + subscription), discountLabel: discount ? label : "", discountAmount: discount, shippingFee: shipping, total: round2(books + subscription - discount + shipping) };
  }

  const bookById = (id) => {
    if (String(id) === D.DIAMOND.id) return diamondOpen() ? D.DIAMOND : null;
    return [...D.SAMPLE_BOOKS, D.AUCTION_BOOK].find((b) => String(b.id) === String(id)) ?? null;
  };
  const snap = (b, quantity) => ({ bookId: b.id, title: b.title, author: b.author, cover: b.cover, type: b.type || "book", quantity, unitPrice: b.price });

  function sampleOrder(id, orderNo, days, status, items, user, governorate) {
    const lines = items.map(([bid, q]) => snap(bookById(bid), q));
    const p = priceOrder(lines.map((l) => ({ ...l, price: l.unitPrice, qty: l.quantity })), null, null, governorate);
    return { id, orderNo, placedAt: D.daysAgo(days), status, items: lines, ...p, paymentMethod: "cod", isPaid: status === "delivered", hasSubscription: false, note: "", customerName: user.name, phone: user.phone, governorate, address: user.address };
  }

  function ordersFor(u) {
    const placed = read(localStorage, LS.orders(u.email), []);
    const seeded = u.email.toLowerCase() === D.USERS[0].email
      ? [
          sampleOrder("o1", "UB-20418", 2, "shipped", [[1, 1], [6, 1]], u, "amman"),
          sampleOrder("o4", "UB-20430", 0, "placed", [[9, 1], [18, 1], [16, 1]], u, "zarqa"),
          sampleOrder("o2", "UB-20377", 15, "delivered", [[9, 1], [18, 1]], u, "amman"),
          sampleOrder("o3", "UB-20291", 56, "delivered", [[16, 2]], u, "irbid"),
        ]
      : [];
    return [...placed, ...seeded].sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));
  }

  function placeOrder(u, { items, customerName, phone, governorate, address, paymentMethod, note }) {
    if (!Array.isArray(items) || !items.length) throw fail(400, "EMPTY", "Cart is empty");
    if (!["cod", "cliq"].includes(paymentMethod)) throw fail(400, "PAYMENT", "Unknown payment method");
    const lines = [];
    for (const { bookId, quantity } of items) {
      const b = bookById(bookId);
      if (!b) throw fail(409, String(bookId) === D.DIAMOND.id ? "CLOSED" : "GONE", "This item is no longer available");
      const q = Math.max(1, Math.min(99, parseInt(quantity, 10) || 1));
      if (q > (b.stock == null ? 99 : b.stock)) throw fail(409, "STOCK", "Not enough stock");
      lines.push({ ...snap(b, q), price: b.price, qty: q });
    }
    const hasSub = lines.some((l) => l.type === "subscription");
    const physical = lines.some((l) => l.type !== "subscription");
    if (hasSub && paymentMethod !== "cliq") throw fail(400, "PAYMENT", "Diamond is paid with CliQ");
    if (hasSub && memberOf(u)) throw fail(409, "ALREADY_MEMBER", "Already a member");
    if (physical && !address) throw fail(400, "ADDRESS", "Missing address");
    const p = priceOrder(lines, u, promotion().offer, governorate);
    const order = {
      id: "o" + Date.now(), orderNo: "UB-" + String(Date.now()).slice(-5), placedAt: new Date().toISOString(), status: "placed",
      items: lines.map(({ price, qty, ...rest }) => rest), ...p, paymentMethod, isPaid: false, hasSubscription: hasSub,
      customerName, phone, governorate: governorate || "", address: address || "", note: String(note || "").slice(0, 140),
    };
    write(localStorage, LS.orders(u.email), [order, ...read(localStorage, LS.orders(u.email), [])]);
    return order;
  }

  /* =========================================================
     Auction
     ========================================================= */
  const auctionState = () => read(localStorage, LS.auction, null);
  function liveAuction() {
    if (demo(DEMO.auction, "live") === "none") return null;
    const st = auctionState();
    const a = { ...D.AUCTION };
    if (st) Object.assign(a, { currentBid: st.currentBid, bids: st.bids, bidders: st.bidders });
    /* the demo auction restarts itself so there is always something to bid on */
    if (!st || !st.endsAt) write(localStorage, LS.auction, { ...a, endsAt: a.endsAt });
    a.endsAt = (st && st.endsAt) || a.endsAt;
    return { ...a, serverNow: new Date().toISOString() };
  }

  /* =========================================================
     Reviews of the store
     ========================================================= */
  const canReview = (u) => ordersFor(u).some((o) => o.status === "delivered");
  const approvedReviews = () => {
    const mine = Object.values(read(localStorage, LS.reviews, {})).filter((r) => r.isApproved);
    return [...mine.map(({ id, name, role, avatar, rating, text }) => ({ id, name, role, avatar, rating, text })), ...D.SAMPLE_REVIEWS];
  };

  /* =========================================================
     Routes: "METHOD endpoint" -> function({ params, body })
     ========================================================= */
  const routes = {
    "GET bestsellers.php": ({ params }) =>
      [...D.SAMPLE_BOOKS].sort((a, b) => b.sold - a.sold).slice(0, +params.limit || 8),

    "GET book.php": ({ params }) => {
      const b = bookById(params.id);
      if (!b) throw fail(404, "NOT_FOUND", "Book not found");
      return b;
    },

    "GET new-releases.php": ({ params }) => {
      const days = +params.days || window.UB_CONFIG.newWindowDays;
      return D.SAMPLE_BOOKS.filter((b) => Date.now() - Date.parse(b.added) <= days * 864e5)
        .sort((a, b) => Date.parse(b.added) - Date.parse(a.added))
        .slice(0, +params.limit || 8);
    },

    "GET search.php": ({ params: p }) =>
      S.search({
        q: p.q,
        categories: p.category,
        languages: p.lang,
        publishers: p.publisher,
        minPrice: p.min,
        maxPrice: p.max,
        yearFrom: p.from,
        yearTo: p.to,
        inStock: p.stock === 1 || p.stock === "1",
        addedDays: p.addedDays,
        sort: p.sort,
        page: p.page,
        pageSize: p.pageSize,
      }),

    "GET suggest.php": ({ params }) => S.suggest(params.q),

    "GET reviews.php": () => approvedReviews(),

    "GET review-summary.php": () => {
      const list = approvedReviews();
      const avg = list.reduce((a, r) => a + r.rating, 0) / (list.length || 1);
      return { average: Math.round(avg * 10) / 10, count: list.length };
    },

    "GET my-review.php": () => {
      const u = requireUser();
      const r = read(localStorage, LS.reviews, {})[u.email];
      return { canReview: canReview(u), review: r ? { rating: r.rating, text: r.text, isApproved: !!r.isApproved } : null };
    },

    "POST review.php": ({ body }) => {
      const u = requireUser();
      if (!canReview(u)) throw fail(403, "NOT_ELIGIBLE", "Only customers who received an order can rate the store");
      const rating = parseInt(body.rating, 10);
      if (!(rating >= 1 && rating <= 5)) throw fail(400, "RATING", "Rating must be 1 to 5");
      const text = String(body.text || "");
      if (text.length > 400) throw fail(400, "TEXT", "Too long");
      const all = read(localStorage, LS.reviews, {});
      all[u.email] = { id: all[u.email]?.id || Date.now(), name: u.name, role: "Customer", avatar: "", rating, text, isApproved: false, createdAt: new Date().toISOString() };
      write(localStorage, LS.reviews, all);
      return { review: { rating, text, isApproved: false } };
    },

    "GET promotion.php": () => promotion(),

    /* ----- auction ----- */
    "GET auction.php": () => liveAuction(),

    "GET past-auctions.php": () => [...D.PAST_AUCTIONS].sort((a, b) => Date.parse(b.endedAt) - Date.parse(a.endedAt)),

    "POST bid.php": ({ body }) => {
      const u = requireUser();
      const a = liveAuction();
      if (!a || Date.parse(a.endsAt) <= Date.now()) throw fail(409, "ENDED", "This auction has ended");
      const amount = Number(body.amount);
      const min = a.currentBid + a.minIncrement;
      if (!Number.isFinite(amount) || amount < min) throw fail(409, "LOW_BID", "Your bid is too low", { currentBid: a.currentBid });
      const st = auctionState() || {};
      const mine = (st.bidders_list || []).includes(u.email);
      write(localStorage, LS.auction, {
        ...st,
        currentBid: amount,
        bids: a.bids + 1,
        bidders: a.bidders + (mine ? 0 : 1),
        bidders_list: mine ? st.bidders_list : [...(st.bidders_list || []), u.email],
        endsAt: a.endsAt,
      });
      return { currentBid: amount, bids: a.bids + 1 };
    },

    "POST auction-alerts.php": ({ body }) => {
      if (!isEmail(body.email)) throw fail(400, "EMAIL", "Invalid email");
      const list = read(localStorage, LS.alerts, []);
      if (!list.includes(body.email)) write(localStorage, LS.alerts, [...list, body.email]);
      return { ok: true };
    },

    "POST newsletter.php": ({ body }) => {
      if (!isEmail(body.email)) throw fail(400, "EMAIL", "Invalid email");
      const list = read(localStorage, LS.news, []);
      if (!list.includes(body.email)) write(localStorage, LS.news, [...list, body.email]);
      return { ok: true };
    },

    /* ----- account ----- */
    "GET me.php": () => pub(requireUser()),

    "POST login.php": ({ body }) => {
      const u = findUser(body.email);
      if (!u) throw fail(404, "NO_ACCOUNT", "No account with this email");
      if (u.password !== body.password) throw fail(401, "BAD_PASSWORD", "Wrong password");
      startSession(u.email, !!body.remember);
      return pub(u);
    },

    "POST register.php": ({ body }) => {
      if (findUser(body.email)) throw fail(409, "EXISTS", "Email already registered");
      const u = {
        id: Date.now(),
        name: String(body.name).trim(),
        email: String(body.email).trim(),
        password: body.password,
        phone: "",
        address: "",
        newsletter: true,
        since: new Date().toISOString(),
        diamond: null,
      };
      saveUsers([...users(), u]);
      startSession(u.email, true);
      return pub(u);
    },

    /* Real backend: this is an OAuth redirect (api/auth/google.php, api/auth/apple.php).
       Here we just pretend the provider said yes. */
    "POST social-login.php": ({ body }) => {
      const provider = body.provider === "apple" ? "apple" : "google";
      const email = provider + ".reader@example.com";
      let u = findUser(email);
      if (!u) {
        u = {
          id: Date.now(),
          name: provider === "apple" ? "Apple Reader" : "Google Reader",
          email,
          password: Math.random().toString(36),
          phone: "",
          address: "",
          newsletter: true,
          since: new Date().toISOString(),
          diamond: null,
        };
        saveUsers([...users(), u]);
      }
      startSession(u.email, true);
      return pub(u);
    },

    "POST logout.php": () => {
      try {
        sessionStorage.removeItem(LS.session);
        localStorage.removeItem(LS.session);
      } catch {}
      return { ok: true };
    },

    "POST profile.php": ({ body }) => {
      const me = requireUser();
      const all = users();
      const u = all.find((x) => x.email === me.email);
      ["name", "phone", "governorate", "address", "newsletter"].forEach((k) => {
        if (k in body) u[k] = body[k];
      });
      saveUsers(all);
      return pub(u);
    },

    "GET orders.php": () => ordersFor(requireUser()),

    "POST order.php": ({ body }) => placeOrder(requireUser(), body),
  };

  /* =========================================================
     Public face
     ========================================================= */
  /* the sample data still uses a few shorter names; the answers use the database column names */
  const RENAME = { added: "createdAt", sold: "soldCount", auction: "isAuction", category: "categoryName", condition: "bookCondition", since: "createdAt" };
  const rename = (v) => Array.isArray(v) ? v.map(rename) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k in RENAME && !(RENAME[k] in v) ? RENAME[k] : k, rename(x)])) : v;

  window.UBMock = {
    async handle(method, endpoint, { params = {}, body = {} } = {}) {
      await wait(40 + Math.random() * 60); // feel like a network
      const route = routes[method + " " + endpoint];
      if (!route) throw fail(404, "NO_ROUTE", "Unknown endpoint: " + method + " " + endpoint);
      return rename(clone(route({ params, body })));
    },

    /* what the store owner does by hand after a CliQ / wallet payment arrives */
    activateDiamond(email) {
      const all = users();
      const u = all.find((x) => x.email === (email || sessionEmail()));
      if (!u) return console.warn("Sign in first (or pass an email).");
      const now = new Date();
      u.diamond = { percent: D.DIAMOND.percent, since: now.toISOString(), until: new Date(now.getFullYear() + 1, now.getMonth() + 1, now.getDate()).toISOString() };
      saveUsers(all);
      console.info("Diamond membership active for", u.email, "- reload the page.");
    },

    deliverMyOrders() {
      const u = currentUser();
      if (!u) return console.warn("Sign in first.");
      write(localStorage, LS.orders(u.email), read(localStorage, LS.orders(u.email), []).map((o) => ({ ...o, status: "delivered", isPaid: true })));
      console.info("Your new orders are now delivered - reload the page.");
    },

    approveMyReview() {
      const u = currentUser();
      const all = read(localStorage, LS.reviews, {});
      if (!u || !all[u.email]) return console.warn("Sign in and send a review first.");
      all[u.email].isApproved = true;
      write(localStorage, LS.reviews, all);
      console.info("Review approved - reload the page.");
    },

    reset() {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("unibooks_"))
        .forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
      console.info("Demo data cleared.");
    },
  };

  /* "Mock data" tag in the corner (with a Reset button) */
  addEventListener("DOMContentLoaded", () => {
    const t = document.createElement("div");
    t.setAttribute("style", "position:fixed;right:10px;bottom:10px;z-index:3000;display:flex;gap:8px;align-items:center;padding:5px 6px 5px 12px;border-radius:99px;background:#2f4a1c;color:#fff;font:600 11px 'DM Sans',sans-serif;opacity:.9");
    t.innerHTML = 'MOCK DATA <button type="button" style="border:0;border-radius:99px;padding:3px 9px;background:#e3bf5b;color:#2f4a1c;font:700 11px inherit;cursor:pointer">Reset</button>';
    t.querySelector("button").onclick = () => { UBMock.reset(); location.reload(); };
    document.body.append(t);
  });
})();
