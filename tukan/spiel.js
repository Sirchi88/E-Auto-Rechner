(() => {
const $ = i => document.getElementById(i), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
// art: s Schneemann, k rollende Schneekugel, l Lebkuchenmann
const LEVEL = [
  { name: 'Apfelweg', sky: ['#f79ab4', '#ffe6de'], v: 9, len: 330, star: .3, art: '', gap: 0, lied: 0 },
  { name: 'Sternenweg', sky: ['#5cc3cc', '#e2f6ea'], v: 10, len: 390, star: .34, art: '', gap: 0, lied: 1 },
  { name: 'Schneemannweg', sky: ['#74aef0', '#e8f2ff'], v: 10, len: 420, star: .3, art: 's', gap: 4, lied: 0 },
  { name: 'Zuckerwald', sky: ['#ef7ea6', '#ffe3b5'], v: 11, len: 480, star: .32, art: 'sk', gap: 3, lied: 1 },
  { name: 'Abendrot', sky: ['#7a58b8', '#ffb491'], v: 11.5, len: 540, star: .24, art: 'sl', gap: 3, lied: 0, sun: ['#ffc09a', 1.7], hemi: ['#ffe2ee', '#c99ab8', 1.35] },
  { name: 'Heiligabend', sky: ['#141d5c', '#7a7fd0'], v: 12, len: 600, star: .28, art: 'skl', gap: 2, lied: 2, sun: ['#c3ceff', .8], hemi: ['#bcc4ff', '#8a7cc0', 1.35], nacht: 1 }];

let R;
try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch { $('load').textContent = 'Dieses Gerät kann leider keine 3D-Grafik anzeigen.'; return; }
document.body.prepend(R.domElement);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
let pr = Math.min(devicePixelRatio || 1, 2);
const S = new T.Scene(), cam = new T.PerspectiveCamera(46, 2, .1, 400);
S.fog = new T.Fog('#ffe6de', 38, 82);
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(); S.add(hemi, sun, sun.target);
sun.position.set(20, 34, 12); sun.target.position.set(0, 0, -12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .06;
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 26, bottom: -26, near: 5, far: 90 });

// ---------- Himmel, Boden, Berge ----------
const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const cx = cv.getContext('2d'), skyT = new T.CanvasTexture(cv); skyT.colorSpace = T.SRGBColorSpace; S.background = skyT;
const grund = (geo, c) => { const k = new T.Mesh(geo, bent(new T.MeshStandardMaterial({ color: c, roughness: .9 }))); k.receiveShadow = true; k.frustumCulled = false; S.add(k); return k; };
{ const g = new T.PlaneGeometry(170, 150, 68, 60); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)); p.setY(i, x > 5 ? Math.min(1, (x - 5) / 5) * .15 + Math.max(0, x - 15) * .24 : 0); } g.computeVertexNormals(); grund(g, SNOW).position.set(0, -.03, -35); }
grund(new T.PlaneGeometry(9, 150, 1, 75).rotateX(-Math.PI / 2), '#f0c796').position.set(0, .02, -35);
const bergMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, fog: false });
for (const [x, z, h, w] of [[-66, -128, 44, 34], [-30, -140, 54, 32], [12, -150, 66, 36], [50, -138, 48, 32], [88, -128, 42, 34], [-100, -125, 46, 34]]) {
  const prof = t => w * (1 - t) ** 1.25 + 3.2 * Math.sin(t * Math.PI);
  const mantel = (unten, dick, farbe) => { // unten: Funktion des Winkels, damit der Zuckerguss weich herunterläuft
    const g = new T.LatheGeometry(Array.from({ length: 15 }, (_, i) => new T.Vector2(1, i)), 72), p = g.attributes.position, c = new T.Color(farbe), col = [];
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), u = p.getY(i) / 14, t0 = unten(a), t = t0 + (1 - t0) * u, r = prof(t) + dick * Math.sin(Math.min(1, u * 5) * Math.PI / 2); p.setXYZ(i, Math.cos(a) * r, t * h + dick * .5, Math.sin(a) * r); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const k = new T.Mesh(g, bergMat); k.position.set(x, -14, z); S.add(k);
  };
  mantel(() => 0, 0, '#c98a5c'); mantel(a => .5 + .07 * Math.sin(a * 9 + x) + .03 * Math.sin(a * 5), 1.1, '#ffffff');
}
const mond = new T.Mesh(ball(5, 24, 16), new T.MeshBasicMaterial({ color: '#fff3cf', fog: false })); mond.position.set(-42, 48, -135); S.add(mond);

