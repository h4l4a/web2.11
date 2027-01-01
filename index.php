<?php
session_start();
require __DIR__ . "/database/db.php";
?> 

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>UniBooks</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=DM+Sans:wght@400"
      rel="stylesheet"
    />
    <link
      href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap"
      rel="stylesheet"
    />
    <link
      href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900&display=swap"
      rel="stylesheet"
    />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap"
      rel="stylesheet"
    />

    <!-- Icons -->
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.css"
    />
    <link rel="stylesheet" href="css/style.css" />
    <link rel="stylesheet" href="css/books.css" />
    <link rel="stylesheet" href="css/home.css" />
  </head>

  <body>
      <body>
<?php if (isset($_SESSION["role"]) && $_SESSION["role"] == "admin") { ?>
  <a href="admin/index.php" style="position:fixed; bottom:20px; right:20px; z-index:2000;
     background:#9fc16f; color:#000; padding:12px 20px; border-radius:30px;
     text-decoration:none; font-weight:bold">Manage books</a>
<?php } ?>
    <div data-include="components/nav.html"></div>
    <main class="home">
      <!-- Hero -->
      <section class="hero" id="hero">
        <!-- Still picture on the left of the text (it replaces the intro video) -->
        <div class="hero_art">
          <img
            src="assets/image/home/hero-books.webp"
            alt="A stack of colorful books"
            width="655"
            height="842"
            fetchpriority="high"
          />
        </div>

        <div class="hero_content">
          <div class="hero_copy soft-white">
            <h1 class="hero_title">
              <span class="line"><span>Find Your</span></span>
              <span class="line"><span>Next Book</span></span>
            </h1>

            <p class="hero_lead">
              <span
                >Discover a world where every page brings a new adventure.</span
              >
              <span>At UniBooks, we curate a diverse collection of books.</span>
            </p>

            <a class="hero_cta" href="search.php">Explore Now</a>
          </div>
        </div>
      </section>
      <section class="best" id="bestSellers">
        <div class="best_head">
          <h2 class="best_title soft-white">Best Sellers</h2>
          <span class="best_rule"></span>
          <a class="best_all soft-white" href="search.php?sort=bestsellers">
            <span class="best_all_text">View all</span>
            <span class="best_all_arrow">→</span>
          </a>
        </div>

        <p class="best_sub soft-white">
          Explore the most loved and read digital books this month!
        </p>

        <div class="book_grid book_grid--row">
