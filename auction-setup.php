<?php
$conn = mysqli_connect("localhost", "root", "", "unibooks");
mysqli_set_charset($conn, "utf8mb4");

$q = "create table if not exists auctions (
        id int auto_increment primary key,
        title varchar(200) not null,
        cover varchar(255),
        start_price decimal(8,2) not null,
        min_step decimal(8,2) not null default 1,
        ends_at datetime not null )";
if (mysqli_query($conn, $q)) {
    echo "<br>table auctions is created";
}

$q = "create table if not exists bids (
        id int auto_increment primary key,
        auction_id int not null,
        user_id int not null,
        amount decimal(8,2) not null check (amount > 0),
        created_at datetime default current_timestamp,
        foreign key (auction_id) references auctions(id),
        foreign key (user_id) references users(id) )";
if (mysqli_query($conn, $q)) {
    echo "<br>table bids is created";
}

$q = "insert ignore into auctions (id, title, cover, start_price, min_step, ends_at)
      values (1, 'The Harvard Classics', 'assets/image/home/live-book.jpg', 10, 1, '2027-02-15 20:00:00')";
if (mysqli_query($conn, $q)) {
    echo "<br>auction is inserted";
}
?>
