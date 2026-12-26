<?php
require "db.php";

$q = "select books.*, categories.slug as category_slug, categories.name as category_name
      from books, categories
      where books.category_id = categories.id
      order by sold_count desc
      limit 8";
$result = mysqli_query($conn, $q);

$rows = array();
while ($row = mysqli_fetch_assoc($result)) {
    $rows[] = $row;
}
echo json_encode($rows);
?>