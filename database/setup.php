<?php

$username = "root";
$password = ""; 
$conn = mysqli_connect("localhost", $username, $password);
if ($conn) {
    echo "connected";
}

$q = "create database if not exists unibooks character set utf8mb4";
if (mysqli_query($conn, $q)) {
    echo "<br>database created";
}
mysqli_select_db($conn, "unibooks");
mysqli_set_charset($conn, "utf8mb4"); 

// table: categories
$q = "create table if not exists categories (
        id int auto_increment primary key,
        slug varchar(50) not null unique,
        name varchar(50) not null )";
if (mysqli_query($conn, $q)) {
    echo "<br>table categories is created";
}

// table: books
$q = "create table if not exists books (
        id int auto_increment primary key,
        category_id int not null,
        title varchar(200) not null,
        author varchar(100) not null,
        price decimal(8,2) not null check (price >= 0),
        stock int not null default 0,
        sold_count int not null default 0,
        cover varchar(255),
        description text,
        language varchar(30),
        publisher varchar(100),
        year int,
        pages int,
        created_at datetime default current_timestamp,
        foreign key (category_id) references categories(id) )";
if (mysqli_query($conn, $q)) {
    echo "<br>table books is created";
}

// table: users
$q = "create table if not exists users (
        id int auto_increment primary key,
        name varchar(100) not null,
        email varchar(150) not null unique,
        password varchar(255) not null,
        phone varchar(20),
        governorate varchar(30),
        address varchar(255),
        role varchar(10) not null default 'customer',
        created_at datetime default current_timestamp )";
if (mysqli_query($conn, $q)) {
    echo "<br>table users is created";
}

// table: orders
$q = "create table if not exists orders (
        id int auto_increment primary key,
        user_id int not null,
        customer_name varchar(100) not null,
        phone varchar(20) not null,
        governorate varchar(30) not null,
        address varchar(255) not null,
        payment_method varchar(10) not null default 'cod',
        shipping_fee decimal(8,2) not null default 0,
        total decimal(8,2) not null,
        status varchar(20) not null default 'placed',
        created_at datetime default current_timestamp,
        foreign key (user_id) references users(id) )";
if (mysqli_query($conn, $q)) {
    echo "<br>table orders is created";
}

// table: order_items
$q = "create table if not exists order_items (
        id int auto_increment primary key,
        order_id int not null,
        book_id int not null,
        quantity int not null check (quantity > 0),
        unit_price decimal(8,2) not null,
        foreign key (order_id) references orders(id),
        foreign key (book_id) references books(id) )";
if (mysqli_query($conn, $q)) {
    echo "<br>table order_items is created";
}

// table: auctions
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

// table: bids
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

echo "<br><a href='seed.php'>next: add the data</a>";
?>
