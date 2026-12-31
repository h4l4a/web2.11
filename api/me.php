<?php
session_start();
require "db.php";
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    exit;
}
$id = (int)$_SESSION["user_id"];
$q = "select id, name, email, phone, governorate, address, created_at from users where id = $id";
echo json_encode(mysqli_fetch_assoc(mysqli_query($conn, $q)));