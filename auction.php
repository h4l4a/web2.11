<?php
session_start();
date_default_timezone_set("Asia/Amman");
require __DIR__ . "/database/db.php";
$msg = "";

// the auction and its highest bid
function getAuction($conn) {
    $q = "select * from auctions order by ends_at desc limit 1";
    $a = mysqli_fetch_assoc(mysqli_query($conn, $q));
    if ($a) {
        $q = "select max(amount) as top, count(*) as total from bids where auction_id = " . (int)$a["id"];
        $b = mysqli_fetch_assoc(mysqli_query($conn, $q));
        $a["total"] = $b["total"];
        $a["current"] = $b["top"] ?? $a["start_price"];
        $a["next"] = $b["top"] ? $b["top"] + $a["min_step"] : $a["start_price"];
        $a["open"] = strtotime($a["ends_at"]) > time();
    }
    return $a;
}

$auction = getAuction($conn);

if ($auction && $_SERVER["REQUEST_METHOD"] == "POST") {
    $amount = $_POST["amount"] ?? "";
    if (!isset($_SESSION["user_id"])) {
        $msg = "Please sign in to bid";
    } else if (!$auction["open"]) {
        $msg = "This auction has ended";
    } else if (!is_numeric($amount) || $amount < $auction["next"]) {
        $msg = "Your bid must be at least " . $auction["next"] . " JOD";
    } else {
        $stmt = mysqli_prepare($conn, "insert into bids (auction_id, user_id, amount) values (?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "iid", $auction["id"], $_SESSION["user_id"], $amount);
        if (mysqli_stmt_execute($stmt)) {
            header("Location: auction.php?ok=1"); // so refresh does not bid twice
            exit;
        }
        $msg = "Your bid was not saved";
    }
}
if (isset($_GET["ok"])) {
    $msg = "Your bid is saved";
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rare Book Auction | UniBooks</title>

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
    <link rel="stylesheet" href="css/auction.css" />
    <style>
      /* center the details next to the cover */
      .stage_info, .stage .stage_info h2 { text-align: center; }
      .stage .bidbox { justify-content: center; }
      .stage .auction_btn { display: block; margin: 20px auto 0; text-align: center; text-decoration: none; }
      .stage input { display: block; box-sizing: border-box; width: 100%; max-width: 24rem; margin: 8px auto 0; padding: 12px; border: 0; border-radius: 0.7rem; font: inherit; text-align: center; }
    </style>
  </head>

  <body>
    <div data-include="components/nav.html"></div>

    <main class="auc">
      <header class="auc_head">
        <h1>Rare Book Auction</h1>
      </header>

<?php if (!$auction) { ?>
      <section class="stage stage--none">
        <div class="stage_in"><h2>No live auction right now</h2></div>
      </section>
<?php } else { ?>
      <section class="stage" aria-label="Live auction">
        <div class="stage_in">
          <div class="stage_cover">
            <img class="pic" src="<?php echo htmlspecialchars($auction["cover"]); ?>" alt="">
          </div>
          <div class="stage_info">
            <p class="badge"><?php echo $auction["open"] ? "Live now" : "Ended"; ?></p>
            <h2 dir="auto"><?php echo htmlspecialchars($auction["title"]); ?></h2>
            <div class="bidbox">
              <div>
                <span class="lbl">Current bid</span>
                <strong class="big"><?php echo number_format($auction["current"], 2); ?> JOD</strong>
                <span class="stage_count"><?php echo $auction["total"]; ?> bids</span>
              </div>
              <div>
                <span class="lbl">Ends on</span>
                <div class="timer"><?php echo date("d M Y, H:i", strtotime($auction["ends_at"])); ?></div>
              </div>
            </div>
            <p role="status"><?php echo htmlspecialchars($msg); ?></p>
<?php if (!$auction["open"]) { ?>
            <p>This auction has ended.</p>
<?php } else if (!isset($_SESSION["user_id"])) { ?>
            <a class="auction_btn auction_btn--wide" href="login.php">Sign in to bid</a>
<?php } else { ?>
            <form method="post" action="auction.php">
              <label class="mini_field">
                <span>Your bid (JOD)</span>
                <input type="number" name="amount" step="0.5" min="<?php echo $auction["next"]; ?>" value="<?php echo $auction["next"]; ?>" required>
              </label>
              <button class="auction_btn auction_btn--wide" type="submit">Place a bid</button>
            </form>
<?php } ?>
          </div>
        </div>
      </section>
<?php } ?>
    </main>
<section id="past" style="max-width:900px; margin:40px auto; padding:0 20px;">
  <h2>Past auctions</h2>
<?php
$past = mysqli_query($conn, "select a.title, a.cover, a.ends_at,
    coalesce(max(b.amount), a.start_price) as final_bid, count(b.id) as total
    from auctions a left join bids b on b.auction_id = a.id
    where a.ends_at <= '" . date("Y-m-d H:i:s") . "' group by a.id order by a.ends_at desc");
while ($p = mysqli_fetch_assoc($past)) {
?>
  <div style="display:flex; gap:16px; align-items:center; background:#fff; padding:12px; margin:10px 0; border-radius:12px;">
    <img src="<?php echo htmlspecialchars($p["cover"] ?? ""); ?>" alt="" width="70">
    <div>
      <h3 dir="auto"><?php echo htmlspecialchars($p["title"]); ?></h3>
      <p>Ended <?php echo date("d M Y", strtotime($p["ends_at"])); ?> · <?php echo number_format($p["final_bid"], 2); ?> JOD · <?php echo $p["total"]; ?> bids</p>
    </div>
  </div>
<?php } ?>
</section>
    <div data-include="components/footer.html"></div>

<?php if (isset($_SESSION["user_id"])) { ?>
    <script>window.PHP_USER = { id: <?php echo (int) $_SESSION["user_id"]; ?>, name: <?php echo "'" . addslashes(htmlspecialchars($_SESSION["name"])) . "'"; ?> };</script>
<?php } ?>
    <script src="JS/config.js"></script>
    <script src="JS/api.js"></script>
    <script src="JS/core.js"></script>
    <script src="JS/include.js"></script>
    <script src="JS/nav.js"></script>
  </body>
</html>