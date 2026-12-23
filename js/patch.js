/* SKIP — the cloth behind every colour field, and the embroidered motifs that sit on it.
   <span class="patch" data-patch="shippo" data-c="blue" data-spin="0.05"></span>
   A motif is sewn the first time it scrolls into view. data-spin turns it as you scroll. */
(function () {
  'use strict';
  const COLORS = { red: '#b3283a', green: '#2f8a55', blue: '#2a5fc0', gold: '#e0ad43', cream: '#f1e9d8', navy: '#1b2a5c', pink: '#e39a9a', sky: '#8fb4ee' };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const D = Math.PI / 180;

  /* the weave, shared by every .field through a CSS variable */
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const tile = Stitcher.weave({ contrast: 1 }, dpr);
  document.documentElement.style.setProperty('--weave', `url(${tile.toDataURL()})`);
  document.documentElement.style.setProperty('--weave-size', `${tile.width / dpr}px`);

  /* ───── sashiko: running stitches along a line, in a 100 × 100 box ───── */
  const seg = (x0, y0, x1, y1) => ({ len: Math.hypot(x1 - x0, y1 - y0), at: (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t] });
  const arc = (cx, cy, r, a0 = 0, a1 = TAU) => ({ len: Math.abs(a1 - a0) * r, at: (t) => { const a = a0 + (a1 - a0) * t; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; } });
  function dashes(lines, k, color, { step = 5.2, w = 1.25, keep } = {}) {
    const out = [];
    for (const l of lines) {
      const n = Math.max(1, Math.round(l.len / step));
      for (let i = 0; i < n; i++) {
        const a = l.at((i + 0.17) / n), b = l.at((i + 0.83) / n);
        if (keep && !keep((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l)) continue;
        out.push([a[0] * k, a[1] * k, b[0] * k, b[1] * k, w * k, color, (i * 3) % 5]);
      }
    }
    return out;
  }

  const LINES = {
    // 七宝: linked circles
    shippo() {
      const r = 16.5, out = [];
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) out.push(arc(50 + i * r, 50 + j * r, r));
      return { lines: out, step: 5.2, w: 1.2 };
    },
    // 麻の葉: hemp leaf
    asanoha() {
      const out = [], R = 48, P = (a, r) => [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
      for (let i = 0; i < 6; i++) {
        const a = i * 60 * D - Math.PI / 2, b = a + 60 * D;
        const v = P(a, R), u = P(b, R), g = P(a + 30 * D, R / Math.sqrt(3));
        out.push(seg(...v, ...u), seg(50, 50, ...v), seg(...g, 50, 50), seg(...g, ...v), seg(...g, ...u));
      }
      return { lines: out, step: 4.8, w: 1.2 };
    },
    // 青海波: waves
    seigaiha() {
      const R = 16, out = [], rows = [];
      for (let j = 0; j < 6; j++) for (let i = -1; i < 5; i++) rows.push([i * R * 2 + (j % 2 ? R : 0) + 2, 18 + j * R, j]);
      for (const [cx, cy, j] of rows) for (const r of [15, 10.5, 6]) out.push(Object.assign(arc(cx, cy, r, Math.PI, TAU), { row: j }));
      const keep = (x, y, l) => x > 0 && x < 100 && y > 0 && y < 100
        && !rows.some(([cx, cy, j]) => j > l.row && Math.hypot(x - cx, y - cy) < 16.4);
      return { lines: out, step: 4.4, w: 1.2, keep };
    },
    ring: () => ({ lines: [arc(50, 50, 47), arc(50, 50, 38), arc(50, 50, 29)], step: 5.4, w: 1.4 }),
  };

  /* ───── satin: filled shapes, drawn in the same box ───── */
  const poly = (...p) => (c) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const disc = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const wedge = (a0, a1, r0, r1) => (c) => { c.beginPath(); c.arc(50, 78, r1, a0 * D, a1 * D); c.arc(50, 78, r0, a1 * D, a0 * D, true); c.closePath(); c.fill(); };
  const FILLS = {
    disc: (c) => [[disc(50, 50, 48), c, -32]],
    half: (c) => [[(x) => { x.beginPath(); x.arc(50, 74, 48, Math.PI, TAU); x.fill(); }, c, -58]],
    tri: (c) => [[poly([4, 90], [50, 8], [96, 90]), c, 20]],
    // two circles and what they share
    pair: () => [[disc(35, 50, 33), 'red', -30], [disc(65, 50, 33), 'blue', 30],
      [(x) => { x.beginPath(); x.arc(35, 50, 33, -62.96 * D, 62.96 * D); x.arc(65, 50, 33, 117.04 * D, 242.96 * D); x.fill(); }, 'gold', 90]],
    // 扇: folding fan
    fan: () => ['red', 'gold', 'cream', 'green', 'blue'].map((k, i) => [wedge(196 + i * 29.6, 196 + (i + 1) * 29.6, 20, 72), k, 210 + i * 29.6]),
    // the pen nib from the logo, standing up
    nib: () => [
      [poly([38, 100], [62, 100], [60, 26], [50, 2], [40, 26]), 'red', 90],
      [poly([40, 26], [3, 78], [22, 74], [40, 90]), 'green', 65],
      [poly([60, 26], [97, 78], [78, 74], [60, 90]), 'blue', 115],
      [(x) => { disc(50, 34, 4)(x); poly([48.4, 34], [51.6, 34], [50, 4])(x); }, 'gold', 90]],
    fuji: () => [
      [disc(76, 26, 16), 'red', -30],
      [poly([2, 92], [40, 26], [60, 26], [98, 92]), 'blue', 60],
      [poly([40, 26], [60, 26], [70, 43], [61, 52], [55, 44], [49, 55], [43, 45], [36, 52], [30, 43]), 'cream', 90]],
    house: () => [
      [poly([14, 46], [86, 46], [86, 94], [14, 94]), 'cream', 90],
      [poly([4, 48], [50, 8], [96, 48]), 'red', 12],
      [poly([42, 62], [60, 62], [60, 94], [42, 94]), 'blue', 0], [disc(73, 64, 6), 'gold', 40]],
    letter: () => [
      [poly([4, 20], [96, 20], [96, 82], [4, 82]), 'cream', 4],
      [poly([4, 20], [96, 20], [50, 56]), 'red', 90], [disc(50, 54, 7), 'gold', 30]],
  };

  function sew(el) {
    const kind = el.dataset.patch;
    const st = el._st;
    const k = st.w / 100;
    const color = COLORS[el.dataset.c] || COLORS.blue;
    let stitches;
    if (LINES[kind]) {
      const m = LINES[kind]();
      stitches = dashes(m.lines, k * st.dpr, color, m);
    } else {
      const sp = Math.max(1.5, Math.min(2.9, k * 0.85));
      stitches = FILLS[kind](color).flatMap(([paint, c, angle], i) => st.plan({
        paint: (x) => { x.save(); x.scale(k, k); paint(x); x.restore(); },
        box: [0, 0, st.w, st.h], angle, color: COLORS[c] || c, sp, maxLen: 15, seed: 60 + i,
      }));
    }
    st.run(stitches, { duration: 1500, needle: false, instant: el.dataset.sewn === '1' }).then(() => {});
    el.dataset.sewn = '1';
  }
  function open(el) {
    if (!el._st) el._st = new Stitcher(el, { cloth: null });
    else el._st.measure();
    if (el._st.w > 4) sew(el);
  }

  const all = [...document.querySelectorAll('.patch')];
  all.forEach((el) => el.setAttribute('aria-hidden', 'true'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); open(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    all.forEach((el) => io.observe(el));
  } else all.forEach(open);

  let rz = 0, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return; // mobile toolbars only change the height
    lastW = window.innerWidth;
    clearTimeout(rz);
    rz = setTimeout(() => all.forEach((el) => { if (el._st) { el._st.clear(); open(el); } }), 220);
  });

  /* turn with the scroll */
  const spinners = all.filter((el) => el.dataset.spin);
  if (!reduced && spinners.length) {
    let t = 0;
    const turn = () => {
      t = 0;
      const vh = window.innerHeight;
      for (const el of spinners) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        el.style.rotate = `${((vh - r.top) * Number(el.dataset.spin)).toFixed(2)}deg`;
      }
    };
    window.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(turn); }, { passive: true });
    turn();
  }
  window.SKIP_COLORS = COLORS;
})();
