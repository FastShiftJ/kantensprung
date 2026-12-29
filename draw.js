/* Alles Sichtbare: Farben, Hintergründe, Level, Figuren. Weltkoordinaten in Blöcken, y nach oben. */
const TAU = Math.PI * 2, INK = '#1c0a13';
const mix = (a, b, t) => {
  if (t <= 0) return a; if (t >= 1) return b;
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  let o = 0; for (const s of [16, 8, 0]) o |= Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t) << s;
  return '#' + o.toString(16).padStart(6, '0');
};
const KEYS = ['sky', 'low', 'far', 'mid', 'ground', 'block', 'line', 'acc'];
function palette(def, x) {
  let k = 0; while (def.pal[k + 1] && def.pal[k + 1][0] * 16 + 2 <= x) k++;
  const a = def.pal[Math.max(0, k - 1)], b = def.pal[k], t = k ? (x - b[0] * 16 - 2) / 3 : 1, P = {};
  KEYS.forEach((n, i) => P[n] = mix(a[i + 1], b[i + 1], t));
  return P;
}
const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/* ---------- Figuren ---------- */
const COLORS = ['#19d3c5', '#ffffff', '#ffe14a', '#ff8a1f', '#ff3d4a', '#ff6fae', '#9be22d', '#2f7bff', '#7c5236', '#2a1a22'];
const rect = (g, x, y, w, h) => g.fillRect(x, y, w, h);
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ICONS = [
  { need: 0, d(g, b) { g.fillStyle = b; rect(g, -.3, .02, .2, .24); rect(g, .1, .02, .2, .24); rect(g, -.3, -.28, .6, .14); g.fillStyle = INK; rect(g, -.2, .06, .1, .14); rect(g, .2, .06, .1, .14); } },
  { need: 0, d(g, b) { g.fillStyle = b; disc(g, .04, .06, .27); g.fillStyle = INK; disc(g, .12, .06, .13); rect(g, -.2, -.36, .4, .07); } },
  { need: 0, d(g, b) { g.fillStyle = b; poly(g, [[-.5, .5], [-.05, .5], [-.5, -.05]]); poly(g, [[.5, -.5], [.05, -.5], [.5, .05]]); g.fillStyle = INK; rect(g, -.12, -.12, .24, .24); } },
  { need: 0, d(g, b) { g.fillStyle = b; rect(g, -.12, -.36, .24, .72); rect(g, -.36, -.12, .72, .24); g.fillStyle = INK; poly(g, [[0, .1], [.1, 0], [0, -.1], [-.1, 0]]); } },
  { need: 1, d(g, b) { g.fillStyle = INK; poly(g, [[-.36, .28], [-.04, .1], [-.36, .04]]); poly(g, [[.36, .28], [.04, .1], [.36, .04]]); rect(g, -.36, -.34, .72, .26); g.fillStyle = b; for (let k = 0; k < 4; k++) rect(g, -.32 + k * .165, -.3, .13, .18); } },
  { need: 3, d(g, b) { g.fillStyle = INK; rect(g, -.36, -.36, .72, .72); g.fillStyle = b; poly(g, [[0, .34], [.34, 0], [0, -.34], [-.34, 0]]); g.fillStyle = INK; rect(g, -.09, -.09, .18, .18); } },
  { need: 5, d(g, b) { g.fillStyle = INK; rect(g, -.4, -.04, .8, .28); g.fillStyle = b; rect(g, -.3, .04, .18, .12); rect(g, .08, .04, .24, .12); rect(g, -.28, -.34, .12, .16); rect(g, -.06, -.34, .12, .16); rect(g, .16, -.34, .12, .16); } },
  { need: 9, d(g, b) { g.fillStyle = b; poly(g, [[-.38, -.2], [-.38, .28], [-.18, .06], [0, .36], [.18, .06], [.38, .28], [.38, -.2]]); g.fillStyle = INK; rect(g, -.38, -.36, .76, .1); disc(g, 0, -.04, .08); } },
  { need: 15, d(g, b) { g.fillStyle = INK; poly(g, [[-.43, .43], [-.43, .1], [-.12, .43]]); poly(g, [[.43, .43], [.43, .1], [.12, .43]]); g.fillStyle = b; disc(g, -.18, .04, .11); disc(g, .18, .04, .11); g.fillStyle = INK; disc(g, -.15, .04, .05); disc(g, .21, .04, .05); poly(g, [[-.1, -.12], [.1, -.12], [0, -.24]]); rect(g, -.43, -.2, .24, .04); rect(g, .19, -.2, .24, .04); } },
  { need: 25, d(g, b) { g.fillStyle = b; for (let k = 0; k < 4; k++) rect(g, -.43 + (k % 2) * .43, -.43 + (k >> 1) * .43, k === 0 || k === 3 ? .43 : 0, .43); g.fillStyle = INK; disc(g, 0, 0, .16); g.fillStyle = b; disc(g, 0, 0, .08); } },
  { need: 40, d(g, b) { g.fillStyle = INK; disc(g, 0, .08, .32); rect(g, -.18, -.34, .36, .2); g.fillStyle = b; disc(g, -.13, .08, .1); disc(g, .13, .08, .1); for (let k = 0; k < 3; k++) rect(g, -.13 + k * .1, -.3, .06, .12); } },
  { need: 55, d(g, b) { g.fillStyle = b; poly(g, [[.12, .4], [-.28, -.04], [-.02, -.04], [-.12, -.4], [.28, .06], [.02, .06]]); } },
  { need: 75, d(g, b) { g.fillStyle = INK; rect(g, -.43, .02, .86, .22); g.fillStyle = b; rect(g, -.36, .07, .3, .12); rect(g, .06, .07, .3, .12); g.fillStyle = INK; g.beginPath(); g.arc(0, -.1, .2, Math.PI, TAU); g.fill(); } },
  { need: 100, d(g, b) { g.fillStyle = b; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + TAU / 4, q = k % 2 ? .17 : .4; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.fillStyle = INK; rect(g, -.11, -.04, .07, .13); rect(g, .04, -.04, .07, .13); } },
  { need: 130, d(g, b) { g.fillStyle = INK; for (let k = 0; k < 3; k++) { const q = .4 - k * .13; g.fillStyle = k % 2 ? b : INK; poly(g, [[-q, 0], [0, q], [q, 0], [0, -q]]); } g.fillStyle = b; for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) rect(g, x * .34 - .06, y * .34 - .06, .12, .12); } },
  { need: 159, d(g, b) { g.fillStyle = b; g.beginPath(); for (let k = 0; k < 24; k++) { const a = k * TAU / 24, q = k % 2 ? .28 : .42; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.fillStyle = INK; disc(g, 0, 0, .23); g.fillStyle = '#ffe14a'; disc(g, 0, 0, .15); g.fillStyle = INK; rect(g, -.03, -.13, .06, .26); } }
];
function cube(g, look) {
  g.fillStyle = INK; rect(g, -.5, -.5, 1, 1);
  g.fillStyle = look.a; rect(g, -.43, -.43, .86, .86);
  g.save(); g.beginPath(); g.rect(-.43, -.43, .86, .86); g.clip(); ICONS[look.icon].d(g, look.b);
  g.globalAlpha *= .28; g.fillStyle = '#fff'; rect(g, -.43, .35, .86, .08); g.restore();
}
function figure(g, mode, look, glow = 0) {
  if (mode === 'cube') return cube(g, look);
  if (mode === 'ship') {
    if (glow) { g.fillStyle = '#fff3b0'; poly(g, [[-.7, -.02], [-.75 - glow, -.2], [-.7, -.38]]); g.fillStyle = '#ff8a1f'; poly(g, [[-.7, .04], [-.75 - glow * .6, -.16], [-.7, -.3]]); }
    g.save(); g.translate(-.02, .18); g.scale(.56, .56); cube(g, look); g.restore();
    g.fillStyle = INK; poly(g, [[-.82, .22], [-.5, .08], [.5, .08], [.92, -.1], [.5, -.46], [-.55, -.46]]);
    g.fillStyle = look.a; poly(g, [[-.7, .1], [-.48, .01], [.48, .01], [.78, -.11], [.46, -.39], [-.5, -.39]]);
    g.fillStyle = look.b; poly(g, [[-.56, -.14], [.7, -.14], [.58, -.24], [-.54, -.24]]);
    return;
  }
  if (mode === 'ball') {
    g.fillStyle = INK; disc(g, 0, 0, .52); g.fillStyle = look.a; disc(g, 0, 0, .44);
    g.fillStyle = look.b; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(0, 0, .44, k * TAU / 4, k * TAU / 4 + .7); g.lineTo(0, 0); g.fill(); }
    g.fillStyle = INK; disc(g, 0, 0, .2); g.fillStyle = look.a; disc(g, 0, 0, .12); return;
  }
  if (mode === 'ufo') {
    if (glow) { g.fillStyle = hexA(look.b, .5); poly(g, [[-.3, -.34], [-.45, -.5 - glow], [.45, -.5 - glow], [.3, -.34]]); }
    g.save(); g.translate(0, .2); g.scale(.5, .5); cube(g, look); g.restore();
    g.fillStyle = hexA('#ffffff', .28); g.beginPath(); g.arc(0, .02, .46, 0, Math.PI); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(0, -.16, .72, .28, 0, 0, TAU); g.fill();
    g.fillStyle = look.a; g.beginPath(); g.ellipse(0, -.16, .64, .2, 0, 0, TAU); g.fill();
    g.fillStyle = look.b; for (const x of [-.38, 0, .38]) disc(g, x, -.18, .07);
    return;
  }
  g.fillStyle = INK; poly(g, [[.56, 0], [-.46, .42], [-.24, 0], [-.46, -.42]]);
  g.fillStyle = look.a; poly(g, [[.42, 0], [-.32, .3], [-.14, 0]]); g.fillStyle = look.b; poly(g, [[.42, 0], [-.32, -.3], [-.14, 0]]);
}
function coin(g, x, y, r, on, spin = 1) {
  g.save(); g.translate(x, y); g.scale(spin, 1);
  g.fillStyle = on ? '#8a4a00' : 'rgba(255,255,255,.28)'; disc(g, 0, 0, r);
  if (on) { g.fillStyle = '#ffc928'; disc(g, 0, 0, r * .84); g.fillStyle = '#fff0a0'; rect(g, -r * .3, -r * .3, r * .6, r * .6); }
  g.restore();
}

