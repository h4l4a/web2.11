/* Create-account page: email + password, or Google / Apple. Then back to where the visitor came from (?next=). */
(() => {
  const form = $("signupForm");
  if (!form) return;
  const NEXT = safeNext(new URLSearchParams(location.search).get("next"));
  const msg = $("signupMsg");
  const done = (user) => {
    Session.set(user);
    location.href = NEXT || "account.html";
  };

  if (NEXT)
    $("signinLink").href = "account.html?next=" + encodeURIComponent(NEXT);
  Session.ready.then((u) => u && (location.href = NEXT || "account.html")); // already signed in

  $("signupEmail").addEventListener("blur", () => {
    const v = $("signupEmail").value.trim();
    say(msg, v && !isEmail(v) ? "Please enter a valid email address." : "");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("signupName").value.trim();
    const email = $("signupEmail").value.trim();
    const password = $("signupPass").value;
    if (!name) return say(msg, "Please enter your name.");
    if (!isEmail(email)) return say(msg, "Please enter a valid email address.");
    if (password.length < 8)
      return say(msg, "Password must be at least 8 characters.");
    if (!$("signupTerms").checked)
      return say(msg, "Please agree to the Terms and Privacy Policy.");
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      done(await registerUser({ name, email, password }));
    } catch (err) {
      say(
        msg,
        err.code === "EXISTS"
          ? "An account with this email already exists. Try signing in."
          : "Something went wrong. Please try again.",
      );
      btn.disabled = false;
    }
  });

  bindSocial($("socialBox"), {
    next: NEXT,
    onUser: done,
    onError: () => say(msg, "We couldn't sign you up. Please try again."),
  });
})();
