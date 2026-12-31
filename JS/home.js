/* Hero: the text appears a moment after the picture (there is no intro video anymore) */
(() => {
  const hero = document.getElementById("hero");
  if (!hero) return;

  const REVEAL_DELAY = 450; // ms after the page is ready
  setTimeout(() => {
    hero.classList.add("is-revealed");
    document.querySelector("main").classList.add("pattern-on");
  }, REVEAL_DELAY);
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

/* =========================================================
   New releases popup
   ========================================================= */
(() => {
  const ribbon = $("newRibbon");
  const modal = $("newModal");
  const grid = $("newGrid");
  if (!ribbon || !modal || !grid) return;

  initBookGrid(grid);
  let loaded = grid.children.length > 0; // PHP may have printed the books

  ribbon.addEventListener("click", async () => {
    modal.showModal();
    if (loaded) return;
    try {
      renderBooks(grid, await getNewReleases());
      loaded = true;
    } catch (err) {
      console.error(err);
      grid.innerHTML =
        '<p class="book_empty">Couldn’t load the new releases.</p>';
    }
  });

  /* Close: click the backdrop or the ribbon on the popup */
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".new_ribbon--close"))
      modal.close();
  });
})();
