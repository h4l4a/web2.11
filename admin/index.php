<?php
session_start();
// only the admin can open this page
if (!isset($_SESSION["role"]) || $_SESSION["role"] != "admin") {
    header("Location: ../login.php");
    exit;
}
require __DIR__ . "/../database/db.php";
$msg = "";
$book = array("id" => "", "category_id" => "", "title" => "", "author" => "", "price" => "", "stock" => "", "cover" => "");

if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST["order_id"])) {
    $oid = (int)$_POST["order_id"];
    $new = $_POST["order_status"] ?? "";
    $row = mysqli_fetch_assoc(mysqli_query($conn, "select status from orders where id = $oid"));
    $old = $row["status"] ?? "";

    if (isset($_POST["order_delete"])) {
        if ($old == "cancelled") {
            mysqli_begin_transaction($conn);
            $ok = mysqli_query($conn, "delete from order_items where order_id = $oid")
                && mysqli_query($conn, "delete from orders where id = $oid");
            $ok ? mysqli_commit($conn) : mysqli_rollback($conn);
            $msg = $ok ? "order deleted" : "order was not deleted";
        } else {
            $msg = "cancel the order before deleting it";
        }
    } else if ($old == "" || $old == "cancelled" || !in_array($new, array("placed", "packed", "shipped", "delivered", "cancelled"))) {
        $msg = "this order cannot be changed";
    } else {
        mysqli_begin_transaction($conn);
        $stmt = mysqli_prepare($conn, "update orders set status = ? where id = ?");
        mysqli_stmt_bind_param($stmt, "si", $new, $oid);
        $ok = mysqli_stmt_execute($stmt);
        if ($ok && $new == "cancelled") { // put the books back
            $ok = mysqli_query($conn, "update books join (select book_id, sum(quantity) as q from order_items
                  where order_id = $oid group by book_id) i on books.id = i.book_id
                  set books.stock = books.stock + i.q, books.sold_count = books.sold_count - i.q");
        }
        $ok ? mysqli_commit($conn) : mysqli_rollback($conn);
        $msg = $ok ? "order updated" : "order was not updated";
    }
} else if ($_SERVER["REQUEST_METHOD"] == "POST") {

    if (isset($_POST["delete"])) {
        $id = (int)$_POST["delete"];
        $stmt = mysqli_prepare($conn, "delete from books where id = ?");
        mysqli_stmt_bind_param($stmt, "i", $id);
        if (mysqli_stmt_execute($stmt)) {
            $msg = "book deleted";
        } else {
            $msg = "cannot delete: this book is used in an order";
        }
    } else {
        $book["id"] = (int)$_POST["id"];
        $book["category_id"] = (int)$_POST["category_id"];
        $book["title"] = trim($_POST["title"]);
        $book["author"] = trim($_POST["author"]);
        $book["price"] = trim($_POST["price"]);
        $book["stock"] = trim($_POST["stock"]);
        $book["cover"] = "";
        $file = $_FILES["picture"] ?? null;
        $ext = "";
        $badPicture = false;
        if ($file && $file["error"] != UPLOAD_ERR_NO_FILE) { // a picture was chosen
            $types = array("image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp");
            $info = ($file["error"] == UPLOAD_ERR_OK) ? getimagesize($file["tmp_name"]) : false;
            if ($info && isset($types[$info["mime"]]) && $file["size"] <= 2000000) {
                $ext = $types[$info["mime"]];
            } else {
                $badPicture = true;
            }
        }

        // server side validation
        if ($book["title"] == "" || $book["author"] == "") {
            $msg = "title and author are required";
        } else if (!is_numeric($book["price"]) || $book["price"] < 0) {
            $msg = "price must be a positive number";
        } else if (!ctype_digit($book["stock"])) {
            $msg = "stock must be a whole number";
        } else if ($badPicture) {
            $msg = "picture must be jpg, png or webp, up to 2 MB";
        } else {
            if ($ext != "") { // save the picture in the project
                if (!is_dir(__DIR__ . "/../assets/image/covers")) {
                    mkdir(__DIR__ . "/../assets/image/covers", 0755, true);
                }
                $path = "assets/image/covers/" . uniqid("book_") . "." . $ext;
                if (move_uploaded_file($file["tmp_name"], __DIR__ . "/../" . $path)) {
                    $book["cover"] = $path;
                }
            }
            if ($book["id"] == 0) { // add
                $stmt = mysqli_prepare($conn, "insert into books (category_id, title, author, price, stock, cover) values (?, ?, ?, ?, ?, ?)");
                mysqli_stmt_bind_param($stmt, "issdis", $book["category_id"], $book["title"], $book["author"], $book["price"], $book["stock"], $book["cover"]);
            } else { // update
                $stmt = mysqli_prepare($conn, "update books set category_id = ?, title = ?, author = ?, price = ?, stock = ?, cover = coalesce(nullif(?, ''), cover) where id = ?");
                mysqli_stmt_bind_param($stmt, "issdisi", $book["category_id"], $book["title"], $book["author"], $book["price"], $book["stock"], $book["cover"], $book["id"]);
            }
            if (mysqli_stmt_execute($stmt)) {
                $msg = "book saved";
                $book = array("id" => "", "category_id" => "", "title" => "", "author" => "", "price" => "", "stock" => "", "cover" => "");
            } else {
                $msg = "error, book was not saved";
            }
        }
    }
} else if (isset($_GET["edit"])) {
    $id = (int)$_GET["edit"];
    $stmt = mysqli_prepare($conn, "select * from books where id = ?");
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = mysqli_fetch_assoc($result);
    if ($row) {
        $book = $row;
    }
}
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <base href="../"> <!-- css, JS and pictures are one folder up -->
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Admin - Books</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Lato:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.css">
    <link rel="stylesheet" href="css/style.css">
    <style>
        body { background: url("assets/image/pattern.png") repeat center top; background-size: 1000px auto; }
        
    </style>
