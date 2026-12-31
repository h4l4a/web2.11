<?php
header("Content-Type: application/json; charset=utf-8");

$diamond = array("id" => "diamond-2026", "percent" => 40, "price" => 50,
    "months" => 13, "product_id" => "diamond",
    "ends_at" => "2026-12-31T23:59:59+03:00");

$offer = array("id" => "offer-15", "kind" => "percent", "value" => 15,
    "ends_at" => "2027-01-02T23:59:59+03:00");

echo json_encode(array(
    "offer" => array("id" => "offer-15", "kind" => "percent", "value" => 15,
        "ends_at" => "2027-02-15T23:59:59+03:00"),
    "diamond" => array("id" => "diamond-2026", "percent" => 40, "price" => 50, "months" => 13,
        "product_id" => "diamond", "ends_at" => "2027-02-15T23:59:59+03:00"),
    "server_now" => date("c")));
?>