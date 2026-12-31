// Dots: 3,900 purchases drawn as dots that move between shapes.
// Each shape is a function that returns one [x, y] per purchase.
(function () {
  const raw = window.PURCHASES, N = raw.length / 5;
  const amount = new Uint8Array(N), cat = new Uint8Array(N), sub = new Uint8Array(N), rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    amount[i] = +raw.substr(i * 5, 3); cat[i] = +raw[i * 5 + 3]; sub[i] = +raw[i * 5 + 4];
    rnd[i] = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
  }
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  class Dots {
    constructor(canvas) {
      this.c = canvas; this.x = canvas.getContext('2d');
      this.px = new Float32Array(N); this.py = new Float32Array(N);
      this.mouse = { x: -999, y: -999, on: 0 };
      this.white = '#fff'; this.sun = '#FFD83D';
    }
    size() {
      const d = Math.min(2, devicePixelRatio || 1), r = this.c.getBoundingClientRect();
      this.w = this.c.offsetWidth; this.h = this.c.offsetHeight;
      this.c.width = this.w * d; this.c.height = this.h * d;
      this.x.setTransform(d, 0, 0, d, 0, 0); return r;
    }
    // Loose cloud, wider than the screen
    cloud() {
      const o = new Float32Array(N * 2);
      for (let i = 0; i < N; i++) {
        const a = rnd[i] * 6.283 * 7, r = Math.sqrt(rnd[(i * 7 + 3) % N]);
        o[i * 2] = this.w / 2 + Math.cos(a) * r * this.w * .62; o[i * 2 + 1] = this.h / 2 + Math.sin(a) * r * this.h * .62;
      }
      return { p: o, r: Math.max(1.3, this.w / 640) };
    }
    // Text, sampled on a grid fine enough to use every dot
    text(lines, box) {
      const k = document.createElement('canvas'), W = Math.round(box.w), H = Math.round(box.h);
      k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true });
      // Every line fills the full width, and grows taller where there is room
      if ('fontStretch' in g) g.fontStretch = H / W > .55 ? (this.w <= 820 ? 'ultra-condensed' : 'extra-condensed') : 'normal';
      const font = (s) => `900 ${s}px "Archivo Wide", Archivo, Arial Black, sans-serif`, gapY = H * .05;
      const lh = (H - gapY * (lines.length - 1)) / lines.length;
      let y0 = 0;
      lines.forEach((l) => {
        g.setTransform(1, 0, 0, 1, 0, 0); g.font = font(200);
        const m = g.measureText(l), mw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const sx = W / mw, sy = Math.min(lh / mh, sx * (this.w <= 820 ? 2.5 : 1.6));
        g.setTransform(sx, 0, 0, sy, m.actualBoundingBoxLeft * sx, y0 + m.actualBoundingBoxAscent * sy);
        g.fillText(l, 0, 0); y0 += mh * sy + gapY;
      });
      const d = g.getImageData(0, 0, W, H).data, on = (x, y) => d[((y | 0) * W + (x | 0)) * 4 + 3] > 120;
      let lo = 1, hi = 30, pts = [];
      for (let t = 0; t < 14; t++) {
        const s = (lo + hi) / 2; pts = [];
        for (let y = s / 2; y < H; y += s) for (let x = s / 2; x < W; x += s) if (on(x, y)) pts.push(x, y);
        if (pts.length / 2 > N) lo = s; else hi = s;
      }
      const n = pts.length / 2 || 1, o = new Float32Array(N * 2);
      // Shuffle so neighbours in the data do not travel together
      for (let i = 0; i < N; i++) { const j = (i * 1571) % N % n; o[i * 2] = box.x + pts[j * 2]; o[i * 2 + 1] = box.y + pts[j * 2 + 1]; }
      return { p: o, r: hi * .43, bottom: box.y + y0 };
    }
    // Unit chart: columns whose heights are the counts
    columns(keys, count, box, gap) {
      const max = Math.max(...count), k = count.length, cw = (box.w - gap * (k - 1)) / k;
      let s = Math.sqrt(cw * box.h / max), per = Math.max(1, Math.floor(cw / s)); 
      while (Math.ceil(max / per) * (cw / per) > box.h) per++;
      s = cw / per;
      const seen = count.map(() => 0), o = new Float32Array(N * 2), tops = count.map((c) => box.y + box.h - Math.ceil(c / per) * s);
      for (let i = 0; i < N; i++) {
        const c = keys[i], q = seen[c]++;
        o[i * 2] = box.x + c * (cw + gap) + (q % per + .5) * s; o[i * 2 + 1] = box.y + box.h - (Math.floor(q / per) + .5) * s;
      }
      return { p: o, r: s * .4, tops, cw, gap, box };
    }
    // Every order at its price, one row per group
    strip(box) {
      const a0 = 20, a1 = 100, step = box.w / (a1 - a0 + 1), seen = {}, o = new Float32Array(N * 2);
      const maxes = [0, 0];
      for (let i = 0; i < N; i++) { const k = sub[i] + '-' + amount[i]; seen[k] = (seen[k] || 0) + 1; maxes[sub[i]] = Math.max(maxes[sub[i]], seen[k]); }
      const rowGap = Math.min(64, box.h * .16), vs = Math.min(step, (box.h - rowGap) / (maxes[0] + maxes[1])), cur = {};
      const base = [box.y + vs * maxes[0], box.y + vs * (maxes[0] + maxes[1]) + rowGap];
      for (let i = 0; i < N; i++) {
        const k = sub[i] + '-' + amount[i], q = cur[k] = (cur[k] || 0) + 1;
        o[i * 2] = box.x + (amount[i] - a0 + .5) * step; o[i * 2 + 1] = base[sub[i]] - (q - .5) * vs;
      }
      return { p: o, r: Math.min(vs, step) * .42, base, at: (v) => box.x + (v - a0 + .5) * step, box, vs, maxes };
    }
    // t: 0 to 1 between shapes a and b. tint: 0 white, 1 subscribers yellow.
    draw(a, b, t, tint) {
      const g = this.x, A = a.p, B = b.p, m = this.mouse, R = Math.min(120, this.w * .11);
      const r = a.r + (b.r - a.r) * ease(t), still = t <= 0 || t >= 1;
      g.clearRect(0, 0, this.w, this.h);
      for (let pass = 0; pass < 2; pass++) {
        g.beginPath();
        for (let i = 0; i < N; i++) {
          if (sub[i] !== pass) continue;
          const u = still ? (t >= 1 ? 1 : 0) : ease(clamp((t * 1.45) - rnd[i] * .45)), v = 1 - u;
          let x = A[i * 2] * v + B[i * 2] * u, y = A[i * 2 + 1] * v + B[i * 2 + 1] * u;
          if (u > 0 && u < 1) { const s = Math.sin(u * Math.PI) * (rnd[i] - .5); x += s * 150; y += s * -110; }
          if (m.on > .01) {
            const dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy;
            if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * (1 - d / R) * 70 * m.on; x += dx / d * f; y += dy / d * f; }
          }
          g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
        }
        g.globalAlpha = 1; g.fillStyle = this.white; g.fill();
        if (pass && tint > 0) { g.globalAlpha = tint; g.fillStyle = this.sun; g.fill(); g.globalAlpha = 1; }
      }
    }
  }
  window.Dots = Dots; window.DATA = { N, amount, cat, sub };
})();
