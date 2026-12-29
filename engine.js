/* Physik und Kollision. Läuft ohne Browser, damit tools/solver.js die Levels prüfen kann.
   Einheit: 1 Block. 4 Blöcke = 1 Musikschlag, 16 Blöcke = 1 Takt = 1 Level-Baustein. */
const Engine = (() => {
  const DT = 1 / 240, SPEED = 10, DX = SPEED * DT, CEIL = 9;
  const G = 107.5, JUMP = 21.5, FALL = 26;             // Würfel: 2,15 hoch, 4 weit
  const PAD = { p: 30, q: 20, d: 30 }, ORB = { y: 21.5, r: 16 };
  const SOLID = { '#': [0, 1], '=': [.55, 1], '-': [0, .45] };
  const HAZ = {                                         // Trefferflächen kleiner als gezeichnet
    '^': [.38, 0, .62, .5], 'v': [.38, .5, .62, 1],
    ',': [.2, 0, .8, .3], ';': [.2, .7, .8, 1]
  };
  const SAW = { O: .95, o: .55 };
  const MODES = { C: 'cube', S: 'ship', B: 'ball', W: 'wave' };

  function build(def) {
    const L = { solids: [], haz: [], saws: [], pads: [], orbs: [], coins: [], portals: [], zones: [], tiles: [] };
    L.len = def.seq.length * 16;
    def.seq.forEach((rows, n) => rows.forEach((row, r) => {
      const y = rows.length - 1 - r;
      [...row].forEach((ch, k) => {
        if (ch === '.') return;
        const x = n * 16 + k, t = { ch, x, y };
        if (SOLID[ch]) { (L.solids[x] ||= []).push([y + SOLID[ch][0], y + SOLID[ch][1]]); L.tiles.push(t); }
        else if (HAZ[ch]) { const h = HAZ[ch]; (L.haz[x] ||= []).push([x + h[0], y + h[1], x + h[2], y + h[3]]); L.tiles.push(t); }
        else if (SAW[ch]) L.saws.push({ x: x + .5, y: y + .5, r: SAW[ch] });
        else if (PAD[ch]) L.pads.push(t);
        else if (ORB[ch] || ch === 'b') L.orbs.push(t);
        else if (ch === '*') L.coins.push(t);
        else L.portals.push(t);
      });
    }));
    for (const k of ['saws', 'pads', 'orbs', 'coins', 'portals', 'tiles']) L[k].sort((a, b) => a.x - b.x);
    let from = null;                                    // Bereiche mit Decke
    for (const p of L.portals) {
      const open = !'CD'.includes(p.ch);
      if (open && from === null) from = p.x;
      if (!open && from !== null) { L.zones.push([from, p.x + 1]); from = null; }
    }
    return L;
  }

  const fresh = () => ({ i: 0, x: 0, y: .5, vy: 0, g: 1, mode: 'cube', ground: true, hold: false, tap: false,
    orb: -1, pad: -1, portal: 0, coins: 0, jumps: 0, dead: false, won: false, ev: null });
  const press = s => { if (!s.hold) { s.hold = true; s.tap = true; } };
  const release = s => { s.hold = false; s.tap = false; };
  const emit = (s, type, o) => { if (s.ev) s.ev.push([type, o]); };
  const inZone = (L, x) => L.zones.some(z => x >= z[0] && x <= z[1]);

  // margin vergrößert die Trefferfläche (nur für die Prüfung, ob ein Level fair ist)
  function step(s, L, margin = 0) {
    s.i++; s.x = s.i * DX;
    const x = s.x;
    if (x >= L.len) { s.won = true; return; }
    while (L.portals[s.portal] && L.portals[s.portal].x + .5 <= x) {
      const p = L.portals[s.portal++];
      if (MODES[p.ch]) { s.mode = MODES[p.ch]; s.g = 1; s.vy *= .5; }
      else s.g = p.ch === 'U' ? -1 : 1;
      s.ground = false; emit(s, 'portal', p);
    }
    const cube = s.mode === 'cube', wave = s.mode === 'wave', half = wave ? .18 : .5;

    if (cube && s.ground && s.hold) { s.vy = s.g * JUMP; s.ground = false; s.tap = false; s.jumps++; emit(s, 'jump'); }
    else if (s.mode === 'ball' && s.ground && s.tap) { s.g *= -1; s.vy = -s.g * 4; s.ground = false; s.tap = false; s.jumps++; emit(s, 'jump'); }

    for (let k = s.pad + 1; k < L.pads.length && L.pads[k].x < x + .5; k++) {
      const p = L.pads[k];
      const near = p.ch === 'd' ? s.y + .5 > p.y + .7 && s.y - .5 < p.y + 1 : s.y - .5 < p.y + .3 && s.y + .5 > p.y;
      if (p.x + 1 > x - .5 && near) { s.pad = k; s.vy = s.g * PAD[p.ch]; s.ground = false; emit(s, 'pad', p); }
    }
    if (s.tap && !wave) for (let k = s.orb + 1; k < L.orbs.length && L.orbs[k].x < x + .8; k++) {
      const o = L.orbs[k];
      if (Math.abs(o.x + .5 - x) < 1.15 && Math.abs(o.y + .5 - s.y) < 1.15) {
        s.orb = k; s.tap = false; s.ground = false; s.jumps++;
        if (o.ch === 'b') { s.g *= -1; s.vy = -s.g * 9; } else s.vy = s.g * ORB[o.ch];
        emit(s, 'orb', o); break;
      }
    }

    if (wave) { s.vy = s.hold ? SPEED : -SPEED; s.y += s.vy * DT; }
    else if (s.mode === 'ship') { s.vy = Math.max(-9, Math.min(9, s.vy + (s.hold ? 38 : -34) * DT)); s.y += s.vy * DT; }
    else {
      const a = cube ? G : 100, cap = cube ? FALL : 40;
      s.y += s.vy * DT - s.g * a * DT * DT / 2; s.vy -= s.g * a * DT;
      if (s.vy * s.g < -cap) s.vy = -s.g * cap;
    }

    const was = s.ground; s.ground = false;
    const both = s.mode === 'ship' || s.mode === 'ball';
    if (s.y - half <= 0) { s.y = half; if (s.vy < 0) s.vy = 0; if (s.g > 0) s.ground = true; }
    if (s.y + half >= CEIL && inZone(L, x)) { s.y = CEIL - half; if (s.vy > 0) s.vy = 0; if (s.g < 0) s.ground = true; }
    const c0 = Math.floor(x - half), c1 = Math.floor(x + half - 1e-6);
    for (let c = Math.max(0, c0); c <= c1; c++) for (const [y0, y1] of L.solids[c] || []) {
      if (s.y - half >= y1 || s.y + half <= y0) continue;
      if (wave) { die(s); return; }
      const down = y1 - (s.y - half), up = s.y + half - y0;
      if (down <= .4 && s.vy <= 0 && (s.g > 0 || both)) { s.y = y1 + half; s.vy = 0; if (s.g > 0) s.ground = true; }
      else if (up <= .4 && s.vy >= 0 && (s.g < 0 || both)) { s.y = y0 - half; s.vy = 0; if (s.g < 0) s.ground = true; }
      else if (c < x + .2 && c + 1 > x - .2 && s.y - .2 < y1 && s.y + .2 > y0) { die(s); return; }
    }
    if (s.ground && !was) emit(s, 'land');

    const h = (wave ? .18 : .42) + margin;
    for (let c = Math.max(0, c0); c <= c1; c++) for (const z of L.haz[c] || [])
      if (x + h > z[0] && x - h < z[2] && s.y + h > z[1] && s.y - h < z[3]) { die(s); return; }
    for (const w of L.saws) {
      if (w.x > x + 2) break;
      if (w.x < x - 2) continue;
      const dx = Math.max(0, Math.abs(w.x - x) - h), dy = Math.max(0, Math.abs(w.y - s.y) - h);
      if (dx * dx + dy * dy < (w.r * .82) ** 2) { die(s); return; }
    }
    L.coins.forEach((c, k) => {
      if (!(s.coins >> k & 1) && Math.abs(c.x + .5 - x) < .95 && Math.abs(c.y + .5 - s.y) < .95) { s.coins |= 1 << k; emit(s, 'coin', c); }
    });
    if (s.y > 24) die(s);
  }
  const die = s => { s.dead = true; emit(s, 'dead'); };
  return { DT, DX, CEIL, SPEED, STEPS_PER_BEAT: 96, build, fresh, press, release, step, inZone };
})();
if (typeof module !== 'undefined') module.exports = Engine;
