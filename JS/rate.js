/* =========================================================
   Rate Uni Books  (load on every page, after promo.js)
   The rating is for the WHOLE STORE, not for a book, and only customers who received an order can leave one.

   - after an order is delivered the customer gets a small "How was your experience?" card on any page
   - the same dialog opens from the footer and from a delivered order ([data-rate] on any element)
   - the footer shows the average rating (approved reviews only)
   api.js: getMyReview(), sendReview(), getReviewSummary()
   ========================================================= */
(() => {
  const STARS = (n) =>
    "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
  const snoozeKey = () => Session.key("rate_snooze");
  const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

  let mine = null; // { canReview, review } for the signed-in user
  const loadMine = async () => {
    mine = Session.user ? await getMyReview().catch(() => null) : null;
    return mine;
  };

  /* ---------- The dialog ---------- */
  let rating = 0;
  function dialog() {
    let d = $("rateDialog");
    if (d) return d;
    d = document.createElement("dialog");
    d.className = "rate";
    d.id = "rateDialog";
    d.setAttribute("aria-labelledby", "rateTitle");
    d.innerHTML = `
      <button class="rate__x" type="button" aria-label="Close" data-close>×</button>
      <div class="rate__body" id="rateBody"></div>`;
    d.addEventListener("click", (e) => e.target === d && d.close());
    document.body.append(d);
    return d;
  }

  const paintStars = (n) =>
    document.querySelectorAll("#rateStars button").forEach((b, i) => {
      b.classList.toggle("on", i < n);
      b.setAttribute("aria-checked", i + 1 === rating);
    });

  function show(html) {
    $("rateBody").innerHTML = html;
  }

  async function openRate() {
    await Session.ready;
    if (
      !Session.requireLogin(
        "Sign in to rate Uni Books. Reviews come from customers who received an order.",
      )
    )
      return;
    const d = dialog();
    show('<p class="rate__note">Loading…</p>');
    if (!d.open) d.showModal();
    await loadMine();

    if (!mine?.canReview) {
      return show(`<h2 id="rateTitle">Rate Uni Books</h2>
        <p class="rate__note">Reviews are open to customers who have received an order. Once your first order arrives, you can tell us how we did.</p>
        <button class="rate__btn" type="button" data-close>Got it</button>`);
    }

    const old = mine.review;
    rating = old?.rating || 0;
    show(`<h2 id="rateTitle">How was your experience?</h2>
      <p class="rate__note">Rate <b>Uni Books</b> as a whole: ordering, packing, delivery, service. It is not a rating of one book.</p>
      <div class="rate__stars" id="rateStars" role="radiogroup" aria-label="Your rating">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" aria-label="${n} star${n > 1 ? "s" : ""}" data-n="${n}">★</button>`).join("")}
      </div>
      <p class="rate__word" id="rateWord" aria-live="polite"></p>
      <label class="rate__field">Tell us more (optional)
        <textarea id="rateText" maxlength="400" rows="4" placeholder="What did you like? What could be better?"></textarea></label>
      <p class="rate__msg" id="rateMsg" role="alert"></p>
      <button class="rate__btn" id="rateSend" type="button">${old ? "Update my review" : "Send my review"}</button>
      ${old ? `<p class="rate__hint">${old.isApproved ? "Your review is live." : "Your review is waiting for our approval."} Sending again replaces it.</p>` : ""}`);
    $("rateText").value = old?.text || "";
    paintStars(rating);
    $("rateWord").textContent = WORDS[rating];

    const stars = $("rateStars");
    stars.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      rating = +b.dataset.n;
      paintStars(rating);
      $("rateWord").textContent = WORDS[rating];
    };
    stars.onmouseover = (e) =>
      e.target.closest("button") &&
      paintStars(+e.target.closest("button").dataset.n);
    stars.onmouseleave = () => paintStars(rating);
    stars.onkeydown = (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      rating = Math.max(
        1,
        Math.min(5, (rating || 0) + (e.key === "ArrowRight" ? 1 : -1)),
      );
      paintStars(rating);
      $("rateWord").textContent = WORDS[rating];
      stars.children[rating - 1].focus();
    };

    $("rateSend").onclick = async () => {
      const msg = $("rateMsg");
      if (!rating)
        return (msg.textContent = "Please choose a rating from 1 to 5 stars.");
      msg.textContent = "";
      $("rateSend").disabled = true;
      try {
        await sendReview({ rating, text: $("rateText").value.trim() });
        localStorage.removeItem(snoozeKey());
        mine = {
          canReview: true,
          review: {
            rating,
            text: $("rateText").value.trim(),
            isApproved: false,
          },
        };
        hideBar();
        show(`<h2 id="rateTitle">Thank you!</h2>
          <p class="rate__stars rate__stars--done" aria-label="${rating} out of 5">${STARS(rating)}</p>
          <p class="rate__note">Your review will appear on the site once we approve it.</p>
          <button class="rate__btn" type="button" data-close>Close</button>`);
      } catch (err) {
        msg.textContent =
          {
            LOGIN: "Your session ended. Please sign in again.",
            NOT_ELIGIBLE:
              "Reviews are open to customers who received an order.",
            RATING: "Please choose a rating from 1 to 5 stars.",
          }[err.code] || "We couldn't send your review. Please try again.";
        $("rateSend").disabled = false;
      }
    };
  }
  window.openRate = openRate;

  /* ---------- The card that appears after an order is delivered ---------- */
  function hideBar() {
    $("rateBar")?.classList.remove("show");
  }
  async function maybePrompt() {
    await Session.ready;
    if (!Session.user) return;
    await loadMine();
    if (!mine?.canReview || mine.review) return; // not eligible, or already rated
    if (Date.now() < +(localStorage.getItem(snoozeKey()) || 0)) return; // "Later" was pressed recently
    let bar = $("rateBar");
    if (!bar) {
      bar = document.createElement("aside");
      bar.id = "rateBar";
      bar.className = "ratebar";
      bar.setAttribute("aria-label", "Rate Uni Books");
      bar.innerHTML = `<button class="ratebar__x" type="button" aria-label="Not now" data-later>×</button>
        <p><b>Your order has arrived.</b> How was your experience with Uni Books?</p>
        <div class="ratebar__stars" aria-hidden="true">★★★★★</div>
        <div class="ratebar__row"><button type="button" class="ratebar__go" data-rate>Rate us</button><button type="button" class="ratebar__later" data-later>Later</button></div>`;
      document.body.append(bar);
    }
    setTimeout(() => bar.classList.add("show"), 2500);
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-rate]")) {
      hideBar();
      openRate();
    }
    if (e.target.closest("[data-later]")) {
      localStorage.setItem(snoozeKey(), Date.now() + 7 * 864e5); // ask again in a week
      hideBar();
    }
  });

  /* ---------- Footer: the average rating ---------- */
  async function footer() {
    const box = $("footRating");
    if (!box) return;
    try {
      const s = await getReviewSummary();
      if (!s || !s.count) return (box.hidden = true);
      $("footStars").textContent = STARS(s.average);
      $("footAvg").textContent = Number(s.average).toFixed(1);
      $("footCount").textContent =
        `from ${s.count} review${s.count > 1 ? "s" : ""}`;
      box.hidden = false;
    } catch {
      box.hidden = true;
    }
  }

  window.addEventListener("ub:layout", footer);
  if (window.UB_LAYOUT_READY) footer();
  window.addEventListener("ub:session", () => {
    mine = null;
    maybePrompt();
  });
  maybePrompt();
})();
