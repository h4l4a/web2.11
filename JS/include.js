/* UniBooks - shared nav and footer
   Put <div data-include="components/nav.html"></div> where the nav goes (same for the footer).
   Load this after core.js. When the pieces are on the page it announces "ub:layout".

   No flicker between pages: the first time, the pieces are fetched; every other page takes the copy
   kept in sessionStorage and puts it in place at once (then refreshes the copy quietly). */
(async () => {
  const KEY = "ub_include:";
  const slots = [...document.querySelectorAll("[data-include]")];
  const rest = [];

  for (const el of slots) {
    let cached = null;
    try {
      cached = sessionStorage.getItem(KEY + el.dataset.include);
    } catch {}
    if (cached) {
      const t = document.createElement("template");
      t.innerHTML = cached;
      el.replaceWith(t.content);
    } else rest.push(el);
  }
  if (!rest.length) announce(); // everything was in place already

  /* fetch the pieces that were not cached (or refresh the cached ones) */
  await Promise.all(
    slots.map(async (el) => {
      try {
        const res = await fetch(el.dataset.include);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const html = await res.text();
        let old = null;
        try {
          old = sessionStorage.getItem(KEY + el.dataset.include);
          sessionStorage.setItem(KEY + el.dataset.include, html);
        } catch {}
        if (rest.includes(el)) el.outerHTML = html;
        else if (old !== null && old !== html) location.reload(); // nav.html / footer.html was edited: show the new one
      } catch (err) {
        console.error("Could not load", el.dataset.include, err);
      }
    }),
  );
  if (rest.length) announce();

  function announce() {
    window.UB_LAYOUT_READY = true;
    window.dispatchEvent(new Event("ub:layout"));
  }
})();
