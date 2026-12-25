/* SKIP — embroidery engine.
   Turns any filled shape (vector path or text glyph) into rows of satin stitches,
   then lays them down thread by thread on a woven cloth drawn in canvas. */
(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // mix a colour toward white (amt > 0) or black (amt < 0)
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const t = amt > 0 ? 255 : 0;
    const k = Math.abs(amt);
    const m = (c) => Math.round(c + (t - c) * k);
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }
  const shadeCache = new Map();
  function threadShades(hex) {
    if (!shadeCache.has(hex)) {
      shadeCache.set(hex, {
        body: [-0.14, -0.07, 0, 0.05, 0.1].map((a) => shade(hex, a)),
        hi: shade(hex, 0.55),
      });
    }
    return shadeCache.get(hex);
  }

  // deterministic noise so a resize redraws the same hand
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class Stitcher {
    /**
     * @param {HTMLElement} host  element that receives the canvases (position: relative/absolute)
     * @param {object} opts  { cloth: {base, warp, weft}, vignette: bool }
     */
    constructor(host, opts) {
      this.host = host;
      this.opts = Object.assign({ cloth: { base: '#0c1430' }, vignette: true }, opts);
      this.base = document.createElement('canvas');
      this.over = document.createElement('canvas');
      this.base.className = 'stitch-layer';
      this.over.className = 'stitch-layer stitch-needle';
      this.base.setAttribute('aria-hidden', 'true');
      this.over.setAttribute('aria-hidden', 'true');
      host.append(this.base, this.over);
      this.ctx = this.base.getContext('2d');
      this.octx = this.over.getContext('2d');
      this.jobs = [];       // running stitch animations
      this.done = [];       // stitches already on the cloth (device px)
      this.extras = [];     // click motifs, stored normalised so they survive a resize
      this.raf = 0;
      this.needle = null;
      this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this._tick = this._tick.bind(this);
      this.measure();
    }

    measure() {
      const r = this.host.getBoundingClientRect();
      this.dpr = DPR();
      this.w = Math.max(1, Math.round(r.width));
      this.h = Math.max(1, Math.round(r.height));
      for (const c of [this.base, this.over]) {
        c.width = this.w * this.dpr;
        c.height = this.h * this.dpr;
      }
      this.drawCloth();
    }

    /* ---------- cloth ---------- */
    /** one repeat of the woven cloth, as a see-through canvas tile */
    static weave(cloth, dpr) {
      const pitch = Math.round(3 * dpr);
      const T = pitch * 64;
      const tile = document.createElement('canvas');
      tile.width = tile.height = T;
      const t = tile.getContext('2d');
      const rand = rng(7);
      const light = cloth.light || '255,255,255';
      const dark = cloth.dark || '0,0,0';
      const k = cloth.contrast || 1;
      for (let y = 0; y < T; y += pitch) {
        t.fillStyle = `rgba(${light},${(0.02 + rand() * 0.05) * k})`;
        t.fillRect(0, y, T, Math.ceil(pitch * 0.55));
      }
      for (let x = 0; x < T; x += pitch) {
        t.fillStyle = `rgba(${dark},${(0.05 + rand() * 0.09) * k})`;
        t.fillRect(x, 0, Math.ceil(pitch * 0.45), T);
      }
      for (let y = 0; y < T; y += pitch) {
        for (let x = 0; x < T; x += pitch) {
          if (((x + y) / pitch) % 2 === 0) {
            t.fillStyle = `rgba(${light},${(0.03 + rand() * 0.05) * k})`;
            t.fillRect(x, y, Math.ceil(pitch * 0.55), Math.ceil(pitch * 0.55));
          }
        }
      }
      return tile;
    }

    drawCloth() {
      const { ctx, dpr } = this;
      const W = this.base.width, H = this.base.height;
      const cloth = this.opts.cloth;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!cloth) { ctx.clearRect(0, 0, W, H); return; } // thread only, no cloth behind it
      ctx.fillStyle = cloth.base;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = ctx.createPattern(Stitcher.weave(cloth, dpr), 'repeat');
      ctx.fillRect(0, 0, W, H);

      if (this.opts.vignette) {
        const g = ctx.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.75);
        g.addColorStop(0, `rgba(${cloth.light || '255,255,255'},${cloth.glow == null ? 0.07 : cloth.glow})`);
        g.addColorStop(0.45, 'rgba(0,0,0,0)');
        g.addColorStop(1, `rgba(0,0,0,${cloth.edge == null ? 0.5 : cloth.edge})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    }

    /* ---------- shape -> stitches ---------- */
    /**
     * shape: { paint(ctx), box:[x,y,w,h] (css px), angle (deg), color, sp (css px between rows),
     *          maxLen (css px), seed }
     * returns stitches in device px: [x0,y0,x1,y1,width,color,shadeIndex]
     */
    plan(shape) {
      const dpr = this.dpr;
      const [bx, by, bw, bh] = shape.box;
      const mw = Math.max(2, Math.ceil(bw * dpr)), mh = Math.max(2, Math.ceil(bh * dpr));
      const m = document.createElement('canvas');
      m.width = mw; m.height = mh;
      const mc = m.getContext('2d', { willReadFrequently: true });
      mc.setTransform(dpr, 0, 0, dpr, -bx * dpr, -by * dpr);
      mc.fillStyle = '#fff';
      shape.paint(mc);
      const data = mc.getImageData(0, 0, mw, mh).data;
      const inside = (x, y) => {
        x = x | 0; y = y | 0;
        if (x < 0 || y < 0 || x >= mw || y >= mh) return false;
        return data[(y * mw + x) * 4 + 3] > 110;
      };

      const rand = rng(shape.seed || 1);
      const a = (shape.angle || 0) * Math.PI / 180;
      const ux = Math.cos(a), uy = Math.sin(a);
      const nx = -uy, ny = ux;
      const cx = mw / 2, cy = mh / 2;
      const R = Math.hypot(mw, mh) / 2 + 2;
      const sp = shape.sp * dpr;
      const maxLen = (shape.maxLen || 16) * dpr;
      const width = sp * (shape.fat || 1.3);
      const out = [];
      let row = 0;
      for (let d = -R; d <= R; d += sp, row++) {
        const runs = [];
        let start = null;
        for (let t = -R; t <= R; t += 1) {
          const inn = inside(cx + ux * t + nx * d, cy + uy * t + ny * d);
          if (inn && start === null) start = t;
          else if (!inn && start !== null) { runs.push([start, t]); start = null; }
        }
        if (start !== null) runs.push([start, R]);
        const rowSt = [];
        for (const [t0, t1] of runs) {
          const len = t1 - t0;
          if (len < 1.2 * dpr) continue;
          const k = Math.max(1, Math.round(len / maxLen));
          const seg = len / k;
          let prev = t0 - rand() * 0.6 * dpr;
          for (let i = 1; i <= k; i++) {
            let b = i === k ? t1 + rand() * 0.6 * dpr
              : t0 + seg * i + ((row % 3) - 1) * seg * 0.3 + (rand() - 0.5) * seg * 0.18;
            const j = (rand() - 0.5) * sp * 0.25;
            rowSt.push([
              bx * dpr + cx + ux * prev + nx * (d + j), by * dpr + cy + uy * prev + ny * (d + j),
              bx * dpr + cx + ux * b + nx * (d + j), by * dpr + cy + uy * b + ny * (d + j),
              width, shape.color, (rand() * 5) | 0,
            ]);
            prev = b - seg * 0.06;
          }
        }
        if (row % 2) { // boustrophedon, so the needle travels like a hand would
          rowSt.reverse();
          for (const s of rowSt) { const a0 = s[0], a1 = s[1]; s[0] = s[2]; s[1] = s[3]; s[2] = a0; s[3] = a1; }
        }
        for (const s of rowSt) out.push(s);
      }
      return out;
    }

    drawStitch(ctx, s) {
      const x0 = s[0], y0 = s[1], x1 = s[2], y1 = s[3], w = s[4];
      const sh = threadShades(s[5]);
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      let px = -dy / len, py = dx / len;
      if (px + py > 0) { px = -px; py = -py; } // light comes from the top left
      ctx.lineCap = 'round';
      // cast shadow
      ctx.lineWidth = w;
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.moveTo(x0 + w * 0.3, y0 + w * 0.42); ctx.lineTo(x1 + w * 0.3, y1 + w * 0.42);
      ctx.stroke();
      // thread body
      ctx.strokeStyle = sh.body[s[6]];
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      // sheen
      if (len > w * 1.2) {
        const e = 0.16;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = w * 0.3;
        ctx.strokeStyle = sh.hi;
        ctx.beginPath();
        ctx.moveTo(x0 + dx * e + px * w * 0.2, y0 + dy * e + py * w * 0.2);
        ctx.lineTo(x1 - dx * e + px * w * 0.2, y1 - dy * e + py * w * 0.2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    /* ---------- running ---------- */
    /** stitch a list of shapes; resolves when the last thread is tied off */
    sew(shapes, { duration = 5000, instant = false, keep = true, needle = true } = {}) {
      const stitches = [];
      for (const sh of shapes) for (const s of this.plan(sh)) stitches.push(s);
      return this.run(stitches, { duration, instant, keep, needle });
    }

    /** start: how much is already sewn, 0–1 (to carry on after a resize) */
    run(stitches, { duration = 1000, instant = false, keep = true, needle = true, start = 0 } = {}) {
      return new Promise((resolve) => {
        if (instant || this.reduced || !stitches.length) {
          for (const s of stitches) this.drawStitch(this.ctx, s);
          if (keep) for (const s of stitches) this.done.push(s);
          resolve();
          return;
        }
        this.jobs.push({ stitches, i: 0, spent: start * duration, last: 0, duration, keep, needle, resolve });
        if (!this.raf) this.raf = requestAnimationFrame(this._tick);
      });
    }

    _tick(now) {
      this.raf = 0;
      let lead = null;
      for (const job of this.jobs) {
        // a busy moment slows the needle down; it never skips stitches
        if (job.last) job.spent += Math.min(now - job.last, 100);
        job.last = now;
        const p = clamp(job.spent / job.duration, 0, 1);
        // gentle ease so the first stitches are readable and the last ones settle
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const target = Math.round(e * job.stitches.length);
        for (; job.i < target; job.i++) {
          const s = job.stitches[job.i];
          this.drawStitch(this.ctx, s);
          if (job.keep) this.done.push(s);
        }
        if (job.needle && job.i > 0 && job.i < job.stitches.length) lead = job.stitches[job.i - 1];
        if (p >= 1) { job.finished = true; job.resolve(); }
      }
      this.jobs = this.jobs.filter((j) => !j.finished);
      this.drawNeedle(lead);
      if (this.jobs.length) this.raf = requestAnimationFrame(this._tick);
    }

    drawNeedle(s) {
      const c = this.octx, dpr = this.dpr;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, this.over.width, this.over.height);
      if (!s) { this.needle = null; return; }
      const tx = s[2], ty = s[3];
      if (!this.needle) this.needle = { x: tx, y: ty };
      const n = this.needle;
      n.x += (tx - n.x) * 0.3; n.y += (ty - n.y) * 0.3;
      const L = 54 * dpr;
      const ax = 0.62, ay = -0.78; // needle leans up and to the right
      const ex = n.x + ax * L, ey = n.y + ay * L;
      // trailing thread, from the eye back down into the cloth
      c.lineCap = 'round';
      c.strokeStyle = s[5];
      c.globalAlpha = 0.85;
      c.lineWidth = 1.4 * dpr;
      c.beginPath();
      c.moveTo(ex, ey);
      c.quadraticCurveTo(ex + 26 * dpr, ey + 34 * dpr, tx, ty);
      c.stroke();
      c.globalAlpha = 1;
      // steel
      const g = c.createLinearGradient(n.x, n.y, ex, ey);
      g.addColorStop(0, '#f4f6fa'); g.addColorStop(0.5, '#aab2c2'); g.addColorStop(1, '#e9edf3');
      c.strokeStyle = 'rgba(0,0,0,0.35)';
      c.lineWidth = 2.6 * dpr;
      c.beginPath(); c.moveTo(n.x + 2 * dpr, n.y + 3 * dpr); c.lineTo(ex + 2 * dpr, ey + 3 * dpr); c.stroke();
      c.strokeStyle = g;
      c.lineWidth = 2.2 * dpr;
      c.beginPath(); c.moveTo(n.x, n.y); c.lineTo(ex, ey); c.stroke();
      c.strokeStyle = 'rgba(12,20,48,0.8)';
      c.lineWidth = 0.9 * dpr;
      c.beginPath(); c.moveTo(ex - ax * 9 * dpr, ey - ay * 9 * dpr); c.lineTo(ex - ax * 3 * dpr, ey - ay * 3 * dpr); c.stroke();
    }

    /** stop everything and start from bare cloth */
    clear() {
      for (const j of this.jobs) { j.finished = true; j.resolve(); }
      this.jobs = [];
      this.done = [];
      this.drawNeedle(null);
      this.drawCloth();
    }

    /* ---------- click motifs ---------- */
    flowerStitches(xc, yc, r, colors, seed) {
      const dpr = this.dpr, rand = rng(seed);
      const x = xc * dpr, y = yc * dpr, R = r * dpr;
      const rot = rand() * Math.PI * 2;
      const petals = 5;
      const w = Math.max(1.6 * dpr, R * 0.13);
      const out = [];
      // a short stem and leaf, laid first so the petals sit on top
      const lean = (rand() - 0.5) * 0.9;
      const sx = x + Math.sin(lean) * R * 2.1, sy = y + Math.cos(lean) * R * 2.1;
      const mx = (x + sx) / 2 + (rand() - 0.5) * R * 0.5, my = (y + sy) / 2;
      out.push([sx, sy, mx, my, w * 0.8, colors.leaf, 2], [mx, my, x, y, w * 0.8, colors.leaf, 1]);
      const la = lean + (rand() > 0.5 ? 1 : -1) * 1.1;
      for (let i = -1; i <= 1; i++) {
        out.push([mx, my, mx + Math.sin(la + i * 0.28) * R * (0.9 - Math.abs(i) * 0.2), my + Math.cos(la + i * 0.28) * R * (0.9 - Math.abs(i) * 0.2) * -1, w * 0.85, colors.leaf, (i + 2) % 5]);
      }
      for (let p = 0; p < petals; p++) {
        const a = rot + (p / petals) * Math.PI * 2;
        for (let i = -2; i <= 2; i++) {
          const b = a + i * 0.2;
          const l = R * (1 - Math.abs(i) * 0.13) * (0.94 + rand() * 0.12);
          out.push([x + Math.cos(b) * R * 0.16, y + Math.sin(b) * R * 0.16, x + Math.cos(b) * l, y + Math.sin(b) * l, w, colors.petal, (rand() * 5) | 0]);
        }
      }
      // french knot centre
      for (let i = 0; i < 4; i++) {
        const b = rand() * Math.PI * 2;
        out.push([x + Math.cos(b) * R * 0.1, y + Math.sin(b) * R * 0.1, x - Math.cos(b) * R * 0.1, y - Math.sin(b) * R * 0.1, w * 1.25, colors.knot, 2 + (i % 3)]);
      }
      return out;
    }

    /** x,y in css px relative to the host */
    flower(x, y, r, colors, seed = (Math.random() * 1e9) | 0, instant = false) {
      if (!instant) this.extras.push({ nx: x / this.w, ny: y / this.h, r, colors, seed });
      return this.run(this.flowerStitches(x, y, r, colors, seed), { duration: 620, instant, keep: false, needle: false });
    }

    redrawExtras() {
      for (const f of this.extras) this.flower(f.nx * this.w, f.ny * this.h, f.r, f.colors, f.seed, true);
    }
  }

  window.Stitcher = Stitcher;
})();
