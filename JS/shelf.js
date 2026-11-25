/* =========================================================
   Category shelf
   A video fills the shelf, then every book becomes a link
   ========================================================= */
(() => {
  const cats = document.getElementById("categories");
  const shelf = document.getElementById("shelf");
  if (!cats || !shelf) return;

  const video = shelf.querySelector(".shelf_video");
  const list = document.getElementById("shelfBooks");

  /* The NEW ribbon is hidden ("armed") only when this script runs,
     so it can never stay invisible if something fails */
  cats.classList.add("is-armed");
  const showRibbon = () => cats.classList.add("is-seen");

  /* ---------- Artwork setup ---------- */

  /* Size (px) of the artwork canvas. Every x / y / w / h below is measured on it.
     Export the video, shelf-base.png and every book PNG from this same canvas. */
  const CANVAS = { w: 1300, h: 700 };
  const IMG = "../assets/image/categories/";

  /* slug  = PNG file name, and the value sent to the search page (?category=slug)
     box   = where the resting book sits on the canvas
     out   = optional: box of the "pulled out" picture (<slug>-out.png) */
  const CATEGORIES = [
    { slug: "fiction-novels",   label: "Fiction & Novels",   box: { x: 118, y: 48,  w: 114, h: 470 } },
    { slug: "self-development", label: "Self-Development",   box: { x: 231, y: 80,  w: 83,  h: 436 } },
    { slug: "business-finance", label: "Business & Finance", box: { x: 391, y: 28,  w: 109, h: 490 } },
    { slug: "religion",         label: "Religion",           box: { x: 501, y: 140, w: 102, h: 378 } },
    { slug: "history-politics", label: "History & Politics", box: { x: 603, y: 57,  w: 110, h: 463 } },
    { slug: "science-tech",     label: "Science & Tech",     box: { x: 713, y: 80,  w: 97,  h: 438 } },
    { slug: "kids-ya",          label: "Kids & YA",          box: { x: 809, y: 111, w: 94,  h: 409 } },
  ];

  /* ---------- Build the clickable books ---------- */
  const pct = (n, total) => +((n / total) * 100).toFixed(3);
  const rel = (b, r) =>
    `left:${pct(b.x - r.x, r.w)}%;top:${pct(b.y - r.y, r.h)}%;width:${pct(b.w, r.w)}%`;

  shelf.style.aspectRatio = `${CANVAS.w} / ${CANVAS.h}`;
  list.innerHTML = CATEGORIES.map(({ slug, label, box: b, out }) => `
    <a class="shelf_book${out ? " has-out" : ""}"
       href="search.html?category=${encodeURIComponent(slug)}"
       style="left:${pct(b.x, CANVAS.w)}%;top:${pct(b.y, CANVAS.h)}%;width:${pct(b.w, CANVAS.w)}%;height:${pct(b.h, CANVAS.h)}%">
      <span class="shelf_label">${esc(label)}</span>
      <span class="shelf_art">
        <img class="shelf_rest" src="${IMG}${slug}.png" alt="">
        ${out ? `<img class="shelf_out" src="${IMG}${slug}-out.png" alt="" style="${rel(out, b)}">` : ""}
      </span>
    </a>`).join("");

  /* ---------- Video -> interactive shelf ---------- */

  /* Decode every picture first, so the swap from video to pictures is instant */
  const imagesReady = Promise.all(
    [...shelf.querySelectorAll("img")].map((i) => (i.decode ? i.decode().catch(() => {}) : null)),
  );

  let isReady = false;
  const ready = async () => {
    if (isReady) return;
    isReady = true;
    await imagesReady;
    shelf.classList.add("is-ready");
  };

  video.addEventListener("ended", ready);
  video.addEventListener("error", ready);
  video.querySelectorAll("source").forEach((s) =>
    s.addEventListener("error", () => {
      if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) ready();
    }),
  );

  /* Debug: open index.html?debug to see the clickable boxes without any artwork */
  if (location.search.includes("debug")) {
    shelf.classList.add("is-debug");
    showRibbon();
    return ready();
  }

  /* Reduced motion: skip the video */
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showRibbon();
    return ready();
  }

  /* Play the video once, when the section scrolls into view */
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    showRibbon(); // drops the NEW ribbon
    video.play().catch(ready); // autoplay blocked -> show the finished shelf
    setTimeout(ready, 20000); // safety net
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry], io) => {
      if (entry.isIntersecting) {
        io.disconnect();
        start();
      }
    }, { threshold: 0.25 }).observe(cats);
  } else {
    start();
  }
})();