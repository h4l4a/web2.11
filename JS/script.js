(() => {
  const hero  = document.getElementById('hero');
  const video = document.getElementById('heroVideo');

  const REVEAL_AT = 5.2;

  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    hero.classList.add('is-revealed');
    document.querySelector('main').classList.add('pattern-on'); 
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
    reveal();
    return;
  }

  const watch = () => {
    if (revealed) return;
    if (REVEAL_AT !== null && video.currentTime >= REVEAL_AT) return reveal();
    requestAnimationFrame(watch);
  };
  video.addEventListener('play', () => requestAnimationFrame(watch));

  video.addEventListener('ended', reveal);
  video.addEventListener('error', reveal);
  video.querySelectorAll('source').forEach(s => s.addEventListener('error', () => {
    if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) reveal();
  }));
  const p = video.play();
  if (p && p.catch) p.catch(reveal);

  setTimeout(reveal, 15000); 
})();