<?php
$q = "select * from books order by sold_count desc limit 8";
$result = mysqli_query($conn, $q);
while ($row = mysqli_fetch_assoc($result)) {
?>
          <article class="book">
            <div class="book_cover">
              <img src="<?php echo htmlspecialchars($row["cover"]); ?>" alt="">
            </div>
            <div class="book_info" dir="rtl">
              <div class="book_row">
                <h3 class="book_name"><?php echo htmlspecialchars($row["title"]); ?></h3>
              </div>
              <div class="book_row">
                <span class="book_author"><?php echo htmlspecialchars($row["author"]); ?></span>
                <span class="book_price">د.أ <?php echo number_format($row["price"], 2); ?></span>
              </div>
            </div>
          </article>
<?php
}
?>
        </div>
      </section>
      <section class="cats" id="categories">
        <button
          class="new_ribbon"
          id="newRibbon"
          type="button"
          aria-haspopup="dialog"
          aria-label="New releases"
        >
          <img src="assets/image/home/new.png" />
        </button>
        <div class="cats_head">
          <h2 class="cats_title soft-white">Explore by Category</h2>
          <p class="cats_sub soft-white">
            Click a book to find your next favorite read.
          </p>
        </div>
        <div class="shelf">
          <div class="image-container">
            <a href="search.php?category=science-tech" class="b1"
              ><img
                src="assets/image/home/categories/science.png"
                alt="Science"
                class="lift-img"
            /></a>
            <a href="search.php?category=self-development" class="b2"
              ><img
                src="assets/image/home/categories/self.png"
                alt="Self development"
                class="lift-img"
            /></a>
            <a href="search.php?category=business-finance" class="b3"
              ><img
                src="assets/image/home/categories/business.png"
                alt="Business"
                class="lift-img"
            /></a>
            <a href="search.php?category=religion" class="b4"
              ><img
                src="assets/image/home/categories/religion.png"
                alt="Religion"
                class="lift-img"
            /></a>
            <a href="search.php?category=history-politics" class="b5"
              ><img
                src="assets/image/home/categories/history.png"
                alt="History"
                class="lift-img"
            /></a>
            <a href="search.php?category=fiction-novels" class="b6"
              ><img
                src="assets/image/home/categories/fiction.png"
                alt="Fiction"
                class="lift-img"
            /></a>
            <a href="search.php?category=kids-ya" class="b7"
              ><img
                src="assets/image/home/categories/kids.png"
                alt="Kids"
                class="lift-img"
            /></a>
            <a href="search.php?category=notebook" class="b8"
              ><img
                src="assets/image/home/categories/notebook.png"
                alt="Notebooks"
                class="lift-img"
            /></a>
          </div>
          <img
            src="assets/image/home/categories/platform.png"
            alt="Platform"
            class="platform"
          />
        </div>
      </section>

      <section class="auction" id="auction">
        <!-- No live auction (default; the script switches to the live one when there is a live auction) -->
        <div class="auction_inner auction_inner--past" id="auctionPast">
          <div class="auction_text">
            <h2 class="auction_title">Past Auction Treasures</h2>
            <p class="auction_lead">
              Our live auctions are currently closed, but you can explore some
              of the rarest, legendary collector's editions previously sold to
              lucky readers!
            </p>
            <button class="auction_btn" id="notifyBtn" type="button">
              Get Notified for Next Auction
            </button>
          </div>

          <div class="auction_media">
            <img
              class="auction_photo"
              src="assets/image/home/past-auctions.jpg"
              alt="Antique collector's editions on a shelf"
            />
            <a class="auction_more" id="pastLink" href="auction.php#past"
              >View Past Auction Results <span aria-hidden="true">→</span></a
            >
          </div>
        </div>

        <!-- Live auction -->
        <div class="auction_inner auction_inner--live" id="auctionLive" hidden>
          <div class="auction_text">
            <h2 class="auction_title">
              Live <span class="auction_gold">Rare</span> Book Auction
            </h2>
            <p class="auction_lead">
              Own a piece of history. Bid on extremely rare collector's
              editions!
            </p>

            <button
              class="auction_btn auction_btn--past"
              id="pastBtn"
              type="button"
            >
              <i class="fa-solid fa-clock-rotate-left"></i> Previous auctions
            </button>
          </div>
          <button
            class="auction_book"
            id="auctionBook"
            type="button"
            aria-label="View book details"
          >
            <img id="auctionCover" alt="" />
          </button>

          <div class="auction_panel">
            <h3 class="auction_label">Ends in:</h3>
            <div class="auction_timer" role="timer">
              <span class="auction_box" id="tA">--</span>
              <span class="auction_colon" aria-hidden="true">:</span>
              <span class="auction_box" id="tB">--</span>
            </div>
            <h3 class="auction_label">Current bid:</h3>
            <p class="auction_bid" id="auctionBid" aria-live="polite"></p>
            <button
              class="auction_btn auction_btn--caps"
              id="bidBtn"
              type="button"
            >
              Place a bid
            </button>
          </div>
        </div>
      </section>
      <section class="trust" id="trust">
        <!-- Reviews -->
        <div class="rev" id="revBlock">
          <h2 class="rev_title soft-white">What our readers say</h2>
          <div
            class="rev_carousel"
            id="revCarousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="Reader reviews"
          >
            <div class="rev_avatars" id="revAvatars"></div>
            <div
              class="rev_stage soft-white"
              id="revSlides"
              aria-live="polite"
            ></div>
            <div class="rev_nav soft-white">
              <button
                class="rev_arrow"
                id="revPrev"
                type="button"
                aria-label="Previous review"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 12H4M10 6l-6 6 6 6" />
                </svg>
              </button>
              <p class="rev_count">
                <span id="revNow">1</span
                ><span class="rev_total">/<span id="revTotal">4</span></span>
              </p>
              <button
                class="rev_arrow"
                id="revNext"
                type="button"
                aria-label="Next review"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12h16M14 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div class="features">
          <article class="feature">
            <img
              class="feature_icon"
              src="assets/image/home/correct.png"
              alt=""
            />
            <h3>Original Books 100%</h3>
            <p>Authentic editions guaranteed</p>
          </article>

          <article class="feature">
            <img
              class="feature_icon"
              src="assets/image/home/express-delivery.png"
              alt=""
            />
            <h3>Fast Nationwide Delivery</h3>
            <p>To your home or university across Jordan</p>
          </article>

          <article class="feature">
            <img
              class="feature_icon"
              src="assets/image/home/bookshelf.png"
              alt=""
            />
            <h3>Thousands of Titles</h3>
            <p>Huge collection of novels &amp; books</p>
          </article>
        </div>
      </section>
    </main>

    <div data-include="components/footer.html"></div>

    <dialog class="bookmodal" id="bookModal" aria-labelledby="bmTitle">
      <button class="bm_close" type="button" aria-label="Close">
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <div class="bm_body">
        <div class="bm_side">
          <div class="bm_cover"><img id="bmCover" alt="" /></div>
          <p class="bm_price">
            <span>Price:</span><strong id="bmPrice"></strong><span>JOD</span>
          </p>
          <div class="bm_buyrow">
            <div class="bm_qty" role="group" aria-label="Quantity">
              <button type="button" id="bmMinus" aria-label="Decrease quantity">
                −
              </button>
              <input
                id="bmQty"
                type="text"
                inputmode="numeric"
                maxlength="2"
                value="1"
                lang="en"
                dir="ltr"
                aria-label="Quantity"
              />
              <button type="button" id="bmPlus" aria-label="Increase quantity">
                +
              </button>
            </div>

            <button class="bm_cart" id="bmCart" type="button">
              <span class="t-add">Add To Cart</span>
              <span class="bm_ico i-cart"></span>
              <span class="bm_ico i-check"></span>
            </button>
          </div>
        </div>

        <div class="bm_main">
          <div class="bm_titlerow">
            <h2 class="bm_title" id="bmTitle" dir="auto"></h2>
            <button
              class="book_fav bm_fav"
              id="bmFav"
              type="button"
              aria-pressed="false"
              aria-label="Add to wishlist"
            ></button>
          </div>
          <div class="bm_sechead">
            <h3>Description</h3>
            <span aria-hidden="true"></span>
          </div>
          <p class="bm_desc" id="bmDesc" dir="auto"></p>
        </div>

        <div class="bm_tablewrap">
          <table class="bm_table">
            <tbody id="bmMeta"></tbody>
          </table>
        </div>
      </div>
    </dialog>
    <dialog class="newmodal" id="newModal" aria-labelledby="newTitle">
      <div class="new_body">
        <h2 class="new_title">
          <a id="newTitle" href="arrivials.php">New Releases</a>
        </h2>
        <p class="new_sub">
          Fresh off the digital press! Explore the latest addition to our
          library.
        </p>
        <div class="book_grid book_grid--row" id="newGrid">
