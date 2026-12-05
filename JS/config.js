/* =========================================================
   UniBooks - site settings
   Load this file FIRST on every page (before api.js).
   Everything that is "the store's own information" lives here, in one place.
   ========================================================= */
window.UB_CONFIG = {
  apiBase: "../api/", // folder of the PHP endpoints (used only by later-database/JS/api.live.js; the mock api.js ignores it)

  /* Contact. Both numbers are on WhatsApp. */
  phones: ["0785158548", "0789949794"],

  social: {
    facebook: "https://www.facebook.com/Unibooks.jo",
    instagram: "https://www.instagram.com/uni_books.jo/",
    threads: "https://www.threads.com/@uni_books.jo",
  },

  /* Delivery. Display only: the server recalculates it when an order is placed. */
  delivery: { fee: 2 }, // JOD, charged when the free-delivery rule below is not met

  newWindowDays: 183, // "New arrivals" = added in the last six months
};
UB_CONFIG.whatsapp = "962" + UB_CONFIG.phones[0].slice(1); // international format for wa.me links

/* Governorates. Free delivery comes with a number of books (the Diamond discount and the
   random limited-time offers are separate, see promo.js):
   Amman / Zarqa: 3 books or more   -   every other governorate: 4 books or more */
window.GOVERNORATES = [
  { slug: "amman", name: "Amman", freeFromBooks: 3 },
  { slug: "zarqa", name: "Zarqa", freeFromBooks: 3 },
  { slug: "irbid", name: "Irbid", freeFromBooks: 4 },
  { slug: "balqa", name: "Balqa", freeFromBooks: 4 },
  { slug: "madaba", name: "Madaba", freeFromBooks: 4 },
  { slug: "mafraq", name: "Mafraq", freeFromBooks: 4 },
  { slug: "jerash", name: "Jerash", freeFromBooks: 4 },
  { slug: "ajloun", name: "Ajloun", freeFromBooks: 4 },
  { slug: "karak", name: "Karak", freeFromBooks: 4 },
  { slug: "tafilah", name: "Tafilah", freeFromBooks: 4 },
  { slug: "maan", name: "Ma'an", freeFromBooks: 4 },
  { slug: "aqaba", name: "Aqaba", freeFromBooks: 4 },
];

/* Categories: the navbar, the home shelf and the search page are built around these 8 slugs.
   (They must match the `categories.slug` column in the database.) */
window.CATEGORY_LIST = [
  { slug: "fiction-novels", name: "Fiction & Novels" },
  { slug: "self-development", name: "Self-Development" },
  { slug: "business-finance", name: "Business & Finance" },
  { slug: "religion", name: "Religion" },
  { slug: "history-politics", name: "History & Politics" },
  { slug: "science-tech", name: "Science & Tech" },
  { slug: "kids-ya", name: "Kids & YA" },
  { slug: "notebook", name: "Notebook" },
];
