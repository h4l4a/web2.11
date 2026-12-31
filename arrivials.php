<?php session_start(); ?>
<?php
require __DIR__ . "/database/db.php";

// sort menu
$sort = "newest";
if (isset($_GET["sort"])) {
    $sort = $_GET["sort"];
}
$order = "created_at DESC";
if ($sort == "bestsellers") { $order = "sold_count DESC"; }
if ($sort == "price-asc")   { $order = "price ASC"; }
if ($sort == "price-desc")  { $order = "price DESC"; }
if ($sort == "title")       { $order = "title ASC"; }

// load more: 12 books for each page
$page = 1;
if (isset($_GET["page"])) {
    $page = max(1, (int) $_GET["page"]);
}
$limit = $page * 12;

// count and select the new books
$total = 0;
$output = false;
if ($conn) {
    $where = "created_at >= NOW() - INTERVAL 6 MONTH";

    $count = mysqli_query($conn, "SELECT COUNT(*) AS total FROM books WHERE $where");
    if ($count) {
        $result = mysqli_fetch_assoc($count);
        $total = $result["total"];
    }

    $q = "SELECT books.*, categories.name AS category_name
          FROM books JOIN categories ON books.category_id = categories.id
          WHERE books.$where
          ORDER BY books.$order
          LIMIT $limit";
    $output = mysqli_query($conn, $q);
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Arrivals | UniBooks</title>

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
    <link rel="stylesheet" href="css/search.css" />
    <link rel="stylesheet" href="css/arrivals.css" />
  </head>

  <body>
    <div data-include="components/nav.html"></div>

    <main class="search arrivals">
      <img class="a_ribbon" src="assets/image/home/new.png" alt="" />

      <div class="s_wrap">
        <!-- Heading -->
        <header class="a_head">
          <div class="s_titlebar">
            <h1 class="s_title a_title soft-white">New Arrivals</h1>
            <span class="s_rule" aria-hidden="true"></span>
          </div>
          <p class="s_sub soft-white">
            Fresh off the shelf! Everything added to our library in the last six
            months, newest first.
          </p>
        </header>

        <section class="results" id="aResults" aria-label="New arrivals">
          <div class="r_bar">
            <p class="r_count"><?php echo $total; ?> new <?php echo $total == 1 ? "book" : "books"; ?></p>
            <form method="get" action="arrivials.php">
              <label class="r_sort">
                <span>Sort by</span>
                <select name="sort" onchange="this.form.submit()">
                <option value="newest" <?php if ($sort == "newest") echo "selected"; ?>>Newest first</option>
                <option value="bestsellers" <?php if ($sort == "bestsellers") echo "selected"; ?>>Best selling</option>
                <option value="price-asc" <?php if ($sort == "price-asc") echo "selected"; ?>>Price: low to high</option>
                <option value="price-desc" <?php if ($sort == "price-desc") echo "selected"; ?>>Price: high to low</option>
                <option value="title" <?php if ($sort == "title") echo "selected"; ?>>Title: A to Z</option>
                </select>
              </label>
            </form>
          </div>

          <div class="s_grid" id="aGrid">
<?php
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

<?php if (!$output) { ?>
          <div class="r_empty">
            <h2>Something went wrong</h2>
            <p>We couldn’t load the new arrivals. Please try again.</p>
            <a class="s_btn" href="arrivials.php">Try again</a>
          </div>
<?php } else if ($total == 0) { ?>
          <div class="r_empty">
            <h2>Nothing new in the last six months</h2>
            <p>New books are added all the time. Check back soon!</p>
            <a class="s_btn s_btn--ghost" href="search.php?sort=newest">Browse all books</a>
          </div>
<?php } ?>

<?php if ($shown < $total) { ?>
          <div class="r_more">
            <a class="s_btn s_btn--ghost" href="arrivials.php?sort=<?php echo urlencode($sort); ?>&page=<?php echo $page + 1; ?>">Load more</a>
            <p>Showing <?php echo $shown; ?> of <?php echo $total; ?></p>
          </div>
<?php } ?>
        </section>
      </div>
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
    <script>
      // give the popup, cart and hearts the books that PHP printed
      const grid = document.getElementById("aGrid");
      const wished = store.get(KEYS.wish, []);
      grid.querySelectorAll(".book").forEach((card) => {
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
      initBookGrid(grid);
    </script>
  </body>
</html>