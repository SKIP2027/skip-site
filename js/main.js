/* SKIP — home page behaviour. The opening film is in js/film.js. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── philosophy: words light up as you read ───────── */
  $$('[data-read]').forEach((p) => {
    const text = p.textContent;
    const isJa = p.classList.contains('ja');
    const parts = isJa && window.Intl && Intl.Segmenter
      ? [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)].map((s) => s.segment)
      : isJa ? text.split('') : text.split(/(\s+)/);
    p.textContent = '';
    for (const part of parts) {
      if (/^\s+$/.test(part)) { p.append(part); continue; }
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = part;
      p.append(s);
    }
  });

  /* ───────── wa: five kanji, each on its own hoop ───────── */
  const KANJI = [['和', '#1b2a5c'], ['笑', '#b3283a'], ['輪', '#e0ad43'], ['葉', '#2f7d4f'], ['話', '#2a5fc0']];
  const hoops = $$('#waList button').map((b, i) => ({ b, host: $('.hoop', b), i, st: null }));
  function sewKanji(h, instant) {
    const [ch, color] = KANJI[h.i];
    if (!h.st) h.st = new Stitcher(h.host, { cloth: { base: color, contrast: 1.2, glow: 0.1, edge: 0.16 } });
    const st = h.st, w = st.w;
    if (w < 10) return;
    const thread = color === '#e0ad43' ? '#1b2a5c' : '#f1e9d8';
    const font = `800 ${w * 0.56}px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif`;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const m = probe.measureText(ch);
    const y = w / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    st.clear();
    const ring = [], R = w * 0.44 * st.dpr, c = (w / 2) * st.dpr, n = 40;
    for (let s = 0; s < n; s++) {
      const a = (s / n) * Math.PI * 2, b = ((s + 0.6) / n) * Math.PI * 2;
      ring.push([c + Math.cos(a) * R, c + Math.sin(a) * R, c + Math.cos(b) * R, c + Math.sin(b) * R, 1.8 * st.dpr, thread, s % 5]);
    }
    st.run(ring, { instant: true });
    st.sew([{
      paint: (x) => { x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(ch, w / 2, y); },
      box: [w * 0.14, w * 0.14, w * 0.72, w * 0.72], angle: -32, color: thread, sp: clamp(w / 120, 1.2, 2.2), maxLen: 11, seed: 40 + h.i,
    }], { duration: 1500, instant });
  }
  hoops.forEach((h) => h.b.addEventListener('click', () => sewKanji(h, false)));

  /* ───────── schedule: Sunday to Saturday, twice ───────── */
  // last entry: the kind of day, which sets its colour in css (.cal .cer, .food …)
  const DAYS = [
    ['Aug 30 · Sun', 'Welcome Ceremony', 'ウェルカム<wbr>セレモニー', 'Meet your host family, Keio students and alumni.', 'ホストファミリー、慶應生、卒業生が集まります。', 'cer'],
    ['Aug 31 · Mon', 'Food Culture', '食文化', 'Japan, starting from the table.', '食をテーマにした一日です。', 'food'],
    ['Sep 1 · Tue', 'Traditional Culture', '伝統文化', 'Sushi making, gagaku court music, an Awa dance lesson.', '寿司づくり、雅楽、阿波おどりなど。', 'trad'],
    ['Sep 2 · Wed', 'Short Trip', '山梨<wbr>ショート<wbr>トリップ', 'Three days in Yamanashi.', '山梨で3日間を過ごします。', 'trip'],
    ['Sep 3 · Thu', 'Short Trip', '山梨<wbr>ショート<wbr>トリップ', 'Yamanashi, day two.', '山梨 2日目。', 'trip'],
    ['Sep 4 · Fri', 'Short Trip', '山梨<wbr>ショート<wbr>トリップ', 'Yamanashi, day three.', '山梨 3日目。', 'trip'],
    ['Sep 5 · Sat', 'Host Family Day', 'ホスト<wbr>ファミリー<wbr>デイ', 'A free day with your host family.', 'ホストファミリーと自由に過ごします。', 'host'],
    ['Sep 6 · Sun', 'Host Family Day', 'ホスト<wbr>ファミリー<wbr>デイ', 'A second day with your host family.', 'ホストファミリーと過ごす2日目。', 'host'],
    ['Sep 7 · Mon', 'Company Visit', '企業訪問', 'A visit to a major Japanese corporation.', '日本の企業を訪問します。', 'comp'],
    ['Sep 8 · Tue', 'Food Culture', '食文化', 'A second day on food culture.', '食をテーマにした一日、2回目です。', 'food'],
    ['Sep 9 · Wed', 'Company Visit', '企業訪問', 'A second company visit.', '2回目の企業訪問です。', 'comp'],
    ['Sep 10 · Thu', 'Hayama Day', '葉山 1日目', 'A temple visit with meditation and a talk with the head priest, then the beach.', 'お寺での瞑想や住職のお話、ビーチでのアクティビティ。', 'sea'],
    ['Sep 11 · Fri', 'Hayama Day', '葉山 2日目', 'A scavenger hunt at Shonan International Village, crafts with local children, Morito Shrine.', '湘南国際村でのスカベンジャー<wbr>ハント、森戸神社の参拝など。', 'sea'],
    ['Sep 12 · Sat', 'Farewell Ceremony', 'フェアウェル<wbr>セレモニー', 'Presentations on what the two weeks taught us.', '2週間の学びを発表します。', 'cer'],
  ];
  $('#cal').innerHTML = DAYS.map((d, i) => {
    const same = (j) => DAYS[j] && DAYS[j][1] === d[1] && Math.floor(j / 7) === Math.floor(i / 7);
    return `
    <li class="day field ${d[5]}${same(i - 1) ? ' cont' : ''}${same(i + 1) ? ' goes' : ''}">
      <p class="day-top"><span class="day-n">${String(i + 1).padStart(2, '0')}</span><span class="day-date">${d[0]}</span></p>
      <h4><span class="en">${d[1]}</span><span class="ja">${d[2]}</span></h4>
      <p class="day-note"><span class="en">${d[3]}</span><span class="ja">${d[4]}</span></p>
    </li>`;
  }).join('');
  window.SKIP_REVEAL($$('#cal .day'));

  /* ───────── faces of the team ───────── */
  const faces = $('#faces');
  const RING = ['red', 'gold', 'green', 'blue', 'pink', 'sky', 'navy'];
  const people = window.SKIP_MEMBERS || [];
  const row = (list, k) => `<div class="face-row">${list.map((m, i) => `<span class="face field f-${RING[(i * 3 + k) % RING.length]}"><img src="assets/members/${m.photo}" alt="" loading="lazy" width="576" height="720"></span>`).join('')}</div>`;
  const half = Math.ceil(people.length / 2);
  faces.innerHTML = row(people.slice(0, half), 0) + row(people.slice(half), 2);
  const faceRows = $$('.face-row', faces);

  /* ───────── Stanford students welcomed so far ───────── */
  // Put the confirmed total here and the line appears under the three circles, e.g. { total: 123, from: 2013, to: 2025 }.
  // While total is null nothing is shown.
  const WELCOMED = { total: null, from: 2013, to: 2025 };
  if (WELCOMED.total) {
    const { total, from, to } = WELCOMED;
    const box = $('#tally');
    box.innerHTML = `<span class="ja">これまでに参加したスタンフォード生</span><span class="en">Stanford students so far</span>
      <strong><span data-roll>${total}</span><span class="ja unit">名</span></strong>
      <span class="ja years">${from}年〜${to}年</span><span class="en years">${from}–${to}</span>`;
    box.hidden = false;
  }

  /* ───────── numbers roll up once ───────── */
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('rolled'); }
    }), { rootMargin: '0px 0px -15% 0px' });
    $$('[data-roll]').forEach((el) => {
      const text = el.textContent;
      el.innerHTML = `<span class="sr">${text}</span><span aria-hidden="true">${[...text].map((ch, i) => (/\d/.test(ch)
        ? `<span class="roll" style="--n:${ch};--i:${i}"><span>${Array.from({ length: 10 }, (_, n) => `<b>${n}</b>`).join('')}</span></span>` : ch)).join('')}</span>`;
      io.observe(el);
    });
  }

  /* ───────── history: the pen nib pulls the thread ───────── */
  const route = $('#route'), nib = $('#routeNib');
  const lines = { base: $('#routeBase'), thread: $('#routeThread'), show: $('#routeShow') };
  const stops = $$('.stop', route);
  let total = 0, marks = [], knots = [], under = 0;
  function drawRoute() {
    const box = route.getBoundingClientRect();
    const svg = $('#routeLine');
    svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const p = stops.map((s) => { const r = $('.stop-year', s).getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
    knots = p.map((k) => k[1]);
    under = $('.stop-year', stops[0]).offsetWidth * 0.3;
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], h = (y1 - y0) * 0.55;
      d += ` C${x0} ${y0 + h} ${x1} ${y1 - h} ${x1} ${y1}`;
    }
    Object.values(lines).forEach((l) => l.setAttribute('d', d));
    total = lines.show.getTotalLength();
    // how far along the thread each screen height is, so the nib stays level with your eye
    marks = [];
    for (let i = 0; i <= 160; i++) marks.push([lines.show.getPointAtLength((i / 160) * total).y, (i / 160) * total]);
    lines.show.style.strokeDasharray = `${total} ${total}`;
  }
  function pull(vh) {
    const r = route.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    let y = vh * 0.62 - r.top;
    // the nib goes under each year's cloth: skip the middle of it, so it is out of sight only briefly
    const n = knots.findIndex((k, j) => j < knots.length - 1 && y >= k && y < knots[j + 1]);
    if (n >= 0) {
      const from = knots[n] + under, to = knots[n + 1] - under;
      y = from + ((y - knots[n]) / (knots[n + 1] - knots[n])) * (to - from);
    }
    let i = marks.findIndex((m) => m[0] >= y);
    if (i < 0) i = marks.length - 1;
    const a = marks[Math.max(0, i - 1)], b = marks[i];
    const f = b[0] > a[0] ? clamp((y - a[0]) / (b[0] - a[0])) : 1;
    const len = reduced ? total : clamp(a[1] + (b[1] - a[1]) * f, 0, total);
    lines.show.style.strokeDashoffset = total - len;
    const at = lines.show.getPointAtLength(len), back = lines.show.getPointAtLength(Math.max(0, len - 6)), fwd = lines.show.getPointAtLength(Math.min(total, len + 6));
    nib.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${Math.atan2(fwd.y - back.y, fwd.x - back.x)}rad) translate(-50%, -50%)`;
    nib.style.opacity = len < 40 || len > total - 60 ? 0 : 1;
    stops.forEach((s) => s.classList.toggle('on', reduced || s.offsetTop + 60 < at.y + 40));
  }

  /* ───────── scroll ───────── */
  const navLinks = $$('.nav-links a').filter((a) => a.getAttribute('href').charAt(0) === '#');
  const spots = navLinks.map((a) => $(a.getAttribute('href')));
  const photo = $('#yearPhoto');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const vh = window.innerHeight;

    if (!reduced) {
      const p = $(`.creed-text.${root.dataset.lang}`), r = p.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const words = $$('.w', p);
        const lit = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.22)) * words.length;
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      }
      const y = photo.getBoundingClientRect();
      if (y.top < vh && y.bottom > 0) photo.style.setProperty('--grow', clamp((vh - y.top) / (vh * 0.9)).toFixed(3));
      const f = faces.getBoundingClientRect();
      if (f.top < vh && f.bottom > 0) {
        const s = (vh - f.top) / (vh + f.height);
        faceRows.forEach((el, i) => {
          const room = Math.max(0, el.scrollWidth - window.innerWidth);
          el.style.transform = `translate3d(${-(i ? 1 - s : s) * room}px,0,0)`;
        });
      }
    }
    pull(vh);

    let here = -1, best = -1e9;
    spots.forEach((el, i) => { const top = el.getBoundingClientRect().top; if (top < vh * 0.5 && top > best) { best = top; here = i; } });
    navLinks.forEach((a, i) => a.classList.toggle('is-here', i === here && spots[i].getBoundingClientRect().bottom > vh * 0.3));
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  const relayout = () => { drawRoute(); onScroll(); };
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(route); // photos, fonts, language
  window.addEventListener('skip:lang', () => requestAnimationFrame(relayout));
  let rz = 0, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rz);
    rz = setTimeout(() => { hoops.forEach((h) => { if (h.st) { h.st.measure(); sewKanji(h, true); } }); relayout(); }, 200);
  });
  relayout();

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const kanjiFont = document.fonts && document.fonts.load
    ? document.fonts.load('800 100px "Shippori Mincho"', KANJI.map((k) => k[0]).join('')) : Promise.resolve();
  Promise.race([kanjiFont, wait(2500)]).catch(() => {}).then(() => {
    if (!('IntersectionObserver' in window)) { hoops.forEach((h) => sewKanji(h, true)); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const h = hoops.find((x) => x.host === e.target);
      setTimeout(() => sewKanji(h, reduced), h.i * 160);
    }), { rootMargin: '0px 0px -12% 0px' });
    hoops.forEach((h) => io.observe(h.host));
  });
})();