</head>
<body>
    <div data-include="components/nav.html"></div>
    <main class="admin">
    <h2>Manage Books</h2>
    <p><a href="admin/auctions.php">Manage auctions</a></p>
    <p><?php echo $msg; ?></p>

    <form method="post" action="admin/index.php" enctype="multipart/form-data">
        <input type="hidden" name="id" value="<?php echo $book["id"]; ?>">
        <input type="text" name="title" placeholder="title" required value="<?php echo htmlspecialchars($book["title"]); ?>">
        <input type="text" name="author" placeholder="author" required value="<?php echo htmlspecialchars($book["author"]); ?>">
        <input type="number" name="price" placeholder="price" step="0.01" min="0" required value="<?php echo htmlspecialchars($book["price"]); ?>">
        <input type="number" name="stock" placeholder="stock" min="0" required value="<?php echo htmlspecialchars($book["stock"]); ?>">
        <label>Picture <input type="file" name="picture" accept="image/jpeg,image/png,image/webp"></label>
        <select name="category_id">
<?php
$result = mysqli_query($conn, "select * from categories");
while ($c = mysqli_fetch_assoc($result)) {
    $selected = ($c["id"] == $book["category_id"]) ? "selected" : "";
    echo "<option value='" . $c["id"] . "' $selected>" . htmlspecialchars($c["name"]) . "</option>";
}
?>
        </select>
        <button type="submit">Save</button>
        <a href="admin/index.php">clear</a>
    </form>

    <table>
        <tr><th>id</th><th>picture</th><th>title</th><th>author</th><th>price</th><th>stock</th><th>actions</th></tr>
<?php
$result = mysqli_query($conn, "select * from books order by id");
while ($row = mysqli_fetch_assoc($result)) {
    echo "<tr><td>" . $row["id"] . "</td>";
    echo "<td><img src='" . htmlspecialchars($row["cover"] ?? "", ENT_QUOTES) . "' alt='' width='50'></td>";
    echo "<td>" . htmlspecialchars($row["title"]) . "</td>";
    echo "<td>" . htmlspecialchars($row["author"]) . "</td>";
    echo "<td>" . $row["price"] . "</td>";
    echo "<td>" . $row["stock"] . "</td>";
    echo "<td><a href='admin/index.php?edit=" . $row["id"] . "'>edit</a>
          <form method='post' action='admin/index.php' onsubmit=\"return confirm('delete this book?')\">
          <button name='delete' value='" . $row["id"] . "'>delete</button></form></td></tr>";
}
?>
    </table>
<h2>Manage Orders</h2>
<table>
    <tr><th>id</th><th>customer</th><th>books</th><th>total</th><th>status</th></tr>
<?php
$result = mysqli_query($conn, "select o.*, group_concat(concat(b.title, ' x ', i.quantity) separator ', ') as items
    from orders o join order_items i on i.order_id = o.id join books b on b.id = i.book_id
    group by o.id order by o.id desc");
while ($o = mysqli_fetch_assoc($result)) {
?>
    <tr>
        <td><?php echo $o["id"]; ?></td>
        <td><?php echo htmlspecialchars($o["customer_name"] . " - " . $o["phone"] . " - " . $o["governorate"] . ", " . $o["address"]); ?></td>
        <td dir="auto"><?php echo htmlspecialchars($o["items"]); ?></td>
        <td><?php echo $o["total"] . " (" . htmlspecialchars($o["payment_method"]) . ")"; ?></td>
        <td>
            <form method="post" action="admin/index.php">
                <input type="hidden" name="order_id" value="<?php echo $o["id"]; ?>">
<?php if ($o["status"] == "cancelled") { ?>
                cancelled <button name="order_delete" value="1">remove</button>
<?php } else { ?>
                <select name="order_status">
<?php foreach (array("placed", "packed", "shipped", "delivered", "cancelled") as $s) { ?>
                    <option <?php if ($s == $o["status"]) echo "selected"; ?>><?php echo $s; ?></option>
<?php } ?>
                </select>
                <button type="submit">update</button>
<?php } ?>
            </form>
        </td>
    </tr>
<?php } ?>
</table>    
    </main>
    <script>window.PHP_USER = <?php echo json_encode(array("id" => (int)$_SESSION["user_id"], "name" => $_SESSION["name"]), JSON_HEX_TAG); ?>;</script>
    <script src="JS/config.js"></script>
    <script src="JS/api.js"></script>
    <script src="JS/core.js"></script>
    <script src="JS/include.js"></script>
    <script src="JS/nav.js"></script>
</body>
</html>