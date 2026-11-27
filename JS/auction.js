/* =========================================================
   Auction section
   Two states: a live auction (timer + bids) or "past auctions"
   ========================================================= */
(() => {
  const root = $("auction");
  if (!root) return;

  const past = $("auctionPast");
  const live = $("auctionLive");
  const bidModal = $("bidModal");
  const notifyModal = $("notifyModal");

  let auction = null; // the live auction, or null when there is none
  let offset = 0; // server time - browser time (ms): a wrong PC clock can't change the timer
  let ticker = null;

  const two = (n) => String(n).padStart(2, "0");
  const minNext = () => auction.currentBid + auction.minIncrement;

  /* ---------- Render ---------- */
  function renderBid(bump) {
    const el = $("auctionBid");
    el.textContent = `${fmt(auction.currentBid)} JOD`;
    if (bump) {
      el.classList.remove("is-bumped");
      void el.offsetWidth; // restart the animation
      el.classList.add("is-bumped");
    }
  }

  /* Returns false once the time is up */
  function tick() {
    const left = Math.max(0, Date.parse(auction.endsAt) - (Date.now() + offset));
    const s = Math.floor(left / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    /* 1 hour or more: 01h : 42m  |  under an hour: 42m : 10s */
    const [a, b] = h > 0 ? [`${two(h)}h`, `${two(m)}m`] : [`${two(m)}m`, `${two(s % 60)}s`];
    $("tA").textContent = a;
    $("tB").textContent = b;
    if (left > 0) return true;

    const btn = $("bidBtn");
    btn.disabled = true;
    btn.textContent = "Auction ended";
    setTimeout(load, 15000); // ask the server what happens next (winner, next auction...)
    return false;
  }

  async function load() {
    clearInterval(ticker);
    try {
      auction = await getAuction();
    } catch (err) {
      console.error(err);
      auction = null; // if the server can't be reached we show the past-auctions state
    }

    if (!auction) {
      live.hidden = true;
      past.hidden = false;
      return;
    }

    offset = Date.parse(auction.serverNow) - Date.now();
    $("auctionCover").src = auction.cover;
    $("auctionCover").alt = auction.title;
    renderBid(false);

    const btn = $("bidBtn");
    btn.disabled = false;
    btn.textContent = "Place a bid";

    past.hidden = true;
    live.hidden = false;
    if (tick()) ticker = setInterval(() => !tick() && clearInterval(ticker), 1000);
  }

  /* Pick up bids from other people (real-time later: SSE / WebSocket) */
  setInterval(async () => {
    if (document.hidden || !auction) return;
    try {
      const fresh = await getAuction();
      if (!fresh || fresh.id !== auction.id) return load();
      auction.endsAt = fresh.endsAt;
      if (fresh.currentBid !== auction.currentBid) {
        auction.currentBid = fresh.currentBid;
        renderBid(true);
      }
    } catch {}
  }, 15000);

  /* ---------- Book details ---------- */
  $("auctionBook").addEventListener("click", () => auction && openBook(auction.bookId));

  /* ---------- Bid dialog ---------- */
  const bidInput = $("bidAmount");
  const bidError = $("bidError");
  const BID_ERRORS = {
    LOGIN: "Please log in to place a bid.",
    LOW_BID: "Someone placed a higher bid. Please bid again.",
    ENDED: "This auction has ended.",
  };

  const showBidError = (text) => {
    bidError.textContent = text;
    bidError.hidden = false;
  };

  function fillBidDialog() {
    $("bidCurrent").textContent = fmt(auction.currentBid);
    $("bidMin").textContent = fmt(minNext());
    bidInput.value = fmt(minNext());
    /* quick amounts: the minimum, and a few steps above it */
    $("bidQuick").replaceChildren(
      ...[0, 5, 10].map((k) => {
        const amount = minNext() + k * auction.minIncrement;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "mini_chip";
        chip.textContent = `${fmt(amount)} JOD`;
        chip.addEventListener("click", () => (bidInput.value = fmt(amount)));
        return chip;
      }),
    );
  }

  $("bidBtn").addEventListener("click", () => {
    if (!auction) return;
    bidError.hidden = true;
    fillBidDialog();
    bidModal.showModal();
  });

  /* digits (English or Arabic) and one decimal separator only */
  bidInput.addEventListener("input", () => {
    bidInput.value = toEn(bidInput.value).replace(/[^\d.,]/g, "");
  });

  $("bidForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const amount = Number(toEn(bidInput.value).replace(",", "."));
    if (!Number.isFinite(amount) || amount < minNext()) {
      return showBidError(`Your bid must be at least ${fmt(minNext())} JOD.`);
    }

    const btn = $("bidSubmit");
    btn.disabled = true;
    try {
      const res = await placeBid(auction.id, amount);
      auction.currentBid = res.currentBid;
      renderBid(true);
      bidModal.close();
    } catch (err) {
      if (err.currentBid != null) { // somebody outbid us: show the new price
        auction.currentBid = err.currentBid;
        renderBid(true);
        fillBidDialog();
      }
      showBidError(BID_ERRORS[err.code] || "Couldn’t place your bid. Please try again.");
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Notify dialog (no live auction) ---------- */
  const notifyEmail = $("notifyEmail");
  const notifyMsg = $("notifyMsg");
  const setNotifyMsg = (text, ok) => {
    notifyMsg.textContent = text;
    notifyMsg.classList.toggle("is-ok", ok);
    notifyMsg.hidden = false;
  };

  $("notifyBtn").addEventListener("click", () => {
    notifyMsg.hidden = true;
    notifyModal.showModal();
  });

  $("notifyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!notifyEmail.value.trim() || !notifyEmail.validity.valid) {
      return setNotifyMsg("Please enter a valid email address.", false);
    }
    try {
      await subscribeAuctionAlerts(notifyEmail.value.trim());
      setNotifyMsg("You’re on the list! We’ll email you when the next auction starts.", true);
      notifyEmail.value = "";
      setTimeout(() => notifyModal.close(), 1800);
    } catch (err) {
      console.error(err);
      setNotifyMsg("Something went wrong. Please try again.", false);
    }
  });

  /* ---------- Close the small dialogs: backdrop or X ---------- */
  document.querySelectorAll(".minimodal").forEach((m) =>
    m.addEventListener("click", (e) => {
      if (e.target === m || e.target.closest(".mini_close")) m.close();
    }),
  );


   /* ---------- Past auctions popup ---------- */
  const pastModal = $("pastModal");
  const pastList = $("pastList");

  if (pastModal && pastList) {
    const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const when = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

    async function openPast(e) {
      e?.preventDefault(); // stops the link from leaving the page
      pastList.innerHTML = '<p class="past_empty">Loading…</p>';
      pastModal.showModal();
      try {
        const items = await getPastAuctions();
        pastList.innerHTML = items.length
          ? items.map((a) => `
            <article class="past_item">
              <img src="${esc(a.cover)}" alt="" onerror="this.remove()">
              <div class="past_info">
                <h3 dir="auto">${esc(a.title)}</h3>
                <p class="past_date">Ended ${when(a.endedAt)}</p>
                <ul class="past_stats">
                  <li><b>${fmt(a.finalBid)} JOD</b><span>Winning bid</span></li>
                  <li><b>${a.bidders}</b><span>People bid</span></li>
                  <li><b>${a.bids}</b><span>Total bids</span></li>
                </ul>
              </div>
            </article>`).join("")
          : '<p class="past_empty">No past auctions yet.</p>';
      } catch (err) {
        console.error(err);
        pastList.innerHTML = '<p class="past_empty">Couldn’t load past auctions. Please try again.</p>';
      }
    }

    // the small button (live auction) and the link (no live auction) open the same popup
    $("pastBtn")?.addEventListener("click", openPast);
    $("pastLink")?.addEventListener("click", openPast);
  }

  load();
})();