/* SKIP — page behaviour */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const THREAD = { cream: '#f1e9d8', red: '#b3283a', green: '#2f8a55', blue: '#2a5fc0', gold: '#e0ad43' };

  window.addEventListener('skip:lang', () => requestAnimationFrame(() => { layout(); onScroll(); }));

  /* ───────── hero: the logo, embroidered ───────── */
  const cloth = $('#cloth');
  const hero = new Stitcher(cloth, { cloth: { base: '#0c1430', glow: 0.06, edge: 0.45 } });
  let logoDone = false;
  let logoRun = 0;

  // The logo lives in a 900 × 200 logical box and is scaled to fit above the headline.
  function logoShapes() {
    const w = hero.w;
    const copyTop = $('.hero-copy .eyebrow').getBoundingClientRect().top - cloth.getBoundingClientRect().top;
    const navH = ($('#nav') && $('#nav').offsetHeight) || 64;
    const zoneTop = navH + 18, zoneH = Math.max(80, copyTop - zoneTop - 18);
    let LW = Math.min(w * 0.86, 900);
    if (LW * (200 / 900) > zoneH) LW = zoneH * (900 / 200);
    const k = LW / 900;
    const ox = (w - LW) / 2;
    const oy = zoneTop + (zoneH - 200 * k) / 2;
    const sp = clamp(k * 2.5, 1.15, 2.7);
    const maxLen = clamp(k * 16, 8, 16);
    const box = (x, y, bw, bh) => [ox + x * k - 4, oy + y * k - 4, bw * k + 8, bh * k + 8];
    const at = (fn) => (c) => { c.save(); c.translate(ox, oy); c.scale(k, k); fn(c); c.restore(); };

    const shapes = [];
    // S K I P — bold italic serif, the K in cardinal
    const letterFont = 'italic 700 168px "Times New Roman", Times, "Noto Serif", serif';
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = letterFont;
    let x = 30;
    'SKIP'.split('').forEach((ch, i) => {
      const adv = probe.measureText(ch).width;
      const lx = x;
      shapes.push({
        paint: at((c) => { c.font = letterFont; c.textBaseline = 'alphabetic'; c.fillText(ch, lx, 122); }),
        box: box(lx - 14, 0, adv + 44, 132), angle: -28, color: ch === 'K' ? THREAD.red : THREAD.cream,
        sp, maxLen, seed: 11 + i,
      });
      x += adv - 3;
    });
    // the pen nib
    const nx = 432, ny = 12;
    const nib = (fn) => at((c) => { c.translate(nx, ny); c.beginPath(); fn(c); c.fill(); });
    shapes.push({ // shaft and shoulder
      paint: nib((c) => { c.moveTo(2, 55); c.quadraticCurveTo(20, 66, 38, 68); c.lineTo(365, 68); c.lineTo(436, 88); c.lineTo(365, 108); c.lineTo(38, 108); c.quadraticCurveTo(20, 110, 2, 121); c.quadraticCurveTo(13, 88, 2, 55); c.closePath(); }),
      box: box(nx, ny + 50, 440, 76), angle: 0, color: THREAD.red, sp, maxLen: maxLen * 1.2, seed: 21,
    });
    shapes.push({
      paint: nib((c) => { c.moveTo(118, 2); c.lineTo(365, 68); c.lineTo(88, 68); c.quadraticCurveTo(126, 44, 118, 2); c.closePath(); }),
      box: box(nx + 84, ny, 286, 72), angle: 15, color: THREAD.green, sp, maxLen, seed: 22,
    });
    shapes.push({
      paint: nib((c) => { c.moveTo(118, 174); c.lineTo(365, 108); c.lineTo(88, 108); c.quadraticCurveTo(126, 132, 118, 174); c.closePath(); }),
      box: box(nx + 84, ny + 104, 286, 74), angle: -15, color: THREAD.blue, sp, maxLen, seed: 23,
    });
    shapes.push({ // the slit, in gold
      paint: nib((c) => { c.arc(306, 88, 10.5, 0, Math.PI * 2); c.moveTo(306, 82.5); c.lineTo(438, 88); c.lineTo(306, 93.5); c.closePath(); }),
      box: box(nx + 292, ny + 74, 150, 28), angle: 0, color: THREAD.gold, sp: sp * 0.85, maxLen: maxLen * 1.3, seed: 24,
    });
    // STANFORD × KEIO
    const subFont = (px) => `500 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    probe.font = subFont(43);
    if ('letterSpacing' in probe) probe.letterSpacing = '1.5px';
    const label = 'STANFORD × KEIO';
    const px = 43 * Math.min(1, 424 / probe.measureText(label).width);
    shapes.push({
      paint: at((c) => { c.font = subFont(px); if ('letterSpacing' in c) c.letterSpacing = '1.5px'; c.textBaseline = 'alphabetic'; c.fillText(label, 30, 192); }),
      box: box(24, 152, 444, 48), angle: 68, color: THREAD.cream, sp: Math.max(1, sp * 0.6), maxLen: 60, fat: 1.12, seed: 31,
    });
    return shapes;
  }

  function sewLogo(instant) {
    const run = ++logoRun;
    logoDone = false;
    $('#hint').classList.remove('on');
    $('#restitch').classList.remove('on');
    hero.clear();
    hero.redrawExtras();
    const shapes = logoShapes();
    const dpr = hero.dpr;
    // sweep: order a group of stitches left to right, top to bottom, so it grows the way you would draw it
    const sweep = (list, col) => list
      .map((s) => [Math.floor(((s[0] + s[2]) / 2) / (col * dpr)), (s[1] + s[3]) / 2, s])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((e) => e[2]);
    const plan = (from, to) => shapes.slice(from, to).flatMap((sh) => hero.plan(sh));
    const stitches = [
      ...plan(0, 4),            // S K I P, each from its top-left corner
      ...sweep(plan(4, 7), 7),  // the nib, from its tail to its tip
      ...sweep(plan(7, 8), 5),  // gold slit
      ...sweep(plan(8, 9), 4),  // STANFORD × KEIO, letter by letter
    ];
    hero.run(stitches, { duration: 5200, instant }).then(() => {
      if (run !== logoRun) return;
      logoDone = true;
      $('#hint').classList.add('on');
      $('#restitch').classList.add('on');
    });
  }

  const PETALS = ['#f1e9d8', '#e9a3b0', '#e0ad43', '#c8364a', '#8fb4ee'];
  cloth.addEventListener('click', (e) => {
    const r = cloth.getBoundingClientRect();
    const petal = PETALS[(Math.random() * PETALS.length) | 0];
    hero.flower(e.clientX - r.left, e.clientY - r.top, 12 + Math.random() * 9, {
      petal, knot: petal === '#e0ad43' ? '#f1e9d8' : '#e0ad43', leaf: '#3f9a66',
    });
    $('#hint').classList.remove('on');
  });
  $('#restitch').addEventListener('click', () => { hero.extras = []; sewLogo(false); });

  /* ───────── wa: five kanji on a hoop ───────── */
  const waHost = $('#waCloth');
  const wa = new Stitcher(waHost, { cloth: { base: '#efe5cf', light: '255,255,255', dark: '110,80,30', contrast: 1.1, glow: 0.35, edge: 0.16 } });
  const KANJI = [['和', '#1b2a5c'], ['笑', '#a3242f'], ['輪', '#bf8616'], ['葉', '#2f7d4f'], ['話', '#2a5fc0']];
  const waButtons = $$('#waList button');
  waButtons.forEach((b, i) => b.style.setProperty('--c', KANJI[i][1]));
  let waIndex = -1;
  let waReady = false;

  function sewKanji(i, instant) {
    const [ch, color] = KANJI[i];
    const w = wa.w, h = wa.h;
    const size = w * 0.6;
    const font = `800 ${size}px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif`;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const m = probe.measureText(ch);
    const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const y = h / 2 + (asc - desc) / 2;
    wa.clear();
    // a ring of running stitches around the character
    const ring = [];
    const R = w * 0.42 * wa.dpr, n = 44, cx = (w / 2) * wa.dpr, cy = (h / 2) * wa.dpr;
    for (let s = 0; s < n; s++) {
      const a0 = (s / n) * Math.PI * 2, a1 = ((s + 0.62) / n) * Math.PI * 2;
      ring.push([cx + Math.cos(a0) * R, cy + Math.sin(a0) * R, cx + Math.cos(a1) * R, cy + Math.sin(a1) * R, 2.1 * wa.dpr, color, s % 5]);
    }
    wa.run(ring, { instant: true });
    wa.sew([{
      paint: (c) => { c.font = font; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(ch, w / 2, y); },
      box: [w * 0.14, h * 0.14, w * 0.72, h * 0.72], angle: -32, color,
      sp: clamp(w / 190, 1.3, 2.5), maxLen: 13, seed: 40 + i,
    }], { duration: 1300, instant });
  }
  function setWa(i, instant) {
    if (i === waIndex || !waReady) return;
    waIndex = i;
    waButtons.forEach((b, j) => b.classList.toggle('on', j === i));
    sewKanji(i, instant);
  }
  waButtons.forEach((b, i) => b.addEventListener('click', () => {
    if (reduced) { setWa(i, true); return; } // no pinned runway: just switch
    const sec = $('#wa');
    const span = sec.offsetHeight - window.innerHeight;
    window.scrollTo({ top: sec.offsetTop + span * ((i + 0.5) / KANJI.length), behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ───────── manifesto: words light up as you read ───────── */
  $$('[data-read]').forEach((p) => {
    const text = p.textContent;
    const isJa = p.classList.contains('ja');
    let parts;
    if (isJa && window.Intl && Intl.Segmenter) {
      parts = [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)].map((s) => s.segment);
    } else {
      parts = isJa ? text.split('') : text.split(/(\s+)/);
    }
    p.textContent = '';
    for (const part of parts) {
      if (/^\s+$/.test(part)) { p.append(part); continue; }
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = part;
      p.append(s);
    }
  });

  /* ───────── schedule rail ───────── */
  // category dots on light cards
  const C = { cer: '#0c1430', food: '#b3283a', trad: '#b8862a', trip: '#2f8a55', host: '#2a5fc0', comp: '#a8477a' };
  const CAT = {
    '#0c1430': ['Ceremony', '式典'], '#b3283a': ['Food', '食'], '#b8862a': ['Tradition', '伝統'],
    '#2f8a55': ['Trip', '旅'], '#2a5fc0': ['Host family', 'ホスト'], '#a8477a': ['Company', '企業'],
  };
  const DAYS = [
    ['Aug 30 · Sun', 'Welcome Ceremony', 'ウェルカムセレモニー', 'Meet your host family, Keio students and alumni.', 'ホストファミリー、慶應生、卒業生が集まります。', C.cer],
    ['Aug 31 · Mon', 'Food Culture', '食文化', 'Japan, starting from the table.', '食をテーマにした一日です。', C.food],
    ['Sep 1 · Tue', 'Traditional Culture', '伝統文化', 'Sushi making, gagaku court music, an Awa dance lesson.', '寿司づくり、雅楽、阿波おどりなど。', C.trad],
    ['Sep 2 · Wed', 'Short Trip', '山梨ショートトリップ', 'Three days in Yamanashi.', '山梨で3日間を過ごします。', C.trip],
    ['Sep 3 · Thu', 'Short Trip', '山梨ショートトリップ', 'Yamanashi, day two.', '山梨 2日目。', C.trip],
    ['Sep 4 · Fri', 'Short Trip', '山梨ショートトリップ', 'Yamanashi, day three.', '山梨 3日目。', C.trip],
    ['Sep 5 · Sat', 'Host Family Day', 'ホストファミリーデイ', 'A free day with your host family.', 'ホストファミリーと自由に過ごします。', C.host],
    ['Sep 6 · Sun', 'Host Family Day', 'ホストファミリーデイ', 'A second day with your host family.', 'ホストファミリーと過ごす2日目。', C.host],
    ['Sep 7 · Mon', 'Company Visit', '企業訪問', 'A visit to a major Japanese corporation.', '日本の企業を訪問します。', C.comp],
    ['Sep 8 · Tue', 'Food Culture', '食文化', 'A second day on food culture.', '食をテーマにした2日目です。', C.food],
    ['Sep 9 · Wed', 'Company Visit', '企業訪問', 'A second company visit.', '2回目の企業訪問です。', C.comp],
    ['Sep 10 · Thu', 'Hayama Day', '葉山 1日目', 'A temple visit with meditation and a talk with the head priest, then the beach.', 'お寺での瞑想や住職のお話、ビーチでのアクティビティ。', C.trip],
    ['Sep 11 · Fri', 'Hayama Day', '葉山 2日目', 'A scavenger hunt at Shonan International Village, crafts with local children, Morito Shrine.', '湘南国際村でのスカベンジャーハント、森戸神社の参拝など。', C.trip],
    ['Sep 12 · Sat', 'Farewell Ceremony', 'フェアウェルセレモニー', 'Presentations on what the two weeks taught us.', '2週間の学びを発表します。', C.cer],
  ];
  const rail = $('#rail');
  rail.innerHTML = DAYS.map((d, i) => `
    <article class="day" style="--c:${d[5]}">
      <div class="day-top"><span>${d[0]}</span><span class="day-cat"><span class="en">${CAT[d[5]][0]}</span><span class="ja">${CAT[d[5]][1]}</span></span></div>
      <p class="day-n">${String(i + 1).padStart(2, '0')}</p>
      <h3><span class="en">${d[1]}</span><span class="ja">${d[2]}</span></h3>
      <p><span class="en">${d[3]}</span><span class="ja">${d[4]}</span></p>
    </article>`).join('');

  const railBar = $('#railBar');
  const railProgress = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    railBar.style.transform = `scaleX(${clamp(max > 0 ? rail.scrollLeft / max : 1, 0.06, 1)})`;
    const [prev, next] = $$('.rail-arrows button');
    if (prev) { prev.disabled = rail.scrollLeft < 2; next.disabled = rail.scrollLeft > max - 2; }
  };
  rail.addEventListener('scroll', railProgress, { passive: true });
  $$('.rail-arrows button').forEach((b) => b.addEventListener('click', () => {
    const card = rail.querySelector('.day');
    const stepW = card ? card.offsetWidth + 16 : 296;
    rail.scrollBy({ left: Number(b.dataset.dir) * stepW * 2, behavior: reduced ? 'auto' : 'smooth' });
  }));

  // mouse drag: 1:1 while held, then carry the release velocity forward
  (function dragRail() {
    let down = false, moved = false, startX = 0, startLeft = 0, last = [], coast = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      cancelAnimationFrame(coast);
      down = true; moved = false; startX = e.clientX; startLeft = rail.scrollLeft; last = [[e.clientX, e.timeStamp]];
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; rail.classList.add('dragging'); }
      rail.scrollLeft = startLeft - dx;
      last.push([e.clientX, e.timeStamp]);
      if (last.length > 5) last.shift();
    });
    window.addEventListener('pointerup', (e) => {
      if (!down) return;
      down = false;
      if (!moved) return;
      const [x0, t0] = last[0];
      let v = (e.timeStamp - t0) > 0 ? (e.clientX - x0) / (e.timeStamp - t0) : 0; // px per ms
      if (e.timeStamp - last[last.length - 1][1] > 80) v = 0;
      const rate = 0.996; // per ms exponential decay, like native scrolling
      let prev = performance.now();
      const step = (now) => {
        const dt = Math.min(32, now - prev); prev = now;
        rail.scrollLeft -= v * dt;
        v *= Math.pow(rate, dt);
        if (Math.abs(v) > 0.02) coast = requestAnimationFrame(step);
        else rail.classList.remove('dragging');
      };
      if (reduced || Math.abs(v) < 0.05) rail.classList.remove('dragging');
      else coast = requestAnimationFrame(step);
    });
    rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener('dragstart', (e) => e.preventDefault());
  })();

  /* ───────── faces on the "meet the team" card ───────── */
  const faces = $('#doorFaces');
  if (faces && window.SKIP_MEMBERS) {
    faces.innerHTML = window.SKIP_MEMBERS.slice(0, 8)
      .map((m) => `<img src="assets/members/${m.photo}" alt="" loading="lazy" width="576" height="720">`).join('');
  }

  /* ───────── nav: mark where you are ───────── */
  const navLinks = $$('.nav-links a');
  const spots = navLinks.map((a) => { const h = a.getAttribute('href'); return h.charAt(0) === '#' ? $(h) : null; });

  /* ───────── scroll-driven sections ───────── */
  const pins = { manifesto: $('#philosophy'), history: $('#history'), opener: $('#unveiled'), wa: $('#wa') };
  const track = $('#track'), thread = $('#thread'), eras = $$('.era');
  const openerPhoto = $('#openerPhoto'), openerCopy = $('#openerCopy');
  const phone = window.matchMedia('(max-width: 767px)');
  let vh = window.innerHeight, vw = window.innerWidth;
  let trackMax = 0, eraLeft = [], trackW = 1;

  function layout() {
    vh = window.innerHeight; vw = window.innerWidth;
    trackW = track.scrollWidth;
    trackMax = Math.max(0, trackW - vw);
    eraLeft = eras.map((e) => e.offsetLeft);
  }
  const prog = (el) => {
    const r = el.getBoundingClientRect();
    return { p: clamp(-r.top / Math.max(1, r.height - vh)), near: r.top < vh * 1.2 && r.bottom > -vh * 0.2 };
  };

  let ticking = false;
  function onScroll() {
    ticking = false;

    // manifesto
    let s = prog(pins.manifesto);
    if (s.near && !reduced) {
      const words = $$(root.dataset.lang === 'ja' ? '.manifesto-text.ja .w' : '.manifesto-text.en .w');
      const lit = Math.round(clamp((s.p - 0.04) / 0.82) * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }

    // history: the track slides sideways, the thread follows (desktop only)
    s = prog(pins.history);
    if (s.near && !reduced && !phone.matches) {
      const shift = s.p * trackMax;
      track.style.transform = `translate3d(${-shift}px,0,0)`;
      const reach = shift + vw * 0.72;
      thread.style.clipPath = `inset(0 ${Math.max(0, 100 - (reach / trackW) * 100)}% 0 0)`;
      eras.forEach((e, i) => e.classList.toggle('on', eraLeft[i] < reach));
    }

    // opener: the photograph grows to fill the screen
    s = prog(pins.opener);
    if (s.near && !reduced) {
      const t = clamp(s.p / 0.72);
      const e = 1 - Math.pow(1 - t, 3);
      const small = vw <= 820;
      const iy = (small ? 24 : 18) * (1 - e), ix = (small ? 9 : 22) * (1 - e);
      openerPhoto.style.clipPath = `inset(${iy}% ${ix}% round ${28 * (1 - e)}px)`;
      openerCopy.style.transform = `scale(${0.9 + 0.1 * e})`;
    }

    // wa
    s = prog(pins.wa);
    if (s.near && !reduced) setWa(Math.min(KANJI.length - 1, Math.floor(s.p * KANJI.length)), reduced);

    // nav
    let here = -1;
    spots.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.5 && r.bottom > vh * 0.5) here = i;
    });
    navLinks.forEach((a, i) => {
      if (!spots[i]) return;
      a.classList.toggle('is-here', i === here);
      if (i === here) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ───────── resize ───────── */
  let rz = 0, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      layout();
      if (Math.abs(window.innerWidth - lastW) > 1 || Math.abs(hero.h - cloth.offsetHeight) > 80) {
        lastW = window.innerWidth;
        hero.measure();
        sewLogo(true);
        wa.measure();
        if (waIndex >= 0) sewKanji(waIndex, true);
      }
      onScroll(); railProgress();
    }, 180);
  });

  /* ───────── go ───────── */
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  Promise.race([fontsReady, wait(1500)]).then(() => {
    layout();
    hero.measure();
    sewLogo(false);
    railProgress();
    onScroll();
  });
  const kanjiFont = document.fonts && document.fonts.load
    ? document.fonts.load('800 100px "Shippori Mincho"', KANJI.map((k) => k[0]).join(''))
    : Promise.resolve();
  Promise.race([kanjiFont, wait(2500)]).catch(() => {}).then(() => {
    wa.measure();
    waReady = true;
    if (reduced) setWa(0, true);
    onScroll();
  });
  window.addEventListener('load', () => { layout(); onScroll(); });
})();
