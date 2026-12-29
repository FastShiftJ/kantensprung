/* Ablauf: Eingabe, Spielzustand, Kamera, Oberfläche, Speicherstand. */
const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
const { worlds, looks } = WORLDS, LAST = LEVELS.length - 1;   // LAST ist der Endlosmodus
const maps = {}, mapOf = n => maps[n] ||= Engine.build(LEVELS[n]);

/* ---------- Speicherstand ---------- */
const SAVE = 'kantensprung-v1';
const save = { best: {}, look: { icon: 0, a: '#19d3c5', b: '#ffffff' }, music: .7, fx: .8, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, level: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE)) || {}); } catch {}
if (!ICONS[save.look?.icon]) save.look = { icon: 0, a: '#19d3c5', b: '#ffffff' };
if (!LEVELS[save.level]) save.level = 0;
const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch {} };
const rec = n => save.best[LEVELS[n].id] ||= { n: 0, p: 0, coins: 0, tries: 0 };
const bits = n => [0, 1, 2].filter(k => n >> k & 1).length;
const coinSum = () => LEVELS.reduce((s, d) => s + (d.endless ? 0 : bits(save.best[d.id]?.coins || 0)), 0);

/* ---------- Zustand ---------- */
let state = 'menu', lv = save.level, D = LEVELS[lv], L, endl = null, keys = [], practice = false;
let run = Engine.fresh(), bot = true, botK = 0, acc = 0, prev = { x: 0, y: .5 };
let tries = 1, jumps = 0, deadT = 0, cps = [], cand = null, fromCp = null;
let rot = 0, camY = 0, shake = 0, flash = 0, time = 0, parts = [], rings = [], trail = [];
const held = new Set();
let resync = 0;                                         // nach langen Rucklern Musik neu ansetzen
let unread = false, late = false;                        // kurzes Antippen zwischen zwei Bildern nicht verlieren

function spawn(cp) {
  run = cp ? { ...cp.s, hold: false, tap: false } : Engine.fresh();
  run.ev = [];
  if (held.size && state !== 'menu') run.hold = true;   // gehalten zählt als halten, nicht als neuer Druck
  unread = late = false; prev = { x: run.x, y: run.y }; acc = 0; botK = 0; trail = []; cand = null; fromCp = cp || null; rot = 0;
  if (!cp) camY = 0;
}
// lädt Level n; der Endlosmodus bekommt jedes Mal eine neue Strecke
function load(n, demo) {
  lv = n; endl = null; D = LEVELS[n];
  if (D.endless) { endl = Gen.endless(demo ? 7 : Math.floor(Math.random() * 2 ** 31), looks); endl.ahead(demo ? 10 : 6); endl.def.song = D.song; D = endl.def; L = endl.L; keys = demo ? endl.keys() : []; }
  else { L = mapOf(n); keys = D.keys ? D.keys() : DEMOS[n]; }
}
const score = () => Math.floor(run.x) + 25 * run.coins;
function begin(n, prac) {
  Music.init(); Music.pause(false);
  load(n, false); save.level = n; practice = prac; bot = false; tries = 1; jumps = 0; cps = []; parts = [];
  rec(n).tries++; store();
  held.clear(); state = 'play'; spawn(); $('menu').hidden = true; $('hud').hidden = false; $('cps').hidden = !prac;
  draw.p = null; toast.done = false;
  closeAll(); tint(); Music.start(D, 0);
}
function retry(full) {
  if (D.endless) return begin(lv, false);
  if (full) cps = [];
  tries++; rec(lv).tries++; store();
  const cp = practice ? cps.at(-1) : null;
  state = 'play'; spawn(cp); Music.start(D, run.i / 96);
}
function toMenu() {
  Music.stop(); Music.pause(false); closeAll(); state = 'menu'; bot = true; parts = []; held.clear(); load(lv, true); spawn();
  if (save.calm) while (run.i < 640) botStep();
  $('menu').hidden = false; $('hud').hidden = true; menu();
}
function pause() {
  if (state !== 'play' && (state !== 'dead' || D.endless)) return;
  state = 'paused'; held.clear(); Engine.release(run); Music.pause(true);
  openSettings(true);
}
function resume() {
  if (state !== 'paused') return;
  closeAll(); Music.pause(false);
  if (run.dead) retry(); else state = 'play';
}

