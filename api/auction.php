<?php
$current_bid = 15;
$now = date("c");

echo '{"id": 1, "book_id": 101, "title": "The Harvard Classics",';
echo '"cover": "assets/image/home/live-book.jpg",';
echo '"start_bid": 10, "current_bid": ' . $current_bid . ', "min_increment": 1,';
echo '"bids": 12, "bidders": 7,';
echo '"ends_at": "2027-01-02T20:00:00+03:00",';
echo '"server_now": "' . $now . '"}';
?>