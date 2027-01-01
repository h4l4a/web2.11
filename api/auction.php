<?php
require "db.php";
date_default_timezone_set("Asia/Amman");
$now = date("Y-m-d H:i:s");
$a = mysqli_fetch_assoc(mysqli_query($conn, "select * from auctions where ends_at > '$now' order by ends_at desc limit 1"));
if (!$a) {
    echo "null";
    exit;
}
$id = (int)$a["id"];
$b = mysqli_fetch_assoc(mysqli_query($conn, "select max(amount) as top, count(*) as total,
    count(distinct user_id) as people from bids where auction_id = $id"));
echo json_encode(array(
    "id" => $id, "book_id" => 0, "title" => $a["title"], "cover" => $a["cover"],
    "start_bid" => (float)$a["start_price"],
    "current_bid" => (float)($b["top"] ?? $a["start_price"]),
    "min_increment" => (float)$a["min_step"],
    "bids" => (int)$b["total"], "bidders" => (int)$b["people"],
    "ends_at" => date("c", strtotime($a["ends_at"])), "server_now" => date("c")));
