/* UniBooks - nav and footer behaviour
   Safe to load before or after the nav exists, and safe to run twice.
   include.js calls initNav() once the shared nav and footer are on the page. */
(() => {
  let globalsAdded = false;

  const CART_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`;

  /* Marks the navbar link of the page (or #section) you are on */
  function markActive() {
    const nav = document.querySelector(".site-nav");
    if (!nav) return;
    const fileOf = (u) => (u.pathname.split("/").pop() || "index.html").toLowerCase();
    const here = fileOf(location);
    const links = [...nav.querySelectorAll(".navbar__links a, .navbar__actions a")];
    const urls = links.map((a) => new URL(a.getAttribute("href"), location.href));

    // is there a link to a #section of this page that matches the current #hash?
    const hashHit = urls.some((u) => fileOf(u) === here && u.hash && u.hash === location.hash);

    links.forEach((a, i) => {
      const u = urls[i];
      let on = false;
      if (fileOf(u) === here) {
        if (u.hash) on = u.hash === location.hash;                  // index.html#auction
        else if (u.search) on = u.search === location.search;       // search.html?category=religion
        else on = !hashHit && !location.search.includes("category="); // plain page link
      }
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });

    // bold "Categories" too when one of its items is the current page
    nav.querySelector(".category-toggle")
      ?.classList.toggle("is-active", !!nav.querySelector(".category-dropdown a.is-active"));
  }

  function initNav() {
    const navbar = document.querySelector(".site-nav");
    if (navbar && !navbar.dataset.ready) {
      navbar.dataset.ready = "1";
      const toggle = document.getElementById("navToggle");
      const links = document.getElementById("navLinks");

      const setMenu = (open) => {
        links.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open);
        toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
        toggle.innerHTML = `<i class="fa-solid ${open ? "fa-xmark" : "fa-bars"}"></i>`;
      };
      if (toggle && links) {
        toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
        links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
      }

      // Cart icon
      const cart = navbar.querySelector(".navbar__cart .i-cart");
      if (cart) cart.innerHTML = CART_SVG;

      // Categories dropdown (click; hover is handled by the CSS)
      const item = navbar.querySelector(".nav-category");
      const btn = navbar.querySelector(".category-toggle");
      btn?.addEventListener("click", () => item.classList.toggle("is-open"));
    }

    // Footer subscribe form
    const form = document.getElementById("subscribeForm");
    if (form && !form.dataset.ready) {
      form.dataset.ready = "1";
      const input = document.getElementById("emailInput");
      const msg = document.getElementById("emailMsg");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        msg.textContent = ok ? "Subscribed successfully!" : "Please enter a valid email address.";
        msg.style.color = ok ? "#41d224" : "red";
        if (ok) input.value = "";
      });
    }

    markActive();

    // Page-wide listeners: added once, they look the nav up when they fire
    if (!globalsAdded) {
      globalsAdded = true;
      window.addEventListener("hashchange", markActive);
      window.addEventListener("scroll", () => {
        document.querySelector(".site-nav")?.classList.toggle("is-scrolled", window.scrollY > 50);
      });
      document.addEventListener("click", (e) => {
        const item = document.querySelector(".nav-category");
        if (item && !item.contains(e.target)) item.classList.remove("is-open");
      });
    }
  }

  window.initNav = initNav;
  initNav(); // works right away on pages that have the nav written in directly
})();

/* Scroll to the #section in the link after the page has finished loading */
window.addEventListener("load", () => {
  const id = location.hash.slice(1);
  if (!id) return;
  setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, 300);
});

/* index.html#new opens the New Releases popup */
function openNewReleases() {
  if (location.hash !== "#new") return;
  document.getElementById("newRibbon")?.click();
  // clear the #new so clicking the link again works
  history.replaceState(null, "", location.pathname + location.search);
}
window.addEventListener("load", () => setTimeout(openNewReleases, 400));
window.addEventListener("hashchange", openNewReleases);