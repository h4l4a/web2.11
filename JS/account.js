document.addEventListener("DOMContentLoaded", function () {
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function setupForm(formId, emailId, msgId, minPass) {
    const form = document.getElementById(formId);
    const emailInput = document.getElementById(emailId);
    const msg = document.getElementById(msgId);
    if (!form || !emailInput || !msg) return;

    const passInput = form.querySelector('input[type="password"]');
    const show = (text, color) => {
      msg.textContent = text;
      msg.style.color = color || "";
    };

    // check the email when the person leaves the field
    emailInput.addEventListener("blur", function () {
      const v = emailInput.value.trim();
      if (v && !isEmail(v)) show("Please enter a valid email address.", "red");
      else show("");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!isEmail(emailInput.value.trim())) {
        show("Please enter a valid email address.", "red");
        return;
      }
      if (passInput.value.length < minPass) {
        show(
          minPass > 1
            ? "Password must be at least " + minPass + " characters."
            : "Please enter your password.",
          "red"
        );
        return;
      }

      show("");
      // DEMO: opens the dashboard. Replace with your real login request later.
      document.getElementById("v-acc").checked = true;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  setupForm("loginForm", "loginEmail", "loginMsg", 1);
  setupForm("signupForm", "signupEmail", "signupMsg", 8);
});
