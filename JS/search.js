/* =========================================================
   Advanced search page
   The whole state lives in the URL (?q=...&category=...), so every
   search can be shared, bookmarked, and the shelf / navbar links work.
   ========================================================= */
(() => {
  const grid = $("sGrid");
  if (!grid) return;

  const PAGE_SIZE = 12;
  const FACET_LIMIT = 6; // longer lists get a "Show all" button

  const SORTS = {
    relevance: "Best match",
    bestsellers: "Best selling",
    newest: "Newest",
    "price-asc": "Price: low to high",
    "price-desc": "Price: high to low",
    title: "Title: A to Z",
  };
  const PRICE_PRESETS = [
    { label: "Under 5", min: null, max: 5 },
    { label: "5 – 10", min: 5, max: 10 },
    { label: "10 – 20", min: 10, max: 20 },
    { label: "20+", min: 20, max: null },
  ];

  const input = $("sInput");
  const filters = $("filters");
  const nameOf = (slug) =>
    CATEGORY_LIST.find((c) => c.slug === slug)?.name ?? slug;

  /* ---------- State <-> URL ---------- */
  const toNum = (v) => {
    if (v === null || String(v).trim() === "") return null;
    const n = Number(toEn(v).replace(",", "."));
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  function readURL() {
    const u = new URLSearchParams(location.search);
    const slugs = u
      .getAll("category")
      .flatMap((v) => v.split(","))
      .map((s) => s.trim());
    return {
      q: (u.get("q") || "").trim().slice(0, 100),
      categories: [
        ...new Set(
          slugs.filter((s) => CATEGORY_LIST.some((c) => c.slug === s)),
        ),
      ], // unknown slugs are ignored
      languages: u.getAll("lang"),
      publishers: u.getAll("publisher"),
      minPrice: toNum(u.get("min")),
      maxPrice: toNum(u.get("max")),
      yearFrom: toNum(u.get("from")),
      yearTo: toNum(u.get("to")),
      inStock: u.get("stock") === "1",
      sort: u.get("sort") in SORTS ? u.get("sort") : "relevance",
      page: 1,
    };
  }

  function writeURL() {
    const u = new URLSearchParams();
    if (state.q) u.set("q", state.q);
    state.categories.forEach((v) => u.append("category", v));
    state.languages.forEach((v) => u.append("lang", v));
    state.publishers.forEach((v) => u.append("publisher", v));
    if (state.minPrice !== null) u.set("min", state.minPrice);
    if (state.maxPrice !== null) u.set("max", state.maxPrice);
    if (state.yearFrom !== null) u.set("from", state.yearFrom);
    if (state.yearTo !== null) u.set("to", state.yearTo);
    if (state.inStock) u.set("stock", "1");
    if (state.sort !== "relevance") u.set("sort", state.sort);
    const qs = u.toString();
    try {
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    } catch {} // some previews block history changes
  }

  const state = readURL();
  let reqId = 0; // a slow old answer must never replace a newer one
  let total = 0;
  let timer;
  const schedule = (fn, ms) => {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  };

  /* ---------- Filter controls ---------- */
  function renderGroup(
    host,
    name,
    options,
    limit = Infinity,
    sortByCount = false,
  ) {
    const selected = new Set(state[name]);
    /* a selected value that no longer exists in the list (e.g. typed in the URL) stays visible so it can be removed */
    /* options that have books in the current results come first (the list shows only the first few, the rest is behind "Show all") */
    const ordered = sortByCount
      ? options
          .map((o, i) => [o, i])
          .sort(
            (a, b) =>
              (b[0].count > 0) - (a[0].count > 0) ||
              b[0].count - a[0].count ||
              a[1] - b[1],
          )
          .map((x) => x[0])
      : options;
    const all = [
      ...ordered,
      ...[...selected]
        .filter((v) => !options.some((o) => o.value === v))
        .map((v) => ({ value: v, label: nameOf(v), count: 0 })),
    ];

    const sig = all.map((o) => o.value).join("|");
    if (host.dataset.sig !== sig) {
      host.dataset.sig = sig;
      host.innerHTML = all
        .map(
          (o, i) => `
        <label class="f_check${i >= limit ? " is-extra" : ""}">
          <input type="checkbox" data-group="${name}" value="${esc(o.value)}">
          <span class="f_label">${esc(o.label)}</span>
          <em class="f_count"></em>
        </label>`,
        )
        .join("");
      const more = host.parentElement.querySelector(".f_more");
      if (more) more.hidden = all.length <= limit;
    }

    host.querySelectorAll(".f_check").forEach((row, i) => {
      const box = row.querySelector("input");
      box.checked = selected.has(all[i].value);
      row.classList.toggle("is-checked", box.checked);
      row.classList.toggle("is-zero", all[i].count === 0 && !box.checked);
      row.querySelector(".f_count").textContent = all[i].count;
    });
  }

  function renderFacets(f) {
    renderGroup($("fCategories"), "categories", f.categories);
    renderGroup($("fLanguages"), "languages", f.languages, FACET_LIMIT, true);
    renderGroup(
      $("fPublishers"),
      "publishers",
      f.publishers,
      Infinity, // show every publisher (the list has its own scroll)
      true,
    );
    $("fStockCount").textContent = f.inStock;
    $("fMin").placeholder = f.price.min;
    $("fMax").placeholder = f.price.max;
    $("fFrom").placeholder = f.years.min;
    $("fTo").placeholder = f.years.max;
  }

  /* put the state into the inputs (used on load and when a chip is removed) */
  function syncControls() {
    input.value = state.q;
    $("sClear").hidden = !state.q;
    $("rSort").value = state.sort;
    $("fStock").checked = state.inStock;
    $("fMin").value = state.minPrice ?? "";
    $("fMax").value = state.maxPrice ?? "";
    $("fFrom").value = state.yearFrom ?? "";
    $("fTo").value = state.yearTo ?? "";
    filters.querySelectorAll("input[data-group]").forEach((box) => {
      box.checked = state[box.dataset.group].includes(box.value);
      box.closest(".f_check").classList.toggle("is-checked", box.checked);
    });
    document.querySelectorAll(".f_preset").forEach((b) => {
      const p = PRICE_PRESETS[b.dataset.i];
      b.setAttribute(
        "aria-pressed",
        p.min === state.minPrice && p.max === state.maxPrice,
      );
    });
  }

  /* ---------- Active filters (chips) ---------- */
  function activeFilters() {
    const list = [];
    state.categories.forEach((s) =>
      list.push({
        label: nameOf(s),
        clear: () =>
          (state.categories = state.categories.filter((x) => x !== s)),
      }),
    );
    state.languages.forEach((v) =>
      list.push({
        label: v,
        clear: () => (state.languages = state.languages.filter((x) => x !== v)),
      }),
    );
    state.publishers.forEach((v) =>
      list.push({
        label: v,
        clear: () =>
          (state.publishers = state.publishers.filter((x) => x !== v)),
      }),
    );
    if (state.minPrice !== null || state.maxPrice !== null) {
      const { minPrice: a, maxPrice: b } = state;
      const label =
        a !== null && b !== null
          ? `${fmt(a)} – ${fmt(b)} JOD`
          : a !== null
            ? `From ${fmt(a)} JOD`
            : `Up to ${fmt(b)} JOD`;
      list.push({
        label,
        clear: () => ((state.minPrice = null), (state.maxPrice = null)),
      });
    }
    if (state.yearFrom !== null || state.yearTo !== null) {
      const { yearFrom: a, yearTo: b } = state;
      const label =
        a !== null && b !== null
          ? `${a} – ${b}`
          : a !== null
            ? `Since ${a}`
            : `Until ${b}`;
      list.push({
        label,
        clear: () => ((state.yearFrom = null), (state.yearTo = null)),
      });
    }
    if (state.inStock)
      list.push({ label: "In stock", clear: () => (state.inStock = false) });
    return list;
  }

  let chipActions = [];
  function renderChips() {
    const list = activeFilters();
    chipActions = list.map((c) => c.clear);
    const host = $("rChips");
    host.hidden = !list.length;
    host.innerHTML =
      list
        .map(
          (c, i) => `
      <button class="chip" type="button" data-i="${i}" aria-label="Remove filter: ${esc(c.label)}">
        <span>${esc(c.label)}</span>
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>`,
        )
        .join("") +
      (list.length > 1
        ? '<button class="chip_clear" type="button" data-clear>Clear all</button>'
        : "");

    const n = list.length;
    $("fBadge").textContent = n;
    $("fBadge").hidden = !n;
    $("fClear").disabled = !n;
  }

  function updateHeading() {
    const one =
      state.categories.length === 1 ? nameOf(state.categories[0]) : null;
    $("sTitle").textContent = one || "Advanced Search";
    $("sSub").textContent = one
      ? `Browse our ${one} collection, or narrow it down with the filters.`
      : "Find your next favorite book by title, author, category and more.";
    document.title = `${one || "Search"} | UniBooks`;
  }

  /* one place that every change goes through */
  function changed({ now = false } = {}) {
    renderChips();
    updateHeading();
    writeURL();
    schedule(() => run(), now ? 0 : 350);
  }

  /* ---------- Results ---------- */
  const SKELETON = Array.from(
    { length: 8 },
    () => '<div class="skel" aria-hidden="true"></div>',
  ).join("");

  async function run(append = false) {
    const my = ++reqId;
    const page = append ? state.page + 1 : 1;
    grid.setAttribute("aria-busy", "true");
    $("results").classList.add("is-loading");
    const wait = setTimeout(() => {
      if (my === reqId && !append) grid.innerHTML = SKELETON; // only if the answer is slow
    }, 150);

    let data;
    try {
      data = await searchBooks({ ...state, page, pageSize: PAGE_SIZE });
    } catch (err) {
      console.error(err);
      clearTimeout(wait);
      if (my === reqId) showError();
      return;
    }
    clearTimeout(wait);
    if (my !== reqId) return;

    state.page = page;
    total = data.total;
    renderFacets(data.facets);
    syncControls();

    const wished = store.get(KEYS.wish, []);
    data.items.forEach((b) => BOOKS.set(String(b.id), b));
    const html = data.items
      .map((b) => bookCard(b, wished.includes(String(b.id))))
      .join("");
    const before = grid.children.length;
    if (append) grid.insertAdjacentHTML("beforeend", html);
    else grid.innerHTML = html;

    const shown = grid.querySelectorAll(".book").length;
    $("rEmpty").hidden = total > 0;
    $("rError").hidden = true;
    grid.hidden = total === 0;
    $("rMore").hidden = shown >= total;
    $("rShown").textContent =
      shown < total ? `Showing ${shown} of ${total}` : "";
    $("rCount").textContent =
      `${total} ${total === 1 ? "book" : "books"}${state.q ? ` for “${state.q}”` : ""}`;
    $("fApply").textContent = total
      ? `Show ${total} ${total === 1 ? "book" : "books"}`
      : "No results";

    const note = $("rNote");
    note.hidden = !data.fuzzy;
    if (data.fuzzy)
      note.textContent = `No exact match for “${state.q}”. These are the closest results.`;

    if (append && html)
      grid.children[before]?.querySelector("a")?.focus({ preventScroll: true });
    grid.setAttribute("aria-busy", "false");
    $("results").classList.remove("is-loading");
  }

  function showError() {
    grid.hidden = true;
    $("rEmpty").hidden = true;
    $("rMore").hidden = true;
    $("rError").hidden = false;
    $("rCount").textContent = "";
    grid.setAttribute("aria-busy", "false");
    $("results").classList.remove("is-loading");
  }

  function clearAll(keepQuery = true) {
    Object.assign(state, {
      categories: [],
      languages: [],
      publishers: [],
      minPrice: null,
      maxPrice: null,
      yearFrom: null,
      yearTo: null,
      inStock: false,
    });
    if (!keepQuery) {
      state.q = "";
      state.sort = "relevance"; // a brand new search starts from the default order
    }
    syncControls();
    changed({ now: true });
  }

  /* ---------- Events: filters ---------- */
  filters.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("input[data-group]")) {
      const set = new Set(state[t.dataset.group]);
      t.checked ? set.add(t.value) : set.delete(t.value);
      state[t.dataset.group] = [...set];
      t.closest(".f_check").classList.toggle("is-checked", t.checked);
      changed();
    } else if (t.id === "fStock") {
      state.inStock = t.checked;
      changed();
    }
  });

  /* price + year: numbers only (English or Arabic digits), applied after a short pause */
  const numberFields = [
    ["fMin", "minPrice", /[^\d.,]/g],
    ["fMax", "maxPrice", /[^\d.,]/g],
    ["fFrom", "yearFrom", /\D/g],
    ["fTo", "yearTo", /\D/g],
  ];
  numberFields.forEach(([id, key, bad]) => {
    const el = $(id);
    el.addEventListener("input", () => {
      el.value = toEn(el.value).replace(bad, "");
      state[key] = toNum(el.value);
      syncPresets();
      changed();
    });
    el.addEventListener("change", () => {
      /* "from" bigger than "to": swap them */
      const [lo, hi] =
        key.startsWith("min") || key.startsWith("max")
          ? ["minPrice", "maxPrice"]
          : ["yearFrom", "yearTo"];
      if (state[lo] !== null && state[hi] !== null && state[lo] > state[hi]) {
        [state[lo], state[hi]] = [state[hi], state[lo]];
        syncControls();
        changed();
      }
    });
  });
  const syncPresets = () =>
    document.querySelectorAll(".f_preset").forEach((b) => {
      const p = PRICE_PRESETS[b.dataset.i];
      b.setAttribute(
        "aria-pressed",
        p.min === state.minPrice && p.max === state.maxPrice,
      );
    });

  $("fPresets").innerHTML = PRICE_PRESETS.map(
    (p, i) =>
      `<button class="f_preset" type="button" data-i="${i}" aria-pressed="false">${esc(p.label)}</button>`,
  ).join("");
  $("fPresets").addEventListener("click", (e) => {
    const b = e.target.closest(".f_preset");
    if (!b) return;
    const p = PRICE_PRESETS[b.dataset.i];
    const same = p.min === state.minPrice && p.max === state.maxPrice;
    state.minPrice = same ? null : p.min; // clicking the active preset turns it off
    state.maxPrice = same ? null : p.max;
    syncControls();
    changed();
  });

  filters.addEventListener("click", (e) => {
    const more = e.target.closest(".f_more");
    if (more) {
      const host = more.parentElement.querySelector(".f_list");
      const open = host.classList.toggle("is-expanded");
      more.textContent = open ? "Show less" : "Show all";
      more.setAttribute("aria-expanded", open);
    }
  });
  $("fClear").addEventListener("click", () => clearAll());

  /* ---------- Events: chips, sort, load more, empty state ---------- */
  $("rChips").addEventListener("click", (e) => {
    if (e.target.closest("[data-clear]")) return clearAll();
    const chip = e.target.closest(".chip");
    if (!chip) return;
    chipActions[chip.dataset.i]();
    syncControls();
    changed({ now: true });
  });

  $("rSort").innerHTML = Object.entries(SORTS)
    .map(([v, l]) => `<option value="${v}">${esc(l)}</option>`)
    .join("");
  $("rSort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    changed({ now: true });
  });

  $("rMore").addEventListener("click", () => run(true));
  $("rReset").addEventListener("click", () => clearAll(false));
  $("rRetry").addEventListener("click", () => run());

  initBookGrid(grid); // cart, wishlist heart and the details popup: the same code as the home page

  /* ---------- Search box + suggestions ---------- */
  const phone = matchMedia("(max-width: 560px)");
  const setPlaceholder = () =>
    (input.placeholder = phone.matches
      ? "Search books…"
      : "Search by title, author, publisher…");
  setPlaceholder();
  phone.addEventListener("change", setPlaceholder);

  const list = $("sSuggest");
  let items = [];
  let active = -1;
  let sugReq = 0;

  const closeSuggest = () => {
    list.hidden = true;
    items = [];
    active = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };

  function setActive(i) {
    active = i;
    list
      .querySelectorAll("[role=option]")
      .forEach((li, k) => li.classList.toggle("is-active", k === i));
    i >= 0
      ? input.setAttribute("aria-activedescendant", "sug" + i)
      : input.removeAttribute("aria-activedescendant");
  }

  async function suggest() {
    const q = input.value.trim();
    if (q.length < 2) return closeSuggest();
    const my = ++sugReq;
    let r;
    try {
      r = await suggestBooks(q);
    } catch {
      return closeSuggest();
    }
    if (my !== sugReq || input.value.trim() !== q) return;

    /* categories first: typing "fiction" usually means the whole category */
    items = [
      ...r.categories.map((c) => ({
        type: "Category",
        label: c.name,
        value: c.slug,
      })),
      ...r.books.map((b) => ({
        type: "Book",
        label: b.title,
        sub: b.author,
        img: b.cover,
        value: b.title,
      })),
      ...r.authors.map((a) => ({ type: "Author", label: a, value: a })),
    ];
    if (!items.length) return closeSuggest();

    list.innerHTML = items
      .map(
        (s, i) => `
      <li role="option" id="sug${i}" data-i="${i}">
        ${s.img ? `<img src="${esc(s.img)}" alt="">` : `<span class="sug_icon" aria-hidden="true">${s.type === "Author" ? "A" : "#"}</span>`}
        <span class="sug_text"><strong dir="auto">${esc(s.label)}</strong>${s.sub ? `<small dir="auto">${esc(s.sub)}</small>` : ""}</span>
        <em>${s.type}</em>
      </li>`,
      )
      .join("");
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    setActive(-1);
  }

  function pick(s) {
    closeSuggest();
    if (s.type === "Category") {
      if (!state.categories.includes(s.value)) state.categories.push(s.value);
      state.q = "";
    } else {
      state.q = s.value;
    }
    syncControls();
    changed({ now: true });
  }

  let timer2;
  const schedule2 = (fn, ms) => {
    clearTimeout(timer2);
    timer2 = setTimeout(fn, ms);
  };

  input.addEventListener("input", () => {
    state.q = input.value.trim();
    $("sClear").hidden = !input.value;
    changed();
    schedule2(suggest, 150);
  });

  input.addEventListener("keydown", (e) => {
    if (list.hidden) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((active + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((active - 1 + items.length) % items.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(items[active]);
    } else if (e.key === "Escape") {
      closeSuggest();
    }
  });
  list.addEventListener("mousedown", (e) => e.preventDefault()); // keep the focus in the input
  list.addEventListener("click", (e) => {
    const li = e.target.closest("[role=option]");
    if (li) pick(items[li.dataset.i]);
  });
  input.addEventListener("blur", () => setTimeout(closeSuggest, 120));

  $("sForm").addEventListener("submit", (e) => {
    e.preventDefault();
    closeSuggest();
    state.q = input.value.trim();
    changed({ now: true });
  });
  $("sClear").addEventListener("click", () => {
    state.q = "";
    input.value = "";
    $("sClear").hidden = true;
    closeSuggest();
    input.focus();
    changed({ now: true });
  });

  /* "/" jumps to the search box */
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !/^(input|textarea|select)$/i.test(document.activeElement?.tagName)
    ) {
      e.preventDefault();
      input.focus();
    }
  });

  /* ---------- Filters drawer (phones and tablets) ---------- */
  const backdrop = $("fBackdrop");
  const opener = $("fOpen");
  const narrow = matchMedia("(max-width: 900px)");

  function openDrawer() {
    filters.classList.add("is-open");
    backdrop.hidden = false;
    document.documentElement.classList.add("lock");
    opener.setAttribute("aria-expanded", "true");
    filters.setAttribute("role", "dialog");
    filters.setAttribute("aria-modal", "true");
    $("fClose").focus();
  }
  function closeDrawer(returnFocus = true) {
    if (!filters.classList.contains("is-open")) return;
    filters.classList.remove("is-open");
    backdrop.hidden = true;
    document.documentElement.classList.remove("lock");
    opener.setAttribute("aria-expanded", "false");
    filters.removeAttribute("role");
    filters.removeAttribute("aria-modal");
    if (returnFocus) opener.focus();
  }
  opener.addEventListener("click", openDrawer);
  $("fClose").addEventListener("click", () => closeDrawer());
  $("fApply").addEventListener("click", () => closeDrawer());
  backdrop.addEventListener("click", () => closeDrawer());
  narrow.addEventListener(
    "change",
    () => !narrow.matches && closeDrawer(false),
  );

  filters.addEventListener("keydown", (e) => {
    if (!filters.classList.contains("is-open")) return;
    if (e.key === "Escape") return closeDrawer();
    if (e.key !== "Tab") return;
    /* keep Tab inside the drawer */
    const focusable = [
      ...filters.querySelectorAll("button, input, a[href]"),
    ].filter((el) => !el.disabled && el.offsetParent !== null);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first) return;
    if (e.shiftKey && document.activeElement === first)
      (e.preventDefault(), last.focus());
    else if (!e.shiftKey && document.activeElement === last)
      (e.preventDefault(), first.focus());
  });

  /* ---------- Start ---------- */
  renderGroup(
    $("fCategories"),
    "categories",
    CATEGORY_LIST.map((c) => ({ value: c.slug, label: c.name, count: "" })), // counts arrive with the first answer
  );
  syncControls();
  renderChips();
  updateHeading();
  run();
})();
