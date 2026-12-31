<?php
session_start();
if (!isset($_SESSION["user_id"])) {
    header("Location: login.php");
    exit;
}
if (isset($_GET["logout"])) {
    session_destroy();
    header("Location: login.php");
    exit;
}

require __DIR__ . "/database/db.php";
$id = (int) $_SESSION["user_id"];
$msg = "";
$govs = array("amman"=>"Amman", "zarqa"=>"Zarqa", "irbid"=>"Irbid", "balqa"=>"Balqa", "madaba"=>"Madaba", "mafraq"=>"Mafraq",
    "jerash"=>"Jerash", "ajloun"=>"Ajloun", "karak"=>"Karak", "tafilah"=>"Tafilah", "maan"=>"Ma'an", "aqaba"=>"Aqaba");

    // save settings
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = trim($_POST["name"] ?? "");
    $phone = trim($_POST["phone"] ?? "");
    $gov = trim($_POST["governorate"] ?? "");
    $address = trim($_POST["address"] ?? "");
    if ($name == "") {
        $msg = "Please enter your name";
            } else if ($phone != "" && !preg_match('/^(07[789][0-9]{7}|\+9627[789][0-9]{7})$/', $phone)) {
        $msg = "Please enter a Jordanian mobile number, like 0791234567";
    } else if ($gov != "" && !isset($govs[$gov])) {
        $msg = "Please choose a governorate";
    } else {
        $stmt = mysqli_prepare($conn, "update users set name = ?, phone = ?, governorate = ?, address = ? where id = ?");
        mysqli_stmt_bind_param($stmt, "ssssi", $name, $phone, $gov, $address, $id);
        if (mysqli_stmt_execute($stmt)) {
            $msg = "Changes saved";
        }
    }
}

// run a select that needs the user id
function selectForUser($conn, $q, $id) {
    $stmt = mysqli_prepare($conn, $q);
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);
    return mysqli_stmt_get_result($stmt);
}

$user = mysqli_fetch_assoc(selectForUser($conn, "select * from users where id = ?", $id));
$orders = selectForUser($conn, "select * from orders where user_id = ? order by created_at desc", $id);
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Account | UniBooks</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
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

    <!-- Styles -->
    <link rel="stylesheet" href="css/style.css" />
    <link rel="stylesheet" href="css/books.css" />
    <link rel="stylesheet" href="css/home.css" />
    <link rel="stylesheet" href="css/account.css" />
  </head>
  <body>
    <div data-include="components/nav.html"></div>

    <main class="acc">
      <input type="radio" name="view" id="v-in" class="acc-r" />
      <input type="radio" name="view" id="v-acc" class="acc-r" checked />

      <!-- ================= LOGGED IN: DASHBOARD ================= -->
      <section class="dash">
        <input type="radio" name="tab" id="t-orders" class="acc-r" <?php if ($msg == "") echo "checked"; ?> />
        <input type="radio" name="tab" id="t-od" class="acc-r" />
        <input type="radio" name="tab" id="t-recent" class="acc-r" />
        <input type="radio" name="tab" id="t-favs" class="acc-r" />
        <input type="radio" name="tab" id="t-cart" class="acc-r" />
        <input type="radio" name="tab" id="t-checkout" class="acc-r" />
        <input type="radio" name="tab" id="t-set" class="acc-r" <?php if ($msg != "") echo "checked"; ?> />

        <header class="hero1">
          <div class="av"><?php echo htmlspecialchars(mb_substr($user["name"], 0, 1)); ?></div>
          <div class="who">
            <h1>Welcome back, <?php echo htmlspecialchars($user["name"]); ?>!</h1>
            <p>Member since <?php echo date("F Y", strtotime($user["created_at"])); ?></p>
          </div>
          <ul class="stats">
            <li><b><?php echo mysqli_num_rows($orders); ?></b>Orders</li>
          </ul>
        </header>

        <div class="layout">
          <nav class="side" aria-label="Account sections">
            <label for="t-orders"
              ><i class="fa-solid fa-box"></i> My Orders</label
            >
            <label for="t-recent"
              ><i class="fa-solid fa-clock-rotate-left"></i> Recently
              Bought</label
            >
            <label for="t-favs"
              ><i class="fa-solid fa-heart"></i> Favorites</label
            >
            <label for="t-cart"
              ><i class="fa-solid fa-cart-shopping"></i> My Cart
              </label>
            <label for="t-set"><i class="fa-solid fa-gear"></i> Settings</label>
            <a class="out" href="account.php?logout=1">
              <i class="fa-solid fa-right-from-bracket"></i> Log out
            </a>
          </nav>

          <div class="panels">
            <article class="panel p-orders">
              <h2>My Orders</h2>
<?php
if (mysqli_num_rows($orders) == 0) {
    echo "<p>No orders yet</p>";
}
while ($order = mysqli_fetch_assoc($orders)) {
?>
              <div class="card">
                <h3>Order #<?php echo $order["id"]; ?></h3>
                <p><?php echo date("d M Y", strtotime($order["created_at"])); ?> · <?php echo htmlspecialchars($order["status"]); ?> · <?php echo number_format($order["total"], 2); ?> JOD</p>
              </div>
<?php
}
?>
            </article>
            <article class="panel p-recent">
              <h2>Recently Bought</h2>
              <div class="book_grid">
<?php
$q = "SELECT books.title, books.author, books.cover FROM order_items
      JOIN orders ON order_items.order_id = orders.id
      JOIN books ON order_items.book_id = books.id
      WHERE orders.user_id = ? AND orders.status != 'cancelled'
      ORDER BY orders.created_at DESC LIMIT 8";
$output = selectForUser($conn, $q, $id);
while ($result = mysqli_fetch_assoc($output)) {
?>
                <article class="book">
                  <div class="book_cover"><img src="<?php echo htmlspecialchars($result["cover"] ?? ""); ?>" alt=""></div>
                  <div class="book_info" dir="rtl">
                    <h3 class="book_name"><?php echo htmlspecialchars($result["title"]); ?></h3>
                    <span class="book_author"><?php echo htmlspecialchars($result["author"]); ?></span>
                  </div>
                </article>
<?php
}
?>
              </div>
            </article>
            <article class="panel p-favs">
              <h2>Favorites</h2>
             <script>
              <div class="book_grid" id="favGrid"></div>
              if (location.hash === "#favorites") document.getElementById("t-favs").checked = true;
              </script>
            </article>
            <article class="panel p-cart">
              <h2>My Cart</h2>
              <p class="out btn-light"><a class="btn-light" href="order.php">Open my cart and check out</a></p>
            </article>

            <article class="panel p-set">
              <h2>Settings</h2>
              <form class="card f" action="account.php" method="post">
                <h3>Personal info</h3>
                <div class="two">
                  <label class="fld">Full name<input type="text" name="name" value="<?php echo htmlspecialchars($user["name"]); ?>"></label>
                  <label class="fld">Phone<input type="tel" name="phone" value="<?php echo htmlspecialchars($user["phone"] ?? ""); ?>"></label>
                </div>
                <label class="fld">Email<input type="email" value="<?php echo htmlspecialchars($user["email"]); ?>" disabled></label>
                <label class="fld">Governorate<select name="governorate">
                  <option value="">Choose</option>
                <?php foreach ($govs as $slug => $label) { ?>
                  <option value="<?php echo $slug; ?>" <?php if (($user["governorate"] ?? "") == $slug) echo "selected"; ?>><?php echo htmlspecialchars($label); ?></option>
                <?php } ?>
                </select></label>
                <label class="fld">Delivery address<input type="text" name="address" value="<?php echo htmlspecialchars($user["address"] ?? ""); ?>"></label>
                <p class="msg" role="status"><?php echo $msg; ?></p>
                <button type="submit" class="btn">Save changes</button>
              </form>
            </article>
          </div>
        </div>
      </section>
    </main>

    <div data-include="components/footer.html"></div>

    <script>window.PHP_USER = { id: <?php echo $id; ?>, name: <?php echo "'" . addslashes(htmlspecialchars($user["name"])) . "'"; ?> };</script>
    <script src="JS/config.js"></script>
    <script src="JS/api.js"></script>
    <script src="JS/core.js"></script>
    <script src="JS/include.js"></script>
    <script src="JS/nav.js"></script>
    <script src="JS/promo.js"></script>
    <script src="JS/rate.js"></script>
  </body>
</html>