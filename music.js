/* Musik und Geräusche, komplett im Browser erzeugt. Der Takt der Musik ist zugleich die Uhr des Spiels. */
const Music = (() => {
  const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10];
  // mix je Takt: 1 Bass+Kick, 2 +Hi-Hat, 3 +Melodie+Snare, 4 alles, s = schwebend ohne Schlagzeug
  const SONGS = {
    morgenrot: { root: 48, scale: MAJOR, chords: [0, 3, 5, 4], lead: ['7..7..9.7.4.2.4.', 'a..a..9.7...5.7.', '9..9..b.9.7.5.7.', '8..8..9.8.6.4.6.'],
      wave: 'square', bass: '0..0..0.0..0.0.0', mix: '11223333444' + 'ssss333' + '44444' + '222333' + '44444411' },
    gezeiten: { root: 50, scale: MINOR, chords: [0, 5, 2, 6], lead: ['7.9.b.9.7.9.b.e.', '7.9.c.9.7.9.c.b.', '9.b.d.b.9.b.d.b.', '8.a.d.a.8.a.d.a.'],
      wave: 'triangle', bass: '0.0.0..00.0.0.0.', mix: '112233334444' + '2233333' + '4444' + 'sss333' + '444444' + '333344441' },
    hochofen: { root: 40, scale: PHRYG, chords: [0, 0, 1, 6], lead: ['7.77.7.87.7.a.9.', '7.77.7.87.4.5.6.', '8.88.8.98.8.a.9.', '6.66.8.6a.9.8.6.'],
      wave: 'sawtooth', bass: '00.00.0000.00.00', mix: '1133334444444' + 'sss3333' + '444' + '33333' + '444444' + 's333344' + '444441' }
  };
  const REST = [                                        // Tonleiter und Akkordfolgen für erzeugte Stücke
    [MAJOR, [[0, 4, 5, 3], [0, 5, 3, 4], [5, 3, 0, 4], [0, 2, 3, 4]]], [MINOR, [[0, 5, 2, 6], [0, 3, 5, 4], [0, 6, 5, 6], [0, 2, 6, 3]]],
    [[0, 2, 3, 5, 7, 9, 10], [[0, 3, 0, 6], [0, 2, 3, 6]]], [[0, 2, 4, 5, 7, 9, 10], [[0, 6, 3, 0], [0, 4, 6, 3]]], [PHRYG, [[0, 1, 0, 6], [0, 5, 1, 6]]]];
  const RHY = ['x..x..x.x...x.x.', 'x.x.x.x.x.x.x.x.', 'x..xx..xx..xx.x.', 'x...x.x.x...xxx.', 'xx.xx.x.xx.xx.x.', 'x.xx..x.x.xx..x.', 'x.....x.x..x..x.'];
  const BASS = ['0..0..0.0..0.0.0', '0.0.0..00.0.0.0.', '00.00.0000.00.00', '0...0.0.0...0.00', '0.00.0.00.00.0.0'];
  const made = {};
  function compose(seed) {
    if (made[seed]) return made[seed];
    const R = Gen.rng(seed * 97 + 3), one = a => a[Math.floor(R() * a.length)], [scale, progs] = REST[seed >= 1000 ? [3, 1, 0, 2, 4][Math.floor((seed - 1000) / 10)] : Math.floor(R() * 5)], chords = one(progs);
    const A = one(RHY), B = one(RHY); let n = 7;
    const lead = chords.map((c, bar) => [...(bar % 2 ? B : A)].map((x, s) => {
      if (x === '.') return '.';
      n += one([-2, -1, -1, 1, 1, 2]);
      if (s % 4 === 0) { const dir = n > 9 ? -1 : 1; while (![0, 2, 4].includes((((n - c) % 7) + 7) % 7)) n += dir; }
      return n = Math.max(4, Math.min(13, n));
    }));
    return made[seed] = { root: 40 + Math.floor(R() * 12), scale, chords, lead, wave: one(['square', 'triangle', 'sawtooth']), bass: one(BASS) };
  }
  function mixAt(bar) {                                 // Spannungsbogen aus den Abschnitten des Levels
    if (SONGS[def.song]) return SONGS[def.song].mix[bar] || '1';
    const m = def.modes, k = m[bar]; let a = bar; while (a > 0 && m[a - 1] === k) a--;
    const n = bar - a;
    if (bar >= m.length - 1 && !def.endless) return '1';
    if (a === 0) return '1122334'[Math.min(n, 6)];
    return k === 'C' ? '4' : 'SW'.includes(k) ? (n < 2 ? 's' : '3') : n < 1 ? '2' : k === 'U' ? '4' : '3';
  }
  let def, ac, master, music, fx, noise, bus, song, spb = .4, t0 = 0, next = 0, timer = 0, running = false;
  const vol = { music: .7, fx: .8 };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    music = ac.createGain(); fx = ac.createGain(); music.connect(master); fx.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setVol();
  }
  function setVol() { if (ac) { music.gain.value = vol.music * .55; fx.gain.value = vol.fx * .6; } }

  function tone(out, t, f, len, type, gain, o = {}) {
    const g = ac.createGain(), v = ac.createOscillator();
    v.type = type; v.frequency.setValueAtTime(f, t);
    if (o.to) v.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || len));
    if (o.det) v.detune.value = o.det;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + (o.att || .004));
    g.gain.exponentialRampToValueAtTime(.0008, t + len);
    let n = v;
    if (o.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = o.q || 1; l.frequency.setValueAtTime(o.lp, t); if (o.lpTo) l.frequency.exponentialRampToValueAtTime(o.lpTo, t + len); v.connect(l); n = l; }
    n.connect(g); g.connect(out); v.start(t); v.stop(t + len + .02);
  }
  function hiss(out, t, len, type, f, gain) {
    const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; l.type = type; l.frequency.value = f;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    s.connect(l); l.connect(g); g.connect(out); s.start(t, Math.random() * .5, len + .02);
  }
  const note = (deg, oct) => { const n = song.scale.length; return song.root + oct * 12 + song.scale[((deg % n) + n) % n] + 12 * Math.floor(deg / n); };

  function sixteenth(k, t) {
    const bar = Math.floor(k / 16), s = k % 16, m = mixAt(bar);
    song = SONGS[def.song] || compose(def.song + (def.endless ? Math.floor(bar / 16) : 0));
    spb = 60 / tempoAt(k / 4);
    const lv = m === 's' ? 0 : +m, c = song.chords[bar % 4], len = spb / 4;
    if (lv && s % 4 === 0) { tone(bus, t, 150, .2, 'sine', .9, { to: 42, glide: .1 }); hiss(bus, t, .015, 'highpass', 3000, .15); }
    if (lv >= 3 && s % 8 === 4) { hiss(bus, t, .15, 'bandpass', 1900, .55); tone(bus, t, 210, .09, 'triangle', .3, { to: 130 }); }
    if (lv >= 2 && s % 4 === 2) hiss(bus, t, .05, 'highpass', 8000, .22);
    if (lv === 4 && s % 2 === 1) hiss(bus, t, .025, 'highpass', 9500, .1);
    if (lv && song.bass[s] !== '.') tone(bus, t, hz(note(c, -1 + (s % 8 === 6 ? 1 : 0))), len * 1.5, 'sawtooth', .34, { lp: 900, lpTo: 160, q: 5 });
    if (s === 0) for (const d of [0, 2, 4]) for (const det of [-7, 7])
      tone(bus, t, hz(note(c + d, 1)), spb * 4, 'sawtooth', lv ? .035 : .06, { lp: lv ? 900 : 500, lpTo: lv ? 500 : 2200, att: .08, det });
    if (lv === 4 && s % 4 === 2) for (const d of [0, 2, 4]) tone(bus, t, hz(note(c + d, 2)), len * 1.6, 'square', .045, { lp: 3000 });
    const L = song.lead[bar % 4][s];
    if ((lv >= 3 || !lv) && L !== '.') {
      const f = hz(note(typeof L === 'number' ? L : parseInt(L, 16), 1)), g = song.wave === 'triangle' ? .22 : .1;
      tone(bus, t, f, len * 2.4, song.wave, g, { lp: 3600, lpTo: 1200 });
      tone(bus, t + spb * .75, f, len * 2, song.wave, g * .3, { lp: 1600 });
    }
    if (s === 0 && bar && mixAt(bar - 1) !== m) hiss(bus, t, .9, 'highpass', 5000, .3);
  }
  // Tempo darf sich an Taktgrenzen ändern: [[Takt, bpm], ...]
  const segs = () => def.tempo || [[0, def.bpm]];
  const tempoAt = beat => { let v = 0; for (const [b, bpm] of segs()) if (b * 4 <= beat || !v) v = bpm; return v; };
  function timeOf(beat) { const S = segs(); let t = t0; for (let k = 0; ; k++) { const a = S[k][0] * 4, b = S[k + 1] ? S[k + 1][0] * 4 : Infinity, q = 60 / S[k][1]; if (beat <= b) return t + (beat - a) * q; t += (b - a) * q; } }
  function beatOf(time) { const S = segs(); let t = t0; for (let k = 0; ; k++) { const a = S[k][0] * 4, n = S[k + 1] ? S[k + 1][0] * 4 - a : Infinity, q = 60 / S[k][1]; if (time - t <= n * q) return a + (time - t) / q; t += n * q; } }
  function pump() { while (running && timeOf(next / 4) < ac.currentTime + .16) { const t = timeOf(next / 4); if (t > ac.currentTime - .02) sixteenth(next, Math.max(t, ac.currentTime)); next++; } }

  return {
    vol, init, setVol, compose, tempoAt: (d, beat) => { let v = d.bpm; for (const [b, bpm] of d.tempo || []) if (b * 4 <= beat) v = bpm; return v; },
    start(level, beat) {
      if (!ac) return;
      this.stop(); def = level; spb = 60 / def.bpm;
      bus = ac.createGain(); bus.connect(music);
      t0 = 0; t0 = ac.currentTime + .03 - timeOf(beat); next = Math.ceil(beat * 4 - .01); running = true;
      pump(); timer = setInterval(pump, 40);
    },
    stop(fade = .04) {
      clearInterval(timer); running = false;
      if (bus) { const b = bus; bus = null; b.gain.setTargetAtTime(0, ac.currentTime, fade); setTimeout(() => b.disconnect(), fade * 6000 + 50); }
    },
    pause(on) { if (ac) on ? ac.suspend() : ac.resume(); },
    beat: () => running && ac.state === 'running' ? beatOf(ac.currentTime) : null,
    sfx(n) {
      if (!ac || ac.state !== 'running') return;
      const t = ac.currentTime;
      if (n === 'dead') { hiss(fx, t, .5, 'lowpass', 1400, .9); tone(fx, t, 320, .45, 'sawtooth', .35, { to: 40, lp: 1500 }); }
      if (n === 'coin') [76, 83, 88].forEach((m, k) => tone(fx, t + k * .07, hz(m), .3, 'triangle', .35));
      if (n === 'orb') tone(fx, t, 500, .12, 'triangle', .22, { to: 1100 });
      if (n === 'pad') tone(fx, t, 260, .16, 'triangle', .3, { to: 900 });
      if (n === 'portal') tone(fx, t, 180, .35, 'triangle', .3, { to: 720 });
      if (n === 'click') tone(fx, t, 660, .07, 'triangle', .25);
      if (n === 'over') [67, 64, 60, 55].forEach((m, k) => tone(fx, t + k * .12, hz(m), .5, 'triangle', .3));
      if (n === 'win') [60, 64, 67, 72, 76, 79, 84].forEach((m, k) => { tone(fx, t + k * .09, hz(m), .7, 'square', .13, { lp: 3000 }); tone(fx, t + k * .09, hz(m - 12), .7, 'triangle', .2); });
    }
  };
})();
