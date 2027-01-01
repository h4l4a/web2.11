<?php
session_start();
if (($_SESSION["role"] ?? "") != "admin") {
    header("Location: ../login.php");
    exit;
}
date_default_timezone_set("Asia/Amman");
require __DIR__ . "/../database/db.php";
$msg = "";
$a = array("id" => 0, "title" => "", "cover" => "", "start_price" => "", "min_step" => 1, "ends_at" => "");

if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST["delete"])) {
    $id = (int)$_POST["delete"];
    $stmt = mysqli_prepare($conn, "delete from auctions where id = ?");
    mysqli_stmt_bind_param($stmt, "i", $id);
    $msg = mysqli_stmt_execute($stmt) ? "Auction deleted" : "Cannot delete: it already has bids";
} else if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $id = (int)$_POST["id"];
    $title = trim($_POST["title"]);
    $start = $_POST["start_price"];
    $step = $_POST["min_step"];
    $time = strtotime($_POST["ends_at"]);
    $cover = "";
    $file = $_FILES["picture"] ?? null;
    $bad = false;

    if ($file && $file["error"] != UPLOAD_ERR_NO_FILE) {
        $types = array("image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp");
        $info = $file["error"] == UPLOAD_ERR_OK ? getimagesize($file["tmp_name"]) : false;
        $bad = !$info || !isset($types[$info["mime"]]) || $file["size"] > 2000000;
    }

    if ($title == "" || !is_numeric($start) || $start <= 0 || !is_numeric($step) || $step <= 0 || !$time) {
        $msg = "Please fill in all the fields correctly";
    } else if ($bad) {
        $msg = "Picture must be jpg, png or webp, up to 2 MB";
    } else {
        if ($file && $file["error"] == UPLOAD_ERR_OK) {
            if (!is_dir(__DIR__ . "/../assets/image/covers")) {
                mkdir(__DIR__ . "/../assets/image/covers", 0755, true);
            }
            $path = "assets/image/covers/" . uniqid("auction_") . "." . $types[$info["mime"]];
            if (move_uploaded_file($file["tmp_name"], __DIR__ . "/../" . $path)) {
                $cover = $path;
            }
        }
        $ends = date("Y-m-d H:i:s", $time);
        if ($id == 0) {
            $stmt = mysqli_prepare($conn, "insert into auctions (title, cover, start_price, min_step, ends_at) values (?, ?, ?, ?, ?)");
            mysqli_stmt_bind_param($stmt, "ssdds", $title, $cover, $start, $step, $ends);
        } else {
            $stmt = mysqli_prepare($conn, "update auctions set title = ?, cover = coalesce(nullif(?, ''), cover), start_price = ?, min_step = ?, ends_at = ? where id = ?");
            mysqli_stmt_bind_param($stmt, "ssddsi", $title, $cover, $start, $step, $ends, $id);
        }
        $msg = mysqli_stmt_execute($stmt) ? "Auction saved" : "Auction was not saved";
    }
} else if (isset($_GET["edit"])) {
    $id = (int)$_GET["edit"];
    $row = mysqli_fetch_assoc(mysqli_query($conn, "select * from auctions where id = $id"));
    if ($row) {
        $a = $row;
    }
}
?>
<!doctype html>
<html lang="en">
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
        <h2>Manage Auctions</h2>
        <p><a href="admin/index.php">Manage books</a></p>
        <p><?php echo $msg; ?></p>
        <form method="post" action="admin/auctions.php" enctype="multipart/form-data">
            <input type="hidden" name="id" value="<?php echo (int)$a["id"]; ?>">
            <input type="text" name="title" placeholder="book title" maxlength="200" required value="<?php echo htmlspecialchars($a["title"]); ?>">
            <input type="number" name="start_price" placeholder="start price" step="0.01" min="0.01" required value="<?php echo $a["start_price"]; ?>">
            <input type="number" name="min_step" placeholder="min step" step="0.01" min="0.01" required value="<?php echo $a["min_step"]; ?>">
            <input type="datetime-local" name="ends_at" required value="<?php echo $a["ends_at"] ? date("Y-m-d\TH:i", strtotime($a["ends_at"])) : ""; ?>">
            <input type="file" name="picture" accept="image/jpeg,image/png,image/webp">
            <button type="submit">Save</button>
            <a href="admin/auctions.php">clear</a>
        </form>
        <table>
            <tr><th>title</th><th>start</th><th>ends</th><th>actions</th></tr>
<?php
$result = mysqli_query($conn, "select * from auctions order by ends_at desc");
while ($row = mysqli_fetch_assoc($result)) {
?>
            <tr>
                <td dir="auto"><?php echo htmlspecialchars($row["title"]); ?></td>
                <td><?php echo $row["start_price"]; ?></td>
                <td><?php echo $row["ends_at"]; ?></td>
                <td>
                    <a href="admin/auctions.php?edit=<?php echo $row["id"]; ?>">edit</a>
                    <form method="post" action="admin/auctions.php" onsubmit="return confirm('delete this auction?')">
                        <button name="delete" value="<?php echo $row["id"]; ?>">delete</button>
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