/* ---------- Simulation ---------- */
function botStep() {
  while (keys[botK] === run.i) { run.hold ? Engine.release(run) : Engine.press(run); botK++; }
  Engine.step(run, L);
}
const colorOf = p => ({ y: '#ffe14a', r: '#ff8ac0', b: '#3fb4ff', p: '#ffe14a', d: '#ffe14a', q: '#ff8ac0' })[p.ch] || '#ffffff';
function events() {
  for (const [type, o] of run.ev) {
    const loud = state !== 'menu';
    if (type === 'jump') { if (loud) jumps++; dust(4); }
    else if (type === 'land') dust(5);
    else if (type === 'pad' || type === 'orb') { rings.push({ x: o.x + .5, y: o.y + .5, t: 0, c: colorOf(o) }); if (loud) { Music.sfx(type); if (type === 'orb') jumps++; } }
    else if (type === 'portal') { rings.push({ x: o.x + .5, y: o.y + .5, t: 0, c: '#ffffff' }); if (!save.calm) flash = .45; if (loud) Music.sfx('portal'); trail = []; }
    else if (type === 'coin') { rings.push({ x: o.x + .5, y: o.y + .5, t: 0, c: '#ffc928' }); burst(o.x + .5, o.y + .5, 12, ['#ffc928', '#fff0a0'], 6); if (loud) Music.sfx('coin'); }
    else if (type === 'dead') died();
  }
  run.ev.length = 0;
}
function burst(x, y, n, cols, v) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, s = v * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: .08 + Math.random() * .16, t: 0, life: .4 + Math.random() * .5, c: cols[k % cols.length], g: 9 }); } }
function dust(n) { for (let k = 0; k < n; k++) parts.push({ x: run.x - .4, y: run.y - run.g * .45, vx: -2 - Math.random() * 3, vy: run.g * Math.random() * 3, r: .05 + Math.random() * .07, t: 0, life: .3, c: 'line', g: 0 }); }
function died() {
  burst(run.x, run.y, 34, [save.look.a, save.look.b, 'line'], 11); rings.push({ x: run.x, y: run.y, t: 0, c: save.look.a });
  if (state === 'menu') { deadT = 1; return; }
  Music.stop(.02); Music.sfx('dead'); if (!save.calm) shake = .35;
  state = 'dead'; deadT = .75;
  if (D.endless) return;
  const r = rec(lv), p = pct(), key = practice ? 'p' : 'n';
  if (p > r[key]) { r[key] = p; if (!practice && p > 4) toast(`Neuer Rekord: ${p} %`); }
  if (fromCp?.auto && run.i - fromCp.s.i < 90 && ++fromCp.fails >= 3) cps = cps.filter(c => c !== fromCp);
  store();
}
function over() {                                        // Ende eines Endloslaufs
  state = 'won'; const r = rec(lv), n = score(), best = n > r.n;
  if (best) r.n = n; store(); Music.sfx(best ? 'win' : 'over');
  $('winT').textContent = `${num(n)} Punkte`; $('winC').hidden = true; $('bNext').hidden = true;
  $('winS').textContent = `${best ? 'Neuer Rekord!' : `Dein Rekord steht bei ${num(r.n)}.`} Du bist ${num(Math.floor(run.x))} Meter weit gekommen und hast ${run.coins} ${run.coins === 1 ? 'Münze' : 'Münzen'} zu je 25 Punkten eingesammelt.`;
  $('bAgain').className = 'main'; tint(); $('dWin').showModal(); $('bAgain').focus();
}
const num = n => n.toLocaleString('de-DE');
function won() {
  $('pBar').style.width = '100%'; $('pTxt').textContent = '100 %'; draw.p = 100;
  state = 'won'; const r = rec(lv), had = coinSum();
  if (practice) r.p = 100; else { r.n = 100; r.coins |= run.coins; }
  store(); Music.stop(.3); Music.sfx('win'); burst(run.x, run.y + 1, 60, [save.look.a, save.look.b, '#ffe14a', 'line'], 14);
  const fresh = ICONS.filter(i => i.need > had && i.need <= coinSum()).length;
  $('winT').textContent = practice ? 'Übung geschafft!' : 'Geschafft!';
  $('winS').textContent = `${D.name} mit ${tries} ${tries === 1 ? 'Versuch' : 'Versuchen'} und ${jumps} Sprüngen.` +
    (practice ? ' Münzen zählen nur im normalen Modus.' : fresh ? ` Neu freigeschaltet: ${fresh} ${fresh === 1 ? 'Form' : 'Formen'} für deine Figur.` : '');
  coins($('winC'), run.coins, 60); $('winC').hidden = false; $('bAgain').className = lv >= LAST - 1 ? 'main' : ''; $('bNext').hidden = lv >= LAST - 1;
  setTimeout(() => { if (state === 'won') { tint(); $('dWin').showModal(); } }, 900);
}
const pct = () => run.won ? 100 : Math.min(100, Math.floor(run.x / L.len * 100));
const snap = auto => ({ s: { ...run, ev: null }, auto, fails: 0 });
function addCp() { if (practice && state === 'play') { cps.push(snap(false)); rings.push({ x: run.x, y: run.y, t: 0, c: '#9be22d' }); } }
function delCp() { if (practice && cps.length) cps.pop(); }
function autoCp() {
  if (cand && run.i - cand.s.i > 170) { cps.push(cand); cand = null; }
  if (!cand && run.i % 96 === 0 && run.i - (cps.at(-1)?.s.i ?? 0) >= 384 && (run.ground || run.mode === 'ship' || run.mode === 'wave')) cand = snap(true);
}

