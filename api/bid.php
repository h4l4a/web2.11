<?php
session_start();
require "db.php";
date_default_timezone_set("Asia/Amman");

function fail($status, $code, $extra = array()) {
    http_response_code($status);
    echo json_encode(array("code" => $code) + $extra);
    exit;
}

if (!isset($_SESSION["user_id"])) { fail(401, "LOGIN"); }
$data = json_decode(file_get_contents("php://input"), true);
$id = (int)($data["auction_id"] ?? 0);
$amount = (float)($data["amount"] ?? 0);
$user = (int)$_SESSION["user_id"];

$a = mysqli_fetch_assoc(mysqli_query($conn, "select * from auctions where id = $id"));
if (!$a || strtotime($a["ends_at"]) <= time()) { fail(409, "ENDED"); }

$b = mysqli_fetch_assoc(mysqli_query($conn, "select max(amount) as top from bids where auction_id = $id"));
$current = (float)($b["top"] ?? $a["start_price"]);
$min = $b["top"] === null ? $current : $current + $a["min_step"];
if ($amount < $min) { fail(409, "LOW_BID", array("current_bid" => $current)); }

$stmt = mysqli_prepare($conn, "insert into bids (auction_id, user_id, amount) values (?, ?, ?)");
mysqli_stmt_bind_param($stmt, "iid", $id, $user, $amount);
if (!mysqli_stmt_execute($stmt)) { fail(500, "NOT_SAVED"); }
echo json_encode(array("current_bid" => $amount));