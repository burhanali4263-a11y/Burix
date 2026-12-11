/* Progressive enhancement: articles and links remain available without JavaScript. */
(() => {
  'use strict';

  const feed = document.querySelector('[data-journal-feed]');
  if (feed) {
    const cards = Array.from(feed.querySelectorAll('[data-journal-card]'));
    const search = document.querySelector('#journal-search');
    const category = document.querySelector('#journal-category');
    const count = document.querySelector('#journal-count');
    const empty = document.querySelector('#journal-empty');
    const reset = document.querySelector('#journal-reset');
    const params = new URLSearchParams(window.location.search);
    search.value = params.get('q') || '';
    if (Array.from(category.options).some(option => option.value === params.get('category'))) {
      category.value = params.get('category');
    }

    const filter = () => {
      const query = search.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const matches = (!query || card.dataset.search.includes(query)) &&
          (category.value === 'all' || card.dataset.category === category.value);
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      count.textContent = `${visible} ${visible === 1 ? 'article' : 'articles'}${query || category.value !== 'all' ? ' found' : ' in the journal'}`;
      empty.hidden = visible > 0;
      const url = new URL(window.location.href);
      if (query) url.searchParams.set('q', search.value.trim());
      else url.searchParams.delete('q');
      if (category.value !== 'all') url.searchParams.set('category', category.value);
      else url.searchParams.delete('category');
      window.history.replaceState(null, '', url);
    };
    search.addEventListener('input', filter);
    search.closest('form').addEventListener('submit', event => event.preventDefault());
    category.addEventListener('change', filter);
    reset.addEventListener('click', () => {
      search.value = '';
      category.value = 'all';
      filter();
      search.focus();
    });
    filter();

    // Preserve inbound links using the original article modal IDs.
    const resolveLegacyArticle = () => {
      const legacyId = window.location.hash.slice(1);
      if (!/^blogModal[1-8]$/.test(legacyId)) return;
      const articleLink = document.getElementById(legacyId)?.querySelector('a');
      if (articleLink) window.location.replace(articleLink.href);
    };
    resolveLegacyArticle();
    window.addEventListener('hashchange', resolveLegacyArticle);
  }

  const copyButton = document.querySelector('[data-copy-article]');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const status = document.querySelector('#article-copy-status');
      const url = document.querySelector('link[rel="canonical"]').href;
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = 'Article link copied to your clipboard.';
      } catch {
        status.textContent = `Copy this article link: ${url}`;
      }
    });
  }
})();
