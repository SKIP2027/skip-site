/* SKIP — shared header, menu, footer and reveals for every page.
   Edit the links here once and all pages follow. */
(function () {
  'use strict';
  const root = document.documentElement;
  const page = document.body.dataset.page || 'home';
  const home = page === 'home' ? '' : 'index.html';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  if (reduced) root.classList.add('rm');
  // the tab title follows the language too
  const TITLES = { ja: document.title, en: root.dataset.titleEn || document.title };
  const setTitle = () => { document.title = TITLES[root.dataset.lang] || TITLES.ja; };
  setTitle();
  const t = (ja, en) => `<span class="ja">${ja}</span><span class="en">${en}</span>`;

  // the pen-nib mark from the logo
  const MARK = `<svg class="brand-mark" viewBox="0 0 440 176" aria-hidden="true">
    <path fill="#2f8a55" d="M118 2 365 68H88q38-24 30-66Z"/>
    <path fill="#2a5fc0" d="M118 174 365 108H88q38 24 30 66Z"/>
    <path fill="#b3283a" d="M2 55q18 11 36 13h327l71 20-71 20H38q-18 2-36 13 11-33 0-66Z"/>
    <path fill="#e0ad43" d="M306 82.500 438 88l-132 5.500Z"/><circle fill="#e0ad43" cx="306" cy="88" r="10.500"/>
  </svg>`;
  const WORD = '<span class="brand-word">S<i>K</i>IP</span>';

  // menu: English label on top, Japanese underneath, always both
  const MENU = [
    [home || '#top', 'Home', 'ホーム', 'home'],
    [`${home}#about`, 'About', 'SKIPとは'],
    [`${home}#history`, 'History', '歴史'],
    [`${home}#wa`, 'SKIP 2026', '2026年のテーマ'],
    [`${home}#days`, 'Schedule', 'スケジュール'],
    [`${home}#moments`, 'SKIP 2025', '昨年の様子'],
    [`${home}#fee`, 'Fee', '参加費'],
    ['host.html', 'Host families', 'ホストファミリー募集', 'host'],
    ['team.html', 'Team', 'メンバー紹介', 'team'],
    [`${home}#join`, 'Contact', 'お問い合わせ'],
  ];

  const header = document.createElement('header');
  header.className = 'nav';
  header.id = 'nav';
  header.innerHTML = `
    <div class="nav-in">
      <a class="brand" href="${home || '#top'}" aria-label="SKIP — Stanford × Keio">${WORD}${MARK}</a>
      <nav class="nav-links" aria-label="Main">
        <a href="${home}#about">${t('SKIPとは', 'About')}</a>
        <a href="${home}#history">${t('歴史', 'History')}</a>
        <a href="${home}#wa">SKIP 2026</a>
        <a href="host.html"${page === 'host' ? ' aria-current="page"' : ''}>${t('ホストファミリー', 'Host families')}</a>
        <a href="team.html"${page === 'team' ? ' aria-current="page"' : ''}>${t('メンバー', 'Team')}</a>
      </nav>
      <div class="nav-end">
        <button class="lang" id="lang" type="button" aria-label="Switch language / 言語を切り替える">
          <span data-l="ja">JA</span><i>/</i><span data-l="en">EN</span>
        </button>
        <a class="btn btn-sm" href="${home}#join">${t('お問い合わせ', 'Contact')}</a>
        <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu">
          <span></span><span></span>
        </button>
      </div>
    </div>`;

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.id = 'menu';
  menu.hidden = true;
  menu.innerHTML = `
    <div class="menu-in">
      <ul class="menu-list">${MENU.map((m, i) => `<li style="--i:${i}"><a href="${m[0]}"${m[3] === page ? ' aria-current="page"' : ''}><b>${m[1]}</b><small>${m[2]}</small></a></li>`).join('')}</ul>
      <p class="menu-foot">
        <a href="mailto:skip.keio@gmail.com">skip.keio@gmail.com</a>
        <a href="https://www.instagram.com/skip.keio/" target="_blank" rel="noopener">Instagram</a>
        <a href="https://note.com/skipkeio" target="_blank" rel="noopener">note</a>
      </p>
    </div>`;

  const footer = document.createElement('footer');
  footer.className = 'foot';
  footer.innerHTML = `
    <div class="wrap foot-in">
      <div>
        <p class="foot-brand">${WORD}${MARK}</p>
        <p class="ja">Silicon Valley Keio International Program<br>慶應義塾大学 国際関係会（I.I.R.）</p>
        <p class="en">Silicon Valley Keio International Program<br>International Relations Association (I.I.R.), Keio University</p>
      </div>
      <div class="foot-col">
        <h3>${t('ページ', 'Pages')}</h3>
        <a href="${home || '#top'}">${t('ホーム', 'Home')}</a>
        <a href="host.html">${t('ホストファミリー募集', 'Host families')}</a>
        <a href="team.html">${t('メンバー紹介', 'Team')}</a>
        <a href="https://www.instagram.com/skip.keio/" target="_blank" rel="noopener">Instagram</a>
        <a href="https://www.facebook.com/skip.keio/" target="_blank" rel="noopener">Facebook</a>
        <a href="https://note.com/skipkeio" target="_blank" rel="noopener">note</a>
      </div>
      <div class="foot-col">
        <h3>${t('連絡先', 'Contact')}</h3>
        <a href="mailto:skip.keio@gmail.com">skip.keio@gmail.com</a>
        <a href="mailto:skiphostfamily@gmail.com">skiphostfamily@gmail.com</a>
        <p>${t('慶應義塾大学 日吉キャンパス 塾生会館', 'Student Hall, Hiyoshi Campus, Keio University')}</p>
      </div>
    </div>
    <div class="wrap foot-base">
      <p>© 2026 SKIP · I.I.R., Keio University</p>
      <a class="link-arrow" href="#" id="toTop">${t('ページの先頭へ', 'Back to top')}</a>
    </div>`;

  document.body.prepend(header, menu);
  document.body.append(footer);

  footer.querySelector('#toTop').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* language */
  header.querySelector('#lang').addEventListener('click', () => {
    const next = root.dataset.lang === 'ja' ? 'en' : 'ja';
    root.dataset.lang = next;
    root.lang = next;
    try { localStorage.setItem('skip-lang', next); } catch (e) { /* private mode */ }
    setTitle();
    window.dispatchEvent(new Event('skip:lang'));
  });

  /* header: clear over the hero, white once you are past it */
  const hero = document.getElementById('top');
  if (hero && hero.classList.contains('hero')) {
    header.classList.add('is-over');
    if (!reduced && window.scrollY < 10) header.classList.add('enter');
    if ('IntersectionObserver' in window) {
      const navH = () => header.offsetHeight || 64;
      let io;
      const watch = () => {
        if (io) io.disconnect();
        io = new IntersectionObserver(([en]) => header.classList.toggle('is-over', en.isIntersecting), { rootMargin: `-${navH()}px 0px 0px 0px` });
        io.observe(hero);
      };
      watch();
      window.addEventListener('resize', () => { clearTimeout(watch.t); watch.t = setTimeout(watch, 200); });
    }
  }

  /* menu */
  const burger = header.querySelector('#burger');
  let closing = 0;
  const isOpen = () => burger.getAttribute('aria-expanded') === 'true';
  function setMenu(open) {
    if (open === isOpen()) return;
    clearTimeout(closing);
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    header.classList.toggle('menu-open', open);
    if (open) {
      markHere();
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on')));
    } else {
      menu.classList.remove('on');
      closing = setTimeout(() => { menu.hidden = true; }, reduced ? 160 : 340);
    }
  }
  // on the home page, the dot follows the section you are reading
  function markHere() {
    if (page !== 'home') return;
    const links = [...menu.querySelectorAll('.menu-list a')];
    const half = window.innerHeight * 0.5;
    let here = links[0];
    links.forEach((a) => {
      const h = a.getAttribute('href');
      const el = h.charAt(0) === '#' && h.length > 1 ? document.querySelector(h) : null;
      if (el && el !== hero && el.getBoundingClientRect().top < half) here = a;
    });
    links.forEach((a) => (a === here ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  }
  burger.addEventListener('click', () => setMenu(!isOpen()));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { setMenu(false); burger.focus(); return; }
    if (e.key === 'Tab') { // keep focus inside the header and the menu
      const stops = [...header.querySelectorAll('.brand, #lang, #burger'), ...menu.querySelectorAll('a')].filter((el) => el.offsetParent !== null);
      const first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* inner-page titles rise letter by letter */
  document.querySelectorAll('.ph-title').forEach((h) => {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = [...text].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
    const head = h.closest('.page-head');
    if (head) head.style.setProperty('--n', String(text.length));
    const go = () => { h.classList.add('split'); if (head) head.classList.add('go'); };
    if (reduced) { go(); return; }
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([ready, new Promise((r) => setTimeout(r, 800))]).then(go);
  });

  /* blocks rise into place once, as they come into view */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        // once it has landed, hand the element back to its own transitions
        setTimeout(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, 800 + (parseInt(el.style.getPropertyValue('--d'), 10) || 0));
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    : null;
  function reveal(els, step = 60, cap = 5) {
    if (!io) return;
    const groups = new Map();
    els.forEach((el) => {
      if (el.classList.contains('rv') || el.closest('.pin-stage')) return;
      const k = el.parentElement;
      const n = groups.get(k) || 0;
      groups.set(k, n + 1);
      el.style.setProperty('--d', `${reduced ? 0 : Math.min(n, cap) * step}ms`);
      el.classList.add('rv');
      io.observe(el);
    });
  }
  window.SKIP = { reveal };
  // after every page script has built its content
  document.addEventListener('DOMContentLoaded', () => {
    reveal([...document.querySelectorAll('main .sec-head, .pillar, .facts > div, .mosaic .frame, .places, .fee-grid > *, .big-quote, .quotes blockquote, .door, .req .card, .pdf-links, .ph-photo, .contact-band .wrap, .join-in, .member')], 60, 5);
  });
})();
