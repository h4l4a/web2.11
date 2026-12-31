<?php
session_start();
$conn = mysqli_connect("localhost", "root", "", "unibooks");
mysqli_set_charset($conn, "utf8mb4");

// read what the user typed
function get($name) {
    return isset($_GET[$name]) && is_string($_GET[$name]) ? trim($_GET[$name]) : "";
}
function old($name) {
    return htmlspecialchars(get($name));
}

// run a query with ? placeholders
function select($conn, $q, $types, $values) {
    $stmt = mysqli_prepare($conn, $q);
    if ($types != "") {
        mysqli_stmt_bind_param($stmt, $types, ...$values);
    }
    mysqli_stmt_execute($stmt);
    return mysqli_stmt_get_result($stmt);
}

// build the WHERE part: the values go in separately
$where = "1";
$types = "";
$values = array();
if (get("q") != "") {
    $like = "%" . get("q") . "%";
    $where .= " AND (title LIKE ? OR author LIKE ? OR publisher LIKE ?)";
    $types .= "sss";
    array_push($values, $like, $like, $like);
}
$filters = array("category" => "categories.slug = ?", "language" => "language = ?", "publisher" => "publisher = ?",
    "min" => "price >= ?", "max" => "price <= ?", "from" => "year >= ?", "to" => "year <= ?");
foreach ($filters as $name => $condition) {
    $value = get($name);
    if ($value == "") { continue; }
    $isNumber = in_array($name, array("min", "max", "from", "to"));
    if ($isNumber && !is_numeric($value)) { continue; }
    $where .= " AND " . $condition;
    $types .= $isNumber ? "d" : "s";
    $values[] = $value;
}
if (isset($_GET["stock"])) { $where .= " AND stock > 0"; }

$sort = get("sort");
$order = "created_at DESC";
if ($sort == "bestsellers") { $order = "sold_count DESC"; }
if ($sort == "price-asc")   { $order = "price ASC"; }
if ($sort == "price-desc")  { $order = "price DESC"; }
if ($sort == "title")       { $order = "title ASC"; }

$page = isset($_GET["page"]) ? max(1, (int) $_GET["page"]) : 1;
$limit = $page * 12;

$from = "FROM books JOIN categories ON books.category_id = categories.id WHERE $where";
$count = mysqli_fetch_assoc(select($conn, "SELECT COUNT(*) AS total $from", $types, $values));
$total = $count["total"];
$output = select($conn, "SELECT books.*, categories.name AS category_name $from ORDER BY books.$order LIMIT $limit", $types, $values);
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Search | UniBooks</title>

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
  </head>

  <body>
    <div data-include="components/nav.html"></div>
    <main class="search">
      <form class="s_wrap" method="get" action="search.php">
        <header class="s_head">
          <div class="s_titlebar">
            <h1 class="s_title soft-white">Advanced Search</h1>
            <span class="s_rule" aria-hidden="true"></span>
          </div>
          <p class="s_sub soft-white">Find your next favorite book by title, author, category and more.</p>
        </header>

        <div class="s_bar">
          <div class="s_combo">
            <span class="s_icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg></span>
            <input id="sInput" type="search" name="q" dir="auto" placeholder="Search by title, author, publisher…" value="<?php echo old("q"); ?>">
          </div>
          <button class="s_btn" type="submit">Search</button>
        </div>

        <div class="s_layout">
          <aside class="filters" id="filters" aria-label="Filters">
            <div class="filters_head">
              <h2>Filters</h2>
              <button class="filters_close" id="fClose" type="button" aria-label="Close filters">×</button>
            </div>
            <div class="filters_body">
              <fieldset class="f_group">
                <legend>Category</legend>
                <div class="f_list">
                  <label class="f_check"><input type="radio" name="category" value="" checked><span class="f_label">All</span></label>
<?php
$list = mysqli_query($conn, "SELECT * FROM categories");
while ($row = mysqli_fetch_assoc($list)) {
?>
                  <label class="f_check">
                    <input type="radio" name="category" value="<?php echo htmlspecialchars($row["slug"]); ?>" <?php if (old("category") == htmlspecialchars($row["slug"])) echo "checked"; ?>>
                    <span class="f_label"><?php echo htmlspecialchars($row["name"]); ?></span>
                  </label>
<?php } ?>
                </div>
              </fieldset>
              <fieldset class="f_group">
                <legend>Price (JOD)</legend>
                <div class="f_range">
                  <input type="number" name="min" placeholder="Min" value="<?php echo old("min"); ?>">
                  <span>–</span>
                  <input type="number" name="max" placeholder="Max" value="<?php echo old("max"); ?>">
                </div>
              </fieldset>
              <fieldset class="f_group">
                <legend>Availability</legend>
                <label class="f_check"><input type="checkbox" name="stock" <?php if (isset($_GET["stock"])) echo "checked"; ?>><span class="f_label">In stock only</span></label>
              </fieldset>
              <fieldset class="f_group">
                <legend>Language</legend>
                <div class="f_list">
                  <label class="f_check"><input type="radio" name="language" value="" checked><span class="f_label">All</span></label>
