/* Original Icons8 WebM with a lightweight mobile MP4 and automatic inline playback. */
(() => {
  'use strict';
  const figure = document.querySelector('[data-hero-animation]');
  if (!figure) return;
  const video = figure.querySelector('[data-animation-video]');
  const poster = figure.querySelector('[data-animation-poster]');
  if (!video || !poster) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const preferMobile = matchMedia('(pointer: coarse)').matches || Boolean(navigator.connection?.saveData);
  const preferredType = preferMobile ? 'video/mp4' : 'video/webm';
  const sources = [...video.querySelectorAll('source[data-src]')]
    .filter(source => video.canPlayType(source.type))
    .sort((a, b) => Number(b.type === preferredType) - Number(a.type === preferredType));
  if (!sources.length) return;

  let sourceIndex = 0;
  let loaded = false;
  let failed = false;
  let playAttempt = 0;
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.controls = false;

  const inView = () => {
    const bounds = figure.getBoundingClientRect();
    return bounds.bottom > 0 && bounds.top < innerHeight && bounds.width > 0 && bounds.height > 0;
  };
  const shouldPlay = () => !reducedMotion.matches && !document.hidden && inView();
  const showPoster = () => { video.hidden = true; poster.hidden = false; };

  const tryNextSource = () => {
    if (!loaded || failed) return;
    playAttempt++;
    video.pause();
    sources[sourceIndex].removeAttribute('src');
    loaded = false;
    sourceIndex++;
    showPoster();
    if (sourceIndex >= sources.length) { failed = true; return; }
    updatePlayback();
  };

  const updatePlayback = () => {
    const attempt = ++playAttempt;
    if (failed) return;
    if (!shouldPlay()) {
      video.pause();
      if (reducedMotion.matches) showPoster();
      return;
    }
    // Render before load/play: hidden media can fail mobile visibility checks.
    // The poster stays above the video until a moving frame is ready.
    video.hidden = false;
    if (!loaded) {
      sources[sourceIndex].src = sources[sourceIndex].dataset.src;
      loaded = true;
      video.load();
    }
    video.play().catch(error => {
      if (attempt !== playAttempt || error.name === 'AbortError') return;
      if (error.name === 'NotSupportedError') { tryNextSource(); return; }
      showPoster();
    });
  };

  video.addEventListener('playing', () => {
    if (!shouldPlay()) { video.pause(); return; }
    video.hidden = false;
    poster.hidden = true;
  });
  video.addEventListener('error', () => { if (video.error) tryNextSource(); });
  sources.forEach(source => source.addEventListener('error', () => {
    if (source === sources[sourceIndex] && source.hasAttribute('src')) tryNextSource();
  }));

  // Retry from a real gesture if Android rejects autoplay, without adding controls.
  const retryOnInteraction = () => { if (video.paused) updatePlayback(); };
  document.addEventListener('touchend', retryOnInteraction, { passive: true });
  document.addEventListener('click', retryOnInteraction, { passive: true });
  document.addEventListener('keydown', retryOnInteraction);
  reducedMotion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  window.addEventListener('pageshow', updatePlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(updatePlayback, { threshold: 0.01 }).observe(figure);
  } else {
    window.addEventListener('scroll', updatePlayback, { passive: true });
  }
  updatePlayback();
})();
