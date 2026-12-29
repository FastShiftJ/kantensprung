/* Erzeugt campaign.js: node tools/campaign.js   (nutzt alle Prozessorkerne)
   Jedes Level wird Takt für Takt gebaut; nur was in jeder Phase des Zeitrasters schaffbar ist, bleibt drin. */
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os'), path = require('path');
const E = require('../engine.js'), G = require('../gen.js'), { plan } = require('../worlds.js'), solve = require('./solver.js');
function make(i, j) {
  const parts = plan(i, j), d = parts.at(-1).d, gran = Math.round((25 - 14 * d) / 4) * 4;
  for (let a = 0; ; a++) {
    const st = G.start((i * 10 + j + 1) * 1009 + a, { gran, phases: Array.from({ length: gran / 4 }, (_, k) => k * 4), margin: .08 - .04 * d, cap: 500 }), spots = [];
    const it = (function* () { E.append(st.L, G.chunk('.')); st.seq.push('.'); st.modes.push('C'); yield* st.F.forced(384); yield* G.extend(st, parts); })();
    st.onBar = b => { spots[b] = st.F.spots(b * 16).filter((s, k) => k % 5 === 0).slice(0, 12); };
    G.drain(it);
    if (st.seq.slice(1).includes('.')) continue;
    const names = [...st.seq, '.', '.'], R = G.rng(a + 1), bars = spots.map((s, b) => s?.length ? b : -1).filter(b => b > 1);
    const pick = f => { const t = f * names.length + (R() - .5) * 6, b = bars.reduce((x, y) => Math.abs(y - t) < Math.abs(x - t) ? y : x); return spots[b][Math.floor(R() * spots[b].length)]?.slice(0, 2); };
    for (let c = 0; c < 8; c++) {
      const coins = [.24, .54, .82].map(pick); if (new Set(coins.map(x => x[0] >> 4)).size < 3) continue;
      const r = solve({ seq: names.map(G.chunk), coins }, 8, 0, .02, true);
      if (r.ok) { let p = 0; return [names.join(' '), coins, r.keys.map(k => { const v = (k - p).toString(36); p = k; return v; }).join(' ')]; }
    }
  }
}
if (isMainThread) {
  const jobs = Array.from({ length: 50 }, (_, k) => 49 - k), out = []; let done = 0; const t = Date.now();
  for (let k = 0; k < os.cpus().length; k++) {
    const w = new Worker(__filename);
    const feed = () => jobs.length ? w.postMessage(jobs.shift()) : w.terminate();
    w.on('message', ([n, r]) => { out[n] = r; if (++done === 50) { require('fs').writeFileSync(path.join(__dirname, '../campaign.js'), '/* Erzeugt von tools/campaign.js: [Bausteine, Münzen, Eingaben für die Vorführung] */\nconst CAMPAIGN = [\n' + out.map(r => JSON.stringify(r)).join(',\n') + '\n];\nif (typeof module !== \'undefined\') module.exports = CAMPAIGN;\n'); console.log('50 Levels in', ((Date.now() - t) / 1000).toFixed(0), 's'); } feed(); });
    w.on('error', e => { throw e; }); feed();
  }
} else parentPort.on('message', n => parentPort.postMessage([n, make(Math.floor(n / 10), n % 10)]));
