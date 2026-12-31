/* helpers (esc, $, fmt, store, KEYS ...) live in core.js */

const ICON = {
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
};

/* ===================== Stock ===================== */
const stockOf = (b) =>
  b.stock == null
    ? MAX_QTY
    : Math.max(0, Math.min(MAX_QTY, Math.floor(Number(b.stock)) || 0));

const BOOKS = new Map();

/* ===================== Wishlist & cart ===================== */
function toggleWish(id) {
  const list = store.get(KEYS.wish, []);
  const i = list.indexOf(id);
  i === -1 ? list.push(id) : list.splice(i, 1);
  store.set(KEYS.wish, list);
  return i === -1;
}

function addToCart(id, qty = 1, stock = MAX_QTY) {
  const cart = store.get(KEYS.cart, {});
  const have = cart[id] || 0;
  const add = Math.min(qty, Math.max(0, stock - have));
  if (add <= 0) return 0;
  cart[id] = have + add;
  store.set(KEYS.cart, cart);
  return add;
}

function setFav(btn, on) {
  btn.setAttribute("aria-pressed", on);
  btn.setAttribute(
    "aria-label",
    on ? "Remove from wishlist" : "Add to wishlist",
  );
}
function flashAdded(btn, ms = 1400, cls = "is-added") {
  btn.classList.add(cls);
  clearTimeout(btn._t);
  btn._t = setTimeout(() => btn.classList.remove(cls), ms);
}

/* ===================== Book card ===================== */
function bookCard(b, wished) {
  const url = "#book-" + encodeURIComponent(b.id); // the click opens the popup
  const out = stockOf(b) === 0;
  return `
  <article class="book${out ? " book--out" : ""}" data-id="${esc(b.id)}">
    <div class="book_cover">
      <img src="${esc(b.cover)}" alt="" loading="lazy">
      ${
        out
          ? '<span class="book_badge">Unavailable</span>'
          : `<button class="book_add" type="button" aria-label="Add to cart: ${esc(b.title)}">
              <span class="i-cart">${ICON.cart}</span>
              <span class="i-check">${ICON.check}</span>
            </button>`
      }
    </div>

    <div class="book_info" dir="rtl">
      <div class="book_row">
        <h3 class="book_name"><a href="${url}">${esc(b.title)}</a></h3>
        <button class="book_fav" type="button" aria-pressed="${wished}"
                aria-label="${wished ? "Remove from wishlist" : "Add to wishlist"}">${ICON.heart}</button>
      </div>
      <div class="book_row">
        <span class="book_author">${esc(b.author)}</span>
        <span class="book_price">د.أ ${Number(b.price).toFixed(2)}</span>
      </div>
    </div>
  </article>`;
}

/* ===================== Book modal ===================== */
const modal = $("bookModal");
let currentId = null;
let currentStock = MAX_QTY;
let qtyMax = MAX_QTY;

const clampQty = (v) =>
  Math.min(qtyMax, Math.max(1, parseInt(toEn(v), 10) || 1));

function syncBuy() {
  const row = modal.querySelector(".bm_buyrow");
  const inCart = store.get(KEYS.cart, {})[currentId] || 0;
  const room = Math.max(0, currentStock - inCart);

  qtyMax = Math.max(1, room);

  const out = currentStock === 0;
  const locked = room === 0;

  row.classList.toggle("is-disabled", locked);
  row.querySelectorAll("button, input").forEach((el) => (el.disabled = locked));
  $("bmCart").querySelector(".t-add").textContent = out
    ? "Unavailable"
    : "Add To Cart";

  const q = $("bmQty");
  if (out && q) q.value = 0;
}

async function openBook(id) {
  if (!modal) return;
  let b = BOOKS.get(id) || null; // use the book already on the page
  try {
    b = b || (await getBook(id));
  } catch {}
  if (!b) return;

  currentId = String(b.id);
  currentStock = stockOf(b);

  $("bmCover").src = b.cover;
  $("bmCover").alt = b.title;
  $("bmTitle").textContent = b.title;
  $("bmDesc").textContent = b.description || "";
  $("bmPrice").textContent = fmt(b.price);

  const rows = [
    ["Authors", b.author],
    ["Translators", b.translator],
    ["Pages", b.pages],
    ["Publication year", b.year],
    ["Publisher", b.publisher],
    ["Language", b.language],
    ["Categories", b.categoryName],
  ].filter(([, v]) => v);

  $("bmMeta").replaceChildren(
    ...rows.map(([label, value]) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      const td = document.createElement("td");
      th.scope = "row";
      th.textContent = label;
      td.textContent = value;
      td.dir = "auto";
      tr.append(th, td);
      return tr;
    }),
  );
  modal.classList.toggle("is-auction", !!b.isAuction); // auction books: no price / cart
  await Session.ready;
  setFav($("bmFav"), store.get(KEYS.wish, []).includes(currentId));
  $("bmCart").classList.remove("is-added");
  const q = $("bmQty");
  if (q) q.value = 1;
  syncBuy();
  modal.querySelector(".bm_body").scrollTop = 0;
  modal.showModal();
}

