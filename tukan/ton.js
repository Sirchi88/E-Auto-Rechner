// Musik (gemeinfreie Weihnachtslieder als Spieluhr) und Geräusche, alles live erzeugt.
const TON = (() => {
  let ac, out, timer, song = 0, pos = 0, at = 0, playing = false, muted = false;
  try { muted = localStorage.getItem('tukan-stumm') === '1'; } catch {}
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, f = n => 261.63 * 2 ** ((N[n[0]] + 12 * (+n[1] - 4)) / 12);
  const L = s => s.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return [n, +d]; });
  const jing = 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 ';
  const tan = 'G4:1 C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 ';
  const still = 'G4:1.5 A4:.5 G4:1 E4:3 ';
  const songs = [
    { bpm: 150, n: L(jing + 'E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' + jing + 'G5:1 G5:1 F5:1 D5:1 C5:4') },
    { bpm: 104, n: L(tan + tan + '-:.5 G5:.5 G5:.5 E5:.5 A5:1.5 G5:.5 G5:.5 F5:.5 F5:1.5 F5:.5 F5:.5 D5:.5 G5:1.5 F5:.5 F5:.5 E5:.5 E5:1 ' + tan + '-:1') },
    { bpm: 100, n: L(still + still + 'D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 ' + ('A4:2 A4:1 C5:1.5 B4:.5 A4:1 ' + still).repeat(2) + 'D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6') }];
  function tone(fr, t, d, v, type = 'sine', to) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
  }
  function tick() {
    if (!playing || !ac || ac.state !== 'running') return;
    if (at < ac.currentTime) at = ac.currentTime + .1;
    const s = songs[song], b = 60 / s.bpm;
    while (at < ac.currentTime + .4) { const [n, d] = s.n[pos]; if (n !== '-') { tone(f(n) * 2, at, 1.1, .05); tone(f(n) * 4, at, .5, .016); tone(f(n) / 2, at, .7, .035, 'triangle'); } at += d * b; pos = (pos + 1) % s.n.length; }
  }
  const fx = fn => (...a) => { if (ac && ac.state === 'running' && !muted) fn(ac.currentTime, ...a); };
  return {
    get muted() { return muted; },
    unlock() {
      try {
        if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ac.destination); timer = setInterval(tick, 120); }
        if (ac.state !== 'running') ac.resume().catch(() => {});
      } catch {}
    },
    mute(v) { muted = v; try { localStorage.setItem('tukan-stumm', v ? '1' : '0'); } catch {} if (out) out.gain.value = v ? 0 : 1; },
    music(i) { if (i !== song || !playing) { song = i; pos = 0; } playing = true; }, stop() { playing = false; },
    apple: fx((t, i) => { const fr = [523, 587, 659, 784, 880, 1047][i % 6]; tone(fr, t, .28, .16, 'triangle'); tone(fr * 2, t + .05, .3, .07); }),
    star: fx(t => [784, 988, 1175, 1568, 1976].forEach((x, i) => tone(x, t + i * .07, .5, .12))),
    bump: fx(t => { tone(300, t, .3, .2, 'sine', 90); tone(620, t + .16, .13, .07, 'sawtooth', 420); tone(680, t + .33, .2, .07, 'sawtooth', 380); }),
    win: fx(t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((x, i) => { tone(x, t + i * .13, .6, .13, 'triangle'); tone(x * 2, t + i * .13, .6, .04); })),
  };
})();
