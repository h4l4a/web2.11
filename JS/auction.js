/* =========================================================
   UniBooks - auction page
   Live lot + every sold book, all from api.js:
   getAuction(), getBook(), getPastAuctions(), placeBid(), subscribeAuctionAlerts()
   ========================================================= */
(() => {
  const live = $("live");
  if (!live) return;

  const JOD = (n) => Number(n).toLocaleString("en-US") + " JOD";
  const day = (d) =>
    new Date(d).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const msg = (el, text, ok) => {
    el.textContent = text;
    el.hidden = !text;
    el.classList.toggle("is-ok", !!ok);
  };

  /* A cover picture; if the file is missing, a drawn cover with the title is shown instead */
  const pic = (src, title, i = 0) =>
    `<img class="pic" src="${esc(src)}" alt="${esc(title)}${i ? ", photo " + (i + 1) : ""}" loading="lazy" data-t="${esc(title)}">`;
  document.addEventListener(
    "error",
    (e) => {
      const im = e.target;
      if (im.tagName !== "IMG" || !im.dataset.t) return;
      const d = document.createElement("div");
      d.className = "acover";
      d.innerHTML = `<span dir="auto">${esc(im.dataset.t)}</span>`;
      im.replaceWith(d);
    },
    true,
  );

  const facts = (b) =>
    [
      ["Author", b.author],
      ["Published", b.year],
      ["Publisher", b.publisher],
      ["Edition", b.edition],
      ["Language", b.language],
      ["Binding", b.binding],
      ["Condition", b.bookCondition],
    ]
      .filter(([, v]) => v)
      .map(([k, v]) => `<dt>${k}</dt><dd dir="auto">${esc(v)}</dd>`)
      .join("");

  /* =========================================================
     Live lot
     ========================================================= */
  let auction = null;
  let book = null;
  let skew = 0;
  let ticker = null;

  function renderNone() {
    clearInterval(ticker);
    live.className = "stage stage--none";
    live.innerHTML = `<div class="stage_in">
      <h2>No live auction right now</h2>
      <p>The next rare book goes up soon. Look through the sold books below while you wait, or ask us to tell you.</p>
      <button class="auction_btn" id="notifyBtn" type="button">Get notified for the next auction</button>
    </div>`;
  }

  function renderLive() {
    live.className = "stage";
    live.innerHTML = `<div class="stage_in">
      <button class="stage_cover" id="liveCover" type="button" aria-label="Photos and details of ${esc(auction.title)}">${pic(auction.cover, auction.title)}</button>
      <div class="stage_info">
        <p class="badge">Live now</p>
        <h2 dir="auto">${esc(auction.title)}</h2>
        <p class="stage_by" dir="auto">${esc(book?.author || "")}</p>
        <p class="stage_story" dir="auto">${esc(book?.description || "")}</p>
        <dl class="facts">${book ? facts(book) : ""}</dl>
        <div class="bidbox">
          <div><span class="lbl">Current bid</span><strong class="big" id="curBid"></strong><span class="stage_count" id="bidCount"></span></div>
          <div><span class="lbl">Ends in</span><div class="timer" id="timer" role="timer"></div></div>
        </div>
        <button class="auction_btn auction_btn--wide" id="bidBtn" type="button">Place a bid</button>
      </div>
    </div>`;
    $("liveCover").addEventListener(
      "click",
      () =>
        book &&
        showLot({
          ...book,
          title: auction.title,
          images: book.images || [auction.cover],
          live: true,
        }),
    );
    paintBid();
    tick();
    clearInterval(ticker);
    ticker = setInterval(tick, 1000);
  }

  function paintBid(bump) {
    $("curBid").textContent = JOD(auction.currentBid);
    $("bidCount").textContent =
      `${auction.bids} bids from ${auction.bidders} bidders`;
    if (bump) {
      $("curBid").classList.remove("is-bumped");
      void $("curBid").offsetWidth;
      $("curBid").classList.add("is-bumped");
    }
  }

  function tick() {
    const left = Math.max(0, Date.parse(auction.endsAt) - (Date.now() + skew));
    const s = Math.floor(left / 1000);
    const u = [
      ["days", Math.floor(s / 86400)],
      ["hours", Math.floor(s / 3600) % 24],
      ["min", Math.floor(s / 60) % 60],
      ["sec", s % 60],
    ];
    $("timer").innerHTML = u
      .map(
        ([l, n]) =>
          `<span>${String(n).padStart(2, "0")}<small>${l}</small></span>`,
      )
      .join("");
    if (!left) {
      $("bidBtn").disabled = true;
      $("bidBtn").textContent = "Auction ended";
      clearInterval(ticker);
      setTimeout(loadLive, 1500); // the server decides what comes next
    }
  }

  async function loadLive() {
    try {
      const a = await getAuction();
      if (!a) {
        auction = null;
        return renderNone();
      }
      skew = Date.parse(a.serverNow) - Date.now();
      const fresh = !auction || auction.id !== a.id;
      const before = auction?.currentBid;
      auction = a;
      if (fresh) {
        book = await getBook(a.bookId).catch(() => null);
        renderLive();
      } else {
        paintBid(a.currentBid !== before);
      }
    } catch (err) {
      console.error(err);
      if (!auction) {
        live.className = "stage stage--none";
        live.innerHTML =
          '<div class="stage_in"><h2>Couldn’t load the auction</h2><p>Please refresh the page.</p></div>';
      }
    }
  }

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
  live.addEventListener("click", async (e) => {
    if (e.target.closest("#notifyBtn")) {
      msg($("notifyMsg"), "");
      if (Session.user) $("notifyEmail").value = Session.user.email;
      return $("notifyModal").showModal();
    }
    if (!e.target.closest("#bidBtn") || !auction) return;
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
      auction.bids = r.bids;
      paintBid(true);
      bidModal.close();
      toast(`Your bid of ${JOD(v)} is placed.`);
      loadLive();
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
        loadLive();
      } else msg(err, "We couldn't place your bid. Please try again.");
    }
    $("bidSubmit").disabled = false;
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
    } catch {
      msg($("notifyMsg"), "Something went wrong. Please try again.");
    }
  });
  document.querySelectorAll(".minimodal").forEach((d) =>
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest(".mini_close")) d.close();
    }),
  );

  /* =========================================================
     Sold before
     ========================================================= */
  let SOLD = [];
  let tag = "All";

  function renderChips() {
    const tags = ["All", ...new Set(SOLD.flatMap((b) => b.tags || []))];
    $("chips").innerHTML = tags
      .map(
        (t) =>
          `<button type="button" data-tag="${esc(t)}" aria-pressed="${t === tag}">${esc(t)}</button>`,
      )
      .join("");
  }

  function renderLots() {
    const sorts = {
      new: (a, b) => Date.parse(b.endedAt) - Date.parse(a.endedAt),
      hi: (a, b) => b.finalBid - a.finalBid,
      lo: (a, b) => a.finalBid - b.finalBid,
      old: (a, b) => a.year - b.year,
    };
    const list = SOLD.filter(
      (b) => tag === "All" || (b.tags || []).includes(tag),
    ).sort(sorts[$("sort").value]);
    $("pastCount").textContent =
      `${list.length} ${list.length === 1 ? "book" : "books"} sold`;
    $("lots").innerHTML = list.length
      ? list
          .map(
            (b) => `
        <button class="lot" type="button" data-id="${esc(b.id)}">
          <span class="lot_pic">${pic(b.cover, b.title)}<span class="lot_tag">Sold</span></span>
          <span class="lot_body">
            <h3 dir="auto">${esc(b.title)}</h3>
            <span class="muted" dir="auto">${esc(b.author)}, ${esc(b.year)}</span>
            <span class="lot_price">${JOD(b.finalBid)}<small>${b.bids} bids · ${b.bidders} bidders · ${day(b.endedAt)}</small></span>
          </span>
        </button>`,
          )
          .join("")
      : '<p class="none">No sold books match this filter.</p>';
  }
  $("chips").addEventListener("click", (e) => {
    if (e.target.dataset.tag) {
      tag = e.target.dataset.tag;
      renderChips();
      renderLots();
    }
  });
  $("sort").addEventListener("change", renderLots);

  /* ---------- Details popup (sold books, and the live one) ---------- */
  function showImg(b, i) {
    $("lmMain").innerHTML = pic(b.images[i], b.title, i);
    [...$("lmThumbs").children].forEach((t, n) =>
      t.setAttribute("aria-current", n === i),
    );
  }
  function showLot(b) {
    b.images = b.images?.length ? b.images : [b.cover];
    $("lmTitle").textContent = b.title;
    $("lmAuthor").textContent = "by " + b.author;
    $("lmSold").hidden = false;
    $("lmSold").textContent = b.live
      ? `Live now · current bid ${JOD(auction.currentBid)}`
      : `Sold for ${JOD(b.finalBid)} on ${day(b.endedAt)}, after ${b.bids} bids from ${JOD(b.startBid)}`;
    $("lmStory").textContent = b.story || b.description || "";
    $("lmFacts").innerHTML = facts(b);
    $("lmThumbs").innerHTML =
      b.images.length > 1
        ? b.images
            .map(
              (src, i) =>
                `<button type="button" aria-label="Photo ${i + 1}">${pic(src, b.title, i)}</button>`,
            )
            .join("")
        : "";
    $("lmThumbs").onclick = (ev) => {
      const t = ev.target.closest("button");
      if (t) showImg(b, [...$("lmThumbs").children].indexOf(t));
    };
    showImg(b, 0);
    $("lotModal").showModal();
  }
  $("lots").addEventListener("click", (e) => {
    const card = e.target.closest(".lot");
    const b = card && SOLD.find((x) => String(x.id) === card.dataset.id);
    if (b) showLot(b);
  });
  $("lotModal").addEventListener("click", (e) => {
    if (e.target === $("lotModal")) $("lotModal").close();
  });

  async function loadSold() {
    try {
      SOLD = await getPastAuctions();
      renderChips();
      renderLots();
    } catch (err) {
      console.error(err);
      $("lots").innerHTML =
        '<p class="none">Couldn’t load the sold books. Please refresh the page.</p>';
    }
  }

  /* ---------- Start ---------- */
  loadLive();
  loadSold();
  setInterval(() => !document.hidden && auction && loadLive(), 20000);
})();
