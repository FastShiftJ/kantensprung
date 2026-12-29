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
  { need: 9, d(g, b) { g.fillStyle = b; poly(g, [[-.38, -.2], [-.38, .28], [-.18, .06], [0, .36], [.18, .06], [.38, .28], [.38, -.2]]); g.fillStyle = INK; rect(g, -.38, -.36, .76, .1); disc(g, 0, -.04, .08); } }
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

/* ---------- Level ---------- */
function prepare(L) {                                   // sichtbare Kanten vorab bestimmen
  const at = new Set(L.tiles.filter(t => t.ch === '#').map(t => t.x + ',' + t.y));
  for (const t of L.tiles) if (t.ch === '#') t.e = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => !at.has((t.x + a) + ',' + (t.y + b)));
  return L;
}
const hexA = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function level(g, L, P, x0, x1, bot, time, beat, got) {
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

  for (const t of L.tiles) {
    if (t.x < x0 - 1) continue; if (t.x > x1) break;
    const { x, y, ch } = t;
    if (ch === '#') {
      g.fillStyle = P.block; rect(g, x - .005, y - .005, 1.01, 1.01);
      g.fillStyle = edge; poly(g, [[x + .16, y + .16], [x + .16, y + .84], [x + .84, y + .84]]);
      g.fillStyle = lit; rect(g, x + .36, y + .36, .28, .28);
      g.fillStyle = P.line; const e = t.e;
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
  L.coins.forEach((c, k) => { if (c.x > x0 - 1 && c.x < x1 && !(got >> k & 1)) coin(g, c.x + .5, c.y + .5 + Math.sin(time * 3) * .08, .52, true, .35 + .65 * Math.abs(Math.cos(time * 2.2))); });
  const PC = { C: '#9be22d', S: '#ff8ac0', B: '#ff8a1f', W: '#3fe0ff', U: '#ffe14a', D: '#3fb4ff' };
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
