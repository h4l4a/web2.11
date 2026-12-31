<?php
session_start();
require __DIR__ . "/database/db.php";
$msg = "";
$name = "";
$email = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = trim($_POST["name"]);
    $email = trim($_POST["email"]);
    $pass = $_POST["password"];

    // server side validation
    if ($name == "") {
        $msg = "Please enter your name";
    } else if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $msg = "Please enter a valid email";
    } else if (strlen($pass) < 8) {
        $msg = "Password must be at least 8 characters";
    } else {
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $stmt = mysqli_prepare($conn, "insert into users (name, email, password) values (?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "sss", $name, $email, $hash);
        if (mysqli_stmt_execute($stmt)) {
            header("Location: login.php?new=1");
            exit;
        }
        $msg = "This email is already registered";
    }
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Create account | UniBooks</title>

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
            <h1 class="auth-title">Create your account</h1>

            <form class="f" method="post" action="register.php">
              <label class="fld">Full name<input type="text" name="name" required value="<?php echo htmlspecialchars($name); ?>" /></label>
              <label class="fld">Email<input type="email" name="email" required value="<?php echo htmlspecialchars($email); ?>" /></label>
              <label class="fld">Password<input type="password" name="password" id="pass" minlength="8" required /></label>
              <label class="chk"><input type="checkbox" required /> I agree to the Terms and Privacy Policy</label>
              <p class="msg" role="alert"><?php echo $msg; ?></p>
              <button type="submit" class="btn">Create account</button>
            </form>

            <p class="auth-switch">Already have an account? <a href="login.php">Sign in</a></p>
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
    <script>
      // client side check
      var pass = document.getElementById("pass");
      pass.oninput = function () {
        pass.setCustomValidity(pass.value.length < 8 ? "At least 8 characters" : "");
      };
    </script>
  </body>
</html>