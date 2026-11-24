/* ===================== أدوات عامة ===================== */
const KEYS = { wish: 'unibooks_wishlist', cart: 'unibooks_cart' };

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    window.dispatchEvent(new Event('unibooks:update'));
  }
};


/* أي نص جاي من الداتا بيز وبنحطه بـ innerHTML لازم يمر من هون */
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const $ = id => document.getElementById(id);
const fmt = n => +Number(n).toFixed(2);       // 12 → 12 ، 5.5 → 5.5

const ICON = {
  cart:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
};

function toggleWish(id) {
  const list = store.get(KEYS.wish, []);
  const i = list.indexOf(id);
  i === -1 ? list.push(id) : list.splice(i, 1);
  store.set(KEYS.wish, list);
  return i === -1;                              // true = انضاف
}
function addToCart(id) {
  const cart = store.get(KEYS.cart, {});
  cart[id] = (cart[id] || 0) + 1;
  store.set(KEYS.cart, cart);
}
function setFav(btn, on) {
  btn.setAttribute('aria-pressed', on);
  btn.setAttribute('aria-label', on ? 'Remove from wishlist' : 'Add to wishlist');
}
function flashAdded(btn, ms = 1400) {
  btn.classList.add('is-added');
  clearTimeout(btn._t);
  btn._t = setTimeout(() => btn.classList.remove('is-added'), ms);
}

/* ===================== كرت الكتاب ===================== */
function bookCard(b, wished) {
  const url = `book.html?id=${encodeURIComponent(b.id)}`;
  return `
  <article class="book" data-id="${esc(b.id)}">
    <div class="book_cover">
      <img src="${esc(b.cover)}" alt="" loading="lazy">
      <button class="book_add" type="button" aria-label="Add to cart: ${esc(b.title)}">
        <span class="i-cart">${ICON.cart}</span>
        <span class="i-check">${ICON.check}</span>
      </button>
    </div>

    <div class="book_info" dir="rtl">
      <div class="book_row">
        <h3 class="book_name"><a href="${url}">${esc(b.title)}</a></h3>
        <button class="book_fav" type="button" aria-pressed="${wished}"
                aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">${ICON.heart}</button>
      </div>
      <div class="book_row">
        <span class="book_author">${esc(b.author)}</span>
        <span class="book_price">د.أ ${Number(b.price).toFixed(2)}</span>
      </div>
    </div>
  </article>`;
}

/* ===================== نافذة الكتاب ===================== */
const modal = $('bookModal');
let currentId = null;

async function openBook(id) {
  if (!modal) return;
  let b = null;
  try { b = await getBook(id); } catch {}
  if (!b) return;

  currentId = String(b.id);

  $('bmCover').src = b.cover;
  $('bmCover').alt = b.title;
  $('bmTitle').textContent = b.title;
  $('bmDesc').textContent = b.description || '';
  $('bmPrice').textContent = fmt(b.price);

  /* صفوف الجدول: أي حقل فاضي بيختفي */
  const rows = [
    ['Authors', b.author], ['Translators', b.translator], ['Pages', b.pages],
    ['Publication year', b.year], ['Publisher', b.publisher],
    ['Language', b.language], ['Categories', b.category]
  ].filter(([, v]) => v);

  $('bmMeta').replaceChildren(...rows.map(([label, value]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    const td = document.createElement('td');
    th.scope = 'row';
    th.textContent = label;
    td.textContent = value;
    td.dir = 'auto';
    tr.append(th, td);
    return tr;
  }));

  setFav($('bmFav'), store.get(KEYS.wish, []).includes(currentId));
  $('bmCart').classList.remove('is-added');
  modal.querySelector('.bm_body').scrollTop = 0;
  modal.showModal();
}

if (modal) {
  $('bmFav').innerHTML = ICON.heart;
  modal.querySelector('.i-cart').innerHTML  = ICON.cart;
  modal.querySelector('.i-check').innerHTML = ICON.check;

  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('.bm_close')) return modal.close();

    if (e.target.closest('#bmCart')) {
      addToCart(currentId);
      flashAdded($('bmCart'));
      return;
    }

    const fav = e.target.closest('#bmFav');
    if (fav) {
      const on = toggleWish(currentId);
      setFav(fav, on);
      const cardFav = document.querySelector(`.book[data-id="${CSS.escape(currentId)}"] .book_fav`);
      if (cardFav) setFav(cardFav, on);
    }
  });
}

/* ===================== الشبكة (عامة لأي صفحة) ===================== */
function renderBooks(grid, books) {
  const wished = store.get(KEYS.wish, []);
  grid.innerHTML = books.length
    ? books.map(b => bookCard(b, wished.includes(String(b.id)))).join('')
    : '<p class="book_empty">No books found.</p>';
}

function initBookGrid(grid) {
  const noHover = matchMedia('(hover: none)');

  function showOverlay(cover, ms = 3500) {
    document.querySelectorAll('.book_cover.show').forEach(c => c !== cover && c.classList.remove('show'));
    cover.classList.add('show');
    clearTimeout(cover._t);
    cover._t = setTimeout(() => cover.classList.remove('show'), ms);
  }

  grid.addEventListener('click', e => {
    const card = e.target.closest('.book');
    if (!card) return;
    const id = card.dataset.id;

    const add = e.target.closest('.book_add');
    if (add) {                                   // الغلاف = السلة
      const cover = add.parentElement;
      if (noHover.matches && !cover.classList.contains('show')) return showOverlay(cover);
      addToCart(id);
      flashAdded(add);
      if (noHover.matches) showOverlay(cover, 1400);
      return;
    }

    const fav = e.target.closest('.book_fav');   // القلب
    if (fav) return setFav(fav, toggleWish(id));

    e.preventDefault();                          // أي مكان تاني بالكرت = فتح النافذة
    openBook(id);
  });
}

document.addEventListener('click', e => {
  if (!e.target.closest('.book_cover.show')) {
    document.querySelectorAll('.book_cover.show').forEach(c => c.classList.remove('show'));
  }
});