<?php
$output = mysqli_query($conn, "SELECT books.*, categories.name AS category_name FROM books
    JOIN categories ON books.category_id = categories.id ORDER BY books.created_at DESC LIMIT 8");
$shown = 0;
while ($output && $result = mysqli_fetch_assoc($output)) {
    $shown++;
    $out = $result["stock"] <= 0;
    $title = htmlspecialchars($result["title"]);
    $author = htmlspecialchars($result["author"]);
    $cover = htmlspecialchars($result["cover"] ?? "");
?>
            <article class="book<?php if ($out) echo " book--out"; ?>"
              data-id="<?php echo $result["id"]; ?>"
              data-title="<?php echo $title; ?>"
              data-author="<?php echo $author; ?>"
              data-cover="<?php echo $cover; ?>"
              data-price="<?php echo $result["price"]; ?>"
              data-stock="<?php echo $result["stock"]; ?>"
              data-description="<?php echo htmlspecialchars($result["description"] ?? ""); ?>"
              data-pages="<?php echo $result["pages"]; ?>"
              data-year="<?php echo $result["year"]; ?>"
              data-publisher="<?php echo htmlspecialchars($result["publisher"] ?? ""); ?>"
              data-language="<?php echo htmlspecialchars($result["language"] ?? ""); ?>"
              data-category-name="<?php echo htmlspecialchars($result["category_name"]); ?>">
              <div class="book_cover">
                <img src="<?php echo $cover; ?>" alt="" loading="lazy">
<?php if ($out) { ?>
                <span class="book_badge">Unavailable</span>
<?php } else { ?>
                <button class="book_add" type="button" aria-label="Add to cart: <?php echo $title; ?>">
                  <span class="i-cart"></span>
                  <span class="i-check"></span>
                </button>
<?php } ?>
<?php if (strtotime($result["created_at"]) > strtotime("-7 days")) { ?>
                <span class="book_new">New</span>
<?php } ?>
              </div>
              <div class="book_info" dir="rtl">
                <div class="book_row">
                  <h3 class="book_name"><a href="#book-<?php echo $result["id"]; ?>"><?php echo $title; ?></a></h3>
                  <button class="book_fav" type="button" aria-pressed="false" aria-label="Add to wishlist"></button>
                </div>
                <div class="book_row">
                  <span class="book_author"><?php echo $author; ?></span>
                  <span class="book_price">د.أ <?php echo number_format($result["price"], 2); ?></span>
                </div>
              </div>
            </article>
<?php
}
?>
        </div>
      </div>
      <button
        class="new_ribbon new_ribbon--close"
        type="button"
        aria-label="Close"
      >
        <img src="assets/image/home/new.png" alt="" />
      </button>
    </dialog>
    <dialog class="minimodal" id="bidModal" aria-labelledby="bidTitle">
      <form class="mini_form" id="bidForm" novalidate>
        <button class="mini_close" type="button" aria-label="Close">×</button>
        <h2 id="bidTitle">Place a bid</h2>
        <p class="mini_info">
          Current bid: <strong id="bidCurrent"></strong> JOD<br />
          Minimum bid: <strong id="bidMin"></strong> JOD
        </p>
        <div class="mini_quick" id="bidQuick"></div>
        <label class="mini_field">
          <span>Your bid (JOD)</span>
          <input
            id="bidAmount"
            type="text"
            inputmode="decimal"
            autocomplete="off"
          />
        </label>
        <p class="mini_msg" id="bidError" role="alert" hidden></p>
        <button class="auction_btn" id="bidSubmit" type="submit">
          Confirm bid
        </button>
      </form>
    </dialog>

    <dialog class="minimodal" id="notifyModal" aria-labelledby="notifyTitle">
      <form class="mini_form" id="notifyForm" novalidate>
        <button class="mini_close" type="button" aria-label="Close">×</button>
        <h2 id="notifyTitle">Get notified</h2>
        <p class="mini_info">
          We’ll email you when the next rare book auction goes live.
        </p>
        <label class="mini_field">
          <span>Email</span>
          <input id="notifyEmail" type="email" autocomplete="email" />
        </label>
        <p class="mini_msg" id="notifyMsg" role="status" hidden></p>
        <button class="auction_btn" type="submit">Notify me</button>
      </form>
    </dialog>
    <dialog
      class="minimodal pastmodal"
      id="pastModal"
      aria-labelledby="pastTitle"
    >
      <div class="mini_form past_box">
        <button class="mini_close" type="button" aria-label="Close">×</button>
        <h2 id="pastTitle">Previous auctions</h2>
        <p class="mini_info">
          See how past rare book auctions ended and how many people took part.
        </p>
        <div class="past_list" id="pastList"></div>
      </div>
    </dialog>
<?php if (isset($_SESSION["user_id"])) { ?>
    <script>window.PHP_USER = { id: <?php echo (int) $_SESSION["user_id"]; ?>, name: <?php echo "'" . addslashes(htmlspecialchars($_SESSION["name"])) . "'"; ?> };</script>
<?php } ?>
    <script src="JS/config.js"></script>
    <script src="JS/api.js"></script>
    <script src="JS/core.js"></script>
    <script src="JS/include.js"></script>
    <script src="JS/nav.js"></script>
    <script src="JS/promo.js"></script>
    <script src="JS/rate.js"></script>
    <script src="JS/books.js"></script>
    <script src="JS/home.js"></script>
    <script>
      // give the popup, cart and hearts the new books that PHP printed
      const wished = store.get(KEYS.wish, []);
      document.querySelectorAll("#newGrid .book").forEach((card) => {
        BOOKS.set(card.dataset.id, { ...card.dataset });
        const add = card.querySelector(".book_add");
        if (add) {
          add.querySelector(".i-cart").innerHTML = ICON.cart;
          add.querySelector(".i-check").innerHTML = ICON.check;
        }
        const fav = card.querySelector(".book_fav");
        fav.innerHTML = ICON.heart;
        setFav(fav, wished.includes(card.dataset.id));
      });
    </script>
    <script src="JS/home-auction.js"></script>
    <script src="JS/reviews.js"></script>
  </body>
</html>