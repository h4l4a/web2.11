<?php
$conn = mysqli_connect("localhost", "root", "", "unibooks");
mysqli_set_charset($conn, "utf8mb4");
echo "<meta charset='utf-8'>";

$q = "select * from books order by sold_count desc limit 8";
$result = mysqli_query($conn, $q);
while ($row = mysqli_fetch_assoc($result)) {
    echo "<br>" . $row["title"] . " - " . $row["price"] . " JOD";
}
?>