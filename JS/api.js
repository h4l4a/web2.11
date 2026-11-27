/* =========================================================
   Categories
   The same slugs are used by the navbar, the shelf on the home page and
   the search page (?category=slug).
   Backend later: SELECT slug, name FROM categories ORDER BY sort_order
   ========================================================= */
const CATEGORY_LIST = [
  { slug: "fiction-novels", name: "Fiction & Novels" },
  { slug: "self-development", name: "Self-Development" },
  { slug: "business-finance", name: "Business & Finance" },
  { slug: "religion", name: "Religion" },
  { slug: "history-politics", name: "History & Politics" },
  { slug: "science-tech", name: "Science & Tech" },
  { slug: "kids-ya", name: "Kids & YA" },
  { slug: "notebook", name: "Notebook" },
];

const daysAgo = (d) => new Date(Date.now() - d * 864e5).toISOString();

/* Sample data, same JSON shape the PHP backend will return later */
const SAMPLE_BOOKS = [
  {
    id: 1,
    categorySlug: "fiction-novels",
    sold: 320,
    added: daysAgo(40),
    title: "سر الأسرار",
    author: "دان براون",
    translator: "زينة إدريس",
    price: 12,
    cover: "../assets/image/home/book1.jpg",
    pages: 584,
    year: 2025,
    publisher: "الدار العربية للعلوم الناشرون",
    language: "Arabic",
    category: "Fiction & Novels",
    description: `خلال رحلة إلى براغ لإلقاء محاضرة، يجد روبرت لانغدون نفسه متورطًا في دوامة من الغموض عندما تختفي العالمة المرموقة كاثرين سولومون من غرفتهما في الفندق بشكل غامض، بعيدًا عن وطنه وعن محيطه المألوف. المدينة العريقة، براغ، التي امتزجت تاريخها بالأساطير والأسرار على مدى ألفي عام، تصبح مسرحًا لأحداث مشوقة تحركها مؤامرات خفية وطيف من ماضي المدينة المظلم يراقب كل خطوة.
بين شوارعها الضيقة وقصورها القديمة، يكتشف لانغدون شبكة من الرموز والألغاز التي تقوده إلى مدينة سرية مخفية في وضح النهار، مدينة احتفظت بأسرارها قرونًا طويلة ولن تفصح عنها بسهولة. في مواجهة تهدد فيها كل المعارف التي يعتز بها، سيضطر لانغدون إلى استثمار كل خبراته ومعارفه الغامضة لفك شفرة المؤامرة وإنقاذ كاثرين قبل أن تُبتلع في دوامة الخيانة والخطر، وليكون صراعهم في قلب هذه المدينة القديمة اختبارًا حقيقيًا لعبقريته وشجاعته، في مغامرة تشهد صراعًا بين التاريخ والحداثة، بين المعرفة والقوة، وبين الخداع والحقيقة.
"انغمس في مغامرة دان براون الجديدة، حيث الرموز القديمة والخيانة الغامضة تصنع سباقًا مثيرًا لإنقاذ ما هو أعز على قلبك… هل تجرؤ على كشف الأسرار؟"`,
stock: 50,
  },
  {
    id: 2,
    categorySlug: "fiction-novels",
    sold: 180,
    added: daysAgo(25),
    title: "كل أزرق السماء",
    author: "ميليسا دا كوستا",
    translator: "روز مخلوف",
    price: 6.5,
    cover: "../assets/image/home/book2.jpg",
    pages: 674,
    year: 2025,
    publisher: "منشورات وسم",
    language: "Arabic",
    category: "Fiction & Novels",
    description: `إميل شاب بلغ 26 عامًا، تم تشخيصه بمرض الزهايمر المبكر. قدّر الأطباء أن ذاكرته لن تصمد أكثر من سنتين، فيقرر إميل الإبحار في رحلة أخيرة، فرارًا من المستشفى، ومن شفقة عائلته وأصدقائه.
نشر إعلانًا عن البحث عن رفيق لمشاركة هذه الرحلة الأخيرة. ولدهشته، تلقى ردًا من فتاة اسمها جوان، أمتعتها الوحيدة هي حقيبة ظهر، وقبعة سوداء كبيرة، ولا يوجد تفسير لوجودها.
وهكذا تبدأ رحلة مذهلة من الجمال. في كل منعطف من هذه الرحلة، من خلال لقاء الآخرين واكتشاف الذات، يولد الفرح والخوف والصداقة والحب الذي يخترق قشرة الألم لدى إميل شيئًا فشيئًا.
كتابة مفعمة بالحيوية واليقظة، وحوارات لا تشوبها شائبة، وشخصيات صادقة ومحبوبة، تحملنا إلى نهاية غير متوقعة، مليئة بالمشاعر.
لا نخرج كما كنا من هذه القصة الرائعة المؤثرة، التي كتبتها ميليسا دا كوستا ببراعة.`,
stock: 0,
  },
  {
    id: 3,
    categorySlug: "self-development",
    sold: 260,
    added: daysAgo(70),
    title: "أبي الذي أكره",
    author: "د. عماد رشاد عثمان",
    translator: "",
    price: 7,
    cover: "../assets/image/home/book3.jpg",
    pages: 312,
    year: 2020,
    publisher: "الرواق للنشر والتوزيع",
    language: "Arabic",
    category: "Self-Development",
    description: `كانت أصواتهم تطل من وراء قضبان السجن.. جميعهم أبرياء في حقيقة الأمر، وسجنهم هو جرم لم يرتكبوه لكنهم تشربوه فصار يقيدهم عن تحقيق ذواتهم.
لم يكونوا يدركون أن الأبواب مفتوحة وبإمكانهم الفرار، فقد ألفوا هذه الزنازين وصنعها لهم أحباؤهم (آباء، أمهات، أو رموز مجتمعية) باسم الحب أو المصلحة.
حتى تجاسر أحدهم يوماً ودفع الباب لينفرج ودخل نور التعافي، ثم خرج للممر وصاح في المحبوسين أن الحياة خارج الأقفاص ممكنة وليست محرّمة عليهم.
حينها فُتحت الأبواب وخرج الحبيسون ليلتقوا في رحلة الهروب من "السجن الناعم"، ونقشوا حكايات تشافيهم على الجدران لتكون دليلاً للهروب لكل من يلقي به القدر في سجن كهذا، ومن تلك النقوش وُلد هذا الكتاب.`,
stock: 20,
  },
];

