(() => {
  'use strict';

  const root = document.documentElement;
  const language = document.getElementById('lang-toggle');
  const menu = document.getElementById('nav');
  const menuButton = document.getElementById('nav-toggle');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  }
  menuButton.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    setMenu(open);
    if (open) menu.querySelector('a').focus({preventScroll: true});
  });
  document.addEventListener('click', event => {
    if (!menuButton.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && event.relatedTarget !== menuButton && !menu.contains(event.relatedTarget)) setMenu(false);
  });

  const publications = document.getElementById('publications');
  const filters = publications.querySelectorAll('[data-filter]');
  const entries = publications.querySelectorAll('.pub');
  const years = publications.querySelectorAll('.yr');
  const showAll = document.getElementById('all-pubs');
  const metricButton = document.getElementById('metric-toggle');
  const count = document.getElementById('pub-count');
  const selector = document.getElementById('pub-select');

  // The narrow layout uses the same choices in a native menu.
  function translateOptions() {
    const active = selector.value || 'recent';
    selector.replaceChildren();
    filters.forEach(button => {
      const label = button.querySelector('.t-' + root.dataset.lang).textContent;
      selector.add(new Option(label, button.dataset.filter));
    });
    selector.value = active;
  }
  translateOptions();
  selector.addEventListener('change', () => filterBy(selector.value));

  function filterBy(key) {
    selector.value = key;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === key)));
    let n = 0;
    entries.forEach((item, index) => {
      const { first, kind, ns } = item.dataset;
      const visible = key === 'all' ||
        (key === 'recent' && index < 6) ||
        (key === 'first' && first === '1') ||
        (key === 'co' && first === '0' && kind === 'jour') ||
        (key === 'ns' && ns === '1') ||
        (key === 'pre' && kind === 'pre');
      item.hidden = !visible;
      if (visible) n++;
    });
    years.forEach(group => { group.hidden = !group.querySelector('.pub:not([hidden])'); });
    count.textContent = root.dataset.lang === 'zh' ? n + ' 条记录' : n + ' entries';
    showAll.hidden = key !== 'recent';
  }
  filters.forEach(button => button.addEventListener('click', () => filterBy(button.dataset.filter)));
  showAll.addEventListener('click', () => {
    const next = publications.querySelector('.pub[hidden] a');
    filterBy('all');
    if (next) next.focus({preventScroll: true});
  });
  metricButton.addEventListener('click', () => {
    const active = publications.classList.toggle('show-metrics');
    metricButton.setAttribute('aria-pressed', String(active));
  });
  filterBy('recent');

  // Keep shared links visible even after changing filters or closing a disclosure.
  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (target.closest('.pub[hidden]')) filterBy('all');
    const details = target.closest('details');
    if (details) details.open = true;
  }
  revealTarget();
  window.addEventListener('hashchange', revealTarget);

  language.setAttribute('aria-pressed', String(root.dataset.lang === 'zh'));
  language.addEventListener('click', () => {
    const zh = root.dataset.lang !== 'zh';
    root.dataset.lang = zh ? 'zh' : 'en';
    root.lang = zh ? 'zh-CN' : 'en';
    language.setAttribute('aria-pressed', String(zh));
    translateOptions();
    filterBy(selector.value);
    try { localStorage.setItem('lang', root.dataset.lang); } catch {}
  });

  document.querySelectorAll('.copy').forEach(button => {
    const source = document.getElementById(button.dataset.select);
    let timer;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        button.classList.add('ok');
        clearTimeout(timer);
        timer = setTimeout(() => button.classList.remove('ok'), 2000);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  });
})();