// ---------- Laufende Welt: Dinge wandern auf den Spieler zu und kommen hinten neu ----------
const hofMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,205,110,.5)'); g.addColorStop(.3, 'rgba(255,180,80,.16)'); g.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return bent(new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide })); })();
const VORN = 34, ROW = 8.5, LOOP = ROW * 14, welt = [];
const setz = (o, x, z, ry = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = ry; S.add(o); welt.push(o); return o; };
{
  const H = [haus('#a9622f'), haus('#b87037', 4.6), haus('#96532a', 3.9)], K = kirche(), B = [baum(2.7), baum(3.3), baum(4)], ST = [stange(-1), stange(1)].map((s, i) => { const h = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), hofMat); h.position.set(i ? -1.05 : 1.05, 2.25, .3); s.add(h); return s; }), LK = lichterkette();
  for (let i = 0; i < 14; i++) {
    const z = VORN - i * ROW;
    if (i === 8) { const k = setz(K, -10.5, z, .5); k.scale.setScalar(1.05); } else setz(H[i % 3].clone(), -9.8, z, Math.PI / 2 - .72);
    setz(H[(i + 1) % 3].clone(), 9.8, z - 4, .72 - Math.PI / 2);
    setz(B[i % 3].clone(), -6.5, z - 4.3, i); setz(B[(i + 1) % 3].clone(), 6.6, z, i * 2);
    setz(B[(i + 2) % 3].clone(), (i % 2 ? 14.6 : -14.6), z - 2, i, .1);
    if (i % 2) setz(H[i % 3].clone(), i % 4 === 1 ? 18.2 : -18.2, z, i % 4 === 1 ? -.9 : .9, .6).traverse(o => o.castShadow = false);
    setz(ST[0].clone(), -5.5, z - 2.4); setz(ST[1].clone(), 5.5, z - 6.4);
    if (i % 3 === 1) setz(LK.clone(), 0, z - 5.4);
  }
}
// Schneewall, Bonbons und Mittelstriche wiederholen sich alle 17 Einheiten
const band = [], wald = [];
{
  const g = new T.Group();
  for (let i = 0; i < 12; i++) for (const q of [-1, 1]) { const z = -i * 17 / 12; P(ball(.62, 12, 8), SNOW, q * 4.85, 0, z, g).scale.set(.8, .6 + rnd() * .22, 1.35); if (i % 2) P(ball(.2, 10, 8), BUNT[Math.floor(rnd() * 4)], q * 4.2, .1, z, g, 'gloss'); }
  for (let i = 0; i < 6; i++) for (const x of [-1.45, 1.45]) P(box(.14, .02, 1.3), '#fff', x, .04, -i * 17 / 6, g);
  const b = bake(g); for (let i = 0; i < 7; i++) { const k = b.clone(); S.add(k); band.push(k); }
  const w = waldBaum().children[0], n = 46, d = new T.Object3D();
  for (let j = 0; j < 2; j++) { const im = new T.InstancedMesh(w.geometry, w.material, n); seed = 99; for (let i = 0; i < n; i++) { const x = 21 + rnd() * 32; d.position.set(i % 2 ? x : -x, (x - 15) * .24, -rnd() * 68); d.scale.setScalar(.9 + rnd() * .9); d.rotation.y = rnd() * 6; d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.frustumCulled = false; S.add(im); wald.push(im); }
}

// Nur in der Nacht: warmes Licht ums Auto und Lichthöfe an den Laternen
const warm = new T.PointLight('#ffd9a0', 20, 34, 1.5); warm.position.set(0, 6, 3); S.add(warm);

// ---------- Schnee und Funken ----------
const punkt = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 14, 0, 7); x.fill(); return new T.CanvasTexture(c); })();
const NS = 320, sp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) sp.set([(rnd() - .5) * 40, rnd() * 16, 8 - rnd() * 42], i * 3);
const snowG = new T.BufferGeometry(); snowG.setAttribute('position', new T.BufferAttribute(sp, 3));
const flocken = new T.Points(snowG, new T.PointsMaterial({ color: '#fff', size: .17, map: punkt, transparent: true, depthWrite: false, opacity: .95 })); flocken.frustumCulled = false; S.add(flocken);
const NF = 90, funk = new T.InstancedMesh(ball(.13, 6, 5), new T.MeshBasicMaterial(), NF), fd = Array.from({ length: NF }, () => ({ t: 0 })), D = new T.Object3D(); funk.frustumCulled = false; let fi = 0;
for (let i = 0; i < NF; i++) funk.setColorAt(i, new T.Color('#fff')); S.add(funk);
function spruh(x, y, z, n, cols, kraft = 4) { for (let i = 0; i < n; i++) { const k = fi++ % NF, a = Math.random() * 6.28, r = Math.random() * kraft; fd[k] = { t: 1, x, y, z, vx: Math.cos(a) * r, vy: 2 + Math.random() * kraft, vz: Math.sin(a) * r }; funk.setColorAt(k, new T.Color(cols[i % cols.length])); } funk.instanceColor.needsUpdate = true; }