/* More sample books (so the search page has something to search).
   mk(id, title, author, category slug, price, year, language, publisher, sold, stock, daysAgo, pages) */
const mk = (id, title, author, slug, price, year, language, publisher, sold, stock, days, pages) => ({
  id,
  title,
  author,
  translator: "",
  price,
  cover: `../assets/image/home/book${(id % 3) + 1}.jpg`,
  pages,
  year,
  publisher,
  language,
  category: CATEGORY_LIST.find((c) => c.slug === slug).name,
  categorySlug: slug,
  description:
    language === "Arabic"
      ? "وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات."
      : "Sample description. The real text will come from the database.",
  stock,
  sold,
  added: daysAgo(days),
});

SAMPLE_BOOKS.push(
  mk(4, "ثلاثية غرناطة", "رضوى عاشور", "fiction-novels", 9.5, 1994, "Arabic", "دار الشروق", 410, 12, 90, 520),
  mk(5, "موسم الهجرة إلى الشمال", "الطيب صالح", "fiction-novels", 5, 1966, "Arabic", "دار العودة", 520, 30, 200, 160),
  mk(6, "The Alchemist", "Paulo Coelho", "fiction-novels", 8, 1988, "English", "HarperOne", 610, 25, 15, 208),
  mk(7, "1984", "George Orwell", "fiction-novels", 7.5, 1949, "English", "Penguin Books", 480, 0, 60, 328),
  mk(8, "ساق البامبو", "سعود السنعوسي", "fiction-novels", 8.5, 2012, "Arabic", "الدار العربية للعلوم ناشرون", 350, 18, 20, 392),
  mk(9, "Atomic Habits", "James Clear", "self-development", 14, 2018, "English", "Penguin Random House", 700, 40, 5, 320),
  mk(10, "العادات السبع للناس الأكثر فعالية", "ستيفن كوفي", "self-development", 11, 2004, "Arabic", "مكتبة جرير", 300, 15, 150, 440),
  mk(11, "قوة العقل الباطن", "جوزيف ميرفي", "self-development", 6, 2015, "Arabic", "دار المعرفة", 280, 0, 300, 224),
  mk(12, "Rich Dad Poor Dad", "Robert T. Kiyosaki", "business-finance", 10, 1997, "English", "Plata Publishing", 520, 22, 70, 336),
  mk(13, "من الصفر إلى الواحد", "بيتر ثيل", "business-finance", 9, 2014, "Arabic", "مكتبة جرير", 210, 9, 25, 224),
  mk(14, "The Intelligent Investor", "Benjamin Graham", "business-finance", 15, 1949, "English", "HarperBusiness", 260, 7, 100, 640),
  mk(15, "مختصر تفسير ابن كثير", "ابن كثير", "religion", 18, 2010, "Arabic", "دار الفكر", 330, 14, 400, 1100),
  mk(16, "رياض الصالحين", "الإمام النووي", "religion", 6, 2008, "Arabic", "دار ابن حزم", 450, 60, 12, 700),
  mk(17, "مقدمة ابن خلدون", "ابن خلدون", "history-politics", 13, 2005, "Arabic", "دار الفكر", 310, 11, 250, 880),
  mk(18, "Sapiens", "Yuval Noah Harari", "history-politics", 13, 2015, "English", "Harper", 590, 35, 30, 512),
  mk(19, "The Prince", "Niccolò Machiavelli", "history-politics", 5.5, 1532, "English", "Penguin Classics", 190, 20, 180, 140),
  mk(20, "A Brief History of Time", "Stephen Hawking", "science-tech", 11, 1988, "English", "Bantam Books", 340, 16, 55, 256),
  mk(21, "Clean Code", "Robert C. Martin", "science-tech", 24, 2008, "English", "Prentice Hall", 250, 6, 10, 464),
  mk(22, "الكون في قشرة جوز", "ستيفن هوكينغ", "science-tech", 9, 2001, "Arabic", "دار الشروق", 120, 8, 220, 216),
  mk(23, "الأمير الصغير", "أنطوان دو سانت إكزوبيري", "kids-ya", 4.5, 1943, "Arabic", "دار الشروق", 640, 45, 8, 96),
  mk(24, "Harry Potter and the Philosopher's Stone", "J.K. Rowling", "kids-ya", 12, 1997, "English", "Bloomsbury", 800, 28, 3, 336),
  mk(25, "The Hunger Games", "Suzanne Collins", "kids-ya", 9, 2008, "English", "Scholastic", 430, 0, 120, 374),
  mk(26, "دفتر ملاحظات أنيق (A5)", "UniBooks", "notebook", 3.5, 2026, "Arabic", "UniBooks Stationery", 220, 100, 4, 120),
  mk(27, "Dotted Journal", "UniBooks", "notebook", 5, 2026, "English", "UniBooks Stationery", 180, 60, 9, 160),
  mk(28, "Planner 2027", "UniBooks", "notebook", 6.5, 2026, "English", "UniBooks Stationery", 90, 40, 2, 200),
);

