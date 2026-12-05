/* About page: fills the contact details and delivery numbers from JS/config.js (one place to edit) */
(() => {
  document
    .querySelectorAll("[data-fee]")
    .forEach((e) => (e.textContent = UB_CONFIG.delivery.fee));

  /* both phone numbers: WhatsApp chat + normal call */
  const list = $("contactList");
  const rows = UB_CONFIG.phones
    .map(
      (
        p,
      ) => `<li><i class="fa-brands fa-whatsapp"></i><a href="https://wa.me/962${p.slice(1)}" target="_blank" rel="noopener">WhatsApp ${p}</a></li>
                 <li><i class="fa-solid fa-phone"></i><a href="tel:${p}">Call ${p}</a></li>`,
    )
    .join("");
  list.insertAdjacentHTML("afterbegin", rows);

  document.querySelectorAll("main [data-social]").forEach((a) => {
    const href = UB_CONFIG.social[a.dataset.social];
    if (href) {
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
    } else a.closest("li").hidden = true; // no link set in config.js: hide it here
  });
  document.querySelectorAll("main [data-wa]").forEach((a) => {
    a.href = waLink("Hello Uni Books!");
    a.target = "_blank";
    a.rel = "noopener";
  });
})();
