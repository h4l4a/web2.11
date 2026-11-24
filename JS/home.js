/* Hero: reveal the text once the video reaches REVEAL_AT (seconds) */
(() => {
  const hero = document.getElementById("hero");
  const video = document.getElementById("heroVideo");

  const REVEAL_AT = 5.2;
  let revealed = false;

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    hero.classList.add("is-revealed");
    document.querySelector("main").classList.add("pattern-on");
  };

  const watch = () => {
    if (revealed) return;
    if (video.currentTime >= REVEAL_AT) {
      reveal();
      return;
    }
    requestAnimationFrame(watch);
  };

  video.addEventListener("play", () => {
    requestAnimationFrame(watch);
  });

  video.addEventListener("ended", reveal);
  video.addEventListener("error", reveal);

  video.play().catch(reveal);
  setTimeout(reveal, 15000);
})();

/* Best Sellers: render the book row */
(async () => {
  const grid = $("bestGrid");
  if (!grid) return;

  initBookGrid(grid);
  try {
    renderBooks(grid, await getBestSellers());
  } catch (err) {
    console.error(err);
    grid.innerHTML =
      '<p class="book_empty">Couldn’t load the books. Please refresh the page.</p>';
  }
})();
