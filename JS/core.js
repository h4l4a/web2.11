/* =========================================================
   UniBooks - core (load right after api.js on EVERY page)

   - small helpers used everywhere (esc, $, fmt ...)
   - Session: who is signed in, and the "please sign in" prompt for guests
   - the cart and the favorites list, saved per user in localStorage
   - toast: the little message at the bottom of the screen
   ========================================================= */

/* ---------- Helpers ---------- */
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const $ = (id) => document.getElementById(id);
const fmt = (n) => +Number(n).toFixed(2);
const money = (n) => Number(n).toFixed(2) + " JOD";
const toEn = (s) =>
  String(s)
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
const initialsOf = (name) =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "U";

/* a link that opens a WhatsApp chat with the store, with a ready-made message */
const waLink = (text = "") =>
  `https://wa.me/${UB_CONFIG.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;

/* Only ever follow a ?next= that points to one of our own pages (never another website) */
function safeNext(raw) {
  if (!raw || raw.startsWith("/") || raw.includes("..")) return "";
  return /^[\w\-./]+\.html(\?[^#\s]*)?(#[\w\-]*)?$/i.test(raw) ? raw : "";
}
const thisPage = () =>
  (location.pathname.split("/").pop() || "index.php") +
  location.search +
  location.hash;

/* ---------- Storage (cart + favorites) ---------- */
const MAX_QTY = 99;

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
    window.dispatchEvent(new Event("unibooks:update"));
  },
};

/* The cart and the favorites belong to the signed-in user (a guest has none) */
const KEYS = {
  get wish() {
    return Session.key("wishlist");
  },
  get cart() {
    return Session.key("cart");
  },
};

/* =========================================================
   Session
   ========================================================= */
const Session = {
  user: null, // the signed-in user, or null
  loaded: false, // true once the server has answered
  ready: null, // a promise that resolves when `loaded` is true

  key(name) {
    return "unibooks_" + name + ":" + (this.user ? this.user.id : "guest");
  },
  isIn() {
    return !!this.user;
  },

  async load() {
    try {
      this.user = window.PHP_USER || (await getCurrentUser()); // PHP login first
    } catch (err) {
      console.error(err);
      this.user = null;
    }
    this.loaded = true;
    this.announce();
    return this.user;
  },

  /* call after a login / logout / profile change so the navbar and the offers bar update */
  set(user) {
    this.user = user || null;
    this.loaded = true;
    this.announce();
  },
  announce() {
    window.dispatchEvent(new CustomEvent("ub:session", { detail: this.user }));
  },

  /* Use before an action only members can do (add to cart, favorite, bid ...).
     Returns true when signed in; otherwise opens the "please sign in" box and returns false. */
  requireLogin(reason) {
    if (this.user) return true;
    openGate(reason);
    return false;
  },
  /* the same, but waits for the server's answer first (safe to call right after the page opens) */
  async guard(reason) {
    await this.ready;
    return this.requireLogin(reason);
  },
};
Session.ready = Session.load();

/* ---------- The "please sign in" box ---------- */
function openGate(reason = "Sign in to continue.") {
  let box = $("gateDialog");
  if (!box) {
    box = document.createElement("dialog");
    box.className = "gate";
    box.id = "gateDialog";
    box.setAttribute("aria-labelledby", "gateTitle");
    box.innerHTML = `
      <div class="gate__box">
        <button class="gate__x" type="button" aria-label="Close" data-gate-close>×</button>
        <span class="gate__icon" aria-hidden="true"><i class="fa-regular fa-user"></i></span>
        <h2 id="gateTitle">Sign in to continue</h2>
        <p class="gate__text" id="gateText"></p>
        <a class="gate__btn" id="gateIn" href="account.php">Sign in</a>
        <a class="gate__link" id="gateUp" href="register.php">New here? Create an account</a>
        <button class="gate__later" type="button" data-gate-close>Not now</button>
      </div>`;
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.closest("[data-gate-close]"))
        box.close();
    });
    document.body.append(box);
  }
  const next = encodeURIComponent(thisPage());
  $("gateText").textContent = reason;
  $("gateIn").href = "account.php?next=" + next;
  $("gateUp").href = "register.php?next=" + next;
  if (!box.open) box.showModal();
}

/* ---------- Toast ---------- */
function toast(text, action, ms = 2600) {
  let t = $("ubToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "ubToast";
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.append(t);
  }
  t.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ""}`;
  if (action)
    t.querySelector("button").onclick = () => (
      action.run(),
      t.classList.remove("show")
    );
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(
    () => t.classList.remove("show"),
    action ? Math.max(ms, 4500) : ms,
  );
}

/* ---------- "Continue with Google / Apple" buttons (sign in + create account pages) ---------- */
function bindSocial(root, { next = "", onUser, onError }) {
  root.querySelectorAll("[data-provider]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      root
        .querySelectorAll("[data-provider]")
        .forEach((b) => (b.disabled = true));
      try {
        const user = await socialLogin(btn.dataset.provider, next);
        onUser(user);
      } catch (err) {
        console.error(err);
        onError?.(err);
      }
      root
        .querySelectorAll("[data-provider]")
        .forEach((b) => (b.disabled = false));
    }),
  );
}

/* a message under a form: say(el, "text") for an error, say(el, "text", true) for a success */
const say = (el, text, ok) => {
  el.textContent = text;
  el.className = "msg " + (text ? (ok ? "ok" : "error") : "");
};

/* Every <dialog> on every page: click on the dark background or on a [data-close] button to close it */
document.addEventListener("click", (e) => {
  const d = e.target;
  if (
    d instanceof HTMLDialogElement &&
    d.open &&
    d.hasAttribute("data-backdrop-close")
  )
    d.close();
  const x = e.target.closest?.("[data-close]");
  if (x) x.closest("dialog")?.close();
});