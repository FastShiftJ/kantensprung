/* Levels aus Bausteinen: je 16 Spalten breit (1 Takt), unterste Zeile = Boden.
   # Block  = - Plattform  ^ v Stachel  , ; kleine Stacheln  O o Säge
   p q Sprungfeld (d an der Decke)  y r Sprungring  b Schwerkraftring  * Münze
   Portale: C Würfel  S Schiff  B Kugel  W Welle  U Schwerkraft hoch  D Schwerkraft runter */
const LEVELS = (() => {
  const t = ([s]) => s.trim().split('\n').map(r => r.trim());
  const blank = () => Array.from({ length: 9 }, () => Array(16).fill('.'));
  const put = (g, extra) => { for (const [c, r, ch] of extra) g[8 - r][c] = ch; return g.map(r => r.join('')); };
  // Säulen: [Spalte, Höhe vom Boden, Höhe von der Decke, Breite]
  const T = (cols, ...extra) => {
    const g = blank();
    for (const [c, lo, hi, w] of cols) for (let k = c; k < c + w && k < 16; k++) {
      for (let r = 0; r < lo; r++) g[8 - r][k] = '#';
      for (let r = 0; r < hi; r++) g[r][k] = '#';
    }
    return put(g, extra);
  };
  // nur Boden- und Deckenzeile
  const F = (lo, hi, ...extra) => { const g = blank(); g[8] = [...lo]; g[0] = [...hi]; return put(g, extra); };
  // an der Decke gespiegelt, für umgekehrte Schwerkraft
  const swap = { '^': 'v', ',': ';', p: 'd', '=': '-' };
  const M = rows => [...rows].reverse().map(r => r.replace(/[\^,p=]/g, c => swap[c]))
    .concat(Array(9 - rows.length).fill('.'.repeat(16)));

  const E = t`................`;
  const inS = T([], [2, 2, 'S']), inB = T([], [2, 2, 'B']), inW = T([], [2, 2, 'W']), inU = T([], [3, 1, 'U']);
  const out = T([], [9, 4, 'C']), outU = T([], [6, 7, 'D']);

  const one = t`..........^.....`, two = t`..^^......^.....`, three = t`.^....^^......^.`, run = t`..^^..^^....^^..`;
  const stairs = t`
    ............####
    ........####....
    ....####,,,,,,,,`;
  const leap = t`
    .*..............
    ................
    ................
    ................
    ................
    .......^^.......`;
  const down = t`.......^^.....^.`;
  const pits = t`..###,,###,,###.`, pits2 = t`..###,,,##,,,##.`;
  const pad = t`
    .......##.......
    .......##.......
    ...p...##....^..`;
  const plats = t`
    ......====......
    ..====,,,,====..`;
  const orb1 = t`
    .....y..........
    ..,,,,,,......^.`;
  const orb2 = t`
    .....y...y......
    ..,,,,,,,,,,....`;
  const orbCoin = t`
    .......*........
    ................
    ................
    .....y...y......
    ..,,,,,,,,,,....`;

  const L1 = [E, one, two, three, stairs, leap, pits, two, pad, plats, run,
    inS, T([[6, 2, 2, 2], [13, 1, 3, 2]]), T([[4, 3, 1, 2], [11, 1, 3, 3]]), T([[3, 1, 4, 2], [10, 4, 0, 3]]),
    T([[8, 3, 2, 2]], [2, 1, '*']), T([[2, 1, 3, 3], [10, 3, 1, 3]]), out,
    one, orb1, pits2, orbCoin, run, inU, M(one), M(two), M(pits), outU,
    two, stairs, down, pad, orb2, run, E, E];

  const towers = t`
    ..........##....
    ......##..##....
    ..##,,##,,##,,..`;
  const reef = t`
    .............===
    ....y...........
    ..,,,,,====,,,,,`;
  const fall = t`.....^^....^^...`;
  const padCoin = t`
    ......*.........
    ................
    ................
    ........##......
    ........##......
    ...p,,,,##,,....`;
  const hop = t`..##,,##,,##,,..`;
  const saws = t`.....O......O...`;
  const L2 = [E, two, run, towers, fall, orb2, reef, fall, saws, padCoin, hop, run,
    inB, F('....^^^.........', '..........vvv...'), F('..^^........^^..', '.......vv.......'),
    T([[4, 3, 0, 3], [11, 0, 3, 3]]), F('...^^^.....^^^..', '........vv......', [9, 4, '*']), out,
    run, stairs, down, orb2,
    inS, T([[3, 3, 2, 2], [9, 1, 4, 2], [14, 3, 2, 2]]), T([], [5, 4, 'O'], [11, 1, 'O'], [11, 7, 'O']),
    T([[4, 1, 4, 3], [12, 4, 1, 3]]), T([[5, 2, 3, 6]], [14, 4, 'o']), out,
    inU, M(run), M(orb2), M(hop), M(two), outU,
    inW, T([[5, 2, 2, 3], [12, 1, 3, 3]]), T([[3, 4, 0, 2], [10, 0, 5, 2]]), T([[2, 2, 3, 12]], [8, 4, '*']),
    out, run, pits2, E, E];

  const trip = t`..^^^......^^...`, trip2 = t`..^^..^^^...^^..`, chain = t`..^^..^^..^^....`;
  const posts = t`..#,,,#,,,#,,,#.`;
  const climb = t`
    ..............##
    ..........##..##
    ......##..##..##
    ..##,,##,,##,,##`;
  const high = t`
    .y..............
    ................
    .....===........
    ................
    ,,,,,,,,,,......`;
  const pads = t`...p,,,,p,,,,...`;
  const orb3 = t`
    ........*.......
    ................
    ................
    .....y...y...y..
    ..,,,,,,,,,,,,..`;
  const L3 = [E, two, trip, chain, posts, climb, high, trip2, pads, orb3, t`......^^^.......`, saws, chain,
    inS, T([[3, 3, 3, 3], [10, 1, 5, 3]]), T([[2, 4, 2, 2], [8, 2, 4, 2], [14, 4, 2, 2]]),
    T([], [3, 2, 'O'], [3, 7, 'O'], [9, 4, 'O'], [15, 2, 'O'], [15, 7, 'O']), T([[4, 3, 3, 9]]), T([[4, 1, 5, 3], [11, 5, 1, 3]], [8, 1, '*']), out,
    trip, posts, orb2,
    inB, F('...^^^...^^^....', '......vvv...vvv.'), T([[2, 4, 0, 3], [8, 0, 4, 3], [14, 4, 0, 2]]),
    F('..^^^.....^^^...', '......vvv.....vv'), F('..^^............', '......vv........', [11, 4, 'o']), out,
    inU, M(chain), M(trip), M(posts), M(trip2), outU,
    inW, T([[4, 3, 2, 3], [11, 1, 5, 3]]), T([[2, 4, 1, 2], [7, 1, 4, 2], [12, 4, 1, 2]]), T([[2, 3, 3, 12]]),
    T([], [4, 4, 'O'], [10, 2, 'O'], [10, 7, 'O'], [7, 7, '*']), T([[2, 1, 5, 4], [10, 5, 1, 4]]), out,
    chain, trip, climb, E, E];

  return [
    { id: 'morgenrot', name: 'Morgenrot', grade: 'Leicht', bpm: 150, seq: L1, scene: 'hills', pal: [
      [0, '#ff6f4f', '#ffd08a', '#f4a06b', '#d9573f', '#7d1f3a', '#5b1230', '#fff3d6', '#ffe14a'],
      [11, '#1fb5b0', '#c9f2d0', '#7fd6bf', '#2b9c98', '#0d5a66', '#0b4350', '#f3fff0', '#ffe14a'],
      [18, '#ff5c7f', '#ffc6a0', '#f79a95', '#d43f69', '#6d1440', '#560d34', '#fff0e2', '#ffe14a'],
      [23, '#ffb11f', '#fff0a8', '#ffd76a', '#ef8a1c', '#96390f', '#7a2a0c', '#fffbe0', '#ffffff'],
      [28, '#ff6f4f', '#ffd08a', '#f4a06b', '#d9573f', '#7d1f3a', '#5b1230', '#fff3d6', '#ffe14a']] },
    { id: 'gezeiten', name: 'Gezeiten', grade: 'Mittel', bpm: 160, seq: L2, scene: 'sea', pal: [
      [0, '#007f8c', '#54d1c0', '#25a9a7', '#04707c', '#053d4a', '#042e3a', '#e2fff6', '#ff7d66'],
      [12, '#e8604f', '#ffc79c', '#ef8d73', '#bf4646', '#5a1c38', '#46122c', '#fff1e0', '#ffe36b'],
      [18, '#007f8c', '#54d1c0', '#25a9a7', '#04707c', '#053d4a', '#042e3a', '#e2fff6', '#ff7d66'],
      [28, '#0b5fa5', '#7fc9ea', '#3f97cd', '#0f5391', '#0a2c57', '#072145', '#e9f8ff', '#ffb13d'],
      [34, '#00a08a', '#d2f79b', '#5cc791', '#06806f', '#04483f', '#033730', '#f6ffe2', '#ff6a5c']] },
    { id: 'hochofen', name: 'Hochofen', grade: 'Schwer', bpm: 172, seq: L3, scene: 'forge', pal: [
      [0, '#a5121c', '#ff6a2b', '#d23622', '#7f0d17', '#33060c', '#250408', '#ffe9cf', '#ffd23d'],
      [13, '#26211f', '#b8492a', '#5d2f25', '#352621', '#140f0e', '#0d0a09', '#ffd9b8', '#ff5a26'],
      [20, '#e23a12', '#ffb03a', '#f06a1f', '#a8260d', '#430d06', '#320904', '#fff1cf', '#ffffff'],
      [29, '#8f0f3c', '#ff5d5d', '#c42a4b', '#6d0a30', '#2e0416', '#220310', '#ffe6e0', '#ffd23d'],
      [35, '#ffc22e', '#fff3b0', '#ffd968', '#e58a12', '#5b1e05', '#421503', '#fffbe6', '#e3241b']] }
  ];
})();
if (typeof module !== 'undefined') module.exports = LEVELS;
