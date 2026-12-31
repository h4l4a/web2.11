<?php
mysqli_report(MYSQLI_REPORT_OFF);
$conn = mysqli_connect("localhost", "root", "", "unibooks");
if (!$conn) {
    die("Sorry, we can't reach the database right now.");
}
mysqli_set_charset($conn, "utf8mb4");