/* SKIP — the opening film.
   It opens by sewing just the logo, quickly, so nobody who scrolls straight away misses it. Then the five pieces
   of cloth from the logo (red, green, blue, gold, cream) change shape and place:
   a letter → a paper plane → two circles meeting → Mt. Fuji → a home → the pen nib,
   and then S K I P is sewn beside the nib, thread by thread.
   Each scene lists five outlines in a 640 × 340 box centred on 0,0. */
(function () {
  'use strict';
  const host = document.getElementById('cloth');
  if (!host) return;
  const hero = document.getElementById('top');
  const C = window.SKIP_COLORS;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 144;

  /* ───── outlines ───── */
  const circle = (x, y, r) => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const lens = (d, r) => { // what two circles at ±d share
    const h = Math.acos(d / r), p = [];
    for (let i = 0; i <= 30; i++) { const a = -h + (2 * h * i) / 30; p.push([-d + Math.cos(a) * r, Math.sin(a) * r]); }
    for (let i = 1; i < 30; i++) { const a = Math.PI - h + (2 * h * i) / 30; p.push([d + Math.cos(a) * r, Math.sin(a) * r]); }
    return p;
  };
  // walk the outline in N even steps, clockwise from its highest point, so any outline can turn into any other
  function even(p) {
    let area = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0) p = p.slice().reverse();
    let top = 0;
    p.forEach((q, i) => { if (q[1] < p[top][1] - 0.01) top = i; });
    p = p.slice(top).concat(p.slice(0, top));
    const L = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); });
    const sum = L.reduce((a, b) => a + b, 0) || 1;
    const out = [];
    let i = 0, base = 0;
    for (let n = 0; n < N; n++) {
      const d = (n / N) * sum;
      while (i < L.length - 1 && base + L[i] < d) base += L[i++];
      const a = p[i], b = p[(i + 1) % p.length], t = L[i] ? (d - base) / L[i] : 0;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    // keep true corners: move the nearest sample onto each one
    if (p.length < 20) for (const c of p) {
      let best = 0, bd = 1e9;
      out.forEach((q, j) => { const e = Math.hypot(q[0] - c[0], q[1] - c[1]); if (e < bd) { bd = e; best = j; } });
      out[best] = c;
    }
    return out;
  }

  /* ───── scenes: outline and thread angle for each colour ───── */
  const ORDER = ['cream', 'blue', 'green', 'red', 'gold'];
  const SCENES = [
    { bg: '#c3d6f0', z: ORDER, s: { // a letter arrives
      cream: [rect(-180, -112, 360, 232), 3], red: [[[-180, -112], [180, -112], [0, 34]], 90],
      gold: [circle(0, 26, 27), 30], blue: [[[-180, 96], [-30, 96], [-54, 120], [-180, 120]], 0], green: [[[54, 96], [180, 96], [180, 120], [30, 120]], 0] } },
    { bg: '#f3cf7c', z: ['gold', 'green', 'cream', 'red', 'blue'], s: { // a paper plane
      cream: [[[232, -130], [-216, -46], [-70, 28]], -10], red: [[[232, -130], [-70, 28], [-52, 142]], -40],
      blue: [[[232, -130], [-24, 52], [96, 128]], -58], gold: [circle(-176, -112, 40), 20], green: [[[-262, 96], [-116, 62], [-124, 76], [-270, 110]], -12] } },
    { bg: '#f4e9d6', z: ['cream', 'green', 'red', 'blue', 'gold'], s: { // two circles meet
      red: [circle(-84, 0, 138), -30], blue: [circle(84, 0, 138), 30], gold: [lens(84, 138), 90],
      green: [circle(238, -122, 24), 10], cream: [circle(-238, 122, 24), 10] } },
    { bg: '#f1c9bf', z: ['red', 'blue', 'cream', 'gold', 'green'], s: { // Mt. Fuji
      blue: [[[-250, 140], [-58, -118], [58, -118], [250, 140]], 62],
      cream: [[[-58, -118], [58, -118], [104, -56], [66, -24], [34, -58], [0, -10], [-34, -56], [-68, -22], [-104, -56]], 90],
      red: [circle(196, -92, 56), -30], gold: [[[60, 140], [196, 66], [312, 140]], 25], green: [[[-318, 140], [-168, 44], [30, 140]], -25] } },
    { bg: '#cfe0c6', z: ['green', 'cream', 'blue', 'gold', 'red'], s: { // a home
      cream: [rect(-132, -22, 264, 164), 90], red: [[[-184, -16], [0, -150], [184, -16]], 14],
      blue: [rect(-78, 42, 74, 100), 0], gold: [circle(66, 54, 27), 40], green: [[[176, 142], [240, -34], [304, 142]], 60] } },
  ];
  const NIB = { // logo units, see logo() below
    red: [[[2, 55], [20, 65], [38, 68], [365, 68], [436, 88], [365, 108], [38, 108], [20, 111], [2, 121], [9, 100], [11, 88], [9, 76]], 0],
    green: [[[118, 2], [365, 68], [88, 68], [108, 48], [118, 24]], 15],
    blue: [[[118, 174], [365, 108], [88, 108], [108, 128], [118, 152]], -15],
    gold: [[[306, 77.5], [313, 80], [316, 85.5], [438, 88], [316, 90.5], [313, 96], [306, 98.5], [298, 95], [295.5, 88], [298, 81]], 0],
    cream: [circle(306, 88, 0.6), 0],
  };
  const LOGO_BG = '#0c1430';

  /* ───── cloth pieces: a tile of satin stitch per colour ───── */
  const canvas = document.createElement('canvas');
  canvas.className = 'stitch-layer';
  host.append(canvas);
  const ctx = canvas.getContext('2d');
  const letters = new Stitcher(host, { cloth: null }); // S K I P and the small line
  const garden = new Stitcher(host, { cloth: null });  // flowers you sew with a click
  const T = 252;
  function satin(hex, dpr) {
    const c = document.createElement('canvas');
    c.width = c.height = T * dpr;
    const x = c.getContext('2d');
    x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height);
    const rows = 84, sp = (T / rows) * dpr, len = 21 * dpr;
    let seed = 9;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let r = -1; r <= rows; r++) for (let i = -1; i <= T * dpr / len; i++) {
      const y = (r + 0.5) * sp, x0 = i * len + ((((r + 3) % 3) / 3) * len);
      Stitcher.prototype.drawStitch.call(null, x, [x0, y, x0 + len * 1.02, y, sp * 1.18, hex, (rand() * 5) | 0]);
    }
    return c;
  }
  let dpr = 1, W = 1, H = 1, tiles = {}, scenes = [], logoBox = { ox: 0, oy: 0, k: 1 };

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = host.offsetWidth; H = host.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    if (!tiles.red || tiles.dpr !== dpr) {
      tiles = { dpr };
      for (const k of ORDER) tiles[k] = ctx.createPattern(satin(C[k], dpr), 'repeat');
    }
    const tools = hero.querySelector('.hero-tools');
    const top = tools.offsetTop + tools.offsetHeight + 6; // clear of the hint and the buttons
    const bottom = hero.querySelector('.hero-copy').offsetTop - 18;
    const zone = Math.max(90, bottom - top);
    const cy = top + zone / 2;
    const k = Math.min((W * 0.92) / 640, zone / 322, 1.5);
    scenes = SCENES.map((sc) => ({
      bg: sc.bg, z: sc.z,
      s: Object.fromEntries(ORDER.map((c) => [c, { p: even(sc.s[c][0]).map(([x, y]) => [W / 2 + x * k, cy + y * k]), a: sc.s[c][1] }])),
    }));
    let LW = Math.min(W * 0.88, 980);
    if (LW * (200 / 900) > zone * 0.8) LW = zone * 0.8 * 4.5;
    const lk = LW / 900;
    logoBox = { k: lk, ox: (W - LW) / 2, oy: cy - 100 * lk };
    scenes.push({
      bg: LOGO_BG, z: ORDER, logo: true,
      s: Object.fromEntries(ORDER.map((c) => [c, { p: even(NIB[c][0]).map(([x, y]) => [logoBox.ox + (432 + x) * lk, logoBox.oy + (12 + y) * lk]), a: NIB[c][1] }])),
    });
  }

  /* ───── the lettering, in the order you would write it ───── */
  function lettering(plain) { // plain: the logo alone (S K I P and the nib), without the small line
    const { ox, oy, k } = logoBox;
    const sp = clamp(k * 2.5, 1.15, 2.7), maxLen = clamp(k * 16, 8, 16);
    const at = (fn) => (c) => { c.save(); c.translate(ox, oy); c.scale(k, k); fn(c); c.restore(); };
    const box = (x, y, w, h) => [ox + x * k - 4, oy + y * k - 4, w * k + 8, h * k + 8];
    const font = 'italic 700 168px "Times New Roman", Times, "Noto Serif", serif';
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const base = plain ? 156 : 122; // alone, the letters sit level with the nib
    let x = 30;
    const out = [];
    'SKIP'.split('').forEach((ch, i) => {
      const adv = probe.measureText(ch).width, lx = x;
      out.push(...letters.plan({
        paint: at((c) => { c.font = font; c.textBaseline = 'alphabetic'; c.fillText(ch, lx, base); }),
        box: box(lx - 14, base - 122, adv + 44, 132), angle: -28, color: ch === 'K' ? '#b3283a' : C.cream, sp, maxLen, seed: 11 + i,
      }));
      x += adv - 3;
    });
    const across = (list) => list.map((s) => [Math.floor((s[0] + s[2]) / (8 * dpr)), (s[1] + s[3]) / 2, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((e) => e[2]);
    if (plain) {
      const nib = ['blue', 'green', 'red'].flatMap((name, i) => {
        const p = NIB[name][0], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
        const x0 = Math.min(...xs), y0 = Math.min(...ys);
        return letters.plan({
          paint: at((c) => { c.beginPath(); p.forEach((q) => c.lineTo(432 + q[0], 12 + q[1])); c.fill(); }),
          box: box(432 + x0, 12 + y0, Math.max(...xs) - x0, Math.max(...ys) - y0), angle: NIB[name][1], color: C[name], sp, maxLen, seed: 41 + i,
        });
      });
      const g = NIB.gold[0];
      return out.concat(across(nib), letters.plan({
        paint: at((c) => { c.beginPath(); g.forEach((q) => c.lineTo(432 + q[0], 12 + q[1])); c.fill(); }),
        box: box(727, 88, 145, 24), angle: 0, color: C.gold, sp: sp * 0.7, maxLen, seed: 47,
      }));
    }
    const sub = (px) => `500 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    probe.font = sub(43);
    if ('letterSpacing' in probe) probe.letterSpacing = '1.5px';
    const label = 'STANFORD × KEIO';
    const px = 43 * Math.min(1, 424 / probe.measureText(label).width);
    out.push(...across(letters.plan({
      paint: at((c) => { c.font = sub(px); if ('letterSpacing' in c) c.letterSpacing = '1.5px'; c.textBaseline = 'alphabetic'; c.fillText(label, 30, 192); }),
      box: box(24, 152, 444, 48), angle: 68, color: C.cream, sp: Math.max(1, sp * 0.6), maxLen: 60, fat: 1.12, seed: 31,
    })));
    return out;
  }

  /* ───── drawing ───── */
  const ease = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - ((-2 * t + 2) ** 5) / 2);
  function piece(name, pts, angle, dy) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * dpr, (y + dy) * dpr) : ctx.moveTo(x * dpr, (y + dy) * dpr)));
    ctx.closePath();
    const pat = tiles[name];
    let cx = 0, cy = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    pat.setTransform(new DOMMatrix().translate((cx / N) * dpr, (cy / N + dy) * dpr).rotate(angle));
    ctx.save();
    ctx.shadowColor = 'rgba(12,20,48,.34)'; ctx.shadowBlur = 9 * dpr; ctx.shadowOffsetY = 4 * dpr;
    ctx.fillStyle = pat;
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 1.2 * dpr; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(12,20,48,.2)';
    ctx.stroke();
  }
  function draw(from, to, t, now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const z = t < 0.5 ? from.z : to.z;
    z.forEach((name) => {
      const i = ORDER.indexOf(name);
      const e = ease(clamp(t * 1.24 - i * 0.06));
      const a = from.s[name], b = to.s[name];
      const pts = e <= 0 ? a.p : e >= 1 ? b.p : a.p.map((p, j) => [p[0] + (b.p[j][0] - p[0]) * e, p[1] + (b.p[j][1] - p[1]) * e]);
      const calm = to.logo ? 1 - e : from.logo ? e : 1;
      piece(name, pts, a.a + (b.a - a.a) * e, Math.sin(now / 620 + i * 1.1) * 3.2 * calm);
    });
  }

  /* ───── playing ───── */
  const MORPH = 950, HOLD = 850, REST = 7000, SEW = 3000;
  const INTRO_SEW = 1200, INTRO_HOLD = 600; // the logo at the very start: sewn quickly, then a short look
  const LAST = SCENES.length; // index of the logo scene
  let at = 0, from = null, t0 = 0, raf = 0, sewn = false, visible = true, paused = false, still = 0, intro = false;
  const pauseBtn = document.getElementById('filmPause');

  function mood(sc) {
    hero.style.setProperty('--hero-bg', sc.bg);
    hero.classList.toggle('on-dark', !!sc.logo);
  }
  function go(i, now) {
    from = scenes[at]; at = i; t0 = now; sewn = false; intro = false;
    mood(scenes[at]);
    if (!scenes[at].logo) letters.base.style.opacity = 0;
  }
  function sewLetters(instant, start = 0) {
    sewn = true;
    letters.clear();
    letters.base.style.opacity = 1;
    return letters.run(lettering(intro), { duration: intro ? INTRO_SEW : SEW, instant, start });
  }
  function tick(now) {
    raf = 0;
    if (!visible || paused) { still = still || now; return; }
    if (still) { t0 += now - still; still = 0; }
    if (intro && letters.jobs.length) t0 = now - MORPH; // the short look starts once the logo is finished
    const dt = now - t0, sc = scenes[at];
    const t = clamp(dt / MORPH);
    if (sc.logo && t >= 1 && !sewn) { draw(sc, sc, 1, now); sewLetters(false); }
    if (!(sc.logo && t >= 1)) draw(from, sc, t, now);
    if (dt > MORPH + (intro ? INTRO_HOLD : sc.logo ? SEW + REST : HOLD)) go((at + 1) % scenes.length, now);
    raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (from && !raf && !reduced) raf = requestAnimationFrame(tick); };

  function showLogo(instant, first = false) { // straight to the logo
    intro = first;
    at = LAST; from = scenes[LAST]; mood(scenes[LAST]);
    if (intro) ctx.clearRect(0, 0, canvas.width, canvas.height); // the nib is sewn too
    else draw(scenes[LAST], scenes[LAST], 1, 0);
    sewLetters(instant);
    t0 = performance.now() - MORPH; still = 0;
  }
  function start() {
    layout();
    if (reduced) { showLogo(true); return; }
    showLogo(false, true);
    wake();
  }

  if (pauseBtn) {
    if (reduced) pauseBtn.hidden = true;
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      if (!paused) wake();
    });
  }
  document.getElementById('restitch').addEventListener('click', () => {
    if (!from) return; // not started yet
    garden.extras = []; garden.clear();
    paused = false; if (pauseBtn) pauseBtn.setAttribute('aria-pressed', 'false');
    showLogo(false);
    wake();
  });
  const PETALS = ['#f1e9d8', '#e9a3b0', '#e0ad43', '#c8364a', '#8fb4ee'];
  host.addEventListener('click', (e) => {
    const r = host.getBoundingClientRect();
    const petal = PETALS[(Math.random() * PETALS.length) | 0];
    garden.flower(e.clientX - r.left, e.clientY - r.top, 13 + Math.random() * 9, { petal, knot: petal === '#e0ad43' ? '#f1e9d8' : '#e0ad43', leaf: '#3f9a66' });
  });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) wake(); }).observe(hero);

  function relayout() {
    if (!from) return;
    const job = letters.jobs[0], sewnSoFar = job ? job.spent / job.duration : 1;
    layout();
    letters.measure(); garden.measure(); garden.redrawExtras();
    from = scenes[at];
    if (scenes[at].logo && (sewn || reduced)) { if (!intro) draw(from, from, 1, 0); sewLetters(sewnSoFar >= 1, sewnSoFar); }
    else draw(from, from, 1, 0);
  }
  let rz = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (host.offsetWidth !== W || host.offsetHeight !== H) relayout(); }, 180);
  });
  window.addEventListener('skip:lang', () => requestAnimationFrame(relayout));

  // start at once; if the web fonts then move the title, fit the film to the new space
  const space = () => `${hero.querySelector('.hero-tools').offsetHeight}/${hero.querySelector('.hero-copy').offsetTop}`;
  letters.measure(); garden.measure(); start();
  const before = space();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (space() !== before) relayout(); });
})();
