/* Sample data, same JSON shape the PHP backend will return later */
const SAMPLE_BOOKS = [
  {
    id: 1,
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
    title: "أبي الذي أكره",
    author: "د. عماد رشاد عثمان",
    translator: "",
    price: 7,
    cover: "../assets/image/home/book3.jpg",
    pages: 312,
    year: 2020,
    publisher: "اسم دار النشر",
    language: "Arabic",
    category: "Psychology",
    description: `كانت أصواتهم تطل من وراء قضبان السجن.. جميعهم أبرياء في حقيقة الأمر، وسجنهم هو جرم لم يرتكبوه لكنهم تشربوه فصار يقيدهم عن تحقيق ذواتهم.
لم يكونوا يدركون أن الأبواب مفتوحة وبإمكانهم الفرار، فقد ألفوا هذه الزنازين وصنعها لهم أحباؤهم (آباء، أمهات، أو رموز مجتمعية) باسم الحب أو المصلحة.
حتى تجاسر أحدهم يوماً ودفع الباب لينفرج ودخل نور التعافي، ثم خرج للممر وصاح في المحبوسين أن الحياة خارج الأقفاص ممكنة وليست محرّمة عليهم.
حينها فُتحت الأبواب وخرج الحبيسون ليلتقوا في رحلة الهروب من "السجن الناعم"، ونقشوا حكايات تشافيهم على الجدران لتكون دليلاً للهروب لكل من يلقي به القدر في سجن كهذا، ومن تلك النقوش وُلد هذا الكتاب.`,
stock: 20,
  },
];

/* Only these two functions change when the backend is ready */
async function getBestSellers() {
  // const res = await fetch('api/bestsellers.php?limit=8');
  // if (!res.ok) throw new Error('Request failed');
  // return await res.json();
  return SAMPLE_BOOKS;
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
  return SAMPLE_BOOKS.slice(0, limit);
}

/* =========================================================
   Auction (sample data)
   ========================================================= */
const DEMO_AUCTION_LIVE = true; // false = preview the "no live auction" state

/* The auctioned book. getBook() also finds it, so the details popup works */


/* The live auction, or null when there is none.
   serverNow = the server's clock (the timer is calculated from it) */
async function getAuction() {
  // const res = await fetch("api/auction.php");
  // if (!res.ok) throw new Error("Request failed");
  // return await res.json();
  return DEMO_AUCTION_LIVE ? { ...sampleAuction, serverNow: new Date().toISOString() } : null;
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