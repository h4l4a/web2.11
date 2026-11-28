/* =========================================================
   New Arrivals page
   Books added in the last 30 days (from the same search the rest of the
   site uses: searchBooks({ addedDays: 30 })). The category is kept in the
   URL (?category=religion), so every view can be shared.
   ========================================================= */
(() => {
  const grid = $("aGrid");
  if (!grid) return;

  const DAYS = 30; // "new" = added in the last 30 days
  const WEEK = 7 * 864e5; // books younger than this get a "New" badge
  const PAGE_SIZE = 12;
  const SORTS = {
    newest: "Newest first",
    bestsellers: "Best selling",
    "price-asc": "Price: low to high",
    "price-desc": "Price: high to low",
    title: "Title: A to Z",
  };

  const nameOf = (slug) => CATEGORY_LIST.find((c) => c.slug === slug)?.name ?? slug;

  /* ---------- State <-> URL ---------- */
  const u = new URLSearchParams(location.search);
  const state = {
    category: CATEGORY_LIST.some((c) => c.slug === u.get("category")) ? u.get("category") : "", // unknown = all
    sort: u.get("sort") in SORTS ? u.get("sort") : "newest",
    page: 1,
  };

  function writeURL() {
    const q = new URLSearchParams();
    if (state.category) q.set("category", state.category);
    if (state.sort !== "newest") q.set("sort", state.sort);
    const qs = q.toString();
    try {
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    } catch {} // some previews block history changes
  }

  /* ---------- Category tabs ---------- */
  /* Only categories that have new books are listed (plus the selected one). Counts come from the
     search itself and ignore the category filter, so the tabs stay the same while you switch. */
  function renderTabs(facets) {
    const host = $("aCats");
    const list = facets.filter((c) => c.count > 0 || c.value === state.category);
    const all = facets.reduce((sum, c) => sum + c.count, 0);
    host.hidden = all === 0 && !state.category;

    const sig = list.map((c) => c.value).join("|");
    if (host.dataset.sig !== sig) {
      host.dataset.sig = sig;
      host.innerHTML = [{ value: "", label: "All", count: all }, ...list]
        .map(
          (c) => `
        <button class="a_cat" type="button" data-slug="${esc(c.value)}" aria-pressed="false">
          <span>${esc(c.label)}</span><em></em>
        </button>`,
        )
        .join("");
    }
    const options = [{ value: "", count: all }, ...list];
    host.querySelectorAll(".a_cat").forEach((btn, i) => {
      btn.querySelector("em").textContent = options[i].count;
      btn.setAttribute("aria-pressed", btn.dataset.slug === state.category);
    });
  }

  /* ---------- Results ---------- */
  let reqId = 0; // a slow old answer must never replace a newer one
  const SKELETON = Array.from({ length: 8 }, () => '<div class="skel" aria-hidden="true"></div>').join("");

  async function run(append = false) {
    const my = ++reqId;
    const page = append ? state.page + 1 : 1;
    grid.setAttribute("aria-busy", "true");
    $("aResults").classList.add("is-loading");
    const wait = setTimeout(() => {
      if (my === reqId && !append) grid.innerHTML = SKELETON; // only if the answer is slow
    }, 150);

    let data;
    try {
      data = await searchBooks({
        addedDays: DAYS,
        categories: state.category ? [state.category] : [],
        sort: state.sort,
        page,
        pageSize: PAGE_SIZE,
      });
    } catch (err) {
      console.error(err);
      clearTimeout(wait);
      if (my === reqId) showError();
      return;
    }
    clearTimeout(wait);
    if (my !== reqId) return;

    state.page = page;
    const total = data.total;
    renderTabs(data.facets.categories);
    $("aSort").value = state.sort;

    const wished = store.get(KEYS.wish, []);
    data.items.forEach((b) => BOOKS.set(String(b.id), b));
    const html = data.items.map((b) => bookCard(b, wished.includes(String(b.id)))).join("");
    const before = grid.children.length;
    if (append) grid.insertAdjacentHTML("beforeend", html);
    else grid.innerHTML = html;

    /* red "New" badge on the books that arrived this week */
    data.items.forEach((b) => {
      if (Date.now() - Date.parse(b.added) > WEEK) return;
      const cover = grid.querySelector(`.book[data-id="${CSS.escape(String(b.id))}"] .book_cover`);
      if (cover && !cover.querySelector(".book_new")) cover.insertAdjacentHTML("beforeend", '<span class="book_new">New</span>');
    });

    const shown = grid.querySelectorAll(".book").length;
    grid.hidden = total === 0;
    $("aError").hidden = true;
    $("aMore").hidden = shown >= total;
    $("aShown").textContent = shown < total ? `Showing ${shown} of ${total}` : "";
    $("aCount").textContent = `${total} new ${total === 1 ? "book" : "books"}${state.category ? ` in ${nameOf(state.category)}` : ""}`;

    /* nothing to show: a friendly message (different when only this category is empty) */
    const empty = $("aEmpty");
    empty.hidden = total > 0;
    if (!empty.hidden) {
      const inCategory = !!state.category;
      $("aEmptyTitle").textContent = inCategory ? `No new ${nameOf(state.category)} books this month` : "Nothing new this month yet";
      $("aEmptyText").textContent = inCategory
        ? "Try another category, or see everything that arrived recently."
        : "New books are added all the time. Check back soon!";
      $("aReset").hidden = !inCategory;
    }

    if (append && html) grid.children[before]?.querySelector("a")?.focus({ preventScroll: true });
    grid.setAttribute("aria-busy", "false");
    $("aResults").classList.remove("is-loading");
  }

  function showError() {
    grid.hidden = true;
    $("aEmpty").hidden = true;
    $("aMore").hidden = true;
    $("aError").hidden = false;
    $("aCount").textContent = "";
    grid.setAttribute("aria-busy", "false");
    $("aResults").classList.remove("is-loading");
  }

  const changed = () => {
    writeURL();
    run();
  };

  /* ---------- Events ---------- */
  $("aCats").addEventListener("click", (e) => {
    const btn = e.target.closest(".a_cat");
    if (!btn) return;
    state.category = btn.dataset.slug;
    changed();
  });

  $("aSort").innerHTML = Object.entries(SORTS).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
  $("aSort").value = state.sort;
  $("aSort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    changed();
  });

  $("aMore").addEventListener("click", () => run(true));
  $("aReset").addEventListener("click", () => {
    state.category = "";
    changed();
  });
  $("aRetry").addEventListener("click", () => run());

  initBookGrid(grid); // cart, wishlist heart and the details popup: the same code as the home page

  /* ---------- Start ---------- */
  run();
})();