
const navbar = document.querySelector(".site-nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle.addEventListener("click", () => {

  const isOpen = navLinks.classList.toggle("is-open");

  navToggle.setAttribute("aria-expanded", isOpen);

  navToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );

  navToggle.innerHTML = isOpen
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
});

navLinks.querySelectorAll("a").forEach(link => {

  link.addEventListener("click", () => {

    navLinks.classList.remove("is-open");

    navToggle.setAttribute("aria-expanded", "false");

    navToggle.setAttribute(
      "aria-label",
      "Open navigation menu"
    );

    navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';

  });

});

window.addEventListener("scroll", () => {

  navbar.classList.toggle("is-scrolled", window.scrollY > 50);

});

// Navbar cart icon
const navbarCart = document.querySelector(".navbar__cart .i-cart");

if (navbarCart) {
  navbarCart.innerHTML = `
    <svg viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true">
      <circle cx="9" cy="21" r="1"/>
      <circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
  `;
}

// Categories dropdown
const categoryItem = document.querySelector(".nav-category");
const categoryToggle = document.querySelector(".category-toggle");

categoryToggle?.addEventListener("click", () => {
  categoryItem.classList.toggle("is-open");
});

// Close dropdown when clicking outside
document.addEventListener("click", (e) => {
  if (categoryItem && !categoryItem.contains(e.target)) {
    categoryItem.classList.remove("is-open");
  }
});
document.getElementById("subscribeForm")
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("subscribeForm");
  const emailInput = document.getElementById("emailInput");
  const emailMsg = document.getElementById("emailMsg");

  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = emailInput.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!isValid) {
      emailMsg.textContent = "Please enter a valid email address.";
      emailMsg.style.color = "red";
    } else {
      emailMsg.textContent = "Subscribed successfully!";
      emailMsg.style.color = "#41d224";
      emailInput.value = "";
    }
  });
});


// Scroll to the #section in the link after the page has finished loading
window.addEventListener("load", () => {
  const id = location.hash.slice(1);
  if (!id) return;
  setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, 300);
});











// index.html#new opens the New Releases popup
function openNewReleases() {
  if (location.hash !== "#new") return;
  document.getElementById("newRibbon")?.click();
  // clear the #new so clicking the link again works
  history.replaceState(null, "", location.pathname + location.search);
}
window.addEventListener("load", () => setTimeout(openNewReleases, 400));
window.addEventListener("hashchange", openNewReleases);






