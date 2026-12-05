/* UniBooks - navbar + footer behaviour (load after core.js)
   Runs when include.js has put the shared nav and footer on the page. Safe to run twice. */
(() => {
  const CART_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`;

  /* Marks the navbar link of the page (or #section) you are on */
  function markActive() {
    const nav = document.querySelector(".site-nav");
    if (!nav) return;
    const fileOf = (u) =>
      (u.pathname.split("/").pop() || "index.html").toLowerCase();
    const here = fileOf(location);
    const links = [
      ...nav.querySelectorAll(
        ".navbar__links a, .navbar__actions > a, .nav-user__btn",
      ),
    ];
    const urls = links.map(
      (a) => new URL(a.getAttribute("href"), location.href),
    );
    const hashHit = urls.some(
      (u) => fileOf(u) === here && u.hash && u.hash === location.hash,
    );

    links.forEach((a, i) => {
      const u = urls[i];
      let on = false;
      if (fileOf(u) === here) {
        if (u.hash) on = u.hash === location.hash;
        else if (u.search) on = u.search === location.search;
        else on = !hashHit && !location.search.includes("category=");
      }
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    nav
      .querySelector(".category-toggle")
      ?.classList.toggle(
        "is-active",
        !!nav.querySelector(".category-dropdown a.is-active"),
      );
  }

  /* ---------- Account icon: one look for guests, another (avatar + menu) when signed in ---------- */
  const HINT = "ub_user_hint"; // the last signed-in user's name, so the icon does not flip from "Sign in" to the avatar on every page
  const hint = () => {
    try {
      return JSON.parse(localStorage.getItem(HINT));
    } catch {
      return null;
    }
  };
  function renderUser() {
    const host = $("navUser");
    if (!host) return;
    if (Session.loaded) {
      try {
        Session.user
          ? localStorage.setItem(
              HINT,
              JSON.stringify({
                name: Session.user.name,
                email: Session.user.email,
                diamond: Session.user.diamond,
              }),
            )
          : localStorage.removeItem(HINT);
      } catch {}
    }
    const u = Session.loaded ? Session.user : hint(); // before the server answers, trust the last known state
    if (!u) {
      host.innerHTML = `<a class="nav-user__btn nav-user__btn--guest" href="account.html" aria-label="Sign in">
        <i class="fa-solid fa-right-to-bracket"></i><span>Sign in</span></a>`;
    } else {
      const first = u.name.trim().split(/\s+/)[0] || "Account";
      host.innerHTML = `
        <a class="nav-user__btn nav-user__btn--in" href="account.html" aria-label="My account: ${esc(u.name)}" aria-haspopup="true">
          <span class="nav-user__avatar">${esc(initialsOf(u.name))}</span>
          ${u.diamond ? '<i class="fa-solid fa-gem nav-user__gem" title="Diamond member"></i>' : ""}
        </a>
        <div class="nav-user__menu" role="menu">
          <div class="nav-user__who"><b>${esc(first)}</b><small>${esc(u.email)}</small></div>
          <a role="menuitem" href="account.html#orders"><i class="fa-solid fa-box"></i> My orders</a>
          <a role="menuitem" href="account.html#favorites"><i class="fa-solid fa-heart"></i> Favorites</a>
          <a role="menuitem" href="account.html#cart"><i class="fa-solid fa-cart-shopping"></i> My cart</a>
          <a role="menuitem" href="account.html#settings"><i class="fa-solid fa-gear"></i> Settings</a>
          <button role="menuitem" type="button" data-logout><i class="fa-solid fa-right-from-bracket"></i> Log out</button>
        </div>`;
    }
    markActive();
  }

  function renderBadge() {
    const badge = $("navCartBadge");
    if (!badge) return;
    const cart = Session.user ? store.get(KEYS.cart, {}) : {};
    const n = Object.values(cart).reduce((a, q) => a + q, 0);
    badge.hidden = !n;
    badge.textContent = n > 99 ? "99+" : n;
  }

  /* ---------- Footer: links that exist work, the social icons use UB_CONFIG ---------- */
  function initFooter() {
    document.querySelectorAll("footer [data-wa]").forEach((a) => {
      a.href = waLink("Hello Uni Books, I need some help.");
      a.target = "_blank";
      a.rel = "noopener";
    });
    document.querySelectorAll("footer [data-social]").forEach((a) => {
      const key = a.dataset.social;
      const href = key === "whatsapp" ? waLink() : UB_CONFIG.social[key];
      if (href) {
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener";
      } else {
        a.removeAttribute("href"); // no link yet: the icon stays, it just does nothing
        a.classList.add("is-static");
      }
    });
    const year = $("footYear");
    if (year) year.textContent = new Date().getFullYear();

    const form = $("subscribeForm");
    if (form && !form.dataset.ready) {
      form.dataset.ready = "1";
      const input = $("emailInput");
      const msg = $("emailMsg");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = input.value.trim();
        if (!isEmail(email)) {
          msg.textContent = "Please enter a valid email address.";
          msg.style.color = "#c0392b";
          return;
        }
        try {
          await subscribeNewsletter(email);
          msg.textContent = "Subscribed successfully!";
          msg.style.color = "#41a324";
          input.value = "";
        } catch {
          msg.textContent = "Something went wrong. Please try again.";
          msg.style.color = "#c0392b";
        }
      });
    }
  }

  function initNav() {
    const navbar = document.querySelector(".site-nav");
    if (navbar && !navbar.dataset.ready) {
      navbar.dataset.ready = "1";
      const toggle = $("navToggle");
      const links = $("navLinks");
      const setMenu = (open) => {
        links.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open);
        toggle.setAttribute(
          "aria-label",
          open ? "Close navigation menu" : "Open navigation menu",
        );
        toggle.innerHTML = `<i class="fa-solid ${open ? "fa-xmark" : "fa-bars"}"></i>`;
      };
      if (toggle && links) {
        toggle.addEventListener("click", () =>
          setMenu(!links.classList.contains("is-open")),
        );
        links
          .querySelectorAll("a")
          .forEach((a) => a.addEventListener("click", () => setMenu(false)));
      }
      const cart = navbar.querySelector(".navbar__cart .i-cart");
      if (cart) cart.innerHTML = CART_SVG;

      const item = navbar.querySelector(".nav-category");
      navbar
        .querySelector(".category-toggle")
        ?.addEventListener("click", () => item.classList.toggle("is-open"));

      /* the account menu: log out */
      navbar.addEventListener("click", async (e) => {
        if (!e.target.closest("[data-logout]")) return;
        try {
          await logoutUser();
        } catch {}
        Session.set(null);
        location.href = "index.html";
      });
    }
    renderUser();
    renderBadge();
    initFooter();
    markActive();
  }

  /* page-wide listeners, added once */
  window.addEventListener("hashchange", markActive);
  window.addEventListener(
    "scroll",
    () =>
      document
        .querySelector(".site-nav")
        ?.classList.toggle("is-scrolled", window.scrollY > 50),
    { passive: true },
  );
  document.addEventListener("click", (e) => {
    const item = document.querySelector(".nav-category");
    if (item && !item.contains(e.target)) item.classList.remove("is-open");
  });
  window.addEventListener("ub:session", () => (renderUser(), renderBadge()));
  window.addEventListener("unibooks:update", renderBadge);
  window.addEventListener("storage", renderBadge);
  window.addEventListener("ub:layout", initNav);

  window.initNav = initNav;
  if (window.UB_LAYOUT_READY || document.querySelector(".site-nav")) initNav();
})();

/* Scroll to the #section in the link after the page has finished loading */
window.addEventListener("load", () => {
  const id = location.hash.slice(1);
  if (!id) return;
  setTimeout(
    () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
    400,
  );
});

/* index.html#new opens the New Releases popup */
function openNewReleases() {
  if (location.hash !== "#new") return;
  $("newRibbon")?.click();
  history.replaceState(null, "", location.pathname + location.search);
}
window.addEventListener("load", () => setTimeout(openNewReleases, 500));
window.addEventListener("hashchange", openNewReleases);