// ---------- Held ----------
const car = auto(), tuk = tukan(), held = new T.Group(); held.rotation.order = 'YXZ'; tuk.g.position.set(0, 1.86, .1); tuk.g.scale.setScalar(1.12); held.add(car.g, tuk.g); held.scale.setScalar(.76); S.add(held);
const VORLAGE = { a: apfel(), t: stern(), s: schneemann(), k: schneekugel(), l: lebkuchenmann(), z: ziel() };

// ---------- Zustand ----------
let state = 'menu', lv = 0, dist = 0, x = 0, vx = 0, v = 0, slow = 0, wob = 0, hop = 0, side = -1, head = 0, apples = 0, stars = 0, fin = 0, items = [], time = 0, kette = 0, camT = 1, impuls = 0, impDir = 0, weg = 0;
let best = {}; try { best = JSON.parse(localStorage.getItem('tukan-punkte')) || {}; } catch {}
const griff = new Map(), tasten = new Set();
const lenk = () => { const a = [...griff.values(), ...tasten]; return a.length ? a[a.length - 1] : 0; };

function farben(i) {
  const l = LEVEL[i], g = cx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, l.sky[0]); g.addColorStop(.55, l.sky[1]); cx.fillStyle = g; cx.fillRect(0, 0, 256, 512);
  if (l.nacht) { cx.fillStyle = '#fff'; for (let k = 0; k < 90; k++) { cx.globalAlpha = .3 + Math.random() * .7; cx.fillRect(Math.random() * 256, Math.random() * 230, 1, 1.4); } cx.globalAlpha = 1; }
  skyT.needsUpdate = true; S.fog.color.set(l.sky[1]); mond.visible = warm.visible = hofMat.visible = !!l.nacht;
  const [sc, si] = l.sun || ['#fff0dc', 1.8], [h1, h2, hi] = l.hemi || ['#fff6f9', '#efc3ba', 1.95]; sun.color.set(sc); sun.intensity = si; hemi.color.set(h1); hemi.groundColor.set(h2); hemi.intensity = hi;
  bergMat.color.set(l.sky[1]).lerp(new T.Color('#fff'), .35); flocken.material.opacity = l.nacht ? .8 : .95;
}
const BAHN = 2.7, RAND = 3.3; // Abstand der Spuren, äusserster Fahrweg
function strecke(i) { // Reihen von Äpfeln, Sternen und Hindernissen. Es bleibt immer mindestens eine ganze Spur frei.
  const l = LEVEL[i]; seed = 1000 + i * 77 + 1; for (const o of items) S.remove(o.m); items = [];
  const add = (art, X, s, extra) => { const m = VORLAGE[art].clone(); m.visible = false; S.add(m); items.push({ art, x: X, x0: X, s, m, ...extra }); };
  let spur = 0, n = 0;
  for (let s = 34; s < l.len - 18; n++) {
    let neu; do neu = Math.floor(rnd() * 3) - 1; while (neu === spur); if (Math.abs(neu - spur) > 1 && rnd() < .6) neu = 0; spur = neu; const X = spur * BAHN;
    if (l.gap && n % l.gap === l.gap - 1) {
      let h; do h = Math.floor(rnd() * 3) - 1; while (h === spur);
      const art = l.art[Math.floor(n / l.gap) % l.art.length];
      if (art === 'l') { const q = spur || (rnd() < .5 ? 1 : -1); add('l', -q * 1.9, s + 2, { lauf: rnd() * 6 }); add('a', q * BAHN, s + .5); add('a', q * BAHN, s + 6); }
      else { add(art, h * BAHN, s + 2); add('a', X, s + .5); add('a', X, s + 6); }
      s += 18;
    } else if (rnd() < l.star || n === 2) { add('a', X, s); add('t', X, s + 4); s += 13; }
    else if (rnd() < .35) { for (let k = 0; k < 5; k++) add('a', Math.sin(k / 4 * Math.PI) * -X || X, s + k * 3); s += 21; }
    else { for (let k = 0; k < 3; k++) add('a', X, s + k * 3); s += 15; }
  }
  add('z', 0, l.len);
}
const zeig = s => { state = s; $('fs').hidden = s === 'win'; for (const i of ['menu', 'win', 'pause']) $(i).hidden = i !== s; $('hud').hidden = $('pad').hidden = !(s === 'play' || s === 'pause' || s === 'fin'); $('pad').style.visibility = s === 'fin' ? 'hidden' : ''; if (s !== 'play') { griff.clear(); tasten.clear(); knopf(); } };
function menu() {
  strecke(lv); for (const o of items) S.remove(o.m); items = []; farben(lv); dist = 0; x = vx = 0; v = 0; zeig('menu'); TON.music(0);
  $('lvs').innerHTML = LEVEL.map((l, i) => `<button class="lv" data-i="${i}" aria-label="Level ${i + 1}: ${l.name}">${i + 1}${i in best ? '<svg viewBox="0 0 48 48"><use href="#star"/></svg>' : ''}</button>`).join('');
}
function start(i) {
  lv = i; farben(i); strecke(i); dist = 0; x = vx = 0; v = 0; apples = stars = slow = fin = hop = wob = 0; impuls = 0; side = -1; zahl(); $('fill').style.width = $('bird').style.left = 0;
  zeig('play'); TON.music(LEVEL[i].lied); const n = $('name'); n.textContent = LEVEL[i].name; n.className = ''; void n.offsetWidth; n.className = 'show';
}
function zahl(id) { $('na').textContent = apples; $('ns').textContent = stars; if (id) { const e = $(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }
function sieg() {
  const p = apples + stars * 5; best[lv] = Math.max(best[lv] || 0, p); try { localStorage.setItem('tukan-punkte', JSON.stringify(best)); } catch {}
  $('wa').textContent = apples; $('ws').textContent = stars; $('wp').textContent = p; zeig('win');
}

// ---------- Ein Zeitschritt ----------
function step(dt) {
  if (state === 'pause') return;
  time += dt; const l = LEVEL[lv];
  slow = Math.max(0, slow - dt); wob = Math.max(0, wob - dt); hop = Math.max(0, hop - dt); impuls = Math.max(0, impuls - dt); kette = Math.max(0, kette - dt);
  const ziel = state === 'play' ? l.v * (slow > 0 ? .4 : 1) : state === 'menu' ? 5 : fin < 1.3 && state === 'fin' ? 4 : 0;
  v += (ziel - v) * Math.min(1, dt * (state === 'play' ? 2.6 : 1.8));
  const d = state === 'play' ? lenk() || (impuls > 0 ? impDir : 0) : 0;
  vx += (d * 7 - vx) * Math.min(1, dt * 11); if (state === 'fin') vx = -x * 1.6;
  x += vx * dt; if (Math.abs(x) > RAND) { x = Math.sign(x) * RAND; vx = 0; }
  if (d) side = d;
  const ds = v * dt; dist += ds; weg += ds;
  for (const o of welt) { o.position.z += ds; if (o.position.z > VORN + 4) o.position.z -= LOOP; }
  const bz = weg % 17; band.forEach((k, i) => k.position.z = VORN - i * 17 + bz); const wz = weg % 68; wald.forEach((k, i) => k.position.z = 34 - i * 68 + wz);
  bend.value.x = Math.sin(weg * .011) * .0028;

  for (const o of items) {
    if (o.weg === 2) continue;
    let z = dist - o.s; if (o.art === 'k' && z > -45 && !o.weg) { o.s -= dt * 2.2; o.m.rotation.x += dt * 2.6; }
    o.m.visible = z > -80 && z < 9 || o.art === 'z' && z > -80 && z < 30; if (!o.m.visible) { if (z > 9 && o.art !== 'z') { S.remove(o.m); o.weg = 2; } continue; }
    if (o.art === 'l' && !o.weg) { o.x = o.x0 + Math.sin(time * 1.5 + o.lauf) * .55; o.m.rotation.z = Math.sin(time * 7) * .12; }
    let y = 0; if (o.art === 'a') { y = 1 + Math.sin(time * 3 + o.s) * .13; o.m.rotation.y = time * 1.6; } else if (o.art === 't') { y = 1.45 + Math.sin(time * 3) * .16; o.m.rotation.y = Math.sin(time * 2) * .6; } else if (o.art === 'k') y = .85;
    if (o.weg === 1) { o.t += dt; o.x += o.kx * dt; y += o.t * 7 - o.t * o.t * 11; o.m.rotation.z += o.kx * dt * .9; if (o.t > .9) { S.remove(o.m); o.weg = 2; } }
    else if (state === 'play' && z > -2.4 && z < 1.9) {
      const dx = Math.abs(o.x - x);
      if ((o.art === 'a' && dx < 1.45) || (o.art === 't' && dx < 1.65)) { // Einsammeln, bewusst grosszügig
        o.weg = 2; S.remove(o.m); hop = .38;
        if (o.art === 'a') { apples++; kette = kette > 0 ? kette : 0; TON.apple(apples); spruh(o.x, 1.2, z, 7, ['#ff5a66', '#58b14a', '#fff']); zahl('pa'); }
        else { stars++; TON.star(); spruh(o.x, 1.6, z, 18, ['#ffc928', '#fff2a8', '#fff'], 6); zahl('ps'); }
      } else if ('skl'.includes(o.art) && dx < 1.05 && z > -2 && z < 1) { // Anstossen: wackeln und weiter, niemand verliert
        o.weg = 1; o.t = 0; o.kx = (o.x >= x ? 1 : -1) * 5; slow = .9; wob = .9; TON.bump(); spruh(o.x, 1.2, z, 16, ['#fff', '#e8f2ff']);
      }
    }
    if (o.weg !== 2) { o.m.position.set(o.x, y, z); }
  }
  if (state === 'play') { const p = Math.min(1, dist / l.len) * 100; $('fill').style.width = $('bird').style.left = p + '%'; if (dist >= l.len) { zeig('fin'); fin = 0; TON.win(); } }
  if (state === 'fin' || state === 'win') { fin += dt; if (hop <= 0) hop = .42; if (Math.random() < dt * 5) spruh(x + (Math.random() - .5) * 5, 4.5, -1, 6, BUNT, 3); if (state === 'fin' && fin > 2.4) sieg(); }

  // Auto und Vogel bewegen
  held.position.set(x, .05 + Math.abs(Math.sin(weg * 1.7)) * .03, .4);
  held.rotation.y = -vx * .055 + Math.sin(wob * 22) * wob * .16; held.rotation.z = -vx * .012 + Math.sin(wob * 17) * wob * .09;
  for (const w of car.wheels) w.rotation.x -= ds / .43;
  const vorne = state !== 'play' && state !== 'pause', hz = vorne ? -.55 + Math.sin(time * 1.3) * .25 : side < 0 ? 1.95 : -1.95; head += (hz - head) * Math.min(1, dt * 7);
  tuk.head.rotation.set(Math.sin(time * 5) * .04, head, Math.sin(wob * 25) * wob * .3);
  const H = hop > 0 ? Math.sin(hop / .4 * Math.PI) : 0; tuk.g.position.y = 1.86 + Math.max(0, H) * .42; tuk.g.rotation.z = -vx * .03;
  const fl = (H > 0 ? Math.abs(Math.sin(time * 24)) * 1.15 : 0) + (wob > 0 ? Math.abs(Math.sin(time * 28)) * .8 : 0) + .1; tuk.wings[0].rotation.z = -fl; tuk.wings[1].rotation.z = fl;
  tuk.schal.rotation.x = .75 - Math.min(.6, v * .05) + Math.sin(time * 11) * .1; tuk.schal.rotation.y = Math.sin(time * 7) * .15;

  for (let i = 0; i < NS; i++) { sp[i * 3 + 1] -= dt * (1.1 + i % 5 * .25); sp[i * 3 + 2] += ds * .5; sp[i * 3] += Math.sin(time + i) * dt * .3; if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] += 16; if (sp[i * 3 + 2] > 9) sp[i * 3 + 2] -= 42; } snowG.attributes.position.needsUpdate = true;
  for (let i = 0; i < NF; i++) { const f = fd[i]; if (f.t > 0) { f.t -= dt * 1.1; f.vy -= 11 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt + ds * .5; D.position.set(f.x, f.y, f.z); D.scale.setScalar(Math.max(.001, f.t)); } else D.scale.setScalar(.0001); D.updateMatrix(); funk.setMatrixAt(i, D.matrix); } funk.instanceMatrix.needsUpdate = true;

  // Kamera: hinter dem Auto, im Menü und am Ziel von vorn
  camT += ((vorne ? 1 : 0) - camT) * Math.min(1, dt * (ruhig ? 30 : 2.4)); const q = camT * camT * (3 - 2 * camT), hoch = cam.aspect < 1;
  const ax = x * .35 - .3, ay = 7.3, az = 10.4, a = q * 2.8, r = 10.4 - q * 4;
  cam.position.set(ax * (1 - q) + Math.sin(a) * r * q + x * q, ay + (2.5 - ay) * q, az * (1 - q) + Math.cos(a) * r * q);
  // Seitlich versetzt, damit der Vogel neben Menü oder Karte steht
  look.set((x * .45 + .1) * (1 - q) + x * q, 1.5 + .2 * q, -5.5 * (1 - q)); cam.lookAt(look);
  if (q > .002) { const w = innerWidth, h = innerHeight, k = q * (state === 'menu' ? -.2 : .2); cam.setViewOffset(w, h, hoch ? 0 : k * w, hoch ? k * h : 0, w, h); } else if (cam.view?.enabled) cam.clearViewOffset();
}
const look = new T.Vector3();

// ---------- Bedienung: die ganze Bildschirmhälfte ist die Taste ----------
function knopf() { const d = lenk(); $('L').classList.toggle('on', d < 0); $('Rr').classList.toggle('on', d > 0); }
const pad = $('pad'), seite = e => e.clientX < innerWidth / 2 ? -1 : 1;
pad.addEventListener('pointerdown', e => { e.preventDefault(); TON.unlock(); try { pad.setPointerCapture(e.pointerId); } catch {} const d = seite(e); griff.delete(e.pointerId); griff.set(e.pointerId, d); impDir = d; impuls = .2; knopf(); });
pad.addEventListener('pointermove', e => { if (griff.has(e.pointerId) && griff.get(e.pointerId) !== seite(e)) { griff.set(e.pointerId, seite(e)); knopf(); } });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, e => { griff.delete(e.pointerId); knopf(); });
const key = e => ({ ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 })[e.key];
addEventListener('keydown', e => { const k = key(e); if (k && state === 'play') { e.preventDefault(); if (!e.repeat) { tasten.delete(k); tasten.add(k); impDir = k; impuls = .2; knopf(); } } else if (e.key === 'Escape' && state === 'play') zeig('pause'); });
addEventListener('keyup', e => { const k = key(e); if (k) { tasten.delete(k); knopf(); } });
for (const t of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(t, e => e.preventDefault(), { passive: false });
addEventListener('touchmove', e => e.preventDefault(), { passive: false });
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => TON.unlock(), { passive: true });