function update(dt) {
  time += dt;
  const tempo = Music.tempoAt(D, run.i / 96) / 150, live = state === 'play' || (state === 'menu' && !save.calm && !run.dead);
  if (endl && state === 'play') { const b = Math.floor(run.x / 16); endl.pump(b + 9, 4); endl.ahead(b + 4); }
  if (live) {
    acc += dt * 240 * tempo;
    const b = state === 'play' ? Music.beat() : null;
    if (b !== null) { const e = b * 96 - run.i - acc; if (Math.abs(e) < 40) acc += e * Math.min(1, dt * 4); else if (time > resync) { resync = time + 2; Music.start(D, run.i / 96); } } // sanft an die Musik angleichen
    while (acc >= 1) {
      acc--; prev.x = run.x; prev.y = run.y;
      if (bot) botStep(); else { Engine.step(run, L); unread = false; if (late) { Engine.release(run); late = false; } }
      if (run.ev.length) events();
      if (run.dead) break;
      if (endl && state === 'menu' && run.x > 9.5 * 16) { load(lv, true); spawn(); break; }
      if (run.won) { if (state === 'menu') spawn(); else won(); break; }
      if (practice && state === 'play') autoCp();
    }
    const air = dt * tempo;
    if (run.mode === 'cube') { if (run.ground) { const q = Math.round(rot / (Math.PI / 2)) * Math.PI / 2; rot += (q - rot) * Math.min(1, air * 28); } else rot -= run.g * air * 7.85; }
    else if (run.mode === 'ball') rot -= run.g * air * 11;
    else { const a = Math.atan2(run.vy, run.mode === 'ufo' ? 40 : 10); rot += (a - rot) * Math.min(1, air * (run.mode === 'wave' ? 40 : 14)); }
    if (run.ground && run.mode === 'cube' && Math.random() < dt * 30) dust(1);
    if (run.mode === 'ship' && run.hold && Math.random() < dt * 50) parts.push({ x: run.x - .8, y: run.y - .2, vx: -4, vy: -1 + Math.random() * 2, r: .12, t: 0, life: .35, c: '#ff8a1f', g: 0 });
    if (run.mode === 'wave' || run.mode === 'ship') trail.push([run.x, run.y]); else if (trail.length) trail.shift();
    if (trail.length > 90) trail.shift();
  }
  if (state === 'dead' || (state === 'menu' && run.dead)) { deadT -= dt; if (deadT <= 0) state !== 'dead' ? (endl && load(lv, true), spawn()) : D.endless ? over() : retry(); }
  for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; }
  parts = parts.filter(p => p.t < p.life).slice(-220);
  for (const r of rings) r.t += dt; rings = rings.filter(r => r.t < .45);
  shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt * 1.4);
}

