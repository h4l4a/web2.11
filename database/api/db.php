<?php
$conn = mysqli_connect("localhost", "root", "", "unibooks");
mysqli_set_charset($conn, "utf8mb4");
header("Content-Type: application/json; charset=utf-8");