<?php
$list = mysqli_query($conn, "SELECT DISTINCT language FROM books WHERE language != ''");
while ($row = mysqli_fetch_assoc($list)) {
?>
                  <label class="f_check">
                    <input type="radio" name="language" value="<?php echo htmlspecialchars($row["language"]); ?>" <?php if (old("language") == htmlspecialchars($row["language"])) echo "checked"; ?>>
                    <span class="f_label"><?php echo htmlspecialchars($row["language"]); ?></span>
                  </label>
<?php } ?>
                </div>
              </fieldset>
              <fieldset class="f_group">
                <legend>Publication year</legend>
                <div class="f_range">
                  <input type="number" name="from" placeholder="From" value="<?php echo old("from"); ?>">
                  <span>–</span>
                  <input type="number" name="to" placeholder="To" value="<?php echo old("to"); ?>">
                </div>
              </fieldset>
              <fieldset class="f_group">
                <legend>Publisher</legend>
                <div class="f_list">
                  <label class="f_check"><input type="radio" name="publisher" value="" checked><span class="f_label">All</span></label>
<?php
$list = mysqli_query($conn, "SELECT DISTINCT publisher FROM books WHERE publisher != ''");
while ($row = mysqli_fetch_assoc($list)) {
?>
                  <label class="f_check">
                    <input type="radio" name="publisher" value="<?php echo htmlspecialchars($row["publisher"]); ?>" <?php if (old("publisher") == htmlspecialchars($row["publisher"])) echo "checked"; ?>>
                    <span class="f_label"><?php echo htmlspecialchars($row["publisher"]); ?></span>
                  </label>
<?php } ?>
                </div>
              </fieldset>
            </div>
            <div class="filters_foot">
              <a class="s_btn s_btn--ghost" href="search.php">Clear all</a>
              <button class="s_btn" type="submit">Show results</button>
            </div>
          </aside>

          <section class="results" aria-label="Search results">
            <div class="r_bar">
              <button class="r_filterbtn" id="fOpen" type="button">Filters</button>
              <p class="r_count"><?php echo $total; ?> books found</p>
              <label class="r_sort">
                <span>Sort by</span>
                <select name="sort" onchange="this.form.submit()"><option value="newest" <?php if ($sort == "newest") echo "selected"; ?>>Newest first</option><option value="bestsellers" <?php if ($sort == "bestsellers") echo "selected"; ?>>Best selling</option><option value="price-asc" <?php if ($sort == "price-asc") echo "selected"; ?>>Price: low to high</option><option value="price-desc" <?php if ($sort == "price-desc") echo "selected"; ?>>Price: high to low</option><option value="title" <?php if ($sort == "title") echo "selected"; ?>>Title: A to Z</option></select>
              </label>
            </div>

            <div class="s_grid" id="sGrid">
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

<?php if ($total == 0) { ?>
            <div class="r_empty">
              <h2>No books match your search</h2>
              <p>Check the spelling, try fewer words, or remove some filters.</p>
              <a class="s_btn" href="search.php">Start a new search</a>
            </div>
<?php } ?>
<?php if ($shown < $total) { ?>
            <div class="r_more">
              <a class="s_btn s_btn--ghost" href="search.php?<?php echo htmlspecialchars(http_build_query(array_merge($_GET, array("page" => $page + 1)))); ?>">Load more</a>
              <p>Showing <?php echo $shown; ?> of <?php echo $total; ?></p>
            </div>
<?php } ?>
          </section>
        </div>
      </form>
      <div class="f_backdrop" id="fBackdrop" hidden></div>
    </main>

    <!-- Footer navigation  =====================================    -->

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
      const grid = document.getElementById("sGrid");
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
  <script>
      // open and close the filters on phones
      function filtersOpen(open) {
        document.getElementById("filters").classList.toggle("is-open", open);
        document.getElementById("fBackdrop").hidden = !open;
        document.documentElement.classList.toggle("lock", open);
      }
      document.getElementById("fOpen").onclick = () => filtersOpen(true);
      document.getElementById("fClose").onclick = () => filtersOpen(false);
      document.getElementById("fBackdrop").onclick = () => filtersOpen(false);
    </script>
  </body>
</html>