/* ---------- Bild ---------- */
let W = 0, H = 0, dpr = 1;
function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
function draw(dt) {
  const inMenu = state === 'menu', foot = inMenu ? $('sheet').offsetHeight : 0, HH = H - foot;
  const U = inMenu ? Math.max(24, Math.min(HH / 10.5, W / 13)) : Math.min(H / 11.6, W / 13);
  const base = foot + (inMenu ? 1.5 * U : Math.max(1.6 * U, W < H ? H * .3 : 0)), gy0 = H - base;
  const f = Math.min(1, acc), x = run.dead || state !== 'play' && !inMenu ? run.x : prev.x + (run.x - prev.x) * f, y = prev.y + (run.y - prev.y) * f;
  const room = gy0 / U, want = Engine.inZone(L, x) ? Math.max(0, 9.6 - room) : Math.max(0, y + 3.2 - room);
  camY += (want - camY) * Math.min(1, dt * 6);
  const camX = x - Math.min(W / U * .3, 7), gy = gy0 + camY * U, P = palette(D, x), beat = x / 4;
  const pulse = save.calm ? 0 : Math.max(0, 1 - (beat % 1) * 2);
  let ox = 0, oy = 0; if (shake) { ox = (Math.random() - .5) * shake * U; oy = (Math.random() - .5) * shake * U; }

  ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
  const sky = ctx.createLinearGradient(0, 0, 0, gy0); sky.addColorStop(0, P.sky); sky.addColorStop(1, P.low);
  ctx.fillStyle = sky; ctx.fillRect(-20, -20, W + 40, H + 40);
  let scene = D.scene; if (D.scenes) for (const [b, n] of D.scenes) if (b * 16 + 2 <= x || !b) scene = n;
  SCENES[scene](ctx, W, gy, U, x, P, pulse, save.calm && inMenu ? 1 : time);

  const w = U * dpr; ctx.setTransform(w, 0, 0, -w, (ox - camX * U) * dpr, (gy + oy) * dpr);
  const x0 = camX - .5, x1 = camX + W / U + .5;
  if (!inMenu && !practice || !inMenu && !cps.length) label(D.endless ? 'Endlos' : `Versuch ${tries}`, 9, 5.2, 1, inkOn(P));
  level(ctx, L, P, x0, x1, (H - gy) / U + 2 + camY, time, save.calm ? Math.floor(beat) + .9 : beat, run.coins, scene);
  // Ziellinie
  if (!L.endless && L.len < x1) { ctx.fillStyle = P.line; ctx.fillRect(L.len, 0, x1 - L.len, 30); ctx.fillStyle = P.acc; ctx.fillRect(L.len, 0, .3, 30); }
  for (const c of cps) { ctx.fillStyle = INK; poly(ctx, [[c.s.x, c.s.y + .55], [c.s.x + .4, c.s.y], [c.s.x, c.s.y - .55], [c.s.x - .4, c.s.y]]); ctx.fillStyle = '#9be22d'; poly(ctx, [[c.s.x, c.s.y + .4], [c.s.x + .28, c.s.y], [c.s.x, c.s.y - .4], [c.s.x - .28, c.s.y]]); }

  if (trail.length > 1 && !run.dead) {
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    for (const [lw, c] of run.mode === 'wave' ? [[.34, save.look.a], [.12, '#ffffff']] : [[.14, hexA(save.look.a, .5)]]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); trail.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineTo(x, y); ctx.stroke(); }
  }
  for (const p of parts) { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c === 'line' ? P.line : p.c; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  for (const r of rings) { const q = r.t / .45; ctx.globalAlpha = 1 - q; ctx.strokeStyle = r.c; ctx.lineWidth = .16 * (1 - q) + .02; ctx.beginPath(); ctx.arc(r.x, r.y, .5 + q * 1.9, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (!run.dead) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (run.g < 0 && run.mode === 'cube') ctx.scale(1, -1);
    if (run.mode === 'wave') ctx.scale(.85, .85);
    figure(ctx, run.mode, save.look, run.mode === 'ship' ? (run.hold ? .5 + Math.random() * .3 : .12) : run.mode === 'ufo' ? Math.max(0, run.vy * run.g / 40) : 0); ctx.restore();
  }
  if (flash) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = flash * .7; ctx.fillStyle = P.line; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (D.endless && !inMenu) { const n = score(), r = rec(lv).n; if (n !== draw.p) { draw.p = n; $('pTxt').textContent = num(n); $('pBar').style.width = Math.min(100, r ? n / r * 100 : 0) + '%'; if (r > 100 && n > r && !toast.done) { toast.done = true; toast('Neuer Rekord!'); } } }
  else if (state === 'play' || state === 'dead') { const p = pct(); if (p !== draw.p) { draw.p = p; $('pBar').style.width = p + '%'; $('pTxt').textContent = p + ' %'; } }
  if (P.block !== draw.c) { draw.c = P.block; tint(P); }
}
function label(t, x, y, s, c) { ctx.save(); ctx.translate(x, y); ctx.scale(s, -s); ctx.font = '900 1px Unbounded, Lexend, sans-serif'; ctx.fillStyle = c; ctx.fillText(t, 0, 0); ctx.restore(); }
function tint(P = palette(D, run.x)) { const s = document.documentElement.style; s.setProperty('--ground', P.ground); s.setProperty('--deep', P.block); s.setProperty('--line', P.line); s.setProperty('--acc', P.acc); s.setProperty('--ink', inkOn(P)); }

/* ---------- Oberfläche ---------- */
function coins(c, mask, r) { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); for (let k = 0; k < 3; k++) coin(g, r * (1 + 2 * k), c.height / 2, r * .82, mask >> k & 1); c.setAttribute('aria-label', `${bits(mask)} von 3 Münzen`); }
const inkOn = P => light(P.sky) ? P.block : P.line;       // Schrift direkt auf dem Himmel
const light = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 112; };
function menu() {
  const r = rec(lv), d = LEVELS[lv], w = worlds[lv === LAST ? worlds.length - 1 : d.world];
  $('worlds').innerHTML = worlds.map((v, n) => `<button id="w${n}" data-w="${n}" aria-pressed="${v === w}">${v.name}</button>`).join('');
  $('tabs').innerHTML = d.endless ? '' : Array.from({ length: w.count }, (_, k) => { const n = w.first + k, q = LEVELS[n], v = save.best[q.id], c = q.pal[0];
    return `<button id="lv${n}" data-n="${n}" aria-pressed="${n === lv}" aria-label="${k + 1}: ${q.name}, ${v?.n || 0} %" style="--b:${c[5]};--s:${c[1]};--t:${light(c[1]) ? c[5] : c[7]}">${k + 1}<u style="width:${v?.n || 0}%"></u></button>`; }).join('');
  $('tabs').hidden = d.endless; $('lvName').textContent = d.name; $('lvGrade').textContent = d.grade;
  $('stats').hidden = d.endless; $('coins').hidden = d.endless; $('bPrac').hidden = d.endless; $('record').hidden = !d.endless;
  $('record').textContent = r.n ? `Rekord: ${num(r.n)} Punkte in ${num(r.tries)} ${r.tries === 1 ? 'Lauf' : 'Läufen'}` : 'Jeder Meter ein Punkt, jede Münze 25. Die Strecke ist jedes Mal neu.';
  $('mN').style.width = r.n + '%'; $('tN').textContent = r.n + ' %'; $('mP').style.width = r.p + '%'; $('tP').textContent = r.p + ' %';
  if (!d.endless) coins($('coins'), r.coins, 30);
  const e = $('worlds'), t = e.querySelector('[aria-pressed=true]'); e.scrollLeft = t.offsetLeft - (e.clientWidth - t.offsetWidth) / 2;
}
function choose(n, focus = 'lv' + n) { lv = n; save.level = n; store(); parts = []; rings = []; toMenu(); tint(); ($(focus) || $('bPlay')).focus({ preventScroll: true }); }
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
const closeAll = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());
function openSettings(inGame) {
  $('pauseT').textContent = inGame ? 'Pause' : 'Einstellungen'; $('pauseB').hidden = !inGame; $('bClose').hidden = inGame;
  $('vM').value = save.music; $('vF').value = save.fx; $('calm').checked = save.calm; $('dPause').showModal();
}
function figUi() {
  const have = coinSum(), look = save.look;
  $('icons').innerHTML = ICONS.map((i, n) => `<button id="ic${n}" data-n="${n}" ${i.need > have ? 'disabled' : ''} aria-pressed="${n === look.icon}" aria-label="Form ${n + 1}${i.need > have ? `, ab ${i.need} Münzen` : ''}"><canvas width="96" height="96"></canvas></button>`).join('');
  $('icons').querySelectorAll('canvas').forEach((c, n) => { const g = c.getContext('2d'); g.setTransform(84, 0, 0, -84, 48, 48); figure(g, 'cube', { ...look, icon: n }); });
  const next = ICONS.find(i => i.need > have);
  $('unlock').textContent = `${have} von ${LAST * 3} Münzen gesammelt.` + (next ? ` Nächste Form ab ${next.need}.` : ' Alle Formen sind frei.');
  for (const [id, key] of [['col0', 'a'], ['col1', 'b']]) $(id).innerHTML = COLORS.map((c, n) => `<button id="${id}-${n}" data-c="${c}" style="--s:${c}" aria-pressed="${c === look[key]}" aria-label="Farbe ${n + 1}"></button>`).join('');
  const g = $('prev').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 800, 160);
  ['cube', 'ship', 'ball', 'wave', 'ufo'].forEach((m, k) => { g.setTransform(84, 0, 0, -84, 80 + k * 160, 80); figure(g, m, look, m === 'ship' ? .3 : 0); });
}
const on = (id, fn) => $(id).addEventListener('click', e => { Music.init(); Music.sfx('click'); fn(e); });
on('worlds', e => { const b = e.target.closest('button'); if (!b) return; const w = worlds[+b.dataset.w]; let n = w.first; while (n < w.first + w.count - 1 && save.best[LEVELS[n].id]?.n === 100) n++; choose(n, b.id); });
on('tabs', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.n); });
on('bPlay', () => begin(lv, false)); on('bPrac', () => begin(lv, true));
on('bSet', () => openSettings(false)); on('bFig', () => { figUi(); $('dFig').showModal(); }); on('bFigOk', closeAll); on('bClose', closeAll);
on('bPause', pause); on('bGo', resume); on('bRe', () => { closeAll(); Music.pause(false); retry(true); }); on('bMenu', toMenu);
on('bCp', addCp); on('bDel', delCp);
on('bAgain', () => begin(lv, practice)); on('bNext', () => begin(lv + 1, false)); on('bWinMenu', toMenu);
on('icons', e => { const b = e.target.closest('button'); if (b) { save.look.icon = +b.dataset.n; store(); figUi(); $(b.id).focus(); } });
for (const [id, key] of [['col0', 'a'], ['col1', 'b']]) on(id, e => { const b = e.target.closest('button'); if (b) { save.look[key] = b.dataset.c; store(); figUi(); $(b.id).focus(); } });
$('vM').addEventListener('input', e => { Music.vol.music = save.music = +e.target.value; Music.setVol(); store(); });
$('vF').addEventListener('input', e => { Music.vol.fx = save.fx = +e.target.value; Music.setVol(); store(); });
$('calm').addEventListener('change', e => { save.calm = e.target.checked; store(); if (state === 'menu') { closeAll(); toMenu(); } });
if (!document.fullscreenEnabled) $('bFull').hidden = true;
on('bFull', () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p?.catch?.(() => { $('bFull').hidden = true; }); });
$('dPause').addEventListener('cancel', e => { if (state === 'paused') { e.preventDefault(); resume(); } });
$('dWin').addEventListener('cancel', e => { e.preventDefault(); toMenu(); });

