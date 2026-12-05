/* =========================================================
   New Arrivals page
   The same results grid as the search page, but only books added in the last six months
   (searchBooks({ addedDays })), with a sort menu and no category filter.
   The sort is kept in the address (?sort=price-asc) so a view can be shared.
   ========================================================= */
(() => {
  const grid = $("aGrid");
  if (!grid) return;

  const DAYS = UB_CONFIG.newWindowDays; // "new" = added in the last six months
  const WEEK = 7 * 864e5; // books younger than this get a "New" badge
  const PAGE_SIZE = 12;
  const SORTS = {
    newest: "Newest first",
    bestsellers: "Best selling",
    "price-asc": "Price: low to high",
    "price-desc": "Price: high to low",
    title: "Title: A to Z",
  };

  const u = new URLSearchParams(location.search);
  const state = {
    sort: u.get("sort") in SORTS ? u.get("sort") : "newest",
    page: 1,
  };

  function writeURL() {
    const qs = state.sort !== "newest" ? "?sort=" + state.sort : "";
    try {
      history.replaceState(null, "", location.pathname + qs);
    } catch {}
  }

  let reqId = 0; // a slow old answer must never replace a newer one
  const SKELETON = Array.from(
    { length: 8 },
    () => '<div class="skel" aria-hidden="true"></div>',
  ).join("");

  async function run(append = false) {
    const my = ++reqId;
    const page = append ? state.page + 1 : 1;
    grid.setAttribute("aria-busy", "true");
    $("aResults").classList.add("is-loading");
    const wait = setTimeout(() => {
      if (my === reqId && !append) grid.innerHTML = SKELETON;
    }, 150);

    let data;
    try {
      data = await searchBooks({
        addedDays: DAYS,
        sort: state.sort,
        page,
        pageSize: PAGE_SIZE,
      });
      await Session.ready; // so the hearts match this user's favorites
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
    $("aSort").value = state.sort;

    const wished = store.get(KEYS.wish, []);
    data.items.forEach((b) => BOOKS.set(String(b.id), b));
    const html = data.items
      .map((b) => bookCard(b, wished.includes(String(b.id))))
      .join("");
    const before = grid.children.length;
    if (append) grid.insertAdjacentHTML("beforeend", html);
    else grid.innerHTML = html;

    /* red "New" badge on the books that arrived this week */
    data.items.forEach((b) => {
      if (Date.now() - Date.parse(b.createdAt) > WEEK) return;
      const cover = grid.querySelector(
        `.book[data-id="${CSS.escape(String(b.id))}"] .book_cover`,
      );
      if (cover && !cover.querySelector(".book_new"))
        cover.insertAdjacentHTML(
          "beforeend",
          '<span class="book_new">New</span>',
        );
    });

    const shown = grid.querySelectorAll(".book").length;
    grid.hidden = total === 0;
    $("aError").hidden = true;
    $("aEmpty").hidden = total > 0;
    $("aMore").hidden = shown >= total;
    $("aShown").textContent =
      shown < total ? `Showing ${shown} of ${total}` : "";
    $("aCount").textContent = `${total} new ${total === 1 ? "book" : "books"}`;

    if (append && html)
      grid.children[before]?.querySelector("a")?.focus({ preventScroll: true });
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

  $("aSort").innerHTML = Object.entries(SORTS)
    .map(([v, l]) => `<option value="${v}">${esc(l)}</option>`)
    .join("");
  $("aSort").value = state.sort;
  $("aSort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    writeURL();
    run();
  });
  $("aMore").addEventListener("click", () => run(true));
  $("aRetry").addEventListener("click", () => run());

  initBookGrid(grid); // cart, wishlist heart and the details popup: the same code as the home page
  run();
})();
