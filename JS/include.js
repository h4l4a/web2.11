/* UniBooks - shared nav and footer
   Put <div data-include="components/nav.html"></div> where the nav goes (same for the footer),
   then load this file as the LAST script on the page. */
(async () => {
  const slots = [...document.querySelectorAll("[data-include]")];
  await Promise.all(slots.map(async (el) => {
    try {
      const res = await fetch(el.dataset.include);
      if (!res.ok) throw new Error("HTTP " + res.status);
      el.outerHTML = await res.text();
    } catch (err) {
      console.error("Could not load", el.dataset.include, err);
    }
  }));

  if (window.initNav) {
    window.initNav();            // nav.js was already loaded by the page
  } else {
    const s = document.createElement("script");   // otherwise load it now
    s.src = "../JS/nav.js";
    document.body.append(s);
  }
})();