/* Only these two functions change when the backend is ready */
async function getBestSellers() {
  // const res = await fetch('api/bestsellers.php?limit=8');
  // if (!res.ok) throw new Error('Request failed');
  // return await res.json();
  return [...SAMPLE_BOOKS].sort((a, b) => b.sold - a.sold).slice(0, 8); // top 8 by sales
}

async function getBook(id) {
  // const res = await fetch('api/book.php?id=' + encodeURIComponent(id));
  // if (!res.ok) throw new Error('Request failed');
  // return await res.json();
  return [...SAMPLE_BOOKS, SAMPLE_AUCTION_BOOK].find((b) => String(b.id) === String(id)) ?? null;
}

/* New releases: books added in the last 30 days.
   Backend later: SELECT ... FROM books
                  WHERE created_at >= NOW() - INTERVAL 30 DAY
                  ORDER BY created_at DESC LIMIT ?                         */
async function getNewReleases(limit = 8) {
  // const res = await fetch("api/new-releases.php?days=30&limit=" + limit);
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  const month = 30 * 864e5;
  return SAMPLE_BOOKS.filter((b) => Date.now() - Date.parse(b.added) <= month) // last 30 days
    .sort((a, b) => Date.parse(b.added) - Date.parse(a.added))
    .slice(0, limit);
}

/* =========================================================
   Auction (sample data)
   ========================================================= */
const DEMO_AUCTION_LIVE = true; // false = preview the "no live auction" state

/* The auctioned book. getBook() also finds it, so the details popup works */
const SAMPLE_AUCTION_BOOK = {
  id: 101,
  auction: true, // hides the price and "Add To Cart" in the popup
  title: "The Harvard Classics",
  author: "Charles W. Eliot",
  cover: "../assets/image/auction/live-book.jpg",
  pages: 420,
  year: 1910,
  publisher: "P.F. Collier & Son",
  language: "English",
  category: "Rare Books",
  description: "Deluxe edition in its original binding. Put the real description here.",
};

let sampleAuction = {
  id: 1,
  bookId: SAMPLE_AUCTION_BOOK.id,
  title: SAMPLE_AUCTION_BOOK.title,
  cover: SAMPLE_AUCTION_BOOK.cover,
  currentBid: 15,
  minIncrement: 1,
  endsAt: new Date(Date.now() + (102 * 60 + 30) * 1000).toISOString(), // 24h after it is created, later
};


