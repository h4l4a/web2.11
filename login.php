<?php
session_start();
require __DIR__ . "/database/db.php";
$msg = isset($_GET["new"]) ? "Account created, you can sign in" : "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = trim($_POST["email"]);
    $stmt = mysqli_prepare($conn, "select * from users where email = ?");
    mysqli_stmt_bind_param($stmt, "s", $email);
    mysqli_stmt_execute($stmt);
    $user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

    if ($user && password_verify($_POST["password"], $user["password"])) {
        session_regenerate_id(true);
        $_SESSION["user_id"] = $user["id"];
        $_SESSION["name"] = $user["name"];
        $_SESSION["role"] = $user["role"];
        header("Location: " . ($user["role"] == "admin" ? "admin/index.php" : "index.php"));
        exit;
    }
    $msg = "Wrong email or password";
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sign in | UniBooks</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap"
      rel="stylesheet"
    />
    <link
      href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900&display=swap"
      rel="stylesheet"
    />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap"
      rel="stylesheet"
    />

    <!-- Icons -->
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.css"
    />

    <!-- Styles -->
    <link rel="stylesheet" href="css/style.css" />
    <link rel="stylesheet" href="css/account.css" />
  </head>
  <body>
    <div data-include="components/nav.html"></div>

    <main class="acc">
      <section class="auth">
        <div class="auth-card">
          <div class="auth-side">
            <h2>Join UniBooks</h2>
            <p>
              One account for your favorites, your orders and the rare book
              auctions.
            </p>
            <ul>
              <li>
                <i class="fa-solid fa-heart"></i> Save your favorite books
              </li>
              <li><i class="fa-solid fa-truck"></i> Track every order</li>
              <li>
                <i class="fa-solid fa-bolt"></i> Check out faster next time
              </li>
            </ul>
          </div>

          <div class="auth-main">
            <h1 class="auth-title">Sign in</h1>

            <form class="f" method="post" action="login.php">
              <label class="fld">Email<input type="email" name="email" required /></label>
              <label class="fld">Password<input type="password" name="password" required /></label>
              <p class="msg error" role="alert"><?php echo $msg; ?></p>
              <button type="submit" class="btn">Sign in</button>
            </form>

            <p class="auth-switch">New here? <a href="register.php">Create an account</a></p>
          </div>
        </div>
      </section>
    </main>

    <div data-include="components/footer.html"></div>

        <script src="JS/config.js"></script>
    <script src="JS/api.js"></script>
    <script src="JS/core.js"></script>
    <script src="JS/include.js"></script>
    <script src="JS/nav.js"></script>
  </body>
</html>