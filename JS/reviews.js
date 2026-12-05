/* =========================================================
   Reviews carousel
   Avatars on top, the active review below, arrows + counter
   ========================================================= */
(async () => {
  const block = $("revBlock");
  if (!block) return;

  let reviews = [];
  try {
    reviews = await getReviews();
  } catch (err) {
    console.error(err);
  }
  if (!reviews.length) {
    block.hidden = true; // nothing to show: hide the whole reviews part
    return;
  }

  const avatars = $("revAvatars");
  const slides = $("revSlides");
  const total = reviews.length;
  let active = 0;

  const initials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();

  /* ---------- Build ---------- */
  avatars.innerHTML = reviews
    .map(
      (r, i) => `
    <button class="rev_avatar" type="button" data-i="${i}" data-initials="${esc(initials(r.name))}"
            aria-label="Show the review from ${esc(r.name)}">
      <img src="${esc(r.avatar)}" alt="" loading="lazy">
    </button>`,
    )
    .join("");

  slides.innerHTML = reviews
    .map(
      (r, i) => `
    <figure class="rev_slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
      <figcaption>
        <strong class="rev_name">${esc(r.name)}</strong>
        <span class="rev_role">${esc(r.role || "")}</span>
        ${r.rating ? `<span class="rev_stars" role="img" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>` : ""}
      </figcaption>
      <blockquote class="rev_quote"><p>${esc(r.text)}</p></blockquote>
    </figure>`,
    )
    .join("");

  /* a missing photo falls back to the initials */
  avatars
    .querySelectorAll("img")
    .forEach((img) =>
      img.addEventListener("error", () =>
        img.parentElement.classList.add("no-img"),
      ),
    );

  const avatarEls = [...avatars.children];
  const slideEls = [...slides.children];
  $("revTotal").textContent = total;

  /* ---------- Show one review ---------- */
  function go(i) {
    active = (i + total) % total;
    avatarEls.forEach((el, k) => {
      el.dataset.d = k - active; // distance from the active one (CSS sizes it)
      el.toggleAttribute("aria-current", k === active);
      el.tabIndex = Math.abs(k - active) <= 2 ? 0 : -1;
    });
    slideEls.forEach((el, k) => {
      el.classList.toggle("is-active", k === active);
      el.toggleAttribute("inert", k !== active); // hidden slides can't be focused or read
    });
    $("revNow").textContent = active + 1;
  }
  go(0);

  /* ---------- Controls ---------- */
  $("revPrev").addEventListener("click", () => go(active - 1));
  $("revNext").addEventListener("click", () => go(active + 1));
  avatars.addEventListener("click", (e) => {
    const btn = e.target.closest(".rev_avatar");
    if (btn) go(+btn.dataset.i);
  });

  /* keyboard: left / right arrows while the carousel has focus */
  $("revCarousel").addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(active - 1);
    else if (e.key === "ArrowRight") go(active + 1);
  });

  /* swipe on touch screens */
  let startX = null;
  slides.addEventListener("pointerdown", (e) => (startX = e.clientX));
  slides.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  });
  slides.addEventListener("pointercancel", () => (startX = null));
})();
