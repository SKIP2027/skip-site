/* SKIP — shared header, menu and footer for every page.
   Edit the links here once and all pages follow. */
(function () {
  'use strict';
  const root = document.documentElement;
  const page = document.body.dataset.page || 'home';
  const home = page === 'home' ? '' : 'index.html';
  const t = (ja, en) => `<span class="ja">${ja}</span><span class="en">${en}</span>`;

  // the pen-nib mark from the logo
  const MARK = `<svg class="brand-mark" viewBox="0 0 440 176" aria-hidden="true">
    <path fill="#2f8a55" d="M118 2 365 68H88q38-24 30-66Z"/>
    <path fill="#2a5fc0" d="M118 174 365 108H88q38 24 30 66Z"/>
    <path fill="#b3283a" d="M2 55q18 11 36 13h327l71 20-71 20H38q-18 2-36 13 11-33 0-66Z"/>
    <path fill="#e0ad43" d="M306 82.500 438 88l-132 5.500Z"/><circle fill="#e0ad43" cx="306" cy="88" r="10.500"/>
  </svg>`;

  // menu tiles, in page order: link, 日本語, English, cloth colour, page key
  // The seven colours run in a fixed order, so tiles that touch never match side by side, above or diagonally.
  const TILES = [
    [`${home}#philosophy`, '理念', 'Philosophy', 'gold'],
    [`${home}#about`, 'SKIPとは', 'What is SKIP', 'green'],
    [`${home}#moments`, 'SKIP 2025', 'SKIP 2025', 'red'],
    [`${home}#wa`, 'SKIP 2026', 'SKIP 2026', 'cream'],
    [`${home}#days`, 'スケジュール', 'Schedule', 'blue'],
    [`${home}#fee`, '参加費', 'Fee', 'pink'],
    [`${home}#history`, '歴史', 'History', 'sky'],
    ['team.html', 'メンバー紹介', 'Meet the team', 'gold', 'team'],
    ['host.html', 'ホストファミリー<wbr>募集', 'Host families', 'green', 'host'],
    [`${home}#join`, 'お問い合わせ', 'Contact', 'red'],
  ];

  const header = document.createElement('header');
  header.className = 'nav';
  header.id = 'nav';
  header.innerHTML = `
    <a class="brand" href="${home || '#top'}" aria-label="SKIP — Stanford × Keio">
      <span class="brand-word">S<i>K</i>IP</span>${MARK}
    </a>
    <nav class="nav-links" aria-label="Main">
      <a href="${home}#about">${t('SKIPとは', 'About')}</a>
      <a href="${home}#wa">SKIP 2026</a>
      <a href="${home}#history">${t('歴史', 'History')}</a>
      <a href="team.html"${page === 'team' ? ' class="is-here" aria-current="page"' : ''}>${t('メンバー', 'Team')}</a>
      <a href="host.html"${page === 'host' ? ' class="is-here" aria-current="page"' : ''}>${t('ホストファミリー', 'Host families')}</a>
    </nav>
    <div class="nav-end">
      <button class="lang" id="lang" type="button" aria-label="Switch language / 言語を切り替える">
        <span data-l="ja">日本語</span><span data-l="en">EN</span>
      </button>
      <a class="nav-contact" href="${home}#join">${t('お問い合わせ', 'Contact')}</a>
      <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu">
        <span></span><span></span>
      </button>
    </div>`;

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.id = 'menu';
  menu.hidden = true;
  menu.innerHTML = `
    <div class="menu-panel"><ul class="menu-quilt">${TILES.map((s, i) => `<li style="--i:${i}"><a class="field f-${s[3]}" href="${s[0]}"${s[4] === page ? ' aria-current="page"' : ''}>${t(s[1], s[2])}</a></li>`).join('')}</ul>
    <p class="menu-foot"><a href="mailto:skip.keio@gmail.com">skip.keio@gmail.com</a><a href="https://www.instagram.com/skip.keio/" target="_blank" rel="noopener">Instagram</a></p></div>`;

  const footer = document.createElement('footer');
  footer.className = 'foot field f-navy';
  footer.innerHTML = `
    <div class="wrap foot-in">
      <div>
        <p class="brand foot-brand"><span class="brand-word big">S<i>K</i>IP</span>${MARK}</p>
        <p class="ja">Silicon Valley Keio International Program<br>慶應義塾大学 国際関係会（I.I.R.）</p>
        <p class="en">Silicon Valley Keio International Program<br>International Relations Association (I.I.R.), Keio University</p>
      </div>
      <div>
        <h3>${t('ページ', 'Pages')}</h3>
        <a href="${home || '#top'}">${t('ホーム', 'Home')}</a>
        <a href="host.html">${t('ホストファミリー<wbr>募集', 'Host families')}</a>
        <a href="team.html">${t('メンバー紹介', 'Meet the team')}</a>
      </div>
      <div>
        <h3>${t('連絡先', 'Contact')}</h3>
        <a href="mailto:skip.keio@gmail.com">skip.keio@gmail.com</a>
        <a href="mailto:skiphostfamily@gmail.com">skiphostfamily@gmail.com</a>
        <p>${t('慶應義塾大学 日吉キャンパス 塾生会館', 'Student Hall, Hiyoshi Campus, Keio University')}</p>
      </div>
      <div>
        <h3>${t('SNS', 'Follow')}</h3>
        <a href="https://www.instagram.com/skip.keio/" target="_blank" rel="noopener">Instagram</a>
        <a href="https://www.facebook.com/skip.keio/" target="_blank" rel="noopener">Facebook</a>
        <a href="https://note.com/skipkeio" target="_blank" rel="noopener">note</a>
      </div>
    </div>
    <div class="wrap foot-base"><p>© SKIP, Keio I.I.R.</p><p><a href="privacy.html"${page === 'privacy' ? ' aria-current="page"' : ''}>${t('プライバシーポリシー', 'Privacy policy')}</a></p></div>`;

  document.body.prepend(header, menu);
  document.body.append(footer);

  /* language */
  header.querySelector('#lang').addEventListener('click', () => {
    const next = root.dataset.lang === 'ja' ? 'en' : 'ja';
    root.dataset.lang = next;
    root.lang = next;
    try { localStorage.setItem('skip-lang', next); } catch (e) { /* private mode */ }
    window.dispatchEvent(new Event('skip:lang'));
  });

  /* menu */
  const burger = header.querySelector('#burger');
  let closing = 0;
  function setMenu(open) {
    clearTimeout(closing);
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on')));
    } else {
      menu.classList.remove('on');
      closing = setTimeout(() => { menu.hidden = true; }, 320);
    }
  }
  // no focus ring after a mouse click or tap; it comes back as soon as the keyboard is used
  burger.addEventListener('pointerdown', () => burger.classList.add('by-pointer'));
  burger.addEventListener('blur', () => burger.classList.remove('by-pointer'));
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  for (const box of [menu, header]) box.addEventListener('click', (e) => { if (e.target.closest('a') && document.body.classList.contains('menu-open')) setMenu(false); });
  menu.addEventListener('click', (e) => { if (e.target === menu) setMenu(false); }); // a click outside the panel
  document.addEventListener('keydown', (e) => {
    if (['Tab', 'Enter', ' ', 'Escape'].includes(e.key)) burger.classList.remove('by-pointer');
    if (e.key === 'Tab' && document.body.classList.contains('menu-open')) {
      const stops = [...header.querySelectorAll('a, button'), ...menu.querySelectorAll('a')].filter((n) => n.offsetParent);
      const first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });

  /* things that arrive as you scroll to them, once */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SKIP_REVEAL = function (nodes) {
    nodes = [...nodes];
    if (reduced || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).forEach((e, i) => {
        io.unobserve(e.target);
        e.target.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
        e.target.classList.add('in');
        setTimeout(() => { e.target.classList.remove('rv', 'in'); e.target.style.removeProperty('--d'); }, 1300);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    nodes.forEach((n) => { n.classList.add('rv'); io.observe(n); });
  };
  document.addEventListener('DOMContentLoaded', () => window.SKIP_REVEAL(document.querySelectorAll('[data-rv]')));
})();