const vollAn = () => document.fullscreenElement || document.webkitFullscreenElement;
async function voll() { // muss direkt aus einem Tippen kommen; iPhones erlauben es Webseiten nicht
  if (vollAn()) return true;
  const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen;
  try { await f.call(e, { navigationUI: 'hide' }); } catch { return false; }
  try { await screen.orientation.lock('landscape'); } catch {}
  return true;
}
const handy = matchMedia('(pointer:coarse)').matches;
$('fs').onclick = async () => { if (vollAn()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (!await voll()) { $('fsn').hidden = false; setTimeout(() => $('fsn').hidden = true, 5000); } };
$('play').onclick = () => { if (handy) voll(); const i = LEVEL.findIndex((_, i) => !(i in best)); start(i < 0 ? 0 : i); };
$('lvs').onclick = e => { const b = e.target.closest('.lv'); if (b) { if (handy) voll(); start(+b.dataset.i); } };
$('next').onclick = () => lv + 1 < LEVEL.length ? start(lv + 1) : menu();
$('again').onclick = () => start(lv); $('home').onclick = $('home2').onclick = menu;
$('pz').onclick = () => { if (state === 'play') { TON.stop(); zeig('pause'); } }; $('res').onclick = () => { zeig('play'); TON.music(LEVEL[lv].lied); };
const lautSymbol = () => $('snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#5a2c12" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9z" fill="#5a2c12"/>${TON.muted ? '<path d="M16 9l6 6M22 9l-6 6"/>' : '<path d="M16 9q2.5 3 0 6M19 6q5 6 0 12"/>'}</svg>`;
$('snd').onclick = () => { TON.mute(!TON.muted); lautSymbol(); }; lautSymbol();
document.addEventListener('visibilitychange', () => { if (document.hidden) { TON.stop(); if (state === 'play') zeig('pause'); } else if (state !== 'pause') TON.music(state === 'menu' ? 0 : LEVEL[lv].lied); });

let egal = false; $('any').onclick = () => { egal = true; mass(); };
let quer = true;
function mass() {
  const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight; if (!w || !h) return; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h;
  cam.fov = Math.min(82, Math.max(46, 2 * Math.atan(Math.tan(.6) / cam.aspect) * 180 / Math.PI)); cam.updateProjectionMatrix();
  quer = egal || w > h || !matchMedia('(pointer:coarse)').matches; $('turn').hidden = quer;
}
// Beim Drehen melden manche Handys die neue Grösse verspätet, daher mehrfach nachmessen
for (const t of ['resize', 'orientationchange', 'fullscreenchange', 'webkitfullscreenchange']) addEventListener(t, () => { mass(); setTimeout(mass, 250); setTimeout(mass, 800); });
new ResizeObserver(() => mass()).observe(document.documentElement); mass();

// ---------- Schleife; wird bei langsamen Geräten stufenweise sparsamer ----------
let last = 0, sum = 0, cnt = 0;
function loop(t) {
  requestAnimationFrame(loop); const roh = (t - last) / 1000; last = t; if (!quer || TEST.stop) return;
  step(Math.min(.05, Math.max(0, roh))); R.render(S, cam);
  if (roh < .3) { sum += roh; if (++cnt === 90) { if (sum / cnt > .026) { if (pr > 1) { pr = Math.max(1, pr - .5); mass(); } else if (sun.castShadow) sun.castShadow = false; } sum = cnt = 0; } }
}
const TEST = window.TUKAN = { stop: false, step, start, LEVEL, bild: () => R.render(S, cam), info: () => R.info.render, get s() { return { state, lv, dist, x, apples, stars, slow, items }; } };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ lv }));
const los = d => { lv = LEVEL[d?.lv] ? d.lv : 0; $('load').hidden = true; menu(); step(.016); requestAnimationFrame(t => { last = t; loop(t); }); };
hot?.ready ? hot.ready(los) : los(hot?.data);
})();
