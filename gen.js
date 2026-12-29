/* Baustein-Generator. Ein Baustein heißt z. B. "t4k9f": Art t, Schwierigkeit 4 (0-9), Zufallswert k9f.
   Derselbe Name ergibt immer denselben Baustein. "-" davor spiegelt ihn an die Decke, ">S" ist ein Portal, "." ein leerer Takt.
   Die Kampagne speichert nur diese Namen; der Endlosmodus erfindet laufend neue und prüft sie vor dem Einbau. */
const Gen = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const grid = () => { const g = Array.from({ length: 9 }, () => Array(16).fill('.')); g.set = (c, r, ch) => { if (c >= 0 && c < 16 && r >= 0 && r < 9) g[8 - r][c] = ch; }; g.at = (c, r) => g[8 - r]?.[c]; return g; };
  const FLIP = { '^': 'v', ',': ';', p: 'd', q: 'd', '=': '-' };
  const mirror = rows => [...rows].reverse().map(r => r.replace(/[\^,pq=]/g, c => FLIP[c]));

  const KINDS = {
    s(g, d, R, int) {                                   // Stachelgruppen auf den Schlag
      let n = 0;
      for (let b = 0; b < 4; b++) if (R() < .5 + .42 * d || (b === 3 && !n)) {
        n++; const w = 1 + (R() < .35 + .5 * d) + (d > .45 && R() < .45 * d), c = b * 4 + 1 + (w === 1 ? int(0, 1) : 0);
        const small = R() < .18; for (let k = 0; k < w + small; k++) g.set(c + k, 0, small ? ',' : '^');
      }
    },
    t(g, d, R, int) {                                   // Blöcke und Gräben
      let c = int(1, 3), h = 0; const solid = R() < .5, x0 = c, wide = d < .35 ? 3 : 2;
      while (c < 16) {
        const w = Math.max(1, int(wide, 5) - (R() < d * .7 ? 2 : 0)), up = R();
        h = Math.max(1, Math.min(5, h + (h === 0 || up < .5 ? 1 : up < .75 ? 0 : -1)));
        for (let k = 0; k < w; k++) for (let r = solid ? 0 : h - 1; r < h; r++) g.set(c + k, r, '#');
        if (w >= 4 && R() < .3 + d * .5) g.set(c + 2, h, '^');
        c += w + int(d < .3 ? 1 : 2, 3);
      }
      for (let k = x0; k < 16; k++) if (g.at(k, 0) === '.') g.set(k, 0, ',');
    },
    l(g, d, R, int) {                                   // schmale Plattformen
      let c = 2, r = 0; const a = c;
      while (c < 15) { const w = int(2, d > .6 ? 2 : 3); for (let k = 0; k < w; k++) g.set(c + k, r, '='); if (R() < d * .35 && w === 3) g.set(c + 1, r + 1, ','); r = Math.max(0, Math.min(5, r + (R() < .62 ? 1 : -1))); c += 4; }
      for (let k = a; k < 16; k++) if (g.at(k, 0) === '.') g.set(k, 0, ',');
    },
    o(g, d, R, int) {                                   // Sprungringe über dem Graben
      const n = 1 + (R() < .4 + .4 * d) + (R() < d * .7); let r = 1, c = 5, end = c;
      for (let k = 0; k < n && c < 15; k++) { const pink = R() < .22; g.set(c, r, pink ? 'r' : 'y'); end = c; c += pink ? 3 : 4; r = Math.max(1, Math.min(5, r + int(-1, 1))); }
      for (let k = 2; k <= Math.min(15, end + 2); k++) g.set(k, 0, ',');
      if (end < 9 && R() < .4 + d * .5) { g.set(13, 0, '^'); if (d > .4) g.set(14, 0, '^'); }
      if (R() < .3) for (let k = 7; k < 10; k++) if (g.at(k, 1) === '.') g.set(k, 6, '#');
    },
    p(g, d, R, int) {                                   // Sprungfelder
      const a = int(2, 3), t = R(); g.set(a, 0, t < .25 ? 'q' : 'p');
      if (t < .25) { for (let k = 1; k <= 3; k++) g.set(a + k, 0, ','); g.set(a + 7, 0, '^'); if (d > .4) g.set(a + 8, 0, '^'); }
      else if (t < .6) { const h = int(2, 3), w = int(2, 3); for (let k = 1; k < 5; k++) g.set(a + k, 0, ','); for (let k = 0; k < w; k++) for (let r = 0; r < h; r++) g.set(a + 4 + k, r, '#'); if (R() < d) for (let k = a + 4 + w; k < 13; k++) g.set(k, 0, ','); }
      else { for (let k = a + 1; k < a + 11 && k < 15; k++) g.set(k, 0, ','); g.set(a + 5, 0, R() < .3 ? 'q' : 'p'); if (d > .5) { g.set(a + 3, 7, 'o'); } }
    },
    h(g, d, R, int) {                                   // Hängendes: hier nicht springen
      const a = int(5, 7), w = int(3, 5); g.set(1, 0, '^'); if (R() < .4 + d * .5) g.set(2, 0, '^');
      if (R() < .35) { g.set(a, 3, 'O'); g.set(a + 3, 3, 'O'); }
      else for (let k = 0; k < w; k++) { g.set(a + k, 2, 'v'); for (let r = 3; r < 4 + (k % 3 === 1); r++) g.set(a + k, r, '#'); }
      g.set(13, 0, '^'); if (R() < d) g.set(14, 0, '^');
    },
    w(g, d, R, int) {                                   // Sägen im Boden
      const step = d > .6 ? 4 : 5; for (let c = int(2, 4); c < 15; c += step + int(0, 1)) g.set(c, 0, R() < .3 + d * .5 ? 'O' : 'o');
      if (R() < d * .8) g.set(int(8, 11), 4, 'o');
    },
    S(g, d, R, int) { fly(g, R, int, 5.6 - 2.5 * d, 2 + (d > .25 && R() < .7) + (d > .7 && R() < .5), [1, 3], d); },
    W(g, d, R, int) { fly(g, R, int, 5.6 - 2.5 * d, 2 + (R() < .3 + d * .6), [1, 3], d); },
    F(g, d, R, int) { fly(g, R, int, 5.9 - 2.1 * d, 2 + (d > .5 && R() < .5), [1, 2], d); if (R() < .4) for (let k = 0; k < 16; k++) if (g.at(k, 0) === '.') g.set(k, 0, ','); },
    B(g, d, R, int) {                                   // Hindernisse abwechselnd unten und oben
      let top = R() < .5; const step = d > .65 ? 4 : d > .3 ? 5 : 6;
      for (let c = int(1, 3); c < 14; c += step) {
        const t = R(), w = int(2, 3), y = k => top ? 8 - k : k;
        if (t < .6) for (let k = 0; k < w; k++) g.set(c + k, y(0), top ? 'v' : '^');
        else if (t < .9) { const h = int(1, 3); for (let k = 0; k < w; k++) for (let r = 0; r < h; r++) g.set(c + k, y(r), '#'); }
        else g.set(c + 1, y(0), 'O');
        if (d > .5 && R() < .2) g.set(c + 3, 4, 'o');
        if (R() < .85) top = !top;
      }
    }
  };
  function fly(g, R, int, gap, n, [w0, w1], d) {        // Säulen, Sägen, Inseln oder Tunnel
    const t = R(), G = Math.max(3, Math.floor(gap + R() * .9));
    if (t < .2) { let r = int(1, 7); for (let c = int(2, 4); c < 15; c += d > .6 ? 4 : 5) { g.set(c, r, 'O'); if (d > .4 && R() < .6) g.set(c, (r + 5) % 9, 'O'); r = (r + int(3, 5)) % 9; } return; }
    if (t < .33) { for (let c = 3; c < 14; c += 6) { const r = int(3, 5); for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) g.set(c + k, r + j - 1, '#'); if (R() < .3 + d * .5) for (let k = 0; k < 2; k++) g.set(c + k, r > 4 ? 0 : 8, r > 4 ? '^' : 'v'); } return; }
    if (t < .48) { const lo = int(1, 8 - G), a = int(2, 4), b = int(10, 14); for (let c = a; c < b; c++) { for (let r = 0; r < lo; r++) g.set(c, r, '#'); for (let r = lo + G; r < 9; r++) g.set(c, r, '#'); } return; }
    let lo = int(0, 9 - G); const step = 15 / n;
    for (let k = 0; k < n; k++) {
      const c = Math.round(1 + k * step + R() * 1.5), w = int(w0, w1);
      for (let j = 0; j < w; j++) { for (let r = 0; r < lo; r++) g.set(c + j, r, '#'); for (let r = lo + G; r < 9; r++) g.set(c + j, r, '#'); }
      lo = Math.max(0, Math.min(9 - G, lo + (R() < .5 ? -1 : 1) * int(1, 4)));
    }
  }

  const portal = ch => { const g = grid(); ch === 'C' ? g.set(9, 4, 'C') : ch === 'D' ? g.set(6, 7, 'D') : ch === 'U' ? g.set(3, 1, 'U') : g.set(2, 3, ch); return g.map(r => r.join('')); };
  const cache = new Map();
  function chunk(name) {
    if (cache.has(name)) return cache.get(name);
    let rows;
    if (name === '.') rows = grid().map(r => r.join(''));
    else if (name[0] === '>') rows = portal(name[1]);
    else if (name[0] === '-') rows = mirror(chunk(name.slice(1)));
    else { const g = grid(), R = rng(parseInt(name.slice(2), 36) * 7919 + name.charCodeAt(0)), int = (a, b) => a + Math.floor(R() * (b - a + 1)); KINDS[name[0]](g, +name[1] / 9, R, int); rows = g.map(r => r.join('')); }
    if (cache.size > 4000) cache.clear();
    cache.set(name, rows); return rows;
  }

  /* Front aller möglichen Spielzustände. Ein Baustein wird nur eingebaut, wenn jede Phase des Zeitrasters ihn übersteht. */
  class Front {
    constructor(L, opts) { this.L = L; this.i = 0; this.sets = null; this.cap = Infinity; Object.assign(this, opts); this.sets = this.phases.map(() => [{ ...E.fresh(), n: 0, up: null, tr: null }]); }
    *through(to) {                                      // liefert neue Mengen oder null
      const { L, gran, margin } = this, out = [];
      for (let p = 0; p < this.sets.length; p++) {
        let set = this.sets[p].map(s => ({ ...s }));
        for (let i = this.i; i < to; i++) {
          if (i % gran === this.phases[p]) {
            const seen = new Map();
            for (const s of set) for (const h of [false, true]) {
              const c = { ...s };
              if (h !== c.hold) { h ? E.press(c) : E.release(c); c.n++; c.up = { i, up: s.up }; }
              const k = (Math.round(c.y * 10) * 64 + Math.round(c.vy) + 32) + (c.g > 0 ? 'a' : 'b') + (c.ground ? 1 : 0) + (c.hold ? 1 : 0) + (c.tap ? 1 : 0) + c.orb + ',' + c.pad;
              const o = seen.get(k); if (!o || o.n > c.n) seen.set(k, c);
            }
            set = [...seen.values()];
            if (set.length > this.cap) { const f = set.length / this.cap; set = Array.from({ length: this.cap }, (_, k) => set[Math.floor(k * f)]); }
            yield;
          }
          for (const s of set) E.step(s, L, margin);
          set = set.filter(s => !s.dead);
          if (!set.length) return null;
          if (i % 24 === 0) for (const s of set) s.tr = { x: s.x, y: s.y, up: s.tr };
        }
        set = set.filter(s => this.safe(s));            // Zustände, die am Ende schon verloren sind, zählen nicht
        if (!set.length) return null;
        out.push(set);
      }
      return out;
    }
    safe(s) {
      for (const h of [false, true]) { const c = { ...s }; h ? E.press(c) : E.release(c); while (c.i < s.i + 80 && !c.dead) E.step(c, this.L, this.margin); if (!c.dead) return true; }
      return false;
    }
    *forced(to) {                                       // leerer Takt oder Portal: geht mit feinem Raster immer
      let n = yield* this.through(to);
      if (!n) { const o = [this.gran, this.phases]; this.gran = 4; this.phases = o[1].map(() => 0); n = yield* this.through(to); [this.gran, this.phases] = o; }
      this.sets = n; this.i = to;
    }
    best() { return this.sets[0].reduce((a, b) => b.n < a.n ? b : a); }
    // Ist der Baustein langweilig? Dann käme man ohne Tippen oder mit Dauerdruck durch.
    lazy(to, hold) { const s = { ...this.best() }; hold ? E.press(s) : E.release(s); while (s.i < to && !s.dead) E.step(s, this.L, 0); return !s.dead; }
    spots(from) {                                       // erreichbare Stellen abseits des einfachsten Wegs
      const y = new Map(), out = [];
      for (let t = this.best().tr; t && t.x >= from; t = t.up) y.set(t.x, t.y);
      for (const set of this.sets) for (const s of set) for (let t = s.tr; t && t.x >= from; t = t.up) {
        const c = Math.floor(t.x), r = Math.floor(t.y), dy = Math.abs(t.y - (y.get(t.x) ?? t.y));
        if (dy > 1.3 && c - from > 1 && c - from < 15 && !this.L.solids[c]?.some(z => z[0] < r + 1 && z[1] > r)) out.push([c, r, dy]);
      }
      return out.sort((a, b) => b[2] - a[2]);
    }
  }

  const CUBE = 'ststlophw', FREE = 'SBWF';
  const name = (kind, d, R) => kind + Math.max(0, Math.min(9, Math.round(d * 9))) + Math.floor(R() * 46656).toString(36);

  // Baut Abschnitt für Abschnitt. Motive wiederholen sich, damit man sie wiedererkennt.
  function* extend(st, plan) {
    const { L, F, R } = st;
    for (const { mode, bars, d } of plan) {
      const was = st.mode;
      if (mode !== was) {
        const back = was === 'U' ? 'D' : was !== 'C' ? 'C' : null, gates = [];
        if (back) gates.push('>' + back); if (mode !== 'C') gates.push('>' + mode);
        if (FREE.includes(was) && FREE.includes(mode)) gates.shift();   // fliegend direkt wechseln
        for (const t of gates) { E.append(L, chunk(t)); st.seq.push(t); st.modes.push(mode); yield* F.forced(st.seq.length * 384); }
        st.mode = mode;
      }
      const pool = [];
      for (let b = 0; b < bars; b++) {
        let done = false;
        for (let a = 0; a < 14 && !done; a++) {
          const old = pool.length > 2 && a < 3 && R() < .55 ? pool[Math.floor(R() * pool.length)] : null;
          const kinds = mode === 'C' || mode === 'U' ? CUBE : mode;
          const t = old || (mode === 'U' ? '-' : '') + name(kinds[Math.floor(R() * kinds.length)], d * (a > 9 ? .5 : 1), R);
          if (t === st.seq.at(-1) || (t === st.seq.at(-2) && R() < .7)) continue;
          const undo = E.append(L, chunk(t)), to = (st.seq.length + 1) * 384;
          const dull = a < 9 && (F.lazy(to, false) || (R() < .8 && F.lazy(to, true)));
          const n = dull ? null : yield* F.through(to);
          if (!n) { undo(); yield; continue; }
          F.sets = n; F.i = to; st.seq.push(t); st.modes.push(mode); if (!old) pool.push(t); done = true;
        }
        if (!done) { E.append(L, chunk('.')); st.seq.push('.'); st.modes.push(mode); yield* F.forced(st.seq.length * 384); }
        st.onBar?.(st.seq.length - 1, d);
      }
    }
  }
  // L.endless: beim Bauen gibt es noch kein Ziel
  const start = (seed, opts) => { const L = E.empty(); L.endless = true; const F = new Front(L, opts), st = { L, F, R: rng(seed), seq: [], modes: [], mode: 'C' }; return st; };
  const drain = it => { let r; do r = it.next(); while (!r.done); return r.value; };

  /* Endlosmodus: wird schwerer und schneller, wechselt Form und Welt */
  function endless(seed, looks) {
    const st = start(seed, { gran: 24, phases: [0, 12], margin: .08, cap: 80 }), { L, F, R } = st;
    const def = { id: 'endlos', name: 'Endlos', endless: true, bpm: 140, seq: st.seq, modes: st.modes, pal: [], scenes: [], tempo: [[0, 140]] };
    const look = bar => { let w; do w = Math.floor(R() * looks.length); while (looks.length > 1 && w === look.w); look.w = w; const L0 = looks[w]; def.pal.push([bar, ...L0.pals[Math.floor(R() * L0.pals.length)]]); def.scenes.push([bar, L0.scene]); };
    st.onBar = bar => { if (R() < .45) { const s = F.spots(bar * 16); if (s.length) { const c = s[Math.floor(R() * Math.min(s.length, 12))]; L.coins.push({ ch: '*', x: c[0], y: c[1] }); } } };
    function* forever() {
      E.append(L, chunk('.')); st.seq.push('.'); st.modes.push('C'); yield* F.forced(384); look(0);
      let last = 'C';
      for (let k = 0; ; k++) {
        const bar = st.seq.length, d = Math.min(1, bar / 130);
        F.gran = Math.round((24 - 10 * d) / 4) * 4; F.phases = [0, F.gran / 2]; F.margin = .08 - .03 * d;
        if (k) { look(bar); def.tempo.push([bar, Math.min(190, 140 + Math.floor(bar / 12) * 4)]); }
        let mode = 'C'; if (k % 2) do mode = 'SBWFU'[Math.floor(R() * 5)]; while (mode === last); if (mode !== 'C') last = mode;
        yield* extend(st, [{ mode, bars: k ? 5 + Math.floor(R() * 4) : 6, d }]);
      }
    }
    const it = forever();
    return { def, L, F,
      ahead(bars) { while (st.seq.length < bars) it.next(); },             // sofort
      pump(bars, ms) { const t = performance.now(); while (st.seq.length < bars && performance.now() - t < ms) it.next(); },
      keys() { const k = []; for (let u = F.best().up; u; u = u.up) k.unshift(u.i); return k; } };
  }
  return { rng, chunk, Front, extend, start, drain, endless, name };
})();
if (typeof module !== 'undefined') module.exports = Gen;
