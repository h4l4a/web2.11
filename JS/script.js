(() => {
  const hero  = document.getElementById('hero');
  const video = document.getElementById('heroVideo');

  /* الثانية الي بدك الكلام يبلش يظهر فيها داخل الفيديو
     (لما الكتاب يخلص تصغير ويبلش يترتب).
     اتركيها null لو بدك يظهر لما الفيديو يخلص كله. */
  const REVEAL_AT = 5.2;

  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    hero.classList.add('is-revealed');
  };

  // لو المستخدم مفعّل تقليل الحركة: ما نشغل الفيديو ونظهر المحتوى مباشرة
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
    reveal();
    return;
  }

  // مراقبة دقيقة لوقت الفيديو أثناء التشغيل
  const watch = () => {
    if (revealed) return;
    if (REVEAL_AT !== null && video.currentTime >= REVEAL_AT) return reveal();
    requestAnimationFrame(watch);
  };
  video.addEventListener('play', () => requestAnimationFrame(watch));

  // احتياطات
  video.addEventListener('ended', reveal);
  video.addEventListener('error', reveal);
  video.querySelectorAll('source').forEach(s => s.addEventListener('error', () => {
    if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) reveal();
  }));
  const p = video.play();
  if (p && p.catch) p.catch(reveal);

  setTimeout(reveal, 15000); // حماية أخيرة
})();