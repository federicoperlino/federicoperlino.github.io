/* ==========================================================================
   deepgp.js: the icon of each page and the simple GP along the header. One
   canvas serves the whole site, so when the page changes the icon goes with it.

   A page's icon is a ring of small moons laid along the outline of the page's
   shape (a person for About, a lens for Research, an open book for Teaching, a
   speech bubble for Talks, a drop of ink for Writing) and joined by hairlines.
   The light enters at one moon, from outside, and passes round the ring one
   moon at a time, each lit from the side of the moon that passed it on.
   Pointing at an entry of the page moves the light's entry to that entry's
   place. Between pages one ring slides into the next. The home page's figure
   is drawn by jove.js: there the canvas stays empty.
   ========================================================================== */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Critically damped follower for one animated scalar.
  const follow = (state, key, goal, dt, omega) => {
    const v = key + 'v', x = state[key] - goal, c = (state[v] || 0) + omega * x, e = Math.exp(-omega * dt);
    state[key] = goal + (x + c * dt) * e; state[v] = ((state[v] || 0) - omega * c * dt) * e;
  };
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function gaussian(random) {
    let spare = null;
    return () => {
      if (spare !== null) { const v = spare; spare = null; return v; }
      const r = Math.sqrt(-2 * Math.log(1 - random())), a = TAU * random();
      spare = r * Math.sin(a); return r * Math.cos(a);
    };
  }
  // In-place Cholesky of an n×n row-major matrix (lower triangle). Returns ½ log det.
  function cholesky(A, n) {
    let half = 0;
    for (let j = 0; j < n; j++) {
      let d = A[j * n + j];
      for (let k = 0; k < j; k++) d -= A[j * n + k] * A[j * n + k];
      d = Math.sqrt(d > 1e-9 ? d : 1e-9);
      A[j * n + j] = d; half += Math.log(d);
      for (let i = j + 1; i < n; i++) {
        let s = A[i * n + j];
        for (let k = 0; k < j; k++) s -= A[i * n + k] * A[j * n + k];
        A[i * n + j] = s / d;
      }
    }
    return half;
  }

  /* ------------------------------------------------------------------ looks
     Night: dark bodies with a faint rim, cream light, a warm band at the
     terminator, a soft halo. Day: porcelain, a cool grey shadow side, a warm
     white light, a soft shadow on the page. Both: a second, softer light,
     cool like earthshine, for light that a body gets from its neighbours.  */
  const LOOKS = {
    dark: {label: [167, 155, 179], line: [236, 230, 242], body: [30, 22, 40], rim: [92, 70, 116], rimK: .5,
           warm: [244, 190, 92], lit: [246, 240, 222], peak: [253, 250, 240], halo: [244, 234, 206], shadow: 0,
           ash: [150, 120, 190], ashK: .78, ashHalo: [150, 120, 190], ashLine: [205, 174, 227],
           src: [253, 246, 226], srcHalo: [244, 204, 120], edge: .1, edgeLit: .26, trace: .7, limb: .8, band: .26},
    light: {label: [101, 94, 109], line: [35, 27, 42], body: [213, 207, 219], rim: [169, 157, 181], rimK: .7,
            warm: [211, 160, 58], lit: [250, 252, 255], peak: [255, 255, 255], halo: null, shadow: .13,
            ash: [231, 220, 240], ashK: 1, ashHalo: null, ashLine: [90, 42, 120],
            src: [90, 42, 120], srcHalo: [211, 160, 58], edge: .24, edgeLit: .3, trace: .6, limb: .84, band: .2}
  };
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const scheme = () => (getComputedStyle(document.documentElement).getPropertyValue('--scheme').trim() === 'dark' ? 'dark' : 'light');
  const onTheme = fn => {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', fn);
    new MutationObserver(fn).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  };

  /* ---------------------------------------------------------------- surfaces
     What the light falls on: for every pixel of a square, how much of it the
     sphere covers and the direction it faces.                             */
  function sphereSurface(size, R) {
    const n = size * size, s = {a: new Float32Array(n), nx: new Float32Array(n), ny: new Float32Array(n), nz: new Float32Array(n)}, c = size / 2;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, ux = (x + .5 - c) / R, uy = (y + .5 - c) / R, r2 = ux * ux + uy * uy;
      s.a[i] = clamp((1 - Math.sqrt(r2)) * R + .5, 0, 1);
      if (s.a[i] > 0) { s.nx[i] = ux; s.ny[i] = uy; s.nz[i] = Math.sqrt(Math.max(0, 1 - r2)); }
    }
    return s;
  }
  /* Light on a surface. It makes angle φ with the line of sight, cos φ = 2p − 1, so on a sphere the lit share of
     the disc is p; it comes from angle th in the picture (y down). A warm band at the terminator, a rim on the dark
     side so a body still reads as a solid when it is dark, a little darkening towards the limb.
     ash: an optional second light {p, th}, softer and cool, under the first (light reflected by a neighbour).  */
  function shade(img, s, p, th, lk, ash = null) {
    const data = img.data, n = s.a.length, cp = 2 * p - 1, sp = Math.sqrt(Math.max(0, 1 - cp * cp));
    const Lx = sp * Math.cos(th), Ly = sp * Math.sin(th), Lz = cp, B = lk.body, Rm = lk.rim, W = lk.warm, Li = lk.lit, Pk = lk.peak;
    const ap = ash ? ash.p : 0, ac = 2 * ap - 1, as = Math.sqrt(Math.max(0, 1 - ac * ac)), Ax = ash ? as * Math.cos(ash.th) : 0, Ay = ash ? as * Math.sin(ash.th) : 0, As = lk.ash;
    for (let i = 0; i < n; i++) {
      const a = s.a[i], o = 4 * i;
      if (a <= 0) { data[o + 3] = 0; continue; }
      const nx = s.nx[i], ny = s.ny[i], nz = s.nz[i], d = nx * Lx + ny * Ly + nz * Lz, rim = Math.pow(1 - nz, 2.4) * lk.rimK;
      let r = lerp(B[0], Rm[0], rim), g = lerp(B[1], Rm[1], rim), b = lerp(B[2], Rm[2], rim);
      if (ap > .001) {
        const e = nx * Ax + ny * Ay + nz * ac, cover = smooth((e + .04) / (.4 * nz + .04));
        if (cover > 0) {
          const k = lk.ashK * (.5 + .5 * smooth(e / .6)) * cover, limb = lk.limb + (1 - lk.limb) * Math.sqrt(nz);
          r = lerp(r, As[0] * limb, k); g = lerp(g, As[1] * limb, k); b = lerp(b, As[2] * limb, k);
        }
      }
      if (p > .001) {
        const cover = smooth((d + .012) / (.16 * nz + .012));
        if (cover > 0) {
          const w = smooth(d / lk.band), t = smooth((d - .18) / .82), limb = lk.limb + (1 - lk.limb) * Math.sqrt(nz);
          r = lerp(r, lerp(lerp(W[0], Li[0], w), Pk[0], t) * limb, cover);
          g = lerp(g, lerp(lerp(W[1], Li[1], w), Pk[1], t) * limb, cover);
          b = lerp(b, lerp(lerp(W[2], Li[2], w), Pk[2], t) * limb, cover);
        }
      }
      data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 255 * a;
    }
  }
  // A sprite: a canvas holding one shaded body, repainted only when its light changes.
  const sprite = size => { const c = document.createElement('canvas'); c.width = c.height = size; return {c, x: c.getContext('2d'), img: new ImageData(size, size), key: ''}; };

  /* ------------------------------------------------------------------ shapes
     The outline of each page's shape: the edge of a union of simple pieces,
     traced on a fine grid, spaced evenly by arc length from the top and
     scaled to a box of half-size 1, with outward normals.                 */
  const SHAPE_N = 360;
  const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  const inRound = (x, y, cx, cy, hw, hh, r) => {      // rounded rectangle
    const dx = Math.max(Math.abs(x - cx) - (hw - r), 0), dy = Math.max(Math.abs(y - cy) - (hh - r), 0);
    return Math.abs(x - cx) <= hw && Math.abs(y - cy) <= hh && dx * dx + dy * dy <= r * r;
  };
  const inTriangle = (x, y, a, b, c) => {
    const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
    const d1 = s([x, y], a, b), d2 = s([x, y], b, c), d3 = s([x, y], c, a);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  const inCapsule = (x, y, ax, ay, bx, by, r) => {
    const vx = bx - ax, vy = by - ay, t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    return (x - ax - t * vx) ** 2 + (y - ay - t * vy) ** 2 <= r * r;
  };
  // Inside tests in a box of half-size 1 (y down).
  const SHAPES = {
    circle: {round: [1, 1], inside: (x, y) => x * x + y * y <= 1},
    person: {round: [4, 3], inside: (x, y) => inCircle(x, y, 0, -.5, .4) || inCapsule(x, y, 0, -.2, 0, .3, .15) || inRound(x, y, 0, .62, .86, .36, .36)},
    lens: {inside: (x, y) => inCircle(x, y, -.18, -.18, .66) || inCapsule(x, y, .2, .2, .78, .78, .17)},
    book: {round: [4, 3], inside: (x, y) => {
      // Two pages that meet at the spine: their top edges rise towards the outside, their bottoms dip to the spine.
      const ax = Math.abs(x), top = -.52 + .16 * Math.cos(ax * Math.PI * .9) - .12 * ax, bottom = .62 + .1 * (1 - ax) - .08 * ax * ax;
      return ax <= .98 && y >= top + .2 * Math.exp(-ax * ax / .004) && y <= bottom;
    }},
    bubble: {inside: (x, y) => inRound(x, y, 0, -.14, .96, .7, .42) || inTriangle(x, y, [-.52, .4], [-.12, .5], [-.62, .9])},
    drop: {inside: (x, y) => inCircle(x, y, 0, .3, .62) || inTriangle(x, y, [0, -.98], [-.55, .02], [.55, .02])}
  };
  const OUTLINES = {};
  function outline(name) {
    if (OUTLINES[name]) return OUTLINES[name];
    const S = SHAPES[name], X = new Float64Array(SHAPE_N), Y = new Float64Array(SHAPE_N);
    if (name === 'circle') {
      for (let i = 0; i < SHAPE_N; i++) { const a = -Math.PI / 2 + TAU * i / SHAPE_N; X[i] = Math.cos(a); Y[i] = Math.sin(a); }
      return (OUTLINES[name] = {X, Y, NX: X.slice(), NY: Y.slice(), cx: 0, cy: 0});
    }
    const raw = [];
    {
      // Trace the edge of the shape on a fine grid (Moore neighbours, clockwise on screen from the topmost point).
      const G = 300, lo = -1.2, d = 2.4 / (G - 1), m = new Uint8Array(G * G);
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) m[y * G + x] = S.inside(lo + x * d, lo + y * d) ? 1 : 0;
      const DX = [-1, -1, 0, 1, 1, 1, 0, -1], DY = [0, -1, -1, -1, 0, 1, 1, 1], at = (x, y) => x >= 0 && y >= 0 && x < G && y < G && m[y * G + x];
      const s0 = m.indexOf(1), sx = s0 % G, sy = (s0 / G) | 0;
      raw.push([lo + sx * d, lo + sy * d]);
      let cx = sx, cy = sy, back = 0;
      for (let guard = 0; guard < G * G; guard++) {
        let dir = -1;
        for (let i = 1; i <= 8; i++) { const q = (back + i) % 8; if (at(cx + DX[q], cy + DY[q])) { dir = q; break; } }
        if (dir < 0) break;
        const p = (dir + 7) % 8, bx = cx + DX[p], by = cy + DY[p];
        cx += DX[dir]; cy += DY[dir];
        for (let q = 0; q < 8; q++) if (cx + DX[q] === bx && cy + DY[q] === by) { back = q; break; }
        if (cx === sx && cy === sy) break;
        raw.push([lo + cx * d, lo + cy * d]);
      }
    }
    // Start from the point straight above the middle of the shape.
    let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
    for (const [x, y] of raw) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
    const ox = (bx0 + bx1) / 2, oy = (by0 + by1) / 2;
    let k0 = 0, best = Infinity;
    raw.forEach(([x, y], k) => { let a = Math.atan2(y - oy, x - ox) + Math.PI / 2; a -= TAU * Math.round(a / TAU); const c = Math.abs(a) - 1e-3 * (oy - y); if (c < best) { best = c; k0 = k; } });
    raw.push(...raw.splice(0, k0));
    const R = raw.length;
    // Even spacing by arc length, starting at the top.
    const cum = [0];
    for (let k = 1; k <= R; k++) { const p = raw[k % R], q = raw[k - 1]; cum.push(cum[k - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
    const L = cum[R];
    let j = 0;
    for (let i = 0; i < SHAPE_N; i++) {
      const s = L * i / SHAPE_N;
      while (cum[j + 1] < s) j++;
      const f = (s - cum[j]) / (cum[j + 1] - cum[j]), p = raw[j], q = raw[(j + 1) % R];
      X[i] = p[0] + (q[0] - p[0]) * f; Y[i] = p[1] + (q[1] - p[1]) * f;
    }
    // Round the corners a little (a few passes of a moving average), so the layers never fold at them.
    const [w, passes] = S.round || [3, 3];
    for (let pass = 0; pass < passes; pass++) {
      const X0 = X.slice(), Y0 = Y.slice();
      for (let i = 0; i < SHAPE_N; i++) {
        let sx = 0, sy = 0;
        for (let d = -w; d <= w; d++) { const k = (i + d + SHAPE_N) % SHAPE_N; sx += X0[k]; sy += Y0[k]; }
        X[i] = sx / (2 * w + 1); Y[i] = sy / (2 * w + 1);
      }
    }
    // Centre the outline in its box; outward normals from smoothed tangents.
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < SHAPE_N; i++) { x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); y0 = Math.min(y0, Y[i]); y1 = Math.max(y1, Y[i]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, half = Math.max(x1 - x0, y1 - y0) / 2;
    for (let i = 0; i < SHAPE_N; i++) { X[i] = (X[i] - mx) / half; Y[i] = (Y[i] - my) / half; }
    const NX = new Float64Array(SHAPE_N), NY = new Float64Array(SHAPE_N), wn = 6;
    for (let i = 0; i < SHAPE_N; i++) {
      const a = (i - wn + SHAPE_N) % SHAPE_N, b = (i + wn) % SHAPE_N, tx = X[b] - X[a], ty = Y[b] - Y[a], n = Math.hypot(tx, ty) || 1;
      NX[i] = ty / n; NY[i] = -tx / n;           // clockwise on screen: (ty, -tx) points outwards
    }
    return (OUTLINES[name] = {X, Y, NX, NY});
  }


  /* ------------------------------------------------------------------ scenes
     On the home page the moons are drawn by jove.js, and the stage draws nothing. */
  const homeScene = () => ({kind: 'galileo', key: 'home'});

  /* ------------------------------------------------------------------ rings
     A page's icon: small moons evenly spaced round the outline of the page's shape,
     each joined to the next by a hairline. When it arrives the light enters at the moon facing the upper left,
     from outside, and passes round the ring both ways, one moon at a time; each moon is lit from the side of the
     moon that passed the light on. Pointing at an entry of the page moves the light's entry to that entry's place
     on the ring (in order, from the top, clockwise), and the light turns round to it, moon by moon.              */
  const PAGE_SHAPE = {about: 'person', research: 'lens', teaching: 'book', talks: 'bubble', interview: 'bubble', writing: 'drop'};
  const RING = {p: .86, far: .1, start: .25, hop: .085, th: -2.36};
  function ringScene(el, rect) {
    const main = el.closest('main') || document;
    const page = ((main.dataset && main.dataset.body) || '').replace('page-', '') || 'about';
    const shape = PAGE_SHAPE[page] || 'circle', O = outline(shape), L = O.X.length;
    const B = rect(el), R = Math.max(20, Math.min(B.w, B.h) / 2) * .9, x = B.x + B.w / 2, y = B.y + B.h / 2;
    let per = 0;
    for (let i = 0; i < L; i++) per += Math.hypot(O.X[(i + 1) % L] - O.X[i], O.Y[(i + 1) % L] - O.Y[i]);
    const r = clamp(R * .085, 4.5, 11), N = clamp(Math.round(per * R / (r * 4)), 10, 28);
    const n = [], out = [];
    for (let k = 0; k < N; k++) {
      const u = k * L / N, i = u | 0, f = u - i, i1 = (i + 1) % L;
      n.push({x: x + R * lerp(O.X[i], O.X[i1], f), y: y + R * lerp(O.Y[i], O.Y[i1], f)});
      const nx = lerp(O.NX[i], O.NX[i1], f), ny = lerp(O.NY[i], O.NY[i1], f), l = Math.hypot(nx, ny) || 1;
      out.push([nx / l, ny / l]);
    }
    let src0 = 0, best = -Infinity;
    n.forEach((q, k) => { const d = (q.x - x) * Math.cos(RING.th) + (q.y - y) * Math.sin(RING.th); if (d > best) { best = d; src0 = k; } });
    const items = [...main.querySelectorAll('.section [data-render] > li')].filter(li => !li.hidden).slice(0, 24);
    return {kind: 'ring', key: page, shape, x, y, R, r, N, n, out, src0, items};
  }
  const ringHops = (S, k, s) => { const d = Math.abs(k - s) % S.N; return Math.min(d, S.N - d); };
  // The direction moon k's light comes from, when it enters the ring at moon s: from outside at s; elsewhere from the
  // neighbour on the shorter way round to s.
  function ringToward(S, k, s) {
    if (k === s) return Math.atan2(S.out[k][1], S.out[k][0]);
    const fwd = (s - k + S.N) % S.N, nb = fwd <= S.N - fwd ? (k + 1) % S.N : (k - 1 + S.N) % S.N;
    return Math.atan2(S.n[nb].y - S.n[k].y, S.n[nb].x - S.n[k].x);
  }
  // How far a moon is lit, by how many moons the light has passed through to reach it: full where it enters, a thin
  // crescent on the far side of the ring.
  const ringLevel = (S, h) => lerp(RING.p, RING.far, Math.min(1, h / (S.N / 2)));
  const ringDone = S => RING.start + (S.N / 2) * RING.hop + .9;
  /* -------------------------------------------------------------------- view
     Draws a scene, and carries one ring into the next when the page changes:
     each moon slides to its place on the new outline, going dark as it
     travels; at the end the light enters the new ring and passes round it.  */
  const STEP_MS = 300, MORPH_MS = 1400;
  class View {
    constructor() { this.S = null; this.A = null; this.morph = null; this.intro = null; this.hot = -1; this.dpr = 1; this.dark = new Map(); this.theme('dark'); }
    theme(name) { this.name = name; this.lk = LOOKS[name] || LOOKS.dark; }
    /* how: {morph, intro, fresh}. A scene with the key of the one shown only moves it, keeping its clocks. */
    show(S, how = {}) {
      const old = this.S;
      if (old && !how.fresh && old.key === S.key) {
        Object.assign(S, {live: old.live, lt: old.lt, src: old.src, prev: old.prev, srcT: old.srcT, m: old.m, sph: old.sph, surf: old.surf});
        if (S.kind === 'ring' && (!S.m || S.m.length !== S.N)) this.ringInit(S, S.lt);
        this.S = S; return;
      }
      const now = performance.now(), calm = reduceMotion.matches;
      this.morph = old && how.morph && !calm ? {start: now, dur: MORPH_MS} : null;
      this.A = this.morph ? old : null;
      this.intro = how.intro && !calm ? {start: now + 120} : null;
      const wait = (this.intro ? STEP_MS * 4.5 : this.morph ? MORPH_MS : 0) / 1000;
      if (S.kind === 'ring') this.ringInit(S, -wait);
      this.S = S;
    }
    ringInit(S, t) {
      S.lt = t; S.src = S.prev = S.src0; S.srcT = -1e9;
      S.m = S.n.map((q, k) => ({th: ringToward(S, k, S.src0), thv: 0, p: 0, pv: 0}));
    }
    step(dt) {
      const S = this.S, calm = reduceMotion.matches;
      if (!S) return;
      if (S.kind !== 'ring') return;
      S.lt = calm ? Math.max(S.lt, ringDone(S)) : S.lt + dt;
      const want = this.hot >= 0 ? Math.round(this.hot * S.N - .5 + S.N) % S.N : S.src0;
      if (want !== S.src) { S.prev = S.src; S.src = want; S.srcT = S.lt; }
      S.m.forEach((m, k) => {
        // The light reaches each moon in turn: first from where it entered on arrival, later from where it enters now.
        const s = S.lt >= S.srcT + ringHops(S, k, S.src) * RING.hop ? S.src : S.prev;
        const p = S.lt >= RING.start + ringHops(S, k, S.src0) * RING.hop ? ringLevel(S, ringHops(S, k, s)) : 0;
        let d = ringToward(S, k, s) - m.th; d -= TAU * Math.round(d / TAU);
        if (calm) { m.th += d; m.p = p; } else { follow(m, 'th', m.th + d, dt, 9); follow(m, 'p', p, dt, 7); m.p = clamp(m.p, 0, 1); }
      });
    }
    busy() {
      const S = this.S;
      if (this.morph || this.intro) return true;
      if (!S || reduceMotion.matches || S.kind === 'galileo') return false;
      return S.lt < ringDone(S) || S.lt < S.srcT + ringDone(S) || S.m.some(m => Math.abs(m.thv || 0) + Math.abs(m.pv || 0) > 1e-3);
    }
    extent(S = this.S) { return S && S.kind === 'ring' ? S.y + S.R * 1.4 : 0; }

    draw(ctx, now) {
      const S = this.S;
      if (!S) return;
      let e = 1;
      if (this.morph) {
        const t = clamp((now - this.morph.start) / this.morph.dur, 0, 1); e = t;
        if (t >= 1) { this.morph = null; this.A = null; }
      }
      const A = this.A, phi = this.intro ? (now - this.intro.start) / STEP_MS : Infinity;
      if (this.intro && phi > 4.5) this.intro = null;
      const rev = x => (phi === Infinity ? 1 : ease(clamp(x, 0, 1)));
      if (!A) {
        if (S.kind === 'ring') this.drawRing(ctx, S, {alpha: rev(phi / 2)});
        return;
      }
      if (A.kind !== 'ring' || S.kind !== 'ring') return;
      // One ring slides into the next: each moon of the new ring starts from the old ring's moon at the same place
      // round the outline, and goes dark on the way.
      const dim = smooth(e / .6), g = ease(e), from = k => Math.round(k * A.N / S.N) % A.N;
      const at = k => { const a = A.n[from(k)]; return [lerp(a.x, S.n[k].x, g), lerp(a.y, S.n[k].y, g), lerp(A.r, S.r, g)]; };
      this.drawRing(ctx, S, {bodies: false, at});
      this.travel(ctx, S.n.map((q, k) => { const [x, y, r] = at(k);
        return {x, y, r, p: A.m[from(k)].p * (1 - dim), th: A.m[from(k)].th, R0: Math.max(A.r, S.r)}; }));
    }

    /* A shaded sphere of radius R0 (at the stage's resolution), lit to p from th: from a small shared cache, since
       travelling moons share their lights (all dark, once they have dimmed).                                     */
    sphere(R0, p, th) {
      const size = Math.ceil((2 * R0 + 2) * this.dpr), pq = Math.round(p * 40) / 40, tq = pq ? Math.round(th * 16) / 16 : 0;
      const key = this.name + ':' + size + ':' + pq + ':' + tq;
      let sp = this.dark.get(key);
      if (!sp) {
        if (this.dark.size > 160) this.dark.clear();
        sp = sprite(size); shade(sp.img, sphereSurface(size, R0 * this.dpr), pq, tq, this.lk); sp.x.putImageData(sp.img, 0, 0);
        this.dark.set(key, sp);
      }
      return sp;
    }
    // Moons on their way from one graph to the next: {x, y, r, p, th, R0, a}, drawn from shared sprites.
    travel(ctx, list) {
      const lk = this.lk, A = m => (m.a == null ? 1 : m.a);
      for (const m of list) if (lk.shadow && A(m) > .01) this.shadow(ctx, m.x, m.y + m.r * 1.02, m.r, A(m));
      for (const m of list) {
        if (A(m) < .01) continue;
        const sp = this.sphere(m.R0, m.p, m.th), w = sp.c.width / this.dpr * m.r / m.R0;
        ctx.globalAlpha = A(m); ctx.drawImage(sp.c, m.x - w / 2, m.y - w / 2, w, w);
      }
      ctx.globalAlpha = 1;
    }

    /* A ring. Hairlines from each moon to the next, as bright as their two ends, drawn in as the light passes;
       the moons, each lit from the side the light came from; the light where it enters, just outside its moon.
       o: alpha, bodies (false: hairlines only), edges (opacity), at(k) → [x, y, r] for the hairlines.           */
    drawRing(ctx, S, o = {}) {
      const lk = this.lk, dpr = this.dpr, t = S.lt, al = o.alpha == null ? 1 : o.alpha, eA = (o.edges == null ? 1 : o.edges) * al;
      const P = S.n.map((q, k) => (o.at ? o.at(k) : [q.x, q.y, S.r]));
      const L = S.m;
      ctx.lineCap = 'round';
      if (eA > .01) {
        const ends = (a, b) => { const [ax, ay, ar] = P[a], [bx, by, br] = P[b], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
          if (l < ar + br + 6) return null; const ux = dx / l, uy = dy / l, g = Math.min(4, (l - ar - br) / 3);
          return [ax + ux * (ar + g), ay + uy * (ar + g), bx - ux * (br + g), by - uy * (br + g)]; };
        for (let k = 0; k < S.N; k++) {
          const b = (k + 1) % S.N, E = ends(k, b); if (!E) continue;
          const [ax, ay, bx, by] = E, g = ctx.createLinearGradient(ax, ay, bx, by);
          g.addColorStop(0, rgb(lk.line, (lk.edge + lk.edgeLit * L[k].p) * eA)); g.addColorStop(1, rgb(lk.line, (lk.edge + lk.edgeLit * L[b].p) * eA));
          ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          // The light passing along this hairline: on arrival from the first entry, or later from a new one.
          for (const [s, t0] of [[S.src0, RING.start], [S.src, S.srcT]]) {
            const hk = ringHops(S, k, s), hb = ringHops(S, b, s); if (hk === hb) continue;
            const near = hk < hb ? k : b, s0 = t0 + Math.min(hk, hb) * RING.hop, u = ease((t - s0) / RING.hop), fade = 1 - smooth((t - s0 - RING.hop - .1) / .5);
            if (u <= 0 || fade <= 0) continue;
            const [fx, fy, tx, ty] = near === k ? [ax, ay, bx, by] : [bx, by, ax, ay], ex = lerp(fx, tx, u), ey = lerp(fy, ty, u);
            ctx.strokeStyle = rgb(lk.line, lk.trace * fade * eA); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(ex, ey); ctx.stroke();
          }
        }
      }
      if (o.bodies === false || al < .01) return;
      L.forEach((m, k) => {
        const [x, y, r] = P[k];
        if (lk.halo && m.p > .01) {
          const g = ctx.createRadialGradient(x, y, r * .9, x, y, r * 2.2);
          g.addColorStop(0, rgb(lk.halo, .09 * m.p * al)); g.addColorStop(1, rgb(lk.halo, 0));
          ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.3, 0, TAU); ctx.fill();
        }
        if (lk.shadow) this.shadow(ctx, x, y + r * 1.05, r, al);
      });
      const size = Math.ceil((2 * S.r + 2) * dpr);
      if (!S.sph || !S.surf || S.sph.length !== S.N || S.sph[0].c.width !== size) { S.sph = S.n.map(() => sprite(size)); S.surf = sphereSurface(size, S.r * dpr); }
      L.forEach((m, k) => {
        const sp = S.sph[k], key = this.name + ':' + m.p.toFixed(3) + ':' + m.th.toFixed(2);
        if (sp.key !== key) { shade(sp.img, S.surf, m.p, m.th, lk); sp.x.putImageData(sp.img, 0, 0); sp.key = key; }
        const [x, y] = P[k], w = size / dpr;
        ctx.globalAlpha = al; ctx.drawImage(sp.c, x - w / 2, y - w / 2, w, w);
      });
      // Where the light enters: a small light just outside its moon, brighter for a moment when it moves.
      const s = S.src, q = P[s], out = S.out[s], on = smooth((t - RING.start + .3) / .3) * al, flare = Math.exp(-Math.max(0, t - Math.max(RING.start, S.srcT)) / .5);
      if (on > .01) {
        const off = S.r + clamp(S.r * 1.1, 6, 12), sx = q[0] + out[0] * off, sy = q[1] + out[1] * off, hr = S.r * (.55 + .4 * flare);
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, hr * 1.8);
        g.addColorStop(0, rgb(lk.srcHalo, (.3 + .4 * flare) * on)); g.addColorStop(1, rgb(lk.srcHalo, 0));
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, hr * 1.8, 0, TAU); ctx.fill();
        ctx.fillStyle = rgb(lk.src, .85 * on); ctx.beginPath(); ctx.arc(sx, sy, clamp(S.r * .2, 1.4, 2.2) + .7 * flare, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // A soft contact shadow, by day.
    shadow(ctx, x, y, r, a) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, .22);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * .95);
      g.addColorStop(0, rgb(this.lk.line, this.lk.shadow * a)); g.addColorStop(1, rgb(this.lk.line, 0));
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * .95, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  /* ------------------------------------------------------------------ stage
     One canvas for the whole site, under the content, in page coordinates.
     data-stage="icon" holds a page's ring; data-stage="galileo" the home figure. */
  const docRect = el => { const r = el.getBoundingClientRect(); return {x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height}; };
  function createStage() {
    const canvas = document.createElement('canvas');
    canvas.className = 'stage'; canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d'), view = new View();
    view.theme(scheme());
    let W = 0, CH = 0, dpr = 1, maxDpr = 2, region = null, placed = null;
    let raf = 0, last = 0, lastDraw = 0, lastCheck = 0, visible = true, gap = 16, slow = 0;
    const compose = el => (el.dataset.stage === 'galileo' ? homeScene() : ringScene(el, docRect));
    function size(minH) {
      const w = document.documentElement.clientWidth, d = Math.min(maxDpr, window.devicePixelRatio || 1);
      const h = Math.ceil((minH + 120) / 64) * 64, same = w === W && d === dpr;
      view.dpr = d;
      if (same && h <= CH) return;
      CH = same ? Math.max(h, CH) : h; W = w; dpr = d;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(CH * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = CH + 'px';
    }
    // Lay the scene out again, keeping its clocks, when its region has moved or changed size.
    function replace() {
      if (!region) return;
      placed = docRect(region);
      view.show(compose(region)); size(view.extent()); request();
    }
    function frame(now) {
      raf = 0;
      if (!view.S || document.hidden || (!visible && !view.morph)) { last = 0; return; }
      if (now - lastCheck > 400) {
        lastCheck = now; const r = docRect(region);
        if (!placed || Math.abs(r.x - placed.x) + Math.abs(r.y - placed.y) + Math.abs(r.w - placed.w) + Math.abs(r.h - placed.h) > .5) replace();
      }
      const busy = view.busy();
      if (!busy && now - lastDraw < 32) { request(); return; }
      const last0 = last, dt = last ? clamp((now - last) / 1000, 0, .05) : .016; last = now; lastDraw = now;
      view.step(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, CH);
      view.draw(ctx, now);
      // On a slow machine, draw at one pixel per point.
      if (busy && last0) { gap = .9 * gap + .1 * (now - last0); slow = gap > 42 ? slow + 1 : 0; }
      if (slow > 45 && maxDpr > 1) { maxDpr = 1; slow = 0; gap = 16; W = 0; size(view.extent()); }
      if (!reduceMotion.matches || view.busy()) request();
    }
    function request() { if (!raf) raf = requestAnimationFrame(frame); }
    // Pointing at an entry of the page moves the light's entry on its ring to that entry's place.
    document.addEventListener('pointerover', e => {
      const S = view.S;
      if (!S || !S.items || !S.items.length) return;
      const li = e.target.closest && e.target.closest('li'), i = li ? S.items.indexOf(li) : -1, x = i >= 0 ? (i + .5) / S.items.length : -1;
      if (x !== view.hot) { view.hot = x; request(); }
    }, {passive: true});
    document.addEventListener('visibilitychange', request);
    reduceMotion.addEventListener('change', request);
    onTheme(() => { view.theme(scheme()); request(); });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) request(); }, {rootMargin: '120px'});
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(replace, 60); });

    function attach(el, opts = {}) {
      if (region) { io.unobserve(region); ro.unobserve(region.closest('main') || region); }
      if (!el) { region = null; view.S = null; ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
      const main = el.closest('main'), old = view.S;
      view.hot = -1;
      region = el; placed = docRect(el);
      const next = compose(el);
      // The home page's figure and the pages' icons are drawn apart: between the two, the icon simply comes in.
      const cross = !!old && (old.kind === 'galileo') !== (next.kind === 'galileo');
      view.show(next, {fresh: true, morph: !!old && !cross, intro: !!opts.first || cross});
      CH = 0;   // each page gets a canvas of its own height, so a taller page before it leaves no empty space under the footer
      size(Math.max(view.extent(next), old ? view.extent(old) : 0));
      io.observe(el); ro.observe(main || el);
      request();
    }
    if (document.fonts) document.fonts.ready.then(replace);
    return {attach};
  }

  /* ----------------------------------------- header thread: a simple GP
     A plain GP along the bottom of the header, with a lot of prior uncertainty.
     Its cursor follows your position on the page (or your pointer over the
     header). Where the cursor is, the uncertainty collapses; the places it has
     left are remembered with noise that grows with age, so behind it the
     uncertainty comes back.                                                  */
  const THREAD = {
    light: {stops: [[0, '60,16,83'], [.42, '119,88,135'], [.58, '122,158,175'], [1, '65,116,141']], band: [.05, .07, .1], sample: .4, mean: .55, add: false, dot: '#5a2a78', ring: '#ffffff'},
    dark: {stops: [[0, '119,88,135'], [.46, '205,174,227'], [.54, '190,205,225'], [1, '122,170,195']], band: [.07, .09, .12], sample: .5, mean: .6, add: true, dot: '#cdaee3', ring: '#130d1a'}
  };
  function thread(header) {
    const canvas = document.createElement('canvas');
    canvas.className = 'thread'; canvas.setAttribute('aria-hidden', 'true');
    header.appendChild(canvas); header.classList.add('has-thread');
    const ctx = canvas.getContext('2d');
    const random = rng(4242), normal = gaussian(random);
    const S = 5, R = 48, SIG0 = .5, FORGET = .55;
    let W = 0, H = 0, dpr = 1, M = 0, grid, phi, omega, phase, ell = .05, sd = 7, line = 0, samples = [];
    let trail = [], head = null, raf = 0, last = 0, hoverX = null, hoverY = 0, theta = 0, shown = false;
    const cur = {x: .03, y: 0};
    const vec = n => Float64Array.from({length: n}, normal);
    const zvec = () => vec(S);
    let K = new Float64Array(32 * 32), cap = 32;

    function resize() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      line = H / 2; sd = Math.min(8, H * .17);
      M = clamp(Math.round(W / 7), 60, 220);
      grid = Float64Array.from({length: M}, (_, i) => -.01 + 1.02 * i / (M - 1));
      ell = clamp(70 / W, .02, .2);
      omega = Float64Array.from({length: R}, () => normal() / ell);
      phase = Float64Array.from({length: R}, () => TAU * random());
      phi = new Float64Array(M * R);
      for (let i = 0; i < M; i++) for (let r = 0; r < R; r++) phi[i * R + r] = Math.cos(omega[r] * grid[i] + phase[r]);
      samples = Array.from({length: S}, () => ({u1: vec(R), u2: vec(R), rate: .6 + .8 * random(), y: new Float64Array(M)}));
      trail = []; head = null;
      request();
    }
    const target = () => {
      if (hoverX !== null) return {x: hoverX, y: hoverY};
      const max = document.documentElement.scrollHeight - innerHeight;
      return {x: .03 + .94 * clamp(max > 0 ? scrollY / max : 0, 0, 1), y: 0};
    };

    function frame(now) {
      raf = 0;
      if (!shown || !W || document.hidden) { last = 0; return; }
      const calm = reduceMotion.matches, dt = last ? clamp((now - last) / 1000, 0, .05) : .016; last = now;
      const t = target();
      if (calm) { cur.x = t.x; cur.y = t.y; } else { follow(cur, 'x', t.x, dt, 12); follow(cur, 'y', t.y, dt, 12); }
      const moving = Math.abs(cur.x - t.x) > 1e-4 || Math.abs(cur.xv || 0) > 1e-3 || Math.abs(cur.y - t.y) > .01;
      // The head is the cursor; behind it, points are left every ~half lengthscale.
      if (!head) { head = {x: cur.x, y: cur.y, born: now, z: zvec()}; trail.push(head); }
      head.x = cur.x; head.y = cur.y; head.born = now;
      const prev = trail[trail.length - 2];
      if (!calm && (!prev || Math.abs(head.x - prev.x) * W >= Math.max(10, ell * W * .5))) {
        trail.splice(trail.length - 1, 0, {x: head.x, y: head.y, born: now, z: head.z}); head.z = zvec();
        if (trail.length > 28) trail.shift();
      }
      if (calm) trail = [head];
      const data = [];
      for (const p of trail) {
        const s = SIG0 * Math.exp((now - p.born) / 1000 / FORGET);
        p.fade = clamp(1 - Math.log(s / SIG0) / Math.log(3 * sd / SIG0), 0, 1);
        if (p.fade > 0) data.push({x: p.x, y: p.y, s2: s * s, z: p.z});
      }
      trail = trail.filter(p => p.fade > 0 || p === head);
      if (!calm) theta += dt * (moving ? 1.4 : .25);
      render(data);
      const settling = trail.length > 1;
      if (moving || settling) request(); else last = 0;
    }
    function request() { if (!raf) raf = requestAnimationFrame(frame); }

    function render(data) {
      const n = data.length, s2 = sd * sd, ell2 = 2 * ell * ell;
      if (n > cap) { cap = n * 2; K = new Float64Array(cap * cap); }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < i; j++) { const d = data[i].x - data[j].x; K[i * n + j] = s2 * Math.exp(-d * d / ell2); }
        K[i * n + i] = s2 + data[i].s2;
      }
      cholesky(K, n);
      const solve = (b, out) => {
        for (let i = 0; i < n; i++) { let v = b[i]; for (let k = 0; k < i; k++) v -= K[i * n + k] * out[k]; out[i] = v / K[i * n + i]; }
        for (let i = n - 1; i >= 0; i--) { let v = out[i]; for (let k = i + 1; k < n; k++) v -= K[k * n + i] * out[k]; out[i] = v / K[i * n + i]; }
        return out;
      };
      const alpha = solve(data.map(d => d.y), new Float64Array(n));
      const mean = new Float64Array(M), sdv = new Float64Array(M), kx = new Float64Array(n), v = new Float64Array(n);
      for (let i = 0; i < M; i++) {
        let m = 0;
        for (let j = 0; j < n; j++) { const d = grid[i] - data[j].x; kx[j] = s2 * Math.exp(-d * d / ell2); m += kx[j] * alpha[j]; }
        let q = 0;
        for (let j = 0; j < n; j++) { let u = kx[j]; for (let k = 0; k < j; k++) u -= K[j * n + k] * v[k]; v[j] = u / K[j * n + j]; q += v[j] * v[j]; }
        mean[i] = m; sdv[i] = Math.sqrt(Math.max(1e-6, s2 - q));
      }
      // Posterior samples by pathwise conditioning of smooth prior draws.
      const c = sd * Math.sqrt(2 / R), u = new Float64Array(R), rhs = new Float64Array(n), beta = new Float64Array(n);
      samples.forEach((smp, si) => {
        const a = theta * smp.rate + si * 2.39996, cs = Math.cos(a), sn = Math.sin(a);
        for (let r = 0; r < R; r++) u[r] = cs * smp.u1[r] + sn * smp.u2[r];
        for (let j = 0; j < n; j++) { let f = 0; for (let r = 0; r < R; r++) f += u[r] * Math.cos(omega[r] * data[j].x + phase[r]); rhs[j] = data[j].y - c * f - Math.sqrt(data[j].s2) * data[j].z[si]; }
        solve(rhs, beta);
        for (let i = 0; i < M; i++) {
          let f = 0; for (let r = 0; r < R; r++) f += u[r] * phi[i * R + r];
          let add = 0; for (let j = 0; j < n; j++) { const d = grid[i] - data[j].x; add += s2 * Math.exp(-d * d / ell2) * beta[j]; }
          smp.y[i] = c * f + add;
        }
      });
      draw(mean, sdv);
    }

    function draw(mean, sdv) {
      const P = THREAD[scheme()], X = i => grid[i] * W;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const grad = a => { const g = ctx.createLinearGradient(0, 0, W, 0); P.stops.forEach(([t, col]) => g.addColorStop(t, `rgba(${col},${a})`)); return g; };
      ctx.globalCompositeOperation = P.add ? 'lighter' : 'source-over';
      // Credible bands at ±2.4, ±1.5 and ±0.7 sd, stacked into a soft glow.
      [2.4, 1.5, .7].forEach((k, q) => {
        ctx.beginPath();
        for (let i = 0; i < M; i++) ctx.lineTo(X(i), line + mean[i] - k * sdv[i]);
        for (let i = M - 1; i >= 0; i--) ctx.lineTo(X(i), line + mean[i] + k * sdv[i]);
        ctx.closePath(); ctx.fillStyle = grad(P.band[q]); ctx.fill();
      });
      ctx.lineJoin = 'round'; ctx.lineWidth = .8; ctx.strokeStyle = grad(P.sample);
      for (const smp of samples) { ctx.beginPath(); for (let i = 0; i < M; i++) ctx.lineTo(X(i), line + smp.y[i]); ctx.stroke(); }
      ctx.lineWidth = 1.1; ctx.strokeStyle = grad(P.mean);
      ctx.beginPath(); for (let i = 0; i < M; i++) ctx.lineTo(X(i), line + mean[i]); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      if (head) {
        const x = head.x * W, y = line + head.y;
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fillStyle = P.dot; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = P.ring; ctx.stroke();
      }
    }

    // Show once the page title has scrolled away (site.js sets data-scrolled).
    new MutationObserver(() => { shown = header.dataset.scrolled === 'true'; if (shown) request(); }).observe(header, {attributes: true, attributeFilter: ['data-scrolled']});
    shown = header.dataset.scrolled === 'true';
    window.addEventListener('scroll', request, {passive: true});
    header.addEventListener('pointermove', e => {
      const r = header.getBoundingClientRect();
      hoverX = clamp((e.clientX - r.left) / r.width, 0, 1);
      hoverY = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1) * sd * 1.6;
      request();
    });
    header.addEventListener('pointerleave', () => { hoverX = null; request(); });
    onTheme(request);
    new ResizeObserver(resize).observe(canvas);
  }

  /* ------------------------------------------------------------------ start */
  if (!document.createElement('canvas').getContext) return;
  // The stage exists on every page, so that pages reached later can show their figure even if the first had none.
  const first = document.querySelector('main [data-stage]'), stage = createStage();
  window.DGP = {attach: el => stage.attach(el)};
  if (first) stage.attach(first, {first: true});
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) thread(siteHeader);
})();
