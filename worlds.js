/* Fünf Welten mit je zehn Levels plus Endlosmodus. Die Strecken selbst stehen als Bausteinnamen in campaign.js. */
const WORLDS = (() => {
  const node = typeof module !== 'undefined';
  const list = node ? require('./levels.js') : LEVELS, G = node ? require('./gen.js') : Gen;
  let data = []; if (node) { try { data = require('./campaign.js'); } catch {} } else data = CAMPAIGN;
  // Farben: Himmel oben, Himmel unten, fern, mittel, Boden, Block, Linie, Akzent
  const W = [
    { name: 'Dünen', scene: 'dunes', modes: 'SB', levels: ['Sandläufer', 'Oasenruf', 'Karawane', 'Dünenkamm', 'Wüstenfuchs', 'Glutwind', 'Skarabäus', 'Treibsand', 'Sonnenstich', 'Fata Morgana'], pals: [
      ['#f0a030', '#ffe9a8', '#f3c063', '#d98a2b', '#7a3b12', '#5a280a', '#fff6d8', '#19d1c4'],
      ['#2aa7a0', '#fbe3a6', '#e9bd72', '#c9833a', '#7b3a1c', '#592611', '#fff5dc', '#ff5b3a'],
      ['#c43d2b', '#ffb066', '#e27a45', '#a93d25', '#4e1812', '#390f0b', '#ffeccf', '#ffe14a'],
      ['#3a2350', '#e58a6a', '#9a5560', '#5f3252', '#2a1535', '#1d0d27', '#ffe7d2', '#ffc23d']] },
    { name: 'Eiskamm', scene: 'ice', modes: 'USW', levels: ['Erster Frost', 'Schlittenbahn', 'Pulverschnee', 'Eiszapfen', 'Nordwind', 'Gletscherspalte', 'Polarlicht', 'Lawine', 'Permafrost', 'Kältepol'], pals: [
      ['#3fa7e0', '#eafaff', '#a9dcf3', '#5fb0dc', '#1a5286', '#113d68', '#ffffff', '#ff6a4d'],
      ['#ff8f8a', '#ffe9dd', '#f3b9c0', '#c9809f', '#5d3166', '#46234f', '#fff7f5', '#38e0d0'],
      ['#0d5a6e', '#7de3cf', '#3aa3a3', '#1b7183', '#0a3345', '#062534', '#e9fffb', '#ffe14a'],
      ['#102a56', '#4a8fc4', '#2b5f95', '#1b4273', '#0b1c3b', '#07132a', '#e6f4ff', '#7dff9b']] },
    { name: 'Pilzwald', scene: 'shroom', modes: 'FBU', levels: ['Sporenflug', 'Moosgrund', 'Hutparade', 'Hexenring', 'Wurzelwerk', 'Glimmerkappe', 'Nebelhain', 'Fliegenpilz', 'Myzel', 'Schattenlichtung'], pals: [
      ['#3d9b53', '#dcf2a0', '#8fc96f', '#3f8a4c', '#1b4a30', '#123622', '#fbffe6', '#ff4d3d'],
      ['#e8a33a', '#fff0b8', '#dfc06a', '#9b8a3a', '#4c4117', '#37300f', '#fffbe0', '#e8362b'],
      ['#17585a', '#74d39a', '#38917c', '#1d6660', '#0c3336', '#072528', '#eafff0', '#ff8fc0'],
      ['#7a2348', '#ff9d7d', '#c5566a', '#852c51', '#3d1029', '#2b0a1d', '#ffeee3', '#c6ff4d']] },
    { name: 'Großstadt', scene: 'city', modes: 'WFSU', levels: ['Feierabend', 'Dachgarten', 'Hochbahn', 'Leuchtreklame', 'Nachtschicht', 'Baustelle', 'Überholspur', 'Stoßzeit', 'Kurzschluss', 'Skyline'], pals: [
      ['#f2545b', '#ffd19a', '#f0988a', '#b34a66', '#3b2148', '#2a1635', '#fff1e0', '#38e8d8'],
      ['#176b87', '#8fe0d0', '#4aa3ab', '#1f6c80', '#0e3546', '#092734', '#ecfffb', '#ff4f8b'],
      ['#1c1b2e', '#a8325c', '#5a2850', '#33203f', '#14111f', '#0d0b15', '#ffe3ea', '#38e8d8'],
      ['#ffcf3f', '#fff4c4', '#f5d777', '#c69526', '#4a3210', '#33220a', '#fffdf0', '#e6283c']] },
    { name: 'Weltall', scene: 'space', modes: 'SWFBU', levels: ['Countdown', 'Mondstaub', 'Umlaufbahn', 'Sonnenwind', 'Schwerelos', 'Kometenschweif', 'Asteroidengürtel', 'Supernova', 'Ereignishorizont', 'Urknall'], pals: [
      ['#0a1b2e', '#1f6f7f', '#1b4a60', '#123448', '#08131f', '#050c14', '#e2fbff', '#ff7a3d'],
      ['#2b0f2e', '#c2405a', '#7a2a50', '#4a1b40', '#1d0a20', '#130615', '#ffe6ea', '#4de8ff'],
      ['#10241c', '#3fa06a', '#25654a', '#174535', '#0a1a13', '#06110c', '#e8ffee', '#ffe14a'],
      ['#3a0d0d', '#ff8a2e', '#b2401d', '#6d2012', '#240807', '#180504', '#fff0d8', '#6ff5e0']] }
  ];
  const worlds = [{ name: 'Klassiker', first: 0, count: 3 }];
  list.forEach((d, n) => { d.song = d.id; d.world = 0; });
  W.forEach((w, i) => {
    worlds.push({ name: w.name, first: list.length, count: 10 });
    w.levels.forEach((name, j) => {
      const d = .04 + i * .1 + j * .055, row = data[i * 10 + j] || ['.', [], ''], names = row[0].split(' ');
      const at = names.map((t, b) => t[0] === '>' ? b : -1).filter(b => b > 0);
      list.push({
        id: `w${i + 1}-${j + 1}`, name, world: i + 1, d, bpm: 126 + Math.round(d * 26) * 2, scene: w.scene, names, coins: row[1],
        grade: d < .25 ? 'Leicht' : d < .5 ? 'Mittel' : d < .72 ? 'Schwer' : 'Extrem', song: 1000 + i * 10 + j,
        keys: () => { let k = 0; return row[2] ? row[2].split(' ').map(v => k += parseInt(v, 36)) : []; },
        get seq() { return names.map(G.chunk); },
        get modes() { let m = 'C'; return names.map(t => m = t[0] === '>' ? (t[1] === 'D' ? 'C' : t[1]) : m); },
        pal: [0, ...at.filter((b, k) => k % 2 === 0 || names[b] !== '>C')].map((b, k) => [b, ...w.pals[(j + k) % 4]])
      });
    });
  });
  worlds.push({ name: 'Endlos', first: list.length, count: 1 });
  list.push({ id: 'endlos', name: 'Endlos', grade: 'Wird immer schwerer', endless: true, bpm: 140, song: 77, world: 6, scene: 'space', pal: [[0, ...W[4].pals[1]]] });
  // Bauplan für den Generator
  const plan = (i, j) => {
    const d = .04 + i * .1 + j * .055, m = W[i].modes, R = G.rng(i * 31 + j * 7 + 5), out = [], total = 24 + Math.round(j * 1.2 + i * 1.5);
    let sum = 0, k = 0, off = Math.floor(R() * m.length);
    while (sum < total) { const bars = Math.min(4 + Math.floor(R() * 4), Math.max(3, total - sum)); out.push({ mode: k % 2 ? m[(off + (k >> 1)) % m.length] : 'C', bars, d: Math.max(0, d - (k ? 0 : .08)) }); sum += bars; k++; }
    if (out.at(-1).mode !== 'C') out.push({ mode: 'C', bars: 3, d });
    return out;
  };
  const looks = W.map(w => ({ scene: w.scene, pals: w.pals })).concat(list.slice(0, 3).map(d => ({ scene: d.scene, pals: d.pal.map(p => p.slice(1)) })));
  return { worlds, looks, plan, list };
})();
if (typeof module !== 'undefined') module.exports = WORLDS;
