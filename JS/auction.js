/* UniBooks - auction page
   Sample data below: replace LIVE and SOLD with your API. Photos go in ../assets/image/auction/lots/
   (name them as in the "img" lists). If a photo is missing, a drawn cover is shown instead. */
(() => {
  const $ = (s) => document.querySelector(s);
  const IMG = "../assets/image/auction/lots/";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const JOD = (n) => n.toLocaleString("en-US") + " JOD";
  const day = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  // Set LIVE = null when no auction is running
  const LIVE = {
    t: "The Cartographer's Daughter", a: "Salma Nabulsi", year: 1931, pub: "Dar al-Hikma, Amman", ed: "First edition, signed",
    lang: "Arabic", bind: "Cloth, gilt spine", cond: "Very good", c: "#a97b1c", img: ["cartographer-1", "cartographer-2"],
    story: "A signed first printing of a long-lost travel novel, with its original dust jacket and a hand-drawn map folded into the back.",
    bid: 340, bids: 12, step: 10, endsAt: Date.now() + ((2 * 24 + 5) * 60 + 12) * 60000, // demo: ends in about 2 days
  };
  const SOLD = [
    { id: 1, t: "Chronicles of the Desert Road", a: "Hamza Qasem", year: 1923, pub: "Matba'at al-Nahda", ed: "First edition", lang: "Arabic", bind: "Half leather", cond: "Good", tags: ["First edition"], start: 150, sold: 1250, bids: 21, date: "2026-10-18", c: "#8f6bd6", img: ["desert-1", "desert-2"], story: "Travel notes from the old caravan routes, with fold-out maps and a collector's bookplate on the front pastedown." },
    { id: 2, t: "Songs of the Olive Grove", a: "Nadia Farouk", year: 1948, pub: "Beirut Press", ed: "Signed copy", lang: "Arabic", bind: "Cloth", cond: "Very good", tags: ["Signed"], start: 90, sold: 620, bids: 14, date: "2026-09-27", c: "#4e9a6b", img: ["olive-1"], story: "Poems signed by the author at a 1950 reading, kept in a private library for over seventy years." },
    { id: 3, t: "A Garden of Illuminated Tales", a: "Various", year: 1894, pub: "Cairo Illustrated", ed: "Illustrated edition", lang: "Arabic and English", bind: "Full leather, gilt edges", cond: "Fine", tags: ["Illustrated", "First edition"], start: 400, sold: 3100, bids: 33, date: "2026-09-02", c: "#c9453b", img: ["garden-1", "garden-2", "garden-3"], story: "Forty hand-colored plates, with all tissue guards in place. The binding was restored once, in the 1960s." },
    { id: 4, t: "Letters Home from Petra", a: "Eleanor Whitby", year: 1912, pub: "Private printing", ed: "Limited, no. 41 of 100", lang: "English", bind: "Vellum", cond: "Good", tags: ["Manuscript"], start: 200, sold: 940, bids: 17, date: "2026-08-14", c: "#d19a1f", img: ["petra-1", "petra-2"], story: "A limited run of a traveler's letters, with two original pencil sketches tipped in." },
    { id: 5, t: "The Almanac of Stars", a: "Idris Mansour", year: 1887, pub: "Damascus Scientific Society", ed: "First edition", lang: "Arabic", bind: "Marbled boards", cond: "Fair", tags: ["First edition"], start: 120, sold: 510, bids: 9, date: "2026-07-21", c: "#2f89c9", img: ["almanac-1"], story: "A rare astronomical almanac with star charts, foxed throughout but complete." },
    { id: 6, t: "Tales for the Winter Hearth", a: "Layla Barakat", year: 1956, pub: "Nile Children's Books", ed: "Illustrated edition", lang: "Arabic", bind: "Pictorial boards", cond: "Very good", tags: ["Illustrated"], start: 60, sold: 380, bids: 11, date: "2026-06-30", c: "#c46fc0", img: ["winter-1", "winter-2"], story: "A children's classic with its color illustrations unfaded and the original dust jacket." },
  ];

  /* ---------- Pictures ---------- */
  const pic = (b, i, alt) => `<img class="pic" src="${IMG + b.img[i || 0]}.jpg" alt="${esc(alt || b.t + ", photo " + ((i || 0) + 1))}" loading="lazy" data-c="${b.c}" data-t="${esc(b.t)}">`;
  document.addEventListener("error", (e) => {
    const im = e.target;
    if (im.tagName !== "IMG" || !im.dataset.t) return;
    const d = document.createElement("div");
    d.className = "acover"; d.style.setProperty("--c", im.dataset.c); d.innerHTML = `<span>${im.dataset.t}</span>`;
    im.replaceWith(d);
  }, true);

  const facts = (b) => [["Author", b.a], ["Published", b.year], ["Publisher", b.pub], ["Edition", b.ed], ["Language", b.lang], ["Binding", b.bind], ["Condition", b.cond]]
    .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");

  function toast(text) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = text; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Live lot ---------- */
  function renderLive() {
    const el = $("#live");
    if (!LIVE) {
      el.className = "live live--none";
      el.innerHTML = `<h2>No live auction right now</h2><p>The next rare book goes up soon. Look through past sales below while you wait.</p>`;
      return;
    }
    el.innerHTML = `<div class="live_case">${pic(LIVE, 0)}</div>
      <div class="live_info">
        <p class="badge">Live now</p>
        <h2>${esc(LIVE.t)}</h2><p class="muted">by ${esc(LIVE.a)}</p>
        <p>${esc(LIVE.story)}</p>
        <dl class="facts">${facts(LIVE)}</dl>
        <div class="bidbox">
          <div><span class="lbl">Current bid</span><strong class="big" id="curBid"></strong><span class="muted" id="bidCount"></span></div>
          <div><span class="lbl">Ends in</span><div class="timer" id="timer" role="timer"></div></div>
        </div>
        <button class="btn_main" id="bidBtn" type="button">Place a bid</button>
      </div>`;
    paintBid(); tick(); setInterval(tick, 1000);
    $("#bidBtn").onclick = openBid;
  }
  const paintBid = () => { $("#curBid").textContent = JOD(LIVE.bid); $("#bidCount").textContent = LIVE.bids + " bids"; };
  function tick() {
    const left = Math.max(0, LIVE.endsAt - Date.now()), s = Math.floor(left / 1000);
    const u = [["days", Math.floor(s / 86400)], ["hours", Math.floor(s / 3600) % 24], ["min", Math.floor(s / 60) % 60], ["sec", s % 60]];
    $("#timer").innerHTML = u.map(([l, n]) => `<span>${String(n).padStart(2, "0")}<small>${l}</small></span>`).join("");
    if (!left) { $("#bidBtn").disabled = true; $("#bidBtn").textContent = "Auction ended"; }
  }

  /* ---------- Bidding (demo: no server) ---------- */
  const getUser = () => { try { return JSON.parse(localStorage.getItem("ub_user") || sessionStorage.getItem("ub_user")); } catch (e) { return null; } };
  const min = () => LIVE.bid + LIVE.step;
  function openBid() {
    $("#bidCur").textContent = JOD(LIVE.bid); $("#bidMin").textContent = JOD(min());
    $("#bidQuick").innerHTML = [min(), min() + 15, min() + 40].map((n) => `<button type="button" data-amt="${n}">${n}</button>`).join("");
    $("#bidAmt").value = ""; $("#bidMsg").textContent = "";
    $("#bidModal").showModal();
  }
  $("#bidQuick").onclick = (e) => { if (e.target.dataset.amt) $("#bidAmt").value = e.target.dataset.amt; };
  $("#bidForm").onsubmit = (e) => {
    e.preventDefault();
    const m = $("#bidMsg"), v = parseFloat($("#bidAmt").value.replace(/[^\d.]/g, ""));
    if (!getUser()) { m.innerHTML = `<a href="account.html">Log in</a> to place a bid.`; return; }
    if (!(v >= min())) { m.textContent = "Your bid must be at least " + JOD(min()) + "."; return; }
    LIVE.bid = v; LIVE.bids++; paintBid(); // TODO: send the bid to your API
    $("#bidModal").close(); toast("Your bid of " + JOD(v) + " is placed");
  };

  /* ---------- Sold gallery ---------- */
  let tag = "All";
  const tags = ["All", ...new Set(SOLD.flatMap((b) => b.tags))];
  function renderChips() {
    $("#chips").innerHTML = tags.map((t) => `<button type="button" data-tag="${t}" aria-pressed="${t === tag}">${t}</button>`).join("");
  }
  function renderLots() {
    const sorts = { new: (a, b) => b.date.localeCompare(a.date), hi: (a, b) => b.sold - a.sold, lo: (a, b) => a.sold - b.sold, old: (a, b) => a.year - b.year };
    const list = SOLD.filter((b) => tag === "All" || b.tags.includes(tag)).sort(sorts[$("#sort").value]);
    $("#pastCount").textContent = list.length + (list.length === 1 ? " book" : " books") + " sold";
    $("#lots").innerHTML = list.length ? list.map((b) => `<button class="lot" type="button" data-id="${b.id}"><div class="lot_pic">${pic(b, 0)}<span class="lot_tag">Sold</span></div><div class="lot_body"><h3>${esc(b.t)}</h3><p class="muted">${esc(b.a)}, ${b.year}</p><p class="lot_price">${JOD(b.sold)}<small>Sold on ${day(b.date)}</small></p></div></button>`).join("") : `<p class="none">No sold books match this filter.</p>`;
  }
  $("#chips").onclick = (e) => { if (e.target.dataset.tag) { tag = e.target.dataset.tag; renderChips(); renderLots(); } };
  $("#sort").onchange = renderLots;

  /* ---------- Book details ---------- */
  function showImg(b, i) {
    $("#lmMain").innerHTML = pic(b, i);
    [...$("#lmThumbs").children].forEach((t, n) => t.setAttribute("aria-current", n === i));
  }
  $("#lots").onclick = (e) => {
    const card = e.target.closest(".lot"); if (!card) return;
    const b = SOLD.find((x) => x.id === +card.dataset.id);
    $("#lmTitle").textContent = b.t; $("#lmAuthor").textContent = "by " + b.a;
    $("#lmSold").textContent = `Sold for ${JOD(b.sold)} on ${day(b.date)}, after ${b.bids} bids from ${JOD(b.start)}`;
    $("#lmStory").textContent = b.story; $("#lmFacts").innerHTML = facts(b);
    $("#lmThumbs").innerHTML = b.img.length > 1 ? b.img.map((_, i) => `<button type="button" aria-label="Photo ${i + 1}">${pic(b, i)}</button>`).join("") : "";
    $("#lmThumbs").onclick = (ev) => { const t = ev.target.closest("button"); if (t) showImg(b, [...$("#lmThumbs").children].indexOf(t)); };
    showImg(b, 0); $("#lotModal").showModal();
  };

  /* ---------- Close dialogs ---------- */
  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  });

  renderLive(); renderChips(); renderLots();
})();