if (modal) {
  const qtyInput = $("bmQty");

  qtyInput?.addEventListener("input", () => {
    qtyInput.value = toEn(qtyInput.value).replace(/\D/g, "");
  });

  qtyInput?.addEventListener("change", () => {
    qtyInput.value = clampQty(qtyInput.value);
  });

  $("bmFav").innerHTML = ICON.heart;
  modal.querySelector(".i-cart").innerHTML = ICON.cart;
  modal.querySelector(".i-check").innerHTML = ICON.check;

  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".bm_close"))
      return modal.close();

    if (e.target.closest("#bmMinus") && qtyInput && !qtyInput.disabled) {
      qtyInput.value = clampQty(clampQty(qtyInput.value) - 1);
      return;
    }
    if (e.target.closest("#bmPlus") && qtyInput && !qtyInput.disabled) {
      qtyInput.value = clampQty(clampQty(qtyInput.value) + 1);
      return;
    }

    if (e.target.closest("#bmCart")) {
      if ($("bmCart").disabled) return;
      if (!Session.requireLogin("Sign in to add books to your cart.")) return;
      const added = addToCart(
        currentId,
        qtyInput ? clampQty(qtyInput.value) : 1,
        currentStock,
      );
      if (added) flashAdded($("bmCart"));
      if (qtyInput) qtyInput.value = 1;
      syncBuy();
      return;
    }

    const fav = e.target.closest("#bmFav");
    if (fav) {
      if (!Session.requireLogin("Sign in to save books to your favorites."))
        return;
      const on = toggleWish(currentId);
      setFav(fav, on);
      const cardFav = document.querySelector(
        `.book[data-id="${CSS.escape(currentId)}"] .book_fav`,
      );
      if (cardFav) setFav(cardFav, on);
    }
  });
}

/* ===================== Book grid (shared by every page) ===================== */
function renderBooks(grid, books) {
  const wished = store.get(KEYS.wish, []);
  books.forEach((b) => BOOKS.set(String(b.id), b));
  grid.innerHTML = books.length
    ? books.map((b) => bookCard(b, wished.includes(String(b.id)))).join("")
    : '<p class="book_empty">No books found.</p>';
}

function initBookGrid(grid) {
  const noHover = matchMedia("(hover: none)");

  function showOverlay(cover, ms = 3500) {
    document
      .querySelectorAll(".book_cover.show")
      .forEach((c) => c !== cover && c.classList.remove("show"));
    cover.classList.add("show");
    clearTimeout(cover._t);
    cover._t = setTimeout(() => cover.classList.remove("show"), ms);
  }

  grid.addEventListener("click", async (e) => {
    const card = e.target.closest(".book");
    if (!card) return;
    const id = card.dataset.id;

    const add = e.target.closest(".book_add");
    if (add) {
      const cover = add.parentElement;
      if (noHover.matches && !cover.classList.contains("show"))
        return showOverlay(cover);

      if (!(await Session.guard("Sign in to add books to your cart."))) return;
      const b = BOOKS.get(id);
      const added = addToCart(id, 1, b ? stockOf(b) : MAX_QTY);
      if (added) flashAdded(add);
      else flashAdded(add, 900, "is-full");
      if (noHover.matches) showOverlay(cover, 1400);
      return;
    }

    const fav = e.target.closest(".book_fav");
    if (fav) {
      if (!(await Session.guard("Sign in to save books to your favorites.")))
        return;
      return setFav(fav, toggleWish(id));
    }

    e.preventDefault();
    openBook(id);
  });
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".book_cover.show")) {
    document
      .querySelectorAll(".book_cover.show")
      .forEach((c) => c.classList.remove("show"));
  }
});

/* When the sign-in state becomes known (or changes), the hearts on screen follow the user's favorites */
window.addEventListener("ub:session", () => {
  const wished = store.get(KEYS.wish, []);
  document.querySelectorAll(".book[data-id]").forEach((card) => {
    const fav = card.querySelector(".book_fav");
    if (fav) setFav(fav, wished.includes(card.dataset.id));
  });
});