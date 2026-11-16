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

  const SECTIONS = [
    [`${home}#philosophy`, '理念', 'Philosophy'],
    [`${home}#about`, 'SKIPとは', 'What is SKIP'],
    [`${home}#history`, '歴史', 'History'],
    [`${home}#wa`, 'SKIP 2026', 'SKIP 2026'],
    [`${home}#days`, 'スケジュール', 'Schedule'],
    [`${home}#fee`, '参加費', 'Fee'],
    [`${home}#moments`, 'SKIP 2025', 'SKIP 2025'],
  ];
  const PAGES = [
    ['host.html', 'ホストファミリー募集', 'Host families', 'host'],
    ['team.html', 'メンバー紹介', 'Meet the team', 'team'],
    [`${home}#join`, 'お問い合わせ', 'Contact', ''],
  ];

  const header = document.createElement('header');
  header.className = 'nav';
  header.id = 'nav';
  header.innerHTML = `
    <div class="nav-in">
      <a class="brand" href="${home || '#top'}" aria-label="SKIP — Stanford × Keio">
        <span class="brand-word">S<i>K</i>IP</span>${MARK}
      </a>
      <nav class="nav-links" aria-label="Main">
        <a href="${home}#about">${t('SKIPとは', 'About')}</a>
        <a href="${home}#history">${t('歴史', 'History')}</a>
        <a href="${home}#wa">SKIP 2026</a>
        <a href="host.html"${page === 'host' ? ' class="is-here"' : ''}>${t('ホストファミリー', 'Host families')}</a>
        <a href="team.html"${page === 'team' ? ' class="is-here"' : ''}>${t('メンバー', 'Team')}</a>
      </nav>
      <div class="nav-end">
        <button class="lang" id="lang" type="button" aria-label="Switch language / 言語を切り替える">
          <span data-l="ja">日本語</span><span data-l="en">EN</span>
        </button>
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
      <div class="menu-col">
        <p class="menu-label">${t('プログラム', 'The program')}</p>
        <ul>${SECTIONS.map((s) => `<li><a href="${s[0]}">${t(s[1], s[2])}</a></li>`).join('')}</ul>
      </div>
      <div class="menu-col">
        <p class="menu-label">${t('ページ', 'Pages')}</p>
        <ul class="menu-big">${PAGES.map((s) => `<li><a href="${s[0]}"${s[3] === page ? ' aria-current="page"' : ''}>${t(s[1], s[2])}</a></li>`).join('')}</ul>
        <p class="menu-foot"><a href="mailto:skip.keio@gmail.com">skip.keio@gmail.com</a> · <a href="https://www.instagram.com/skip.keio/" target="_blank" rel="noopener">Instagram</a></p>
      </div>
    </div>`;

  const footer = document.createElement('footer');
  footer.className = 'foot';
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
        <a href="host.html">${t('ホストファミリー募集', 'Host families')}</a>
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
    <div class="wrap foot-base"><p>© SKIP, Keio I.I.R.</p></div>`;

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
      closing = setTimeout(() => { menu.hidden = true; }, 260);
    }
  }
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });
})();
