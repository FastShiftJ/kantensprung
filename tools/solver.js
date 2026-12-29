/* Prüft, ob jedes Level samt aller Münzen schaffbar ist: node tools/solver.js
   Eingaben sind nur alle `gran` Physikschritte erlaubt (4,17 ms je Schritt) – so bleiben die Zeitfenster menschlich. */
const E = require('../engine.js'), LEVELS = require('../levels.js');
function solve(def, gran, phase, margin, wantCoins) {
  const L = E.build(def), all = (1 << L.coins.length) - 1;
  let set = [Object.assign(E.fresh(), { n: 0, up: null })];
  for (let i = 0; ; i++) {
    if (i % gran === phase) {
      const seen = new Map();
      for (const s of set) for (const h of [false, true]) {
        const c = { ...s };
        if (h !== c.hold) { h ? E.press(c) : E.release(c); c.n++; c.up = { i, h, up: s.up }; }
        const k = [c.y.toFixed(1), Math.round(c.vy), c.g, c.mode, c.ground, c.hold, c.tap, c.orb, wantCoins ? c.coins : 0].join();
        const o = seen.get(k); if (!o || o.n > c.n) seen.set(k, c);
      }
      set = [...seen.values()];
    }
    const x = set[0].x;
    for (const s of set) E.step(s, L, margin);
    set = set.filter(s => !s.dead && !(wantCoins && L.coins.some((c, k) => c.x < s.x - 2 && !(s.coins >> k & 1))));
    if (!set.length) return { ok: false, bar: Math.floor(x / 16), col: +(x % 16).toFixed(1) };
    const w = set.filter(s => s.won);
    if (w.length) {
      const b = w.sort((a, b) => a.n - b.n)[0], keys = [];
      for (let u = b.up; u; u = u.up) keys.unshift(u.i);
      return { ok: true, keys, jumps: b.jumps };
    }
  }
}
module.exports = solve;
if (require.main === module) LEVELS.forEach((d, n) => {
  if (d.seq.some(c => c.some(r => r.length !== 16))) console.log('Zeilenlänge falsch', d.name, d.seq.findIndex(c => c.some(r => r.length !== 16)));
  const gran = [24, 16, 12][n], m = [.08, .06, .04][n], fails = [];
  for (let p = 0; p < gran; p += 4) { const r = solve(d, gran, p, m, false); if (!r.ok) fails.push(`Phase ${p}: Takt ${r.bar} Spalte ${r.col}`); }
  const c = solve(d, 8, 0, 0, true);
  console.log(d.name, d.seq.length, 'Takte', (d.seq.length * 4 * 60 / d.bpm).toFixed(0) + 's', `Raster ${(gran / .24 / d.bpm * 150).toFixed(0)}ms:`, fails.length ? fails : 'schaffbar', '| alle Münzen:', c.ok ? 'ja' : c);
});
