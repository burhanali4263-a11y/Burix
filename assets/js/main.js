/* Progressive enhancement: content and navigation work without JavaScript. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const closeMenu = () => { nav?.classList.remove('is-open'); menuButton?.setAttribute('aria-expanded', 'false'); };
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
    if (open) nav?.querySelector('a')?.focus();
  });
  nav?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  document.addEventListener('focusin', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);
  const progress = document.querySelector('.scroll-progress');
  let ticking = false;
  const updateProgress = () => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${range > 0 ? Math.min(1, window.scrollY / range) : 0})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); } }, { passive: true });
  window.addEventListener('resize', updateProgress); updateProgress();
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.remove('reveal-pending'); observer.unobserve(entry.target); } });
    }, { threshold: .08 });
    document.querySelectorAll('[data-reveal]').forEach(element => {
      element.classList.add('reveal');
      if (element.getBoundingClientRect().top > window.innerHeight) { element.classList.add('reveal-pending'); observer.observe(element); }
    });
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) { observer.disconnect(); document.querySelectorAll('.reveal-pending').forEach(el => el.classList.remove('reveal-pending')); } });
  }
  document.querySelectorAll('[data-catalog]').forEach(catalog => {
    const buttons = [...catalog.querySelectorAll('.filter-btn[data-filter]')];
    const items = [...catalog.querySelectorAll('.cert-card-item')];
    const search = catalog.querySelector('[data-catalog-search]');
    let filter = '*';
    const update = () => {
      const query = (search?.value || '').trim().toLowerCase();
      let count = 0;
      items.forEach(item => {
        const matches = (filter === '*' || item.matches(filter)) && item.textContent.toLowerCase().includes(query);
        item.hidden = !matches; if (matches) count++;
      });
      buttons.forEach(button => { const active = button.dataset.filter === filter; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
      const result = catalog.querySelector('[data-results-count]');
      if (result) result.textContent = `${count} of ${items.length} ${catalog.dataset.resultLabel || 'projects'}`;
      const empty = catalog.querySelector('[data-empty-state]'); if (empty) empty.hidden = count > 0;
    };
    buttons.forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; update(); }));
    search?.addEventListener('input', update); update();
    catalog.querySelector('[data-catalog-reset]')?.addEventListener('click', () => { filter = '*'; if (search) search.value = ''; update(); search?.focus(); });
  });
  // Preserve existing modal fragment IDs and support direct links from the homepage.
  const openLinkedModal = () => {
    let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const element = id ? document.getElementById(id) : null;
    if (element?.classList.contains('modal') && window.bootstrap) bootstrap.Modal.getOrCreateInstance(element).show();
  };
  if (window.bootstrap) { openLinkedModal(); window.addEventListener('hashchange', openLinkedModal); }
})();
