/* =========================================================
   MOCK SEARCH ENGINE  (demo only - delete the JS/mock/ folder when the real API is live)
   Does what api/search.php + api/suggest.php will do with PHP + MySQL, and returns the same shape.
   ========================================================= */
(() => {
  const BOOKS = UBMockData.SAMPLE_BOOKS;
  /* ---------- Text normalisation (Arabic + English) ---------- */
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

  const norm = (s) =>
    String(s ?? "")
      .toLowerCase()
      .replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d))
      .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "") // diacritics + tatweel
      .replace(/[أإآٱ]/g, "ا") // every alef is the same letter
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[^\p{L}\p{N}]+/gu, " ") // punctuation -> space
      .trim();

  /* "الأسرار" is also searchable as "اسرار" */
  const stripAl = (w) => (w.length > 3 && w.startsWith("ال") ? w.slice(2) : w);
  const wordsOf = (text) => {
    const out = [];
    for (const w of text.split(" ")) {
      if (!w) continue;
      out.push(w);
      const s = stripAl(w);
      if (s !== w) out.push(s);
    }
    return out;
  };

  const slugify = (s) =>
    String(s ?? "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const slugOf = (b) => b.categorySlug || slugify(b.category);
  const inStock = (b) => b.stock == null || Number(b.stock) > 0;

  /* ---------- Index (built once per book) ---------- */
  const cache = new WeakMap();
  const field = (v) => {
    const text = norm(v);
    return { text, words: wordsOf(text) };
  };
  const indexOf = (b) => {
    let ix = cache.get(b);
    if (!ix) {
      ix = {
        title: field(b.title),
        author: field([b.author, b.translator].filter(Boolean).join(" ")),
        category: field(b.category),
        publisher: field(b.publisher),
        desc: field(b.description),
      };
      cache.set(b, ix);
    }
    return ix;
  };

  /* ---------- Relevance ---------- */
  /* points for [whole word, word starts with, appears inside] */
  const W = {
    title: [10, 7, 4],
    author: [8, 6, 3],
    category: [5, 4, 2],
    publisher: [3, 2, 1],
    desc: [1, 1, 1],
  };
  const fieldScore = (f, t, [exact, prefix, inside]) => {
    if (f.words.includes(t)) return exact;
    if (f.words.some((w) => w.startsWith(t))) return prefix;
    return f.text.includes(t) ? inside : 0;
  };

  /* every word must be found somewhere (AND). Returns -1 when the book doesn't match */
  const scoreBook = (b, tokens, phrase) => {
    const ix = indexOf(b);
    let total = 0;
    for (const t of tokens) {
      const s = [
        fieldScore(ix.title, t, W.title),
        fieldScore(ix.author, t, W.author),
        fieldScore(ix.category, t, W.category),
        fieldScore(ix.publisher, t, W.publisher),
        t.length >= 3 ? fieldScore(ix.desc, t, W.desc) : 0, // 1-2 letters would match everything
      ];
      const best = Math.max(...s);
      if (!best) return -1;
      total += best + 0.1 * (s.reduce((a, x) => a + x, 0) - best);
    }
    if (tokens.length > 1 && ix.title.text.includes(phrase)) total += 8; // the whole phrase in the title
    if (ix.title.text === phrase) total += 12;
    return total;
  };

  /* ---------- Typos (only used when nothing matched exactly) ---------- */
  const lev = (a, b, max) => {
    if (a === b) return 0;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  };

  const fuzzyScoreBook = (b, tokens) => {
    const ix = indexOf(b);
    const pool = [...ix.title.words, ...ix.author.words, ...ix.category.words, ...ix.publisher.words];
    let total = 0;
    for (const t of tokens) {
      const exact = scoreBook(b, [t], t);
      if (exact > 0) {
        total += exact;
        continue;
      }
      const max = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0; // short words must be exact
      if (max && pool.some((w) => Math.abs(w.length - t.length) <= max && lev(t, w, max) <= max)) total += 2;
      else return -1;
    }
    return total;
  };

  /* ---------- Parameters ---------- */
  const toNum = (v) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  const arr = (v) => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []);
  const clean = (p = {}) => ({
    q: String(p.q ?? "").trim(),
    categories: arr(p.categories),
    languages: arr(p.languages),
    publishers: arr(p.publishers),
    minPrice: toNum(p.minPrice),
    maxPrice: toNum(p.maxPrice),
    yearFrom: toNum(p.yearFrom),
    yearTo: toNum(p.yearTo),
    inStock: !!p.inStock,
    addedDays: toNum(p.addedDays),
    sort: p.sort || "relevance",
    page: Math.max(1, parseInt(p.page, 10) || 1),
    pageSize: Math.min(60, Math.max(1, parseInt(p.pageSize, 10) || 12)),
  });

  /* `skip` = leave one filter out (used to count the options of that same filter) */
  const passes = (b, f, skip) => {
    if (skip !== "categories" && f.categories.length && !f.categories.includes(slugOf(b))) return false;
    if (skip !== "languages" && f.languages.length && !f.languages.includes(b.language)) return false;
    if (skip !== "publishers" && f.publishers.length && !f.publishers.includes(b.publisher)) return false;
    if (f.addedDays !== null && Date.now() - Date.parse(b.added || 0) > f.addedDays * 864e5) return false; // "new arrivals" window
    if (skip !== "availability" && f.inStock && !inStock(b)) return false;
    if (skip !== "price") {
      if (f.minPrice !== null && b.price < f.minPrice) return false;
      if (f.maxPrice !== null && b.price > f.maxPrice) return false;
    }
    if (skip !== "year") {
      if (f.yearFrom !== null && !(b.year >= f.yearFrom)) return false;
      if (f.yearTo !== null && !(b.year <= f.yearTo)) return false;
    }
    return true;
  };

  const SORTERS = {
    bestsellers: (a, b) => (b.b.sold || 0) - (a.b.sold || 0),
    newest: (a, b) => Date.parse(b.b.added || 0) - Date.parse(a.b.added || 0),
    "price-asc": (a, b) => a.b.price - b.b.price,
    "price-desc": (a, b) => b.b.price - a.b.price,
    title: (a, b) => a.b.title.localeCompare(b.b.title, undefined, { sensitivity: "base" }),
  };

  /* ---------- Search ---------- */
  function localSearch(params) {
    const f = clean(params);
    const phrase = norm(f.q);
    const tokens = phrase ? phrase.split(" ") : [];

    let text = BOOKS.map((b) => ({ b, score: tokens.length ? scoreBook(b, tokens, phrase) : 0 })).filter((x) => x.score >= 0);
    let fuzzy = false;
    if (tokens.length && !text.length) {
      text = BOOKS.map((b) => ({ b, score: fuzzyScoreBook(b, tokens) })).filter((x) => x.score >= 0);
      fuzzy = text.length > 0;
    }

    const hits = text.filter((x) => passes(x.b, f));

    const byPopularity = SORTERS.bestsellers;
    let sorter = SORTERS[f.sort];
    if (!sorter) {
      /* relevance: best match first; with no words typed it is simply the best sellers */
      sorter = tokens.length ? (a, b) => b.score - a.score || byPopularity(a, b) : byPopularity;
    }
    hits.sort(sorter);

    /* counts for each filter option (ignoring that filter itself, so you can add more of it) */
    const countBy = (skip, key) => {
      const m = new Map();
      for (const { b } of text) {
        if (!passes(b, f, skip)) continue;
        const k = key(b);
        m.set(k, (m.get(k) || 0) + 1);
      }
      return m;
    };
    const cats = countBy("categories", slugOf);
    const langs = countBy("languages", (b) => b.language);
    const pubs = countBy("publishers", (b) => b.publisher);
    const unique = (key) => [...new Set(BOOKS.map(key).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));
    const prices = BOOKS.map((b) => b.price);
    const years = BOOKS.map((b) => b.year).filter(Boolean);

    const facets = {
      categories: CATEGORY_LIST.map((c) => ({ value: c.slug, label: c.name, count: cats.get(c.slug) || 0 })),
      languages: unique((b) => b.language).map((v) => ({ value: v, label: v, count: langs.get(v) || 0 })),
      publishers: unique((b) => b.publisher).map((v) => ({ value: v, label: v, count: pubs.get(v) || 0 })),
      inStock: text.filter(({ b }) => passes(b, f, "availability") && inStock(b)).length,
      price: { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) },
      years: { min: Math.min(...years), max: Math.max(...years) },
    };

    const start = (f.page - 1) * f.pageSize;
    return {
      items: hits.slice(start, start + f.pageSize).map((x) => x.b),
      total: hits.length,
      page: f.page,
      pageSize: f.pageSize,
      fuzzy,
      facets,
    };
  }

  /* ---------- Suggestions while typing ---------- */
  function localSuggest(q, limit = 4) {
    const phrase = norm(q);
    if (phrase.length < 2) return { books: [], authors: [], categories: [] };
    const tokens = phrase.split(" ");

    const books = BOOKS.map((b) => ({ b, score: scoreBook(b, tokens, phrase) }))
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score || (b.b.sold || 0) - (a.b.sold || 0))
      .slice(0, limit)
      .map(({ b }) => ({ id: b.id, title: b.title, author: b.author, cover: b.cover }));

    const authors = [...new Set(BOOKS.map((b) => b.author).filter(Boolean))]
      .filter((a) => norm(a).includes(phrase))
      .slice(0, 2);

    const categories = CATEGORY_LIST.filter((c) => norm(c.name).includes(phrase) || c.slug.includes(phrase)).slice(0, 2);

    return { books, authors, categories };
  }

  window.UBMockSearch = { search: localSearch, suggest: localSuggest };
})();