<?php
session_start();
if (!isset($_SESSION["user_id"])) {
    header("Location: login.php");
    exit;
}
$conn = mysqli_connect("localhost", "root", "", "unibooks");
mysqli_set_charset($conn, "utf8mb4");
$user_id = (int) $_SESSION["user_id"];
$msg = "";
$done = 0;

// the cart arrives as text like 1:2,5:1 (book id : quantity)
$items = "";
if (isset($_REQUEST["items"])) {
    $items = $_REQUEST["items"];
}

// read the books from the database, so prices can't be changed by the browser
$books = array();
$count = 0;
$subtotal = 0;
$cart = array();
foreach (explode(",", $items) as $item) {
    $part = explode(":", $item);
    if (count($part) != 2 || (int)$part[1] < 1) { continue; }
    $cart[(int)$part[0]] = ($cart[(int)$part[0]] ?? 0) + (int)$part[1];
}
foreach ($cart as $book_id => $qty) {
    $stmt = mysqli_prepare($conn, "select * from books where id = ?");
    mysqli_stmt_bind_param($stmt, "i", $book_id);
    mysqli_stmt_execute($stmt);
    $book = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    if (!$book) { continue; }
    if ($qty > $book["stock"]) {
        $msg = "Not enough copies of " . $book["title"];
    }
    $book["qty"] = $qty;
    $books[] = $book;
    $count += $qty;
    $subtotal += $book["price"] * $qty;
}

$govs = array("amman"=>"Amman", "zarqa"=>"Zarqa", "irbid"=>"Irbid", "balqa"=>"Balqa", "madaba"=>"Madaba", "mafraq"=>"Mafraq",
    "jerash"=>"Jerash", "ajloun"=>"Ajloun", "karak"=>"Karak", "tafilah"=>"Tafilah", "maan"=>"Ma'an", "aqaba"=>"Aqaba");
$discount = time() < strtotime("2027-02-15T23:59:59+03:00") ? round($subtotal * 0.15, 2) : 0;
// save the order
if ($_SERVER["REQUEST_METHOD"] == "POST" && $count > 0 && $msg == "") {
    $name = trim($_POST["name"] ?? "");
    $phone = trim($_POST["phone"] ?? "");
    $gov = $_POST["governorate"] ?? "";
    $address = trim($_POST["address"] ?? "");
    $pay = ($_POST["pay"] ?? "") == "cliq" ? "cliq" : "cod";

    // free delivery: 3 books in Amman and Zarqa, 4 books elsewhere
    $free = ($gov == "amman" || $gov == "zarqa") ? 3 : 4;
    $fee = $count >= $free ? 0 : 2;
    $total = $subtotal - $discount + $fee;

    // server side validation
    if ($name == "" || $address == "") {
        $msg = "Please fill in all the fields";
    } else if (!preg_match('/^(07[789][0-9]{7}|\+9627[789][0-9]{7})$/', $phone)) {
        $msg = "Please enter a Jordanian mobile number, like 0791234567";
    } else if (!isset($govs[$gov])) {
        $msg = "Please choose a governorate";
    } else {
            mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
      try {
          mysqli_begin_transaction($conn);
          $stmt = mysqli_prepare($conn, "insert into orders (user_id, customer_name, phone, governorate, address, payment_method, shipping_fee, total) values (?, ?, ?, ?, ?, ?, ?, ?)");
          mysqli_stmt_bind_param($stmt, "isssssdd", $user_id, $name, $phone, $gov, $address, $pay, $fee, $total);
          mysqli_stmt_execute($stmt);
          $order_id = mysqli_insert_id($conn);

          $item = mysqli_prepare($conn, "insert into order_items (order_id, book_id, quantity, unit_price) values (?, ?, ?, ?)");
          $stock = mysqli_prepare($conn, "update books set stock = stock - ?, sold_count = sold_count + ? where id = ? and stock >= ?");
          foreach ($books as $book) {
              mysqli_stmt_bind_param($stock, "iiii", $book["qty"], $book["qty"], $book["id"], $book["qty"]);
              mysqli_stmt_execute($stock);
              if (mysqli_stmt_affected_rows($stock) != 1) {
                  throw new Exception("out of stock");
              }
              mysqli_stmt_bind_param($item, "iiid", $order_id, $book["id"], $book["qty"], $book["price"]);
              mysqli_stmt_execute($item);
          }
          mysqli_commit($conn);
          $done = $order_id;
      } catch (Exception $e) {
          mysqli_rollback($conn);
          $msg = "Your order was not saved, please try again";
      }
    }
}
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
      <h2>Checkout</h2>
<?php if ($done) { ?>
      <p>Thank you! Your order #<?php echo $done; ?> has been placed.</p>
<?php if ($pay == "cliq") { ?>
      <p>Transfer <?php echo number_format($total, 2); ?> JOD with CliQ, then send us the receipt on WhatsApp.</p>
<?php } ?>
      <a class="btn" href="account.php">My orders</a>
<?php } else if ($count == 0) { ?>
      <p>Your cart is empty</p>
      <a class="btn" href="arrivials.php">Browse books</a>
<?php } else { ?>
      <form class="card f" action="order.php" method="post">
<?php foreach ($books as $book) { ?>
        <p dir="auto"><?php echo htmlspecialchars($book["title"]); ?> × <?php echo $book["qty"]; ?> = <?php echo number_format($book["price"] * $book["qty"], 2); ?> JOD</p>
<?php } ?>
        <p><b>Subtotal: <?php echo number_format($subtotal, 2); ?> JOD</b> (delivery is 2 JOD, free from 3 books in Amman and Zarqa, 4 elsewhere)</p>
        <?php if ($discount > 0) { ?><p>15% offer: -<?php echo number_format($discount, 2); ?> JOD</p><?php } ?>
        <input type="hidden" name="items" value="<?php echo htmlspecialchars($items); ?>">
        <label class="fld">Full name<input type="text" name="name" required></label>
        <label class="fld">Phone<input type="tel" name="phone" required></label>
        <label class="fld">Governorate<select name="governorate" required>
<?php foreach ($govs as $slug => $label) { ?>
          <option value="<?php echo $slug; ?>"><?php echo htmlspecialchars($label); ?></option>
<?php } ?>
        </select></label>
        <label class="fld">Delivery address<input type="text" name="address" required></label>
        <label><input type="radio" name="pay" value="cod" checked> Cash on delivery</label>
        <label><input type="radio" name="pay" value="cliq"> CliQ / e-wallet</label>
        <p class="msg" role="alert"><?php echo htmlspecialchars($msg); ?></p>
        <button type="submit" class="btn">Place order</button>
      </form>
<?php } ?>
    </main>
    <div data-include="components/footer.html"></div>
    <script>window.PHP_USER = { id: <?php echo $user_id; ?>, name: <?php echo "'" . addslashes(htmlspecialchars($_SESSION["name"])) . "'"; ?> };</script>
    <script src="JS/config.js"></script>
    <script src="JS/api.js"></script>
    <script src="JS/core.js"></script>
    <script src="JS/include.js"></script>
    <script src="JS/nav.js"></script>
    <script src="JS/promo.js"></script>
    <script>
      const key = "unibooks_cart:<?php echo $user_id; ?>";
<?php if ($done) { ?>
      localStorage.removeItem(key); // empty the cart after ordering
<?php } else if (!isset($_REQUEST["items"])) { ?>
      // send the cart to PHP
      const cart = store.get(key, {});
      const items = Object.keys(cart).map((id) => id + ":" + cart[id]).join(",");
      location.replace("order.php?items=" + items);
<?php } ?>
    </script>
  </body>
</html>