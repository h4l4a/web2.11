/* =========================================================
   UniBooks - API layer  (LIVE version: talks to the PHP endpoints / the database)

   Use this file INSTEAD of JS/api.js when the backend is ready (and delete JS/mock/).
   It has exactly the same functions as the mock api.js, so no page has to change.

   Every page talks to the server ONLY through the functions in this file.
   Each function = one PHP endpoint under UB_CONFIG.apiBase (the full list with the
   exact fields is in README.md, and the tables in database/schema.sql).

   NAMES: the server speaks the database's language, snake_case (category_slug, current_bid,
   ends_at ...). This file turns the answers into camelCase for the pages (categorySlug,
   currentBid, endsAt ...) and turns what the pages send back into snake_case. The comments
   below use the camelCase names the pages see.

   Errors: every function throws an Error with
     err.status  the HTTP status          err.code   a short code from the server (e.g. "LOW_BID")
   ========================================================= */

const toCamel = (v) =>
  Array.isArray(v)
    ? v.map(toCamel)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v).map(([k, x]) => [
            k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase()),
            toCamel(x),
          ]),
        )
      : v;
const toSnake = (v) =>
  Array.isArray(v)
    ? v.map(toSnake)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v).map(([k, x]) => [
            k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase()),
            toSnake(x),
          ]),
        )
      : v;

/* ---------- One place that talks to the network ---------- */
async function request(endpoint, { method = "GET", params, body } = {}) {
  const url = new URL(UB_CONFIG.apiBase + endpoint, location.href);
  for (const [key, value] of Object.entries(params || {})) {
    if (value === undefined || value === null || value === "") continue;
    /* lists are sent the PHP way: category[]=a&category[]=b */
    if (Array.isArray(value))
      value.forEach((v) => url.searchParams.append(key + "[]", v));
    else url.searchParams.set(key, value);
  }

  const res = await fetch(url, {
    method,
    credentials: "same-origin", // the PHP session cookie
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(toSnake(body)) : undefined,
  });

  let data = null;
  try {
    data = toCamel(await res.json());
  } catch {} // an empty or non-JSON answer
  if (!res.ok) {
    throw Object.assign(
      new Error(data?.message || "Request failed (" + res.status + ")"),
      {
        ...(data || {}),
        status: res.status,
        code: data?.code || "HTTP_" + res.status,
      },
    );
  }
  return data;
}

const notFound = (err) => err.status === 404;

/* =========================================================
   Books
   ========================================================= */

/* A book, everywhere it appears:
   { id, type: "book" | "subscription", title, author, price, cover, images[], pages, year, publisher, language,
     categorySlug, categoryName, stock, soldCount, createdAt, description, edition, binding, bookCondition, isAuction }
   (edition, binding, bookCondition are for rare books and can be empty) */

/* The best selling books.  GET bestsellers.php?limit=8  ->  [book] */
const getBestSellers = (limit = 8) =>
  request("bestsellers.php", { params: { limit } });

/* One book (also the book being auctioned, and the Diamond Subscription "product").
   GET book.php?id=1  ->  book, or null when it does not exist */
async function getBook(id) {
  try {
    return await request("book.php", { params: { id } });
  } catch (err) {
    if (notFound(err)) return null;
    throw err;
  }
}

/* Books added recently ("new arrivals" window).  GET new-releases.php?days=183&limit=8  ->  [book] */
const getNewReleases = (limit = 8, days = UB_CONFIG.newWindowDays) =>
  request("new-releases.php", { params: { days, limit } });

/* Advanced search.
   params = { q, categories[], languages[], publishers[], minPrice, maxPrice, yearFrom, yearTo,
              inStock, addedDays, sort, page, pageSize }
   sort   = relevance | bestsellers | newest | price-asc | price-desc | title
   GET search.php  ->  { items[], total, page, pageSize, fuzzy,
                         facets: { categories[], languages[], publishers[], inStock, price, years } }
   Every facet option is { value, label, count } (the count ignores that facet's own filter). */
const searchBooks = (p = {}) =>
  request("search.php", {
    params: {
      q: p.q,
      category: p.categories,
      lang: p.languages,
      publisher: p.publishers,
      min: p.minPrice,
      max: p.maxPrice,
      from: p.yearFrom,
      to: p.yearTo,
      stock: p.inStock ? 1 : undefined,
      added_days: p.addedDays,
      sort: p.sort,
      page: p.page,
      page_size: p.pageSize,
    },
  });

/* Suggestions while typing.  GET suggest.php?q=...
   ->  { books: [{ id, title, author, cover }], authors: [name], categories: [{ slug, name }] } */
const suggestBooks = (q) => request("suggest.php", { params: { q } });

/* =========================================================
   Offers (the bar at the top of every page)
   GET promotion.php  ->  { offer, diamond, serverNow }   (each one can be null, and both can show together)
     offer   = null | { id, kind: "percent", value: 15 | 30, endsAt }  |  { id, kind: "shipping", endsAt }   (free delivery)
     diamond = null | { id, percent: 40, price: 50, months: 13, productId: "diamond", endsAt }              (December)
   The offer is applied by the SERVER when an order is placed. The page only shows it.
   Two rows when both exist: the offer (green) on top, the Diamond ad (pearl + shine) under it.
   ========================================================= */
const getPromotion = () => request("promotion.php");

/* =========================================================
   Auction
   ========================================================= */

/* The live auction, or null when there is none.  GET auction.php
   ->  { id, bookId, title, cover, startBid, currentBid, minIncrement, bids, bidders, endsAt, serverNow }
   (serverNow = the server's clock; the countdown is calculated against it) */
const getAuction = () => request("auction.php");

/* Past auctions, newest first.  GET past-auctions.php
   ->  [{ id, title, author, year, publisher, edition, language, binding, bookCondition, tags[], story,
          cover, images[], startBid, finalBid, bids, bidders, endedAt }] */
const getPastAuctions = () => request("past-auctions.php");

/* Place a bid (the visitor must be signed in).  POST bid.php  { auctionId, amount }  ->  { currentBid, bids }
   On refusal: err.code = "LOGIN" | "LOW_BID" (err.currentBid) | "ENDED" */
const placeBid = (auctionId, amount) =>
  request("bid.php", { method: "POST", body: { auctionId, amount } });

/* "Tell me when the next auction starts".  POST auction-alerts.php  { email} */
const subscribeAuctionAlerts = (email) =>
  request("auction-alerts.php", { method: "POST", body: { email } });

/* =========================================================
   Reviews: only the ones you approved, newest first.  GET reviews.php
   ->  [{ id, name, role, avatar, rating, text }]
   ========================================================= */
const getReviews = () => request("reviews.php");

/* Rating of the WHOLE STORE (not of a single book), written by customers who received an order.
   Only approved reviews count.
   GET review-summary.php  ->  { average: 4.8, count: 120 }                      (footer)
   GET my-review.php       ->  { canReview, review: null | { rating, text, isApproved } }
                               canReview = the signed-in user has at least one delivered order.  401 = signed out
   POST review.php  { rating: 1-5, text }  ->  { review }   (saved as "pending", it appears after you approve it;
                               one review per customer, sending again replaces it)
                               err.code = "LOGIN" | "NOT_ELIGIBLE" | "RATING" | "TEXT" */
const getReviewSummary = () => request("review-summary.php");
async function getMyReview() {
  try {
    return await request("my-review.php");
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
}
const sendReview = ({ rating, text }) =>
  request("review.php", { method: "POST", body: { rating, text } });

/* Footer newsletter.  POST newsletter.php  { email }.  err.code = "EMAIL" when it is not an email */
const subscribeNewsletter = (email) =>
  request("newsletter.php", { method: "POST", body: { email } });

/* =========================================================
   Account
   user = { id, name, email, phone, governorate, address, newsletter, createdAt,
            diamond: null | { percent: 40, until } }
   ========================================================= */

/* The signed-in user, or null.  GET me.php  (401 = nobody is signed in) */
async function getCurrentUser() {
  try {
    return await request("me.php");
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
}

/* POST login.php  { email, password, remember }.  err.code = "NO_ACCOUNT" | "BAD_PASSWORD" */
const loginUser = (email, password, remember = false) =>
  request("login.php", { method: "POST", body: { email, password, remember } });

/* POST register.php  { name, email, password }  (signs the new user in).  err.code = "EXISTS" */
const registerUser = ({ name, email, password }) =>
  request("register.php", { method: "POST", body: { name, email, password } });

/* "Continue with Google / Apple". provider = "google" | "apple".
   The browser leaves for api/auth/<provider>.php (OAuth), which signs the user in and sends
   them back to `next`, so this never returns. */
function socialLogin(provider, next = "") {
  location.href = new URL(
    UB_CONFIG.apiBase +
      "auth/" +
      provider +
      ".php?next=" +
      encodeURIComponent(next),
    location.href,
  ).href;
  return new Promise(() => {}); // the page is leaving
}

/* POST logout.php */
const logoutUser = async () => {
  const url = new URL("logout.php", location.origin + "/unibooks/");
  const res = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
  });
  if (!res.ok) {
    throw Object.assign(new Error("Logout failed (" + res.status + ")"), {
      status: res.status,
    });
  }
  return { ok: true };
};

/* POST profile.php  fields = { name, phone, governorate, address, newsletter }  ->  the updated user */
const updateUser = (fields) =>
  request("profile.php", { method: "POST", body: fields });

/* =========================================================
   Orders
   order = { id, orderNo, placedAt,
             status: "placed" | "packed" | "shipped" | "delivered" | "cancelled",
             items: [{ bookId, title, author, cover, type, quantity, unitPrice }],   <- a copy of the book as it was
                                                                                       when the order was placed
             subtotal, discountLabel, discountAmount, shippingFee, total,
             paymentMethod: "cod" | "cliq", isPaid, hasSubscription,
             customerName, phone, governorate, address, note }
   ========================================================= */

/* The signed-in user's orders, newest first.  GET orders.php  ->  [order] */
const getOrders = () => request("orders.php");

/* Place an order.  POST order.php
   { items: [{ bookId, quantity }], customerName, phone, governorate, address, paymentMethod, note }  ->  the new order
   The server re-reads prices and stock, applies the offer / Diamond discount and the delivery rule.
   err.code = "LOGIN" | "EMPTY" | "STOCK" | "CLOSED" | "GONE" | "PAYMENT" | "ALREADY_MEMBER" */
const placeOrder = (order) =>
  request("order.php", { method: "POST", body: order });