/* ---------- Eingabe ---------- */
const down = k => { held.add(k); if (state === 'play') { if (late) { Engine.release(run); late = false; } Engine.press(run); unread = true; } };
const up = k => { held.delete(k); if (!held.size && !bot) { if (unread && state === 'play') late = true; else Engine.release(run); } };
cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} down('p' + e.pointerId); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => up('p' + e.pointerId));
cv.addEventListener('contextmenu', e => e.preventDefault());
const JUMP = ['Space', 'ArrowUp', 'KeyW'];
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) { if (e.code === 'KeyP' && state === 'paused' && !e.repeat) resume(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (state === 'menu') {
    const d = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); choose((lv + d + LEVELS.length) % LEVELS.length); }
    else if (e.code === 'Space' && !e.repeat && (document.activeElement === document.body || document.activeElement?.dataset?.n || document.activeElement?.dataset?.w)) { e.preventDefault(); begin(lv, false); }
    return;
  }
  if (JUMP.includes(e.code)) { e.preventDefault(); if (!e.repeat) down(e.code); return; }
  if (e.repeat) return;
  if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); pause(); }
  else if (e.key.toLowerCase() === 'r' && (state === 'play' || state === 'dead')) retry(true);
  else if (e.key.toLowerCase() === 'c') addCp();
  else if (e.key.toLowerCase() === 'x') delCp();
});
addEventListener('keyup', e => { if (JUMP.includes(e.code)) { if (state !== 'menu' && !document.querySelector('dialog[open]')) e.preventDefault(); up(e.code); } });
addEventListener('blur', () => { held.clear(); pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('resize', size);

/* ---------- Los ---------- */
Music.vol.music = save.music; Music.vol.fx = save.fx;
size(); toMenu(); tint();
let last = performance.now();
requestAnimationFrame(function loop(t) {
  const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
  if (state !== 'paused') update(dt);
  draw(dt); requestAnimationFrame(loop);
});