/* ---------- Hintergründe (Pixelkoordinaten, y nach unten) ---------- */
function ridge(g, W, gy, U, scroll, h, amp, f, color) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, gy + U);
  for (let x = 0; x <= W + 20; x += 20) { const v = (x + scroll) / U * f; g.lineTo(x, gy - (h + amp * (Math.sin(v) + .55 * Math.sin(v * 2.17 + 1.3))) * U); }
  g.lineTo(W + 20, gy + U); g.fill();
}
// ruft fn für jedes sichtbare Element einer Parallaxe-Reihe auf
function rowOf(W, U, scroll, gap, pad, fn) {
  const a = Math.floor((scroll - pad * U) / (gap * U)), b = Math.ceil((scroll + W + pad * U) / (gap * U));
  for (let k = a; k <= b; k++) fn(k * gap * U - scroll, k);
}
const SCENES = {
  hills(g, W, gy, U, x, P, pulse) {
    const s = x * U;
    g.fillStyle = mix(P.low, '#ffffff', .35); disc(g, W * .7, gy - 4.6 * U, (2.5 + pulse * .12) * U);
    g.globalAlpha = .35; rowOf(W, U, s * .05, 9, 4, (px, k) => { const y = gy - (6.6 + rnd(k) * 3.4) * U; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(px, y, 2.4 * U, .32 * U, 0, 0, TAU); g.ellipse(px + 1.1 * U, y + .5 * U, 1.8 * U, .24 * U, 0, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    ridge(g, W, gy, U, s * .12, 2.6, .9, .33, P.far);
    ridge(g, W, gy, U, s * .24, 1.1, .5, .4, P.mid);
    const trunk = mix(P.mid, P.ground, .55), lit = mix(P.mid, P.low, .22);
    rowOf(W, U, s * .36, 3.7, 2, (px, k) => {
      const h = 1.5 + rnd(k) * 1.5, r = .6 + rnd(k + 9) * .45, cx = px + rnd(k + 3) * U;
      g.fillStyle = trunk; g.fillRect(cx - .07 * U, gy - h * U, .14 * U, h * U);
      g.beginPath(); g.ellipse(cx, gy - h * U, r * U, r * 1.25 * U, 0, 0, TAU); g.fill();
      g.fillStyle = lit; g.beginPath(); g.ellipse(cx + r * .2 * U, gy - (h + .14) * U, r * .66 * U, r * .86 * U, 0, 0, TAU); g.fill();
    });
  },
  sea(g, W, gy, U, x, P, pulse, time) {
    const s = x * U;
    g.fillStyle = P.low; g.globalAlpha = .22;
    for (let k = 0; k < 4; k++) { const a = W * (.1 + k * .27) - (s * .03) % (W * .27); g.beginPath(); g.moveTo(a, 0); g.lineTo(a + 1.8 * U, 0); g.lineTo(a - 2.5 * U, gy); g.lineTo(a - 7 * U, gy); g.fill(); }
    g.globalAlpha = 1;
    ridge(g, W, gy, U, s * .1, 3, .8, .28, P.far);
    const fish = mix(P.far, P.mid, .75);
    rowOf(W, U, s * .16 + time * U * .4, 7, 3, (px, k) => {
      const y = gy - (4.4 + rnd(k) * 3.6) * U, z = (.5 + rnd(k + 5) * .6) * U; g.fillStyle = fish;
      g.beginPath(); g.moveTo(px - z, y); g.quadraticCurveTo(px, y - z * .75, px + z, y); g.quadraticCurveTo(px, y + z * .75, px - z, y); g.fill();
      g.beginPath(); g.moveTo(px + z * .8, y); g.lineTo(px + z * 1.5, y - z * .5); g.lineTo(px + z * 1.5, y + z * .5); g.fill();
    });
    ridge(g, W, gy, U, s * .24, 1, .45, .5, P.mid);
    g.lineCap = 'round';
    rowOf(W, U, s * .36, 2.3, 2, (px, k) => {
      const h = (1.4 + rnd(k) * 2.4) * U, w = Math.sin(time * 1.3 + k) * .3 * U; g.strokeStyle = mix(P.mid, P.ground, .3 + rnd(k + 2) * .4); g.lineWidth = (.2 + rnd(k + 7) * .16) * U;
      g.beginPath(); g.moveTo(px, gy); g.bezierCurveTo(px + .5 * U, gy - h * .4, px - .5 * U + w, gy - h * .7, px + w, gy - h); g.stroke();
    });
    g.fillStyle = P.line; g.globalAlpha = .4;
    rowOf(W, U, s * .3, 3.1, 1, (px, k) => { const y = gy - ((time * (.6 + rnd(k)) + rnd(k + 1) * 12) % 11) * U; disc(g, px, y, (.07 + rnd(k + 4) * .12) * U); });
    g.globalAlpha = 1;
  },
  forge(g, W, gy, U, x, P, pulse, time) {
    const s = x * U;
    g.fillStyle = mix(P.sky, P.low, .45);
    rowOf(W, U, s * .06, 11, 5, (px, k) => {
      const r = (2.2 + rnd(k) * 1.6) * U, y = gy - (5 + rnd(k + 2) * 2.4) * U, a = time * (k % 2 ? .35 : -.35), n = 10;
      g.beginPath(); for (let i = 0; i < n * 4; i++) { const q = a + i * TAU / (n * 4), R = i % 4 < 2 ? r : r * .82; g.lineTo(px + Math.cos(q) * R, y + Math.sin(q) * R); }
      g.closePath(); g.moveTo(px + r * .42, y); g.arc(px, y, r * .42, 0, TAU, true); g.fill('evenodd');
    });
    const tower = (scroll, gap, color, win, sc) => rowOf(W, U, scroll, gap, 3, (px, k) => {
      const h = (2.2 + rnd(k * 3) * 2.6) * sc * U, w = (1.3 + rnd(k + 8) * 1.3) * sc * U;
      g.fillStyle = color; g.fillRect(px, gy - h * .62, w * 1.7, h * .62 + 2);
      g.beginPath(); g.moveTo(px + w * .16, gy - h * .6); g.lineTo(px + w * .24, gy - h * 1.35); g.lineTo(px + w * .56, gy - h * 1.35); g.lineTo(px + w * .64, gy - h * .6); g.fill();
      g.fillRect(px + w * .17, gy - h * 1.42, w * .46, h * .09);
      g.globalAlpha = .55; for (let i = 0; i < 3; i++) { const q = (time * .25 + i / 3 + rnd(k)) % 1; g.globalAlpha = .5 * (1 - q); disc(g, px + w * (.4 + q * .9), gy - h * 1.42 - q * 2.2 * U, (.25 + q * .6) * sc * U); }
      g.globalAlpha = .55 + pulse * .45; g.fillStyle = win; for (let i = 0; i < 3; i++) g.fillRect(px + w * (.85 + i * .27), gy - h * .42, w * .15, h * .15); g.globalAlpha = 1;
    });
    tower(s * .14, 4.6, P.far, mix(P.far, P.acc, .5), 1.2);
    tower(s * .28, 5.3, P.mid, P.acc, .95);
    g.fillStyle = P.acc; g.globalAlpha = .8;
    rowOf(W, U, s * .4, 2.7, 1, (px, k) => { const q = (time * (.12 + rnd(k) * .15) + rnd(k + 1)) % 1; disc(g, px + Math.sin(time * 2 + k) * .3 * U, gy - q * 9 * U, .06 * U * (1 - q * .5)); });
    g.globalAlpha = 1;
  }
};

const petal = (g, x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
Object.assign(SCENES, {
  dunes(g, W, gy, U, x, P, pulse) {
    const s = x * U, shade = mix(P.far, P.mid, .55);
    g.fillStyle = mix(P.low, '#ffffff', .5); disc(g, W * .64, gy - 5.8 * U, (1.7 + pulse * .1) * U);
    rowOf(W, U, s * .08, 8.5, 6, (px, k) => {
      const h = (3 + rnd(k) * 2.6) * U, w = h * .95, y = gy - .6 * U, top = px + w * .1;
      g.fillStyle = P.far; poly(g, [[px - w, y], [top, y - h], [px + w, y]]);
      g.fillStyle = shade; poly(g, [[px - w, y], [top, y - h], [px - w * .15, y]]);
    });
    ridge(g, W, gy, U, s * .18, 1.5, .5, .26, mix(P.far, P.mid, .75));
    ridge(g, W, gy, U, s * .28, .7, .45, .38, P.mid);
    const c = mix(P.mid, P.ground, .6), l = mix(P.mid, P.ground, .3);
    g.lineCap = 'round'; g.lineJoin = 'round';
    rowOf(W, U, s * .38, 5.4, 2, (px, k) => {
      const h = (1.3 + rnd(k) * 1.3) * U, q = px + rnd(k + 4) * 2 * U, d = rnd(k + 6) < .5 ? 1 : -1;
      for (const [col, o, w] of [[c, 0, .44], [l, .07, .12]]) {
        g.strokeStyle = col; g.lineWidth = w * U; const a = q + o * U;
        g.beginPath(); g.moveTo(a, gy + U * .2); g.lineTo(a, gy - h); g.moveTo(a, gy - h * .35); g.lineTo(a + d * .6 * U, gy - h * .35); g.lineTo(a + d * .6 * U, gy - h * .75);
        g.moveTo(a, gy - h * .5); g.lineTo(a - d * .55 * U, gy - h * .5); g.lineTo(a - d * .55 * U, gy - h * .8); g.stroke();
      }
    });
  },
  ice(g, W, gy, U, x, P, pulse, time) {
    const s = x * U;
    g.globalAlpha = .3; g.fillStyle = P.acc;
    for (let j = 0; j < 2; j++) { g.beginPath(); for (let a = 0; a <= W + 30; a += 30) g.lineTo(a, gy - (8.6 - j * 1.3 + Math.sin(a / U * .3 + time * .4 + j * 2 + x * .02) * .7) * U); for (let a = W + 30; a >= 0; a -= 30) g.lineTo(a, gy - (7.5 - j * 1.3 + Math.sin(a / U * .3 + time * .4 + j * 2 + x * .02 + .5) * .9) * U); g.fill(); g.globalAlpha = .18; }
    g.globalAlpha = 1;
    const peak = (scroll, gap, H, col, sh) => rowOf(W, U, scroll, gap, H, (px, k) => {
      const h = H * (.62 + rnd(k) * .5) * U, w = h * .85, t = px + (rnd(k + 2) - .5) * U, y = gy;
      g.fillStyle = col; poly(g, [[t - w, y], [t, y - h], [t + w, y]]); g.fillStyle = sh; poly(g, [[t - w, y], [t, y - h], [t - w * .12, y - h * .5], [t - w * .25, y]]);
      g.fillStyle = P.line; poly(g, [[t, y - h], [t + w * .3, y - h * .7], [t + w * .14, y - h * .74], [t + w * .02, y - h * .62], [t - w * .1, y - h * .75], [t - w * .27, y - h * .73]]);
    });
    peak(s * .1, 5.2, 6.6, P.far, mix(P.far, P.mid, .5)); peak(s * .2, 4.4, 3.4, P.mid, mix(P.mid, P.ground, .35));
    const c = mix(P.mid, P.ground, .5), l = mix(P.mid, P.low, .3);
    rowOf(W, U, s * .36, 3.4, 2, (px, k) => { const h = (1.6 + rnd(k) * 1.8) * U; for (let i = 0; i < 3; i++) { const y = gy - h * i * .27, w = h * (.42 - i * .1); g.fillStyle = c; poly(g, [[px - w, y], [px, y - h * .46], [px + w, y]]); g.fillStyle = l; poly(g, [[px + w * .1, y - h * .4], [px + w, y], [px + w * .45, y]]); } });
    g.fillStyle = '#ffffff'; g.globalAlpha = .8;
    rowOf(W, U, s * .5, 1.5, 1, (px, k) => { const q = (time * (.07 + rnd(k) * .08) + rnd(k + 1)) % 1; disc(g, px + Math.sin(time + k) * .4 * U, gy - (1 - q) * 12 * U, (.05 + rnd(k + 3) * .06) * U); });
    g.globalAlpha = 1;
  },
  shroom(g, W, gy, U, x, P, pulse, time) {
    const s = x * U;
    g.fillStyle = P.low; g.globalAlpha = .5; petal(g, W * .6, gy - 5 * U, 6 * U, 3.6 * U); g.globalAlpha = 1;
    const mush = (scroll, gap, H, stem, cap, lit, dots) => rowOf(W, U, scroll, gap, H, (px, k) => {
      const h = H * (.55 + rnd(k) * .5) * U, r = h * (.4 + rnd(k + 3) * .18), q = px + rnd(k + 5) * U, top = gy - h, b = Math.sin(time * .9 + k) * .05 * U;
      g.fillStyle = stem; g.beginPath(); g.moveTo(q - r * .3, gy); g.quadraticCurveTo(q - r * .1, gy - h * .5, q - r * .2 + b, top); g.lineTo(q + r * .2 + b, top); g.quadraticCurveTo(q + r * .12, gy - h * .5, q + r * .34, gy); g.fill();
      g.fillStyle = cap; g.beginPath(); g.moveTo(q - r + b, top + r * .12); g.bezierCurveTo(q - r * .95 + b, top - r * 1.05, q + r * .95 + b, top - r * 1.05, q + r + b, top + r * .12); g.quadraticCurveTo(q + b, top - r * .16, q - r + b, top + r * .12); g.fill();
      g.fillStyle = lit; g.beginPath(); g.moveTo(q + r * .1 + b, top - r * .72); g.bezierCurveTo(q + r * .7 + b, top - r * .66, q + r * .9 + b, top - r * .3, q + r + b, top + r * .12); g.bezierCurveTo(q + r * .75 + b, top - r * .2, q + r * .5 + b, top - r * .55, q + r * .1 + b, top - r * .72); g.fill();
      if (dots) { g.fillStyle = P.line; petal(g, q - r * .45 + b, top - r * .28, r * .12, r * .1); petal(g, q + r * .02 + b, top - r * .5, r * .16, r * .11); petal(g, q + r * .42 + b, top - r * .24, r * .1, r * .08); }
    });
    mush(s * .1, 5.4, 8, mix(P.far, P.low, .25), P.far, mix(P.far, P.low, .4));
    ridge(g, W, gy, U, s * .2, .8, .35, .5, mix(P.far, P.mid, .6));
    mush(s * .24, 4.6, 4.8, mix(P.mid, P.low, .35), P.mid, mix(P.mid, P.low, .3));
    mush(s * .4, 5.8, 2.3, mix(P.line, P.mid, .35), P.acc, mix(P.acc, '#ffffff', .35), true);
    g.fillStyle = P.line; rowOf(W, U, s * .3, 2.1, 1, (px, k) => { g.globalAlpha = .35 + .35 * Math.sin(time * 2 + k * 2); disc(g, px + Math.sin(time * .7 + k) * .6 * U, gy - (1.5 + rnd(k) * 7 + Math.sin(time * .5 + k * 3) * .5) * U, .07 * U); }); g.globalAlpha = 1;
  },
  city(g, W, gy, U, x, P, pulse, time) {
    const s = x * U;
    g.fillStyle = mix(P.low, P.line, .45); disc(g, W * .74, gy - 6.4 * U, 1.9 * U);
    const block = (scroll, gap, H, col, side, win, on) => rowOf(W, U, scroll, gap, gap, (px, k) => {
      const h = H * (.45 + rnd(k) * .6) * U, w = gap * (.72 + rnd(k + 2) * .22) * U, y = gy - h, t = rnd(k + 9);
      g.fillStyle = col; g.fillRect(px, y, w, h); g.fillStyle = side; g.fillRect(px, y, w * .16, h); g.fillStyle = col;
      if (t < .35) poly(g, [[px, y + 1], [px + w * .5, y - w * .4], [px + w, y + 1]]); else if (t < .7) { g.fillRect(px + w * .45, y - U, w * .06, U + 1); g.fillRect(px + w * .2, y - U * .3, w * .55, U * .3 + 1); } else { g.fillRect(px + w * .55, y - U * .5, w * .3, U * .5 + 1); }
      const n = 4, d = w / 6.4; g.fillStyle = win;
      for (let r = 0; r * d * 1.7 < h - d * 2; r++) for (let c = 0; c < n; c++) if (rnd(k * 17 + r * 5 + c) < on) g.fillRect(px + w * .24 + c * d * 1.2, y + d + r * d * 1.7, d * .7, d);
    });
    block(s * .09, 2.7, 7.6, P.far, mix(P.far, P.mid, .35), mix(P.far, P.line, .45), .35);
    block(s * .22, 3.3, 5, P.mid, mix(P.mid, P.ground, .4), P.acc, .3);
    const y = gy - 1.5 * U, c = mix(P.mid, P.ground, .75);        // Hochbahn
    g.fillStyle = c; g.fillRect(0, y, W, .16 * U); rowOf(W, U, s * .38, 4, 1, px => { g.fillRect(px, y, .2 * U, 1.6 * U); g.fillRect(px - .3 * U, y + .14 * U, .8 * U, .14 * U); });
    rowOf(W, U, s * .38 - time * U * 2.4, 26, 10, px => { for (let k = 0; k < 3; k++) { const a = px + k * 3.1 * U; g.fillStyle = P.line; g.beginPath(); g.roundRect(a, y - .86 * U, 3 * U, .84 * U, .18 * U); g.fill(); g.fillStyle = P.acc; g.fillRect(a, y - .28 * U, 3 * U, .12 * U); g.fillStyle = c; for (let j = 0; j < 4; j++) g.fillRect(a + (.25 + j * .68) * U, y - .7 * U, .46 * U, .32 * U); } });
  },
  space(g, W, gy, U, x, P, pulse, time) {
    const s = x * U;
    g.fillStyle = P.line; rowOf(W, U, s * .02, .9, 1, (px, k) => { for (let j = 0; j < 2; j++) { g.globalAlpha = .4 + .5 * rnd(k + j * 31) * (.7 + .3 * Math.sin(time * 2 + k)); const z = (.03 + rnd(k * 3 + j) * .05) * U; g.fillRect(px + rnd(k + j) * U, gy - (2 + rnd(k * 7 + j * 5) * 12) * U, z, z); } }); g.globalAlpha = 1;
    const cx = W * .72, cy = gy - 6 * U, R0 = 2.1 * U, ring = mix(P.low, P.line, .35);
    const arc = (a, b) => { g.strokeStyle = ring; g.lineWidth = .26 * U; g.beginPath(); g.ellipse(cx, cy, 3.6 * U, .8 * U, -.28, a, b); g.stroke(); };
    arc(Math.PI, TAU); g.fillStyle = P.low; disc(g, cx, cy, R0);
    g.save(); g.beginPath(); g.arc(cx, cy, R0, 0, TAU); g.clip(); g.fillStyle = mix(P.low, P.line, .22); petal(g, cx, cy - .8 * U, 3 * U, .3 * U); petal(g, cx, cy + .5 * U, 3 * U, .22 * U); g.globalAlpha = .4; g.fillStyle = P.sky; g.beginPath(); g.arc(cx, cy, R0 * 1.02, 0, TAU); g.arc(cx + .7 * U, cy - .5 * U, R0 * 1.05, 0, TAU, true); g.fill('evenodd'); g.restore(); arc(0, Math.PI);
    rowOf(W, U, s * .1, 6, 2, (px, k) => { const y = gy - (3 + rnd(k) * 6) * U, z = (.3 + rnd(k + 1) * .45) * U, a = time * .3 + k; for (const [c, o, f] of [[P.far, 0, 1], [mix(P.far, P.low, .4), .16, .6]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8, m = z * f * (.75 + rnd(k * 9 + i) * .4); g.lineTo(px + o * z + Math.cos(q) * m, y - o * z + Math.sin(q) * m); } g.fill(); } });
    ridge(g, W, gy, U, s * .16, 1.5, .5, .42, P.far); ridge(g, W, gy, U, s * .26, .6, .28, .6, P.mid);
    rowOf(W, U, s * .36, 6.6, 3, (px, k) => { const r = (.8 + rnd(k) * .6) * U; g.fillStyle = mix(P.mid, P.low, .3); g.beginPath(); g.arc(px, gy - .3 * U, r, Math.PI, TAU); g.fill(); g.fillStyle = mix(P.mid, P.low, .55); g.beginPath(); g.ellipse(px + r * .35, gy - .3 * U - r * .5, r * .22, r * .3, .6, 0, TAU); g.fill(); g.fillStyle = P.ground; g.fillRect(px - r * 1.1, gy - .32 * U, r * 2.2, .34 * U); g.fillStyle = P.acc; for (let i = -1; i < 2; i++) g.fillRect(px + i * r * .6 - .08 * U, gy - .22 * U, .16 * U, .1 * U); g.fillStyle = P.mid; g.fillRect(px + r * 1.3, gy - 2.2 * U, .08 * U, 2.2 * U); g.fillStyle = P.acc; g.globalAlpha = .4 + .6 * pulse; disc(g, px + r * 1.3 + .04 * U, gy - 2.25 * U, .13 * U); g.globalAlpha = 1; });
  }
});
// Verzierung der Blöcke je Welt
const TILE = {
  dunes(g, x, y, a, b) { g.fillStyle = a; rect(g, x + .1, y + .55, .8, .06); rect(g, x + .1, y + .27, .8, .06); rect(g, x + .46, y + .61, .06, .27); rect(g, x + .26, y + .33, .06, .22); rect(g, x + .68, y + .33, .06, .22); rect(g, x + .46, y + .1, .06, .17); },
  ice(g, x, y, a, b) { g.fillStyle = a; poly(g, [[x + .14, y + .5], [x + .5, y + .86], [x + .7, y + .86], [x + .14, y + .3]]); g.fillStyle = b; poly(g, [[x + .3, y + .14], [x + .86, y + .7], [x + .86, y + .58], [x + .42, y + .14]]); },
  shroom(g, x, y, a, b) { g.fillStyle = b; disc(g, x + .5, y + .5, .34); g.fillStyle = a; disc(g, x + .57, y + .57, .19); },
  city(g, x, y, a, b) { for (let k = 0; k < 4; k++) { g.fillStyle = (x * 3 + y * 5 + k * 7) % 4 ? b : a; rect(g, x + .18 + (k % 2) * .36, y + .16 + (k >> 1) * .36, .26, .26); } },
  space(g, x, y, a, b) { g.fillStyle = b; rect(g, x + .14, y + .14, .72, .72); g.fillStyle = a; for (const [u, v] of [[.24, .24], [.76, .24], [.24, .76], [.76, .76]]) disc(g, x + u, y + v, .06); rect(g, x + .4, y + .46, .2, .08); }
};

/* ---------- Level ---------- */
const full = (L, x, y) => L.solids[x]?.some(z => z[0] === y && z[1] === y + 1);
const edges = (L, t) => t.e ||= [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => !full(L, t.x + a, t.y + b));   // sichtbare Kanten
const firstAt = (a, x) => { let l = 0, h = a.length; while (l < h) { const m = l + h >> 1; a[m].x < x ? l = m + 1 : h = m; } return l; };
const hexA = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function level(g, L, P, x0, x1, bot, time, beat, got, scene) {
  const pulse = Math.max(0, 1 - (beat % 1) * 2), lit = mix(P.block, P.line, .16), edge = mix(P.block, P.line, .07);
  // Boden und Decke, ein Feld pro Schlag
  const slab = (a, b, y, h, top) => {
    g.fillStyle = P.ground; rect(g, a, y, b - a, h);
    for (let c = Math.floor(a / 4); c * 4 < b; c++) {
      const u = Math.max(a, c * 4 + .12), v = Math.min(b, c * 4 + 3.88); if (v <= u) continue;
      g.fillStyle = mix(P.ground, P.line, c === Math.floor(beat) ? .1 + pulse * .16 : .07);
      top ? rect(g, u, y + .24, v - u, .7) : rect(g, u, y + h - .94, v - u, .7);
    }
    g.fillStyle = P.line; rect(g, a, top ? y : y + h - .07, b - a, .07);
  };
  slab(x0, x1, -bot, bot, false);
  for (const z of L.zones) if (z[1] > x0 && z[0] < x1) slab(Math.max(x0, z[0]), Math.min(x1, z[1]), Engine.CEIL, 14, true);

  for (let i = firstAt(L.tiles, x0 - 1); i < L.tiles.length; i++) {
    const t = L.tiles[i]; if (t.x > x1) break;
    const { x, y, ch } = t;
    if (ch === '#') {
      g.fillStyle = P.block; rect(g, x - .005, y - .005, 1.01, 1.01);
      if (TILE[scene]) TILE[scene](g, x, y, lit, edge);
      else { g.fillStyle = edge; poly(g, [[x + .16, y + .16], [x + .16, y + .84], [x + .84, y + .84]]); g.fillStyle = lit; rect(g, x + .36, y + .36, .28, .28); }
      g.fillStyle = P.line; const e = edges(L, t);
      if (e[0]) rect(g, x, y + .92, 1, .08); if (e[1]) rect(g, x + .94, y, .06, 1); if (e[2]) rect(g, x, y, 1, .06); if (e[3]) rect(g, x, y, .06, 1);
    } else if (ch === '=' || ch === '-') {
      const b = ch === '=' ? y + .55 : y; g.fillStyle = P.block; rect(g, x, b, 1.005, .45);
      g.fillStyle = P.line; rect(g, x, ch === '=' ? y + .92 : y, 1.005, .08); g.fillStyle = lit; rect(g, x + .3, b + .14, .4, .14);
    } else if (ch === '^' || ch === 'v') {
      const b = ch === '^' ? y : y + 1, d = ch === '^' ? 1 : -1;
      g.fillStyle = P.line; poly(g, [[x, b], [x + .5, b + d], [x + 1, b]]);
      g.fillStyle = P.block; poly(g, [[x + .13, b + d * .07], [x + .5, b + d * .82], [x + .87, b + d * .07]]);
      g.fillStyle = lit; poly(g, [[x + .13, b + d * .07], [x + .5, b + d * .82], [x + .46, b + d * .07]]);
    } else {
      const b = ch === ',' ? y : y + 1, d = ch === ',' ? 1 : -1;
      g.fillStyle = P.acc; poly(g, [[x, b], [x + .25, b + d * .48], [x + .5, b], [x + .75, b + d * .48], [x + 1, b]]);
      g.fillStyle = P.block; poly(g, [[x + .1, b], [x + .25, b + d * .28], [x + .4, b]]); poly(g, [[x + .6, b], [x + .75, b + d * .28], [x + .9, b]]);
    }
  }
  for (const w of L.saws) {
    if (w.x < x0 - 1.5 || w.x > x1 + 1.5) continue;
    g.save(); g.translate(w.x, w.y); g.rotate(-time * 4);
    const n = 9, teeth = (r, R) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = i * TAU / n; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + .5) * r, Math.sin(a + .5) * r); } g.closePath(); g.fill(); };
    g.fillStyle = P.line; teeth(w.r * .82, w.r * 1.16); g.fillStyle = P.block; teeth(w.r * .74, w.r * 1.0);
    g.fillStyle = lit; disc(g, 0, 0, w.r * .5); g.fillStyle = P.line; disc(g, 0, 0, w.r * .2); g.restore();
  }
  for (const p of L.pads) {
    if (p.x < x0 - 1 || p.x > x1) continue;
    const c = p.ch === 'q' ? '#ff8ac0' : '#ffe14a', b = p.ch === 'd' ? p.y + 1 : p.y, d = p.ch === 'd' ? -1 : 1;
    g.fillStyle = hexA(c, .35); poly(g, [[p.x, b], [p.x - .2, b + d * (.9 + pulse * .3)], [p.x + 1.2, b + d * (.9 + pulse * .3)], [p.x + 1, b]]);
    g.fillStyle = INK; g.beginPath(); g.ellipse(p.x + .5, b, .55, .34, 0, d > 0 ? 0 : Math.PI, d > 0 ? Math.PI : TAU); g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(p.x + .5, b, .45, .24, 0, d > 0 ? 0 : Math.PI, d > 0 ? Math.PI : TAU); g.fill();
  }
  for (const o of L.orbs) {
    if (o.x < x0 - 2 || o.x > x1 + 1) continue;
    const c = o.ch === 'b' ? '#3fb4ff' : o.ch === 'r' ? '#ff8ac0' : '#ffe14a', x = o.x + .5, y = o.y + .5;
    g.fillStyle = hexA(c, .3); disc(g, x, y, .72 + pulse * .16); g.fillStyle = INK; disc(g, x, y, .5); g.fillStyle = '#fff'; disc(g, x, y, .44); g.fillStyle = c; disc(g, x, y, .33);
  }
  L.coins.forEach((c, k) => { if (c.x > x0 - 1 && c.x < x1 && !(L.endless ? c.got : got >> k & 1)) coin(g, c.x + .5, c.y + .5 + Math.sin(time * 3) * .08, .52, true, .35 + .65 * Math.abs(Math.cos(time * 2.2))); });
  const PC = { C: '#9be22d', S: '#ff8ac0', B: '#ff8a1f', W: '#3fe0ff', F: '#c08bff', U: '#ffe14a', D: '#3fb4ff' };
  for (const p of L.portals) {
    if (p.x < x0 - 2 || p.x > x1 + 1) continue;
    const c = PC[p.ch]; g.save(); g.translate(p.x + .5, p.y + .5);
    g.fillStyle = hexA(c, .28); g.beginPath(); g.ellipse(0, 0, .8, 1.75, 0, 0, TAU); g.fill();
    for (const [w, col] of [[.36, INK], [.2, c]]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.ellipse(0, 0, .62, 1.55, 0, 0, TAU); g.stroke(); }
    g.fillStyle = c; const q = (time * 1.2) % 1;
    if (p.ch === 'U' || p.ch === 'D') { const d = p.ch === 'U' ? 1 : -1; for (const k of [-.5, .1]) poly(g, [[-.28, (k + q * .3) * d], [0, (k + .4 + q * .3) * d], [.28, (k + q * .3) * d]]); }
    else for (let k = 0; k < 4; k++) { const v = (q + k / 4) % 1, a = k * 1.9; g.globalAlpha = v; disc(g, -Math.cos(a) * 1.6 * (1 - v) - .2, Math.sin(a) * 1.7 * (1 - v), .1); }
    g.restore();
  }
}
