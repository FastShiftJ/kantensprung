/* Prüft, ob jedes Level samt aller Münzen schaffbar ist: node tools/solver.js
   Eingaben sind nur alle `gran` Physikschritte erlaubt (4,17 ms je Schritt) – so bleiben die Zeitfenster menschlich.
   Nutzt alle Prozessorkerne. */
const E = require('../engine.js');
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
const { Worker, isMainThread, parentPort } = require('worker_threads');
function check(n) {
  const d = require('../worlds.js').list[n], h = d.d ?? [.1, .45, .8][n], gran = d.d === undefined ? [24, 16, 12][n] : Math.round((25 - 14 * h) / 4) * 4;
  const seq = d.seq, fails = [], bad = seq.findIndex(c => c.some(r => r.length !== 16));
  if (bad >= 0) fails.push('Zeilenlänge in Takt ' + bad);
  for (let p = 0; p < gran; p += 4) { const r = solve(d, gran, p, d.d === undefined ? [.08, .06, .04][n] : .08 - .04 * h, false); if (!r.ok) fails.push(`Phase ${p}: Takt ${r.bar} Spalte ${r.col}`); }
  const c = solve(d, 8, 0, 0, true);
  if (!c.ok) fails.push(`Münzen: Takt ${c.bar}`); if (E.build(d).coins.length !== 3) fails.push('nicht genau 3 Münzen');
  return [!fails.length, `${d.name.padEnd(17)} ${d.grade.padEnd(7)} ${seq.length} Takte ${(seq.length * 240 / d.bpm).toFixed(0)}s, Raster ${(gran / .24 / d.bpm * 150).toFixed(0)}ms: ${fails.join('; ') || 'schaffbar, alle Münzen'}`];
}
if (require.main === module && isMainThread) {
  const N = require('../worlds.js').list.length - 1, out = []; let next = 0, done = 0;
  for (let k = 0; k < require('os').cpus().length; k++) {
    const w = new Worker(__filename), feed = () => next < N ? w.postMessage(next++) : w.terminate();
    w.on('message', ([n, r]) => { out[n] = r; if (++done === N) { out.forEach(r => console.log(r[1])); const bad = out.filter(r => !r[0]).length; console.log(bad ? bad + ' Levels mit Fehlern' : `Alle ${N} Levels in Ordnung`); process.exitCode = bad ? 1 : 0; } feed(); });
    feed();
  }
} else if (!isMainThread && require.main === module || !isMainThread && process.argv[1] === __filename) parentPort.on('message', n => parentPort.postMessage([n, check(n)]));
