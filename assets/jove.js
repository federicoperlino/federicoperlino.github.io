/* The moons figure: Jupiter and its four large moons, read from Galileo's sketches of 1610.

   Data (assets/jove-data.js): the 64 sketches of the Sidereus Nuncius, digitised by A. Longhin (2025, CC BY 4.0),
   and the results of the model (https://github.com/federicoperlino/galileo-moons): sequential Monte Carlo, sketch by
   sketch, for three models — M0, the moons circle Jupiter; M1, + Kepler's third law (1619); M2, + the Laplace
   resonance of Io, Europa and Ganymede (1805). Nothing is computed here; the page plays the saved posterior.

   What is drawn, sketch after sketch:
   - Galileo's view: a cone from his eye to the field of the telescope, seen at a slant, with Jupiter at the centre
     of the field and the sketch's points along it.
   - A ray from each point to each moon it may be, as bright as that probability (M2).
   - Each moon lit, always from the telescope, by how well the model can tell where it is, and so recognise its point:
     the more it is lit, the better it is identified. In the full view (M2) sunlight is what the sketches alone reveal
     (M0, where it agrees) and reflected light what Kepler and the resonance add, carried along the edges.
   data-jove="trio" (the figure page) plays the three models side by side, each alone and in one light.
   data-jove="galileo" (the home page) plays the first model only, the one that knows what Galileo knew: no laws, so
   no edges and no reflected light. data-jove="calm" plays the full view slower and softer. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const follow = (s, key, goal, dt, w) => { const v = key + 'v', x = s[key] - goal, c = (s[v] || 0) + w * x, e = Math.exp(-w * dt); s[key] = goal + (x + c * dt) * e; s[v] = ((s[v] || 0) - w * c * dt) * e; };
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  const LOOKS = {
    dark: {paper: '#130d1a', label: [167, 155, 179], line: [236, 230, 242], body: [30, 22, 40], rim: [92, 70, 116], rimK: .5, warm: [244, 190, 92],
           halo: [244, 234, 206], shadow: 0, ash: [150, 120, 190], ashK: .78, ashHalo: [150, 120, 190], ashLine: [205, 174, 227],
           src: [253, 246, 226], srcHalo: [244, 204, 120], field: [5, 3, 8], fieldK: .5, fieldEdge: .95, rimLine: .2, rimBack: .2, glow: 0, coneK: .3, coneLine: .2, edge: .1, edgeLit: .26, trace: .7, limb: .8, band: .26, ray: .42, lineK: .13, bandK: 5},
    light: {paper: '#ffffff', label: [101, 94, 109], line: [35, 27, 42], body: [213, 207, 219], rim: [169, 157, 181], rimK: .7, warm: [211, 160, 58],
            halo: null, shadow: .13, ash: [231, 220, 240], ashK: 1, ashHalo: null, ashLine: [90, 42, 120],
            src: [90, 42, 120], srcHalo: [211, 160, 58], field: [35, 27, 42], fieldK: 0, fieldEdge: 0, rimLine: .3, rimBack: .11, glow: .09, coneK: 0, coneLine: .13, edge: .13, edgeLit: .25, trace: .6, limb: .84, band: .2, ray: .5, lineK: .16, bandK: -6}
  };
  const scheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  const MOONS = [{name: 'Io', lit: [255, 236, 186]}, {name: 'Europa', lit: [248, 246, 240]}, {name: 'Ganymede', lit: [232, 222, 206]}, {name: 'Callisto', lit: [204, 192, 176]}];
  MOONS.forEach(m => { m.peak = m.lit.map(v => Math.min(255, v + 8)); });
  const JUP = {bands: true}, JP = .96, RES = [[0, 1], [1, 2]];
  const PARTNER = [1, -1, 1, -1];      // where a moon's resonance light comes from (Europa: whichever partner knows more)

  /* ------------------------------------------------------------- shading, as in the site's figures */
  function surface(size, R) {
    const n = size * size, s = {a: new Float32Array(n), nx: new Float32Array(n), ny: new Float32Array(n), nz: new Float32Array(n)}, c = size / 2;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, ux = (x + .5 - c) / R, uy = (y + .5 - c) / R, r2 = ux * ux + uy * uy;
      s.a[i] = clamp((1 - Math.sqrt(r2)) * R + .5, 0, 1);
      if (s.a[i] > 0) { s.nx[i] = ux; s.ny[i] = uy; s.nz[i] = Math.sqrt(Math.max(0, 1 - r2)); }
    }
    return s;
  }
  function shade(lk, img, s, p, th, body, ash) {
    const data = img.data, n = s.a.length, cp = 2 * p - 1, sp = Math.sqrt(Math.max(0, 1 - cp * cp));
    const Lx = sp * Math.cos(th), Ly = sp * Math.sin(th), Lz = cp, B = lk.body, Rm = lk.rim, W = lk.warm, As = lk.ash;
    const ap = ash ? ash.p : 0, ac = 2 * ap - 1, as = Math.sqrt(Math.max(0, 1 - ac * ac)), Ax = ash ? as * Math.cos(ash.th) : 0, Ay = ash ? as * Math.sin(ash.th) : 0;
    const Li = [0, 0, 0], Pk = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const a = s.a[i], o = 4 * i;
      if (a <= 0) { data[o + 3] = 0; continue; }
      const nx = s.nx[i], ny = s.ny[i], nz = s.nz[i], d = nx * Lx + ny * Ly + nz * Lz, rim = Math.pow(1 - nz, 2.4) * lk.rimK;
      let r = lerp(B[0], Rm[0], rim), g = lerp(B[1], Rm[1], rim), b = lerp(B[2], Rm[2], rim);
      if (body.bands) {
        const k = .5 + .5 * Math.sin(ny * 11.5 + .9 * Math.sin(ny * 4 + nx * 1.5)), red = Math.exp(-((ny - .3) ** 2) / .003);
        Li[0] = lerp(224, 251, k) + 6 * red; Li[1] = lerp(196, 241, k) - 16 * red; Li[2] = lerp(164, 226, k) - 26 * red;
        Pk[0] = Li[0] + 4; Pk[1] = Li[1] + 4; Pk[2] = Li[2] + 4;
        const kd = (k - .5) * lk.bandK; r += kd; g += kd * .8; b += kd * .5;
      } else for (let c = 0; c < 3; c++) { Li[c] = body.lit[c]; Pk[c] = body.peak[c]; }
      if (ap > .001) {
        const e = nx * Ax + ny * Ay + nz * ac, cover = smooth((e + .04) / (.4 * nz + .04));
        if (cover > 0) { const k = lk.ashK * (.5 + .5 * smooth(e / .6)) * cover, limb = lk.limb + (1 - lk.limb) * Math.sqrt(nz);
          r = lerp(r, As[0] * limb, k); g = lerp(g, As[1] * limb, k); b = lerp(b, As[2] * limb, k); }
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

  /* ------------------------------------------------------------- shared by both figures */
  // Where things go: the moons above, and below them Galileo's view, a cone from his eye to the field of the telescope.
  function geometry(W, H, named) {
    const R = Math.max(16, Math.min(H * .11, W * .05)), RJ = clamp(H * .065, 11, 22), EA = W * .44, EB = RJ + 14, d = EB + clamp(H * .14, 32, 56);
    const J = {x: W / 2, y: H - (named ? 22 : 12) - d}, EYE = {x: J.x, y: J.y + d};
    const top = (named ? 34 : 12) + R, mid = lerp(top, J.y - EB, .5), x0 = R + 2, x3 = W - R - 2, cw = (x3 - x0) / 3;
    return {R, RJ, EA, EB, EYE, J, half: EA - 12, N: [[x0, mid], [x0 + cw, top], [x0 + 2 * cw, top], [x3, mid]].map(([x, y]) => ({x, y}))};
  }
  // Galileo's line in his units (Jupiter diameters as he drew them, east to the left), compressed into the field.
  const drawnX = (g, y) => { const s = Math.sign(y), u = Math.abs(y); return g.J.x + s * (u < .5 ? u / .5 * g.RJ * .78 : g.RJ + 6 + (g.half - g.RJ - 6) * Math.pow(clamp((u - .5) / 7.3, 0, 1), .8)); };
  function sphereSprite(store, key, R0, p, th, body, ash, lk, dpr) {
    const size = Math.ceil((2 * R0 + 2) * dpr); let sp = store[key];
    if (!sp || sp.c.width !== size) { const c = document.createElement('canvas'); c.width = c.height = size; sp = store[key] = {c, x: c.getContext('2d'), img: new ImageData(size, size), surf: surface(size, R0 * dpr), key: ''}; }
    const k = p.toFixed(3) + th.toFixed(3) + (ash ? ash.p.toFixed(3) + ash.th.toFixed(2) : '');
    if (sp.key !== k) { shade(lk, sp.img, sp.surf, p, th, body, ash); sp.x.putImageData(sp.img, 0, 0); sp.key = k; }
    return sp;
  }
  function haloAt(ctx, x, y, r, p, th, c, k) {
    if (!c || p < .01) return;
    const ox = Math.cos(th) * r * .35 * (1 - p), oy = Math.sin(th) * r * .35 * (1 - p), g = ctx.createRadialGradient(x + ox, y + oy, r * .9, x + ox, y + oy, r * 1.9);
    g.addColorStop(0, rgb(c, k * p)); g.addColorStop(1, rgb(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, TAU); ctx.fill();
  }
  function shadowAt(ctx, lk, x, y, r, a) {
    if (!lk.shadow) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, .22);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * .95); g.addColorStop(0, rgb(lk.line, lk.shadow * a)); g.addColorStop(1, rgb(lk.line, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * .95, 0, TAU); ctx.fill(); ctx.restore();
  }
  function lightAt(ctx, lk, x, y, a, flare, r0) {
    const hr = r0 * (2.4 + 1.6 * flare), g = ctx.createRadialGradient(x, y, 0, x, y, hr);
    g.addColorStop(0, rgb(lk.srcHalo, (.16 + .3 * flare) * a)); g.addColorStop(1, rgb(lk.srcHalo, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, hr, 0, TAU); ctx.fill();
    ctx.fillStyle = rgb(lk.src, .9 * a); ctx.beginPath(); ctx.arc(x, y, r0 + .4 * flare, 0, TAU); ctx.fill();
  }
  // the cone from the eye, the field seen at a slant, and Galileo's line across it
  function drawView(ctx, lk, g, A) {
    const {J, EA, EB, EYE, RJ} = g, d = EYE.y - J.y, ty = EB * EB / d, tx = EA * Math.sqrt(1 - ty * ty / (EB * EB)), l = [J.x - tx, J.y + ty], r = [J.x + tx, J.y + ty];   // where the cone touches the field
    if (lk.coneK) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.ellipse(J.x, J.y, EA, EB, 0, 0, TAU); ctx.clip('evenodd');
      const c = ctx.createLinearGradient(0, J.y, 0, EYE.y); c.addColorStop(0, rgb(lk.field, lk.coneK)); c.addColorStop(1, rgb(lk.field, 0));
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(EYE.x, EYE.y); ctx.lineTo(r[0], r[1]); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    const s = ctx.createLinearGradient(0, J.y, 0, EYE.y); s.addColorStop(0, rgb(lk.line, lk.coneLine)); s.addColorStop(1, rgb(lk.line, lk.coneLine * .35));
    ctx.strokeStyle = s; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(EYE.x, EYE.y); ctx.lineTo(r[0], r[1]); ctx.stroke();
    ctx.save(); ctx.translate(J.x, J.y); ctx.scale(1, EB / EA);
    if (lk.fieldK || lk.fieldEdge) { const f = ctx.createRadialGradient(0, 0, EA * .3, 0, 0, EA); f.addColorStop(0, rgb(lk.field, lk.fieldK)); f.addColorStop(1, rgb(lk.field, lk.fieldEdge)); ctx.fillStyle = f; ctx.beginPath(); ctx.arc(0, 0, EA, 0, TAU); ctx.fill(); }
    if (lk.glow) { const f = ctx.createRadialGradient(0, 0, 0, 0, 0, EA); f.addColorStop(0, rgb(lk.srcHalo, lk.glow)); f.addColorStop(.55, rgb(lk.srcHalo, lk.glow * .3)); f.addColorStop(1, rgb(lk.srcHalo, 0)); ctx.fillStyle = f; ctx.beginPath(); ctx.arc(0, 0, EA, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = rgb(lk.line, lk.rimBack); ctx.beginPath(); ctx.ellipse(J.x, J.y, EA, EB, 0, Math.PI, TAU); ctx.stroke();      // far side
    ctx.strokeStyle = rgb(lk.line, lk.rimLine); ctx.beginPath(); ctx.ellipse(J.x, J.y, EA, EB, 0, 0, Math.PI); ctx.stroke();        // near side
    ctx.fillStyle = rgb(lk.label, .8); ctx.beginPath(); ctx.arc(EYE.x, EYE.y, 1.8, 0, TAU); ctx.fill();
    const gl = ctx.createLinearGradient(J.x - EA, 0, J.x + EA, 0); gl.addColorStop(0, rgb(lk.line, 0)); gl.addColorStop(.1, rgb(lk.line, lk.lineK * A)); gl.addColorStop(.9, rgb(lk.line, lk.lineK * A)); gl.addColorStop(1, rgb(lk.line, 0));
    ctx.strokeStyle = gl; ctx.beginPath(); ctx.moveTo(J.x - EA + 4, J.y); ctx.lineTo(J.x - RJ - 5, J.y); ctx.moveTo(J.x + RJ + 5, J.y); ctx.lineTo(J.x + EA - 4, J.y); ctx.stroke();
  }

  /* ------------------------------------------------------------------ the figure, on one element */
  // opts.model (0, 1, 2): play one model alone, in one light, with only the links that model knows;
  // opts.external: no clock of its own (the three-model view drives it); opts.compact: a small panel; opts.loop = false: stay at the end
  function create(el, opts = {}) {
    const model = opts.model ?? (el.dataset.jove === 'galileo' ? 0 : null), compact = !!opts.compact, loop = opts.loop !== false, Z = [0, 0, 0, 0];
    const F = model !== null ? window.JOVE_DATA.frames.map(f => { const o = f['m' + model]; return {...f, ray: o.ray, hidden: o.hidden, light: {total: o.light, direct: o.light, kepler: Z, laplace: Z}}; })
      : window.JOVE_DATA.frames, cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
    const phaseEl = !compact && el.closest('.wrap') && el.closest('.wrap').querySelector('[data-jove-phase]');
    const calm = el.dataset.jove === 'calm';
    let LK = LOOKS[scheme()], W, H, dpr, R, RJ, EA, EB, EYE, N, J, lineY, half, sprites = {};
    function layout() {
      dpr = window.devicePixelRatio || 1; W = el.clientWidth || 600; H = Math.round(compact ? clamp(W * (W < 520 ? .58 : .8), 200, 300) : calm ? clamp(W * .5, 280, 350) : clamp(W * .56, 225, 430));
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ({R, RJ, EA, EB, EYE, J, N, half} = geometry(W, H, true)); lineY = J.y; sprites = {};
    }
    const px = y => drawnX({J, RJ, half}, y);

    /* -------------------------------------------------------------- playback */
    const C = calm
      ? {FR: 2.6, EXP: .3, RAY: 1.2, HOLD: 8, FORGET: 5, pmin: .2, rayK: .6, rayFade: 1.8, flare: 0, pin: .6, pout: .7, msg: 1.8, spring: .4, forget: 1.6}
      : {FR: 1.05, EXP: .1, RAY: .5, HOLD: 4, FORGET: 3, pmin: .03, rayK: 1, rayFade: .9, flare: 1, pin: .15, pout: .25, msg: .8, spring: 1, forget: .5};
    const FIRST = .9, FR = C.FR, EXP = C.EXP, RAY = C.RAY, T_END = FIRST + F.length * FR, HOLD = C.HOLD, FORGET = C.FORGET, LOOP = T_END + HOLD + FORGET + 1.2;
    const repeat = F.map(f => F.filter(g => g.date === f.date).length > 1);
    let S;
    function reset() {
      S = {T: 0, next: 0, cur: -1, settled: -1, rays: [], msgs: [],
           m: MOONS.map(() => ({p: 0, a: 0, th: Math.PI / 2, ath: -Math.PI / 2, goal: 0, agoal: 0, kep: 0, lap: 0}))};
    }
    function startFrame(k) {
      if (S.cur >= 0 && S.settled !== S.cur) { settle(S.cur); S.settled = S.cur; }   // a sketch's light is in before the next one
      const f = F[k], T = S.T; S.cur = k; S.T0 = T;
      f.points.forEach((y, j) => f.ray[j].forEach((p, i) => { if (p > C.pmin) S.rays.push({k, j, i, p, sx: px(y), t0: T + EXP + .12 + .05 * j, done: false}); }));
    }
    function settle(k) {
      const L = F[k].light;
      S.m.forEach((m, i) => {
        m.goal = L.direct[i]; m.agoal = Math.min(.95 - .5 * L.direct[i], L.kepler[i] + L.laplace[i]);
        if (L.kepler[i] - m.kep > .02) S.msgs.push({from: -1, to: i, t: S.T});
        // Callisto is outside the resonance: what the third version adds to it arrives without a trace along an edge
        if (i < 3 && L.laplace[i] - m.lap > .02) S.msgs.push({from: PARTNER[i] >= 0 ? PARTNER[i] : (L.total[0] >= L.total[2] ? 0 : 2), to: i, t: S.T});
        m.kep = L.kepler[i]; m.lap = L.laplace[i];
      });
    }
    function step(dt) {
      const T = (S.T += dt);
      while (S.next < F.length && T >= FIRST + S.next * FR) { startFrame(S.next); S.next++; }
      for (const r of S.rays) if (!r.done && T >= r.t0 + RAY) r.done = true;
      if (S.cur >= 0 && S.settled !== S.cur && T >= S.T0 + EXP + RAY + .1) { settle(S.cur); S.settled = S.cur; }
      S.rays = S.rays.filter(r => T < r.t0 + RAY + C.rayFade + .4); S.msgs = S.msgs.filter(e => T < e.t + 3 * C.msg + .2);
      if (loop && T > T_END + HOLD) S.m.forEach(m => { m.goal *= Math.exp(-dt / C.forget); m.agoal *= Math.exp(-dt / C.forget); });
      S.m.forEach((m, i) => {
        follow(m, 'p', m.goal, dt, 4 * C.spring); m.p = clamp(m.p, 0, 1); follow(m, 'a', m.agoal, dt, 3 * C.spring); m.a = clamp(m.a, 0, 1);
        m.th = Math.atan2(EYE.y - N[i].y, EYE.x - N[i].x);      // lit always from the telescope: only how much is lit changes
        const toJ = Math.atan2(J.y - N[i].y, J.x - N[i].x), nb = i === 1 ? 0 : PARTNER[i];
        let vx = m.kep * Math.cos(toJ), vy = m.kep * Math.sin(toJ);
        if (nb >= 0) { const tn = Math.atan2(N[nb].y - N[i].y, N[nb].x - N[i].x); vx += m.lap * Math.cos(tn); vy += m.lap * Math.sin(tn); }
        const ath = Math.hypot(vx, vy) > 1e-4 ? Math.atan2(vy, vx) : toJ;
        if (m.a < .02) { m.ath = ath; m.athv = 0; } else { d = ath - m.ath; d -= TAU * Math.round(d / TAU); follow(m, 'ath', m.ath + d, dt, 5 * Math.max(C.spring, .5)); }
      });
      if (loop && T > LOOP) reset();
    }

    /* ------------------------------------------------------------------ draw */
    const sphere = (key, R0, p, th, body, ash) => sphereSprite(sprites, key, R0, p, th, body, ash, LK, dpr);
    const halo = (x, y, r, p, th, c, k) => haloAt(ctx, x, y, r, p, th, c, k), shadow = (x, y, r, a) => shadowAt(ctx, LK, x, y, r, a);
    const light = (x, y, a, flare, r0) => lightAt(ctx, LK, x, y, a, flare, r0);
    function draw() {
      const T = S.T, lk = LK;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
      const A = smooth(T / .8) * (loop ? 1 - smooth((T - LOOP + 1.2) / 1.1) : 1);
      const P = N.map(q => [q.x, q.y, R]);
      // the laws reach each moon from where its line from Jupiter leaves the field
      const PJ = P.map(q => { const dx = q[0] - J.x, dy = q[1] - J.y, l = Math.hypot(dx, dy); return [J.x, J.y, 1 / Math.sqrt((dx / l) ** 2 / (EA * EA) + (dy / l) ** 2 / (EB * EB)) - 8]; });
      const bright = i => clamp(S.m[i].p + .6 * S.m[i].a, 0, 1);
      const ends = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; return [a[0] + ux * (a[2] + 14), a[1] + uy * (a[2] + 14), b[0] - ux * (b[2] + 14), b[1] - uy * (b[2] + 14)]; };
      const edge = (a, b, ba, bb) => { const [ax, ay, bx, by] = ends(a, b), g = ctx.createLinearGradient(ax, ay, bx, by);
        g.addColorStop(0, rgb(lk.line, (lk.edge + lk.edgeLit * ba) * A)); g.addColorStop(1, rgb(lk.line, (lk.edge + lk.edgeLit * bb) * A));
        ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
      drawView(ctx, lk, {J, EA, EB, EYE, RJ}, A);
      // edges: Jupiter to each moon (Kepler), and the resonance (Laplace)
      if (model !== 0) { P.forEach((q, i) => edge(PJ[i], q, .3, .6 * bright(i))); if (model !== 1) for (const [a, b] of RES) edge(P[a], P[b], bright(a), bright(b)); }
      // reflected light on its way
      for (const e of S.msgs) {
        const u = ease((T - e.t) / C.msg), fd = 1 - smooth((T - e.t - C.msg * 1.1) / C.msg); if (u <= 0 || fd <= 0) continue;
        const [ax, ay, bx, by] = ends(e.from < 0 ? PJ[e.to] : P[e.from], P[e.to]), ex = lerp(ax, bx, u), ey = lerp(ay, by, u), g = ctx.createLinearGradient(ax, ay, ex, ey);
        g.addColorStop(0, rgb(lk.ashLine, lk.trace * fd * .3 * A)); g.addColorStop(1, rgb(lk.ashLine, lk.trace * fd * A));
        ctx.strokeStyle = g; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
      }
      // rays: from each point to each moon it may be
      for (const r of S.rays) {
        const u = ease((T - r.t0) / RAY), fd = 1 - smooth((T - r.t0 - RAY - .15) / C.rayFade); if (u <= 0 || fd <= 0) continue;
        const q = P[r.i], dx = q[0] - r.sx, dy = q[1] - lineY, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
        const ax = r.sx + ux * 6, ay = lineY + uy * 6, bx = q[0] - ux * (R + 8), by = q[1] - uy * (R + 8), ex = lerp(ax, bx, u), ey = lerp(ay, by, u);
        const g = ctx.createLinearGradient(ax, ay, ex, ey), k = Math.pow(r.p, .75) * fd * A * C.rayK;
        g.addColorStop(0, rgb(lk.srcHalo, lk.ray * k)); g.addColorStop(1, rgb(lk.srcHalo, .12 * k));
        ctx.strokeStyle = g; ctx.lineWidth = .5 + .7 * r.p; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
      }
      // bodies
      halo(J.x, J.y, RJ, JP, -.6, lk.halo, .07 * A);
      S.m.forEach((m, i) => { const [x, y] = P[i]; halo(x, y, R, m.p, m.th, lk.halo, .07 * A); halo(x, y, R, m.a, m.ath, lk.ashHalo, .05 * A); });
      P.forEach(([x, y]) => shadow(x, y + R * 1.02, R, A));
      ctx.globalAlpha = A;
      { const sp = sphere('J', RJ, JP, -.6, JUP, null), w = sp.c.width / dpr; ctx.drawImage(sp.c, J.x - w / 2, J.y - w / 2, w, w); }
      S.m.forEach((m, i) => { const sp = sphere(i, R, m.p, m.th, MOONS[i], m.a > .001 ? {p: m.a, th: m.ath} : null), w = sp.c.width / dpr; ctx.drawImage(sp.c, P[i][0] - w / 2, P[i][1] - w / 2, w, w); });
      ctx.globalAlpha = 1;
      // this sketch: Galileo's points
      const f = S.cur >= 0 ? F[S.cur] : null;
      if (f) {
        const age = T - S.T0, out = 1 - smooth((age - FR + C.pout - .2) / C.pout);
        const pa = smooth((age - EXP) / C.pin) * out * A, flare = C.flare * Math.exp(-Math.max(0, age - EXP) / .4);
        if (pa > 0) for (const y of f.points) light(px(y), lineY, pa, flare, 2);
      }
      // names, cut out of the lines behind them; the two laws on their edges
      const name = (t, x, y) => { const hw = ctx.measureText(t).width / 2 + 3; x = clamp(x, hw, W - hw); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = lk.paper; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); };
      const fs = compact ? 13 : W < 560 ? 14 : 16;
      ctx.font = `italic ${fs}px Newsreader, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = rgb(lk.label, A);
      P.forEach(([x, y], i) => name(MOONS[i].name, x, i === 1 || i === 2 ? y - R - fs - 9 : y + R + (lk.shadow ? 15 : 12)));     // the upper two named above, clear of the edges
      ctx.font = `italic ${W < 560 ? 12 : 13}px Newsreader, Georgia, serif`;
      if (!compact) { ctx.fillText('Jupiter', J.x, J.y + EB + 5); ctx.fillText('Galileo', EYE.x, EYE.y + 5); }
      ctx.font = `italic ${W < 560 ? 11 : 13}px Newsreader, Georgia, serif`; ctx.fillStyle = rgb(lk.label, .8 * A); ctx.textBaseline = 'middle';
      if (W >= 480 && model === null) {
        { const [ax, ay, bx, by] = ends(P[0], P[1]), mx = (ax + bx) / 2, my = (ay + by) / 2; name('Laplace, 1805', mx - 12, my - 12); }
        { const [ax, ay, bx, by] = ends(PJ[3], P[3]), mx = (ax + bx) / 2, my = (ay + by) / 2; name('Kepler, 1619', mx + 10, my + 14); }
      }
      if (phaseEl) {
        const t = T > T_END + HOLD ? (T > T_END + HOLD + FORGET ? 'Starting again' : 'Forgetting') : f ? f.date + (repeat[S.cur] && f.timed ? `, hour ${Math.round(f.hour)}` : '') : '';
        if (phaseEl.textContent !== t) phaseEl.textContent = t;
      }
    }

    /* ------------------------------------------------------------- running */
    layout(); reset();
    // The shared stage reads how lit each moon is when the page is left, so the moons leave with their light.
    function freeze(t) { reset(); while (S.T < t) step(1 / 30); draw(); }
    if (opts.external) {                                  // driven from outside: the theme is still followed here
      const mo = new MutationObserver(() => { LK = LOOKS[scheme()]; sprites = {}; draw(); }); mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
      return {step, draw, reset, freeze, layout() { layout(); draw(); }, FIRST, FR, T_END, n: F.length, get T() { return S.T; }, get cur() { return S.cur; },
              destroy() { mo.disconnect(); cv.remove(); }};
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, last = 0, visible = true;
    const fixed = new URLSearchParams(location.search).get('jove');
    function frame(now) { step(Math.min(.05, (now - last) / 1000)); last = now; draw(); raf = requestAnimationFrame(frame); }
    function run() { if (raf || still.matches || fixed !== null) return; last = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    if (still.matches || fixed !== null) freeze(fixed !== null ? +fixed : T_END);
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; visible && !document.hidden ? run() : stop(); }); io.observe(el);
    const vis = () => (document.hidden || !visible ? stop() : run()); document.addEventListener('visibilitychange', vis);
    const ro = new ResizeObserver(() => requestAnimationFrame(() => { const w = el.clientWidth; if (w && Math.abs(w - W) > 1) { layout(); if (!raf) draw(); } })); ro.observe(el);
    const mo = new MutationObserver(() => { LK = LOOKS[scheme()]; sprites = {}; if (!raf) draw(); }); mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
    return {destroy() { stop(); io.disconnect(); ro.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', vis); cv.remove(); }};
  }

  /* ------------------------------------------------------------------ the figure page: three models side by side */
  // The same sketches reach three models at once: what Galileo knew (1610), with Kepler's law (1619), and with the
  // Laplace resonance as well (1805). One clock drives the three; under them, how sure each is of the right moon.
  const TRIO = [{title: 'Galileo, 1610', note: 'The moons circle Jupiter'},
                {title: 'With Kepler, 1619', note: 'Periods and distances are linked'},
                {title: 'With Laplace, 1805', note: 'Three moons keep time together'}];
  const ICON = {play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/>',
                replay: '<path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.2 4.5l1.3 5 4.9-1.6z"/>'};
  function trio(el) {
    const D = window.JOVE_DATA, CU = D.meta.curves, NFR = D.frames.length, short = d => { const [a, b] = d.split(' '); return `${a} ${b.slice(0, 3)}`; };
    el.innerHTML = `<div class="trio-panels">${TRIO.map((t, k) => `<figure class="trio-panel trio-m${k}"><figcaption><span class="trio-title">${t.title}</span><span class="trio-note">${t.note}</span></figcaption><div class="trio-scene"></div></figure>`).join('')}</div>
      <div class="trio-controls"><button type="button" class="trio-play"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>
        <input type="range" class="trio-range" min="0" max="${NFR}" step="1" value="0" aria-label="Sketch">
        <output class="trio-date"></output></div>
      <figure class="trio-chart"><figcaption>How sure each model is of the right moon</figcaption>
        <svg role="img" aria-label="Three curves, one per model, from 7 January to 1 March 1610: the probability each model gives to the right moon when a sketch arrives. The model with Laplace's resonance is sure first, the one with Kepler's law next, and Galileo's last; by the end all three are close to certain."></svg>
        <p class="trio-chart-note">The probability each model gives to the right moon when a sketch arrives, averaged over the last ten sketches.</p></figure>`;
    const sc = [...el.querySelectorAll('.trio-scene')].map((s, k) => create(s, {model: k, external: true, compact: true, loop: false}));
    const btn = el.querySelector('.trio-play'), range = el.querySelector('.trio-range'), out = el.querySelector('.trio-date'), svg = el.querySelector('.trio-chart svg');
    const {FIRST, FR, T_END} = sc[0], END = T_END + .6;
    // the chart, drawn at the width it is shown at so its text keeps its size
    let xs, ys, cursorLine, dots, CW = 0;
    function chart() {
      const w = Math.round(svg.parentNode.clientWidth || 640); if (w === CW) return; CW = w;
      const h = w < 520 ? 170 : 200, X0 = 34, X1 = w - 8, Y0 = 12, Y1 = h - 34;
      xs = k => X0 + (X1 - X0) * k / (NFR - 1); ys = v => Y1 - (Y1 - Y0) * v;
      let g = '';
      for (const v of [0, .5, 1]) g += `<line class="tc-grid" x1="${X0}" x2="${X1}" y1="${ys(v)}" y2="${ys(v)}"/><text class="tc-tick" x="${X0 - 8}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`;
      for (const k of [0, Math.round((NFR - 1) / 2), NFR - 1]) g += `<text class="tc-tick" x="${xs(k)}" y="${Y1 + 22}" text-anchor="${k ? (k === NFR - 1 ? 'end' : 'middle') : 'start'}">${short(D.frames[k].date)}</text>`;
      for (const m of [0, 1, 2]) g += `<polyline class="tc-m${m}" points="${CU.sure[m].map((v, k) => v == null ? '' : `${xs(k).toFixed(1)},${ys(v).toFixed(1)}`).join(' ').trim()}"/>`;
      g += `<line class="tc-cursor" y1="${Y0 - 4}" y2="${Y1}"/>` + [0, 1, 2].map(m => `<circle class="tc-dot tc-m${m}" r="3.5"/>`).join('');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = g;
      cursorLine = svg.querySelector('.tc-cursor'); dots = svg.querySelectorAll('.tc-dot');
    }
    chart();
    // the range runs from 0, before the first sketch (every moon still dark), to NFR, the last sketch
    function sync() {
      const k = sc[0].cur, x = xs(Math.max(0, k)).toFixed(1);
      range.value = k + 1; range.style.setProperty('--p', `${(k + 1) / NFR * 100}%`); out.textContent = k < 0 ? 'Before the first sketch' : `${D.frames[k].date}, sketch ${k + 1} of ${NFR}`; range.setAttribute('aria-valuetext', out.textContent);
      cursorLine.setAttribute('x1', x); cursorLine.setAttribute('x2', x);
      dots.forEach((d, m) => { const v = k < 0 ? null : CU.sure[m][k]; d.style.display = v == null ? 'none' : ''; if (v != null) { d.setAttribute('cx', x); d.setAttribute('cy', ys(v).toFixed(1)); } });
    }
    function setBtn(s) { btn.querySelector('svg').innerHTML = ICON[s]; btn.setAttribute('aria-label', s === 'pause' ? 'Pause' : s === 'replay' ? 'Play again' : 'Play'); }
    let raf = 0, last = 0;
    function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      sc.forEach(s => s.step(dt)); sc.forEach(s => s.draw()); sync();
      if (sc[0].T >= END) { raf = 0; setBtn('replay'); return; }
      raf = requestAnimationFrame(tick);
    }
    function play() { if (raf) return; if (sc[0].T >= END) sc.forEach(s => s.freeze(FIRST - .05)); last = performance.now(); raf = requestAnimationFrame(tick); setBtn('pause'); }
    function pause() { cancelAnimationFrame(raf); raf = 0; setBtn(sc[0].T >= END ? 'replay' : 'play'); }
    function seek(k) { pause(); const t = k <= 0 ? FIRST - .05 : k >= NFR ? END : FIRST + (k - 1) * FR + .95 * FR; sc.forEach(s => s.freeze(t)); sync(); setBtn(t >= END ? 'replay' : 'play'); }
    btn.addEventListener('click', () => (raf ? pause() : play()));
    range.addEventListener('input', () => seek(+range.value));
    const still = matchMedia('(prefers-reduced-motion: reduce)'), fixed = new URLSearchParams(location.search).get('jove');
    seek(fixed !== null ? Math.min(NFR, +fixed) : still.matches ? NFR : 0);
    let started = fixed !== null || still.matches;
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { if (!started) { started = true; play(); } } else if (raf) pause(); }, {threshold: .35}); io.observe(el);
    const ro = new ResizeObserver(() => requestAnimationFrame(() => { sc.forEach(s => s.layout()); chart(); sync(); })); ro.observe(el);
    return {destroy() { pause(); io.disconnect(); ro.disconnect(); sc.forEach(s => s.destroy()); el.innerHTML = ''; }};
  }

  let current = null;
  function attach(el) {
    if (current) { current.destroy(); current = null; }
    if (el && window.JOVE_DATA) current = el.dataset.jove === 'trio' ? trio(el) : create(el);
  }
  window.Jove = {attach};
  attach(document.querySelector('main [data-jove]'));
})();