/* The live auction, or null when there is none.
   serverNow = the server's clock (the timer is calculated from it) */
async function getAuction() {
  // const res = await fetch("api/auction.php");
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  return DEMO_AUCTION_LIVE ? { ...sampleAuction, serverNow: new Date().toISOString() } : null;
}














/* Past auctions. Backend later: SELECT ... WHERE ends_at < NOW()
   bidders = different people who bid, bids = total number of bids */
const SAMPLE_PAST_AUCTIONS = [
  { id: 90, title: "Encyclopaedia Britannica, 11th Edition", cover: "../assets/image/auction/past-1.jpg",
    endedAt: daysAgo(12), finalBid: 210, bidders: 21, bids: 58 },
  { id: 89, title: "Arabian Nights, Illustrated Edition", cover: "../assets/image/auction/past-2.jpg",
    endedAt: daysAgo(40), finalBid: 120, bidders: 9, bids: 22 },
  { id: 88, title: "The Complete Works of Shakespeare (1923)", cover: "../assets/image/auction/past-3.jpg",
    endedAt: daysAgo(75), finalBid: 85, bidders: 14, bids: 37 },
];

async function getPastAuctions() {
  // const res = await fetch("api/past-auctions.php");
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  return SAMPLE_PAST_AUCTIONS;
}


























/* The server decides everything (login, minimum bid, ended or not).
   On refusal it answers { code: "LOGIN" | "LOW_BID" | "ENDED", currentBid } */
async function placeBid(auctionId, amount) {
  // const res = await fetch("api/bid.php", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ auctionId, amount }),
  // });
  // const data = await res.json();
  // if (!res.ok) throw Object.assign(new Error(data.message), { code: data.code, currentBid: data.currentBid });
  // return data; // { currentBid }
  if (amount < sampleAuction.currentBid + sampleAuction.minIncrement) {
    throw Object.assign(new Error("Low bid"), { code: "LOW_BID", currentBid: sampleAuction.currentBid });
  }
  sampleAuction.currentBid = amount;
  return { currentBid: amount };
}

async function subscribeAuctionAlerts(email) {
  // const res = await fetch("api/auction-alerts.php", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ email }),
  // });
  // if (!res.ok) throw new Error("Request failed");
}

/* =========================================================
   Reviews (sample data)
   Backend later: only reviews you approved, newest first
   (reviews table: id, name, role, avatar, text, approved, created_at)
   ========================================================= */
const SAMPLE_REVIEWS = [
  { id: 1, name: "Sarah M.", role: "University student", avatar: "../assets/image/reviews/1.jpg",
    text: "I found a rare edition here I'd been hunting for years! Safe bidding and a smooth experience from start to finish." },
  { id: 2, name: "Ahmed K.", role: "Software engineer", avatar: "../assets/image/reviews/2.jpg",
    text: "Awesome platform! The interface is so smooth and reading on my tablet is seamless." },
  { id: 3, name: "Jessica L.", role: "Book blogger", avatar: "../assets/image/reviews/3.jpg",
    text: "Great collection of e-books and the customer support is top-notch!" },
  { id: 4, name: "Omar H.", role: "Teacher", avatar: "../assets/image/reviews/4.jpg",
    text: "My order reached the university in two days, and the book was exactly as described." },
];

async function getReviews() {
  // const res = await fetch("api/reviews.php?limit=8");
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  return SAMPLE_REVIEWS;
}

/* =========================================================
   Advanced search
   params  = { q, categories[], languages[], publishers[], minPrice, maxPrice,
               yearFrom, yearTo, inStock, sort, page, pageSize }
   sort    = relevance | bestsellers | newest | price-asc | price-desc | title
   returns = { items[], total, page, pageSize, fuzzy,
               facets: { categories[], languages[], publishers[], inStock, price, years } }
   Every facet option is { value, label, count }: the count is how many books
   you would get by ticking it (given the other filters).
   ========================================================= */
async function searchBooks(params) {
  // const qs = new URLSearchParams();
  // ... fill it from params ...
  // const res = await fetch("api/search.php?" + qs);
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  return localSearch(params); // sample engine: JS/search-engine.js
}

/* Suggestions while typing: { books: [{ id, title, author, cover }], authors: [name], categories: [{ slug, name }] } */
async function suggestBooks(q) {
  // const res = await fetch("api/suggest.php?q=" + encodeURIComponent(q));
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  return localSuggest(q);
}