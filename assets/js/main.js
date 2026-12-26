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
    labelMotion();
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

  // The miniature globe doubles as the motion control for the whole page.
  const motion = document.getElementById('motion');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const earth = document.getElementById('earth');
  const ctx = earth.getContext('2d');
  let running = !preference.matches;
  let visible = true;
  let clock = 0;
  let timer;
  let drawEarth;

  // The companion follows the real cursor without intercepting clicks or selection.
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)');
  const effects = document.createElement('div');
  const companion = document.createElement('span');
  effects.className = 'pointer-fx';
  effects.setAttribute('aria-hidden', 'true');
  companion.className = 'companion';
  effects.append(companion);
  let settle, inspect;

  function hideCompanion() {
    clearTimeout(settle);
    clearTimeout(inspect);
    companion.className = 'companion';
    effects.remove();
    effects.replaceChildren(companion);
  }

  function followPointer(event) {
    if (!running || !mouse.matches) return;
    if (event.pointerType !== 'mouse' || event.buttons) {
      if (effects.isConnected) hideCompanion();
      return;
    }
    const {clientX: x, clientY: y} = event;
    const click = event.type === 'pointerup';
    if (click && (event.button !== 0 || !window.getSelection().isCollapsed)) return;

    // Keep the globe next to the pointer, even as the figure switches sides.
    const width = 64, height = 56;
    const right = x < innerWidth - width - 24;
    const left = Math.round(x + (right ? 16 : -width - 16));
    const top = Math.round(y + (y < height + 16 ? 22 : -height - 9));
    companion.style.transform = 'translate(' + left + 'px,' + top + 'px)';
    companion.classList.remove('reading');
    companion.classList.toggle('moving', !click);
    companion.classList.toggle('left', right);
    if (!effects.isConnected) document.body.append(effects);
    clearTimeout(settle);
    settle = setTimeout(() => {
      companion.classList.remove('moving');
      const under = document.elementFromPoint(left + width / 2, top + height / 2);
      if (under?.closest('p, h1, h2, h3, h4, a, button, li, summary, select, .tools, footer')) {
        companion.classList.add('reading');
      }
    }, 180);

    if (!click) return;
    companion.classList.add('inspecting');
    clearTimeout(inspect);
    inspect = setTimeout(() => companion.classList.remove('inspecting'), 950);
    const pixel = document.createElement('i');
    pixel.className = 'burst';
    pixel.style.left = Math.round(x - 2) + 'px';
    pixel.style.top = Math.round(y - 2) + 'px';
    pixel.addEventListener('animationend', () => pixel.remove(), {once: true});
    effects.append(pixel);
  }
  document.addEventListener('pointermove', followPointer, {passive: true});
  document.addEventListener('pointerup', followPointer, {passive: true});
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) hideCompanion();
  });
  document.addEventListener('pointercancel', hideCompanion);
  window.addEventListener('blur', hideCompanion);
  window.addEventListener('resize', hideCompanion);
  mouse.addEventListener('change', hideCompanion);

  function labelMotion() {
    const en = running ? 'Pause animations' : 'Play animations';
    const zh = running ? '暂停动画' : '播放动画';
    motion.title = root.dataset.lang === 'zh' ? zh : en;
    motion.setAttribute('aria-label', motion.title);
  }

  function updateMotion() {
    labelMotion();
    root.dataset.motion = running ? 'running' : 'paused';
    if (!running || document.hidden) hideCompanion();
    clearInterval(timer);
    if (running && visible && !document.hidden && drawEarth) {
      timer = setInterval(() => {
        clock += .1;
        drawEarth(clock);
      }, 100);
    }
  }
  motion.addEventListener('click', () => {
    running = !running;
    updateMotion();
  });
  preference.addEventListener('change', () => {
    running = !preference.matches;
    updateMotion();
  });
  document.addEventListener('visibilitychange', updateMotion);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    }).observe(earth);
  }
  updateMotion();

  // Project the land mask onto a small sphere once. Only longitude changes per frame.
  function globe(mask) {
    const land = ['#407c70', '#62a47a', '#93c984', '#c0dd8d'];
    const sea = ['#225375', '#247897', '#37a6b7', '#75ccd0'];
    const ink = '#1a4855';
    const paper = '#fbfcf9';
    const pixels = [];
    const tau = 2 * Math.PI;
    const tilt = .36;
    const sin = Math.sin(tilt), cos = Math.cos(tilt);
    for (let y = 3; y < 39; y++) {
      for (let x = 8; x < 44; x++) {
        const u = (x + .5 - 26) / 16, v = (21 - y - .5) / 16;
        const radius = Math.hypot(u, v);
        if (radius > 1.12) continue;
        if (radius > 1) {
          pixels.push({x, y, color: radius > 1.055 ? paper : ink});
          continue;
        }
        const z = Math.sqrt(1 - radius * radius);
        const lat = Math.asin(v * cos + z * sin);
        const lon = Math.atan2(u, z * cos - v * sin);
        const light = .8 * z - .42 * u + .42 * v;
        const shade = Math.max(0, Math.min(3, Math.floor(3.7 * light + .16 * ((x + y) % 2))));
        pixels.push({x, y, shade, col: Math.floor(180 + lon * 360 / tau),
          row: Math.floor(90 - lat * 360 / tau), color: lat > 1.38 ? '#dff6eb' : null});
      }
    }
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function satellite(angle) {
      const x = Math.round(26 + 20 * Math.cos(angle));
      const y = Math.round(21 - 9 * Math.cos(angle) + 6 * Math.sin(angle));
      rect(x - 6, y - 3, 12, 6, paper);
      rect(x - 5, y - 2, 10, 4, ink);
      rect(x - 4, y - 1, 2, 2, '#69b7dc');
      rect(x + 2, y - 1, 2, 2, '#69b7dc');
      rect(x - 1, y - 3, 2, 1, ink);
      rect(x - 1, y - 2, 2, 4, '#f7bc60');
      rect(x - 1, y - 2, 2, 1, '#fff0ae');
    }
    return seconds => {
      const angle = tau * seconds / 13 + .24;
      const behind = Math.sin(angle) < 0;
      const offset = Math.floor(105 + seconds * 12);
      ctx.clearRect(0, 0, 52, 42);
      if (behind) satellite(angle);
      for (const {x, y, col, row, color, shade} of pixels) {
        const palette = !color && mask && mask[4 * (360 * row + (col + offset) % 360)] < 128 ? land : sea;
        rect(x, y, 1, 1, color || palette[shade]);
      }
      if (!behind) satellite(angle);
    };
  }

  if (ctx) {
    const image = new Image();
    image.onload = image.onerror = () => {
      let mask;
      if (image.naturalWidth) {
        const map = document.createElement('canvas');
        map.width = 360;
        map.height = 180;
        const source = map.getContext('2d');
        source.drawImage(image, 0, 0, 360, 180);
        // Local file previews can block pixel reads. Keep the satellite and control usable.
        try { mask = source.getImageData(0, 0, 360, 180).data; } catch {}
      }
      drawEarth = globe(mask);
      drawEarth(0);
      motion.hidden = false;
      updateMotion();
    };
    image.src = 'assets/img/land-mask.jpg';
  }
})();
