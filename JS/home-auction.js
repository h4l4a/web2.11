/* =========================================================
   Home page: the navy auction section
   Live auction (countdown, bid) or "past auctions" when none is running.
   Data: getAuction(), getPastAuctions(), placeBid(), subscribeAuctionAlerts()  (api.js)
   ========================================================= */
(() => {
  const live = $("auctionLive");
  const past = $("auctionPast");
  if (!live || !past) return;

  let auction = null;
  let skew = 0; // server clock minus this computer's clock
  let ticker = null;

  const bidText = (n) => Number(n).toFixed(2) + " JOD";
  const msg = (el, text, ok) => {
    el.textContent = text;
    el.hidden = !text;
    el.classList.toggle("is-ok", !!ok);
  };

  /* ---------- Countdown: days:hours, then hours:minutes, then minutes:seconds ---------- */
  function boxes(ms) {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400),
      h = Math.floor(s / 3600) % 24,
      m = Math.floor(s / 60) % 60,
      sec = s % 60;
    const two = (n) => String(n).padStart(2, "0");
    if (d >= 1)
      return [
        [d, "d"],
        [two(h), "h"],
      ];
    if (h >= 1)
      return [
        [two(h), "h"],
        [two(m), "m"],
      ];
    return [
      [two(m), "m"],
      [two(sec), "s"],
    ];
  }
  function tick() {
    if (!auction) return;
    const ms = Date.parse(auction.endsAt) - (Date.now() + skew);
    const [a, b] =
      ms > 0
        ? boxes(ms)
        : [
            ["00", "h"],
            ["00", "m"],
          ];
    $("tA").innerHTML = `${a[0]}<small>${a[1]}</small>`;
    $("tB").innerHTML = `${b[0]}<small>${b[1]}</small>`;
    const over = ms <= 0;
    $("bidBtn").disabled = over;
    $("bidBtn").textContent = over ? "Auction ended" : "Place a bid";
    if (over) load(); // the server decides what comes next
  }

  function paintBid(bump) {
    const el = $("auctionBid");
    el.textContent = bidText(auction.currentBid);
    if (bump) {
      el.classList.remove("is-bumped");
      void el.offsetWidth;
      el.classList.add("is-bumped");
    }
  }

  async function load() {
    try {
      const a = await getAuction();
      const changed = !auction || !a || a.id !== auction.id;
      auction = a;
      if (a) skew = Date.parse(a.serverNow) - Date.now();
      live.hidden = !a;
      past.hidden = !!a;
      if (!a) return clearInterval(ticker);
      $("auctionCover").src = a.cover;
      $("auctionCover").alt = a.title;
      $("auctionBook").setAttribute("aria-label", "View details: " + a.title);
      paintBid(!changed && a.currentBid !== Number($("auctionBid").dataset.v));
      $("auctionBid").dataset.v = a.currentBid;
      clearInterval(ticker);
      tick();
      ticker = setInterval(tick, 1000);
    } catch (err) {
      console.error(err); // keep whatever is on screen
    }
  }

  /* ---------- Book details ---------- */
  $("auctionBook").addEventListener(
    "click",
    () => auction && openBook(auction.bookId),
  );

  /* ---------- Bid ---------- */
  const bidModal = $("bidModal");
  const minBid = () => auction.currentBid + auction.minIncrement;

  function fillBid() {
    $("bidCurrent").textContent = fmt(auction.currentBid);
    $("bidMin").textContent = fmt(minBid());
    $("bidQuick").innerHTML = [0, 5, 10]
      .map(
        (x) =>
          `<button class="mini_chip" type="button" data-amt="${minBid() + x}">${fmt(minBid() + x)}</button>`,
      )
      .join("");
  }

  $("bidBtn").addEventListener("click", async () => {
    if (!auction) return;
    if (
      !(await Session.guard(
        "Sign in to place a bid. Only members can bid on rare books.",
      ))
    )
      return;
    fillBid();
    $("bidAmount").value = "";
    msg($("bidError"), "");
    bidModal.showModal();
    $("bidAmount").focus();
  });
  $("bidQuick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-amt]");
    if (b) $("bidAmount").value = b.dataset.amt;
  });
  $("bidForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("bidError");
    const v = parseFloat(
      toEn($("bidAmount").value)
        .replace(",", ".")
        .replace(/[^\d.]/g, ""),
    );
    if (!(v >= minBid()))
      return msg(err, `Your bid must be at least ${fmt(minBid())} JOD.`);
    $("bidSubmit").disabled = true;
    try {
      const r = await placeBid(auction.id, v);
      auction.currentBid = r.currentBid;
      paintBid(true);
      bidModal.close();
      toast(`Your bid of ${fmt(v)} JOD is placed.`);
      load();
    } catch (er) {
      if (er.code === "LOGIN") {
        bidModal.close();
        Session.set(null);
        openGate("Your session ended. Sign in to place your bid.");
      } else if (er.code === "LOW_BID") {
        auction.currentBid = er.currentBid;
        paintBid(true);
        fillBid();
        msg(
          err,
          `Someone just bid more. The new minimum is ${fmt(minBid())} JOD.`,
        );
      } else if (er.code === "ENDED") {
        bidModal.close();
        load();
      } else {
        msg(err, "We couldn't place your bid. Please try again.");
      }
    }
    $("bidSubmit").disabled = false;
  });

  /* ---------- Notify me ---------- */
  const notifyModal = $("notifyModal");
  $("notifyBtn").addEventListener("click", () => {
    msg($("notifyMsg"), "");
    if (Session.user && !$("notifyEmail").value)
      $("notifyEmail").value = Session.user.email;
    notifyModal.showModal();
  });
  $("notifyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("notifyEmail").value.trim();
    if (!isEmail(email))
      return msg($("notifyMsg"), "Please enter a valid email address.");
    try {
      await subscribeAuctionAlerts(email);
      msg(
        $("notifyMsg"),
        "Done! We'll email you when the next auction goes live.",
        true,
      );
      $("notifyEmail").value = "";
    } catch {
      msg($("notifyMsg"), "Something went wrong. Please try again.");
    }
  });

  /* ---------- Previous auctions popup ---------- */
  const pastModal = $("pastModal");
  const day = (d) =>
    new Date(d).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  $("pastBtn").addEventListener("click", async () => {
    const list = $("pastList");
    pastModal.showModal();
    if (list.dataset.done) return;
    list.innerHTML = '<p class="mini_info">Loading…</p>';
    try {
      const rows = await getPastAuctions();
      list.innerHTML = rows.length
        ? rows
            .map(
              (a) => `
          <div class="past_item">
            <img src="${esc(a.cover)}" alt="" loading="lazy">
            <div class="past_info">
              <h3 dir="auto">${esc(a.title)}</h3>
              <p class="past_date">Ended ${day(a.endedAt)}</p>
              <ul class="past_stats">
                <li><b>${fmt(a.finalBid)} JOD</b><span>Final bid</span></li>
                <li><b>${a.bidders}</b><span>Bidders</span></li>
                <li><b>${a.bids}</b><span>Bids</span></li>
              </ul>
            </div>
          </div>`,
            )
            .join("") +
          '<a class="auction_more past_all" href="auction.html#past">See every sold book</a>'
        : '<p class="mini_info">No past auctions yet.</p>';
      list.dataset.done = "1";
    } catch {
      list.innerHTML =
        '<p class="mini_info">Couldn’t load the past auctions.</p>';
    }
  });

  /* close the small popups from their × button or the dark background */
  document.querySelectorAll(".minimodal").forEach((d) =>
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest(".mini_close")) d.close();
    }),
  );

  /* ---------- Start (and stay fresh) ---------- */
  load();
  setInterval(() => !document.hidden && load(), 20000);
})();
