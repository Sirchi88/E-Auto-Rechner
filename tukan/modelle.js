// Alle 3D-Figuren. Jede Figur wird zu höchstens drei Netzen zusammengebacken, damit Handys flüssig bleiben.
const T = THREE;
const bend = { value: new T.Vector2(0, .0021) }; // x: Kurve, y: Krümmung nach unten
function bent(mat) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uB = bend;
    sh.vertexShader = 'uniform vec2 uB;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      vec4 bw = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        bw = instanceMatrix * bw;
      #endif
      bw = modelMatrix * bw;
      float bd = min(0., bw.z + 4.); bd *= bd;
      bw.x += uB.x * bd; bw.y -= uB.y * bd;
      vec4 mvPosition = viewMatrix * bw;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  return mat;
}
const MAT = {
  lit: bent(new T.MeshStandardMaterial({ vertexColors: true, roughness: .65 })),
  gloss: bent(new T.MeshStandardMaterial({ vertexColors: true, roughness: .28 })),
  glow: bent(new T.MeshBasicMaterial({ vertexColors: true })),
};
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const BUNT = ['#e4385f', '#57c4b8', '#ffc94d', '#8f6fd0'];
const LICHT = ['#ff5252', '#ffd84d', '#62e592', '#62bdff'];

const P = (geo, color, x = 0, y = 0, z = 0, parent, kind = 'lit') => {
  const k = new T.Mesh(geo); k.userData = { color, kind };
  k.position.set(x, y, z); parent && parent.add(k); return k;
};
const box = (w, h, d, r = 0, seg = 1) => r ? new T.RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new T.BoxGeometry(w, h, d);
const ball = (r, a = 10, b = 8) => new T.SphereGeometry(r, a, b);

function bake(g) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), by = {};
  g.traverse(o => {
    if (!o.isMesh || !o.userData.kind) return;
    let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    q.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    if (!q.attributes.color) {
      const c = new T.Color(o.userData.color), n = q.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
      q.setAttribute('color', new T.BufferAttribute(a, 3));
    }
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k);
    q.morphAttributes = {}; q.clearGroups();
    (by[o.userData.kind] ||= []).push(q);
  });
  const out = new T.Group();
  for (const k in by) {
    const geo = T.mergeGeometries(by[k]); geo.computeBoundingSphere(); geo.boundingSphere.radius += 14; // Reserve für die Biegung
    const m = new T.Mesh(geo, MAT[k]); m.castShadow = m.receiveShadow = k !== 'glow'; out.add(m);
  }
  return out;
}

function gable(w, h, d) {
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
const SNOW = '#fffafc', ICING = '#ffffff';

function fenster(g, x, y, z, ry = 0, s = .72) {
  const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q);
  P(box(s + .18, s + .24, .1), ICING, 0, 0, 0, q);
  P(box(s, s + .06, .1), '#ffdf70', 0, 0, .03, q, 'glow');
  P(box(.06, s, .05), ICING, 0, 0, .09, q); P(box(s, .06, .05), ICING, 0, 0, .09, q);
  for (const e of [-1, 1]) P(box(.26, s + .2, .09, .03), '#e4385f', e * (s / 2 + .26), 0, .02, q);
  P(box(s + .3, .13, .2, .05), SNOW, 0, -s / 2 - .12, .1, q);
}
function haus(teig, w = 4.2, d = 4.6) {
  const g = new T.Group(), h1 = 1.5, h2 = 1.7, rh = 1.75, top = h1 + h2;
  P(box(w * .94, h1, d * .94, .08), teig, 0, h1 / 2, 0, g);
  P(box(w, h2, d, .08), teig, 0, h1 + h2 / 2, 0, g);
  P(gable(w, rh, d - .02), teig, 0, top, 0, g);
  const L = Math.hypot(w / 2, rh) + .75, a = Math.atan2(rh, w / 2);
  for (const q of [-1, 1]) {
    const f = new T.Group(); f.position.set(0, top + rh + .06, 0); f.rotation.z = -q * a; g.add(f);
    P(box(L, .16, d + 1.5), '#7d4321', q * L / 2, 0, 0, f);
    P(box(L * .97, .34, d + 1.4, .17, 3), SNOW, q * L * .485, .22, 0, f);
    for (let k = 0; k < 6; k++) P(ball(.2, 8, 6), BUNT[k % 3], q * (k + .5) * L / 6, .36, d / 2 + .6, f);
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) P(ball(.17, 8, 6), BUNT[(k + j) % 4], q * (k + .8) * L / 3.4, .4, d / 2 - 1.2 - j * 2, f);
  }
  for (const x of [-w / 2, w / 2]) P(new T.CapsuleGeometry(.12, top - .1, 3, 8), ICING, x, top / 2, d / 2, g);
  const F = d / 2;
  for (const x of [-1.15, 0, 1.15]) fenster(g, x * w / 4.2, h1 + .98, F + .05);
  fenster(g, 0, top + .62, F + .02, 0, .55);
  for (const q of [-1, 1]) for (const z of [-1.2, 1.2]) fenster(g, q * (w / 2 + .05), h1 + .95, z, q * Math.PI / 2, .65);
  fenster(g, 1.05, .85, F * .94 + .03, 0, .6);
  P(box(.85, 1.15, .14, .06), '#e4385f', -.75, .58, F * .95, g);
  P(new T.TorusGeometry(.2, .07, 6, 14), '#2f9e62', -.75, .8, F * .95 + .1, g);
  P(box(w + .3, .12, .8), '#7d4321', 0, h1 + .05, F + .4, g);
  P(box(w + .3, .1, .1), ICING, 0, h1 + .55, F + .76, g);
  for (let i = 0; i <= 10; i++) P(box(.1, .5, .06), ICING, -w / 2 + i * w / 10, h1 + .3, F + .76, g);
  P(box(w + .3, .1, .16, .04), SNOW, 0, h1 + .63, F + .76, g);
  P(box(.5, 1.3, .5), '#c47a45', w * .27, top + rh * .8, -d * .2, g);
  P(box(.66, .22, .66, .09), SNOW, w * .27, top + rh * .8 + .7, -d * .2, g);
  for (let k = 0; k < 11; k++) { const t = k / 5 - 1; P(ball(.085, 8, 6), LICHT[k % 4], t * (w / 2 + .45), top + rh - Math.abs(t) * (rh + .36) - .16, F + .78, g, 'glow'); }
  return bake(g);
}
function kirche() {
  const g = new T.Group(), A = '#b87037', B = '#a9622f';
  P(box(3.4, 3.4, 6, .08), A, 0, 1.7, -3, g); P(gable(4, 2.2, 6.4), SNOW, 0, 3.4, -3, g);
  P(box(2.2, 7, 2.2, .08), B, 0, 3.5, .6, g);
  P(new T.ConeGeometry(1.75, 4.6, 4), '#e4385f', 0, 9.2, .6, g).rotation.y = Math.PI / 4;
  P(new T.ConeGeometry(1, 2.5, 4), SNOW, 0, 10.35, .6, g).rotation.y = Math.PI / 4;
  for (const [r, c, z] of [[.68, ICING, 1.72], [.56, '#27324a', 1.74]]) P(new T.CylinderGeometry(r, r, .1, 24), c, 0, 5.6, z, g).rotation.x = Math.PI / 2;
  P(box(.08, .42, .05), '#ffd257', 0, 5.76, 1.82, g); P(box(.34, .08, .05), '#ffd257', .13, 5.6, 1.82, g);
  for (const y of [2.6, 3.9]) P(box(.55, .85, .1), '#ffdf70', 0, y, 1.72, g, 'glow');
  P(box(.9, 1.5, .1), '#e4385f', 0, .75, 1.72, g);
  for (const x of [-1.1, 1.1]) P(new T.CapsuleGeometry(.12, 6.9, 3, 8), ICING, x, 3.5, 1.7, g);
  P(sternGeo(.5), '#ffc928', 0, 11.9, .6, g, 'glow');
  return bake(g);
}
function baum(h) {
  const g = new T.Group(), c = ['#62c28d', '#7fd6a4', '#a4e4bd'];
  P(new T.CylinderGeometry(.13, .17, h * .3, 8), '#fff', 0, h * .13, 0, g);
  for (let i = 0; i < 3; i++) {
    const R = h * (.36 - i * .085), y = h * (.38 + i * .22);
    P(ball(R, 18, 10), c[i], 0, y, 0, g).scale.y = .55;
    P(ball(R * .7, 14, 6), SNOW, 0, y + R * .22, 0, g).scale.y = .5;
    for (let j = 0; j < 7; j++) { const a = j * .9 + i; P(ball(.1, 7, 6), BUNT[j % 3], Math.cos(a) * R * .9, y + .06, Math.sin(a) * R * .9, g); }
  }
  return bake(g);
}
const waldBaum = () => { const g = new T.Group(); P(ball(1.3, 9, 6), '#6cc896', 0, 1.2, 0, g).scale.y = .75; P(ball(.95, 9, 6), '#a4e4bd', 0, 2.2, 0, g).scale.y = .8; P(ball(.55, 8, 5), SNOW, 0, 3, 0, g); return bake(g); };
function streifen(pts, r, n, laenge) { // Zuckerstange mit rot-weissen Streifen
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), geo = new T.TubeGeometry(c, n, r, 10).toNonIndexed(), uv = geo.attributes.uv, col = new Float32Array(uv.count * 3), A = new T.Color('#e4385f');
  for (let i = 0; i < uv.count; i += 3) { const u = (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3, on = Math.floor(u * laenge * 2) % 2; for (let j = 0; j < 3; j++) col.set(on ? [A.r, A.g, A.b] : [1, 1, 1], (i + j) * 3); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); return geo;
}
function stange(q) {
  const g = new T.Group();
  P(streifen([[0, 0, 0], [0, 1.4, 0], [0, 2.5, 0], [-.25 * q, 3.05, 0], [-.7 * q, 3.15, 0], [-1.05 * q, 2.8, 0]], .16, 54, 9), '', 0, 0, 0, g, 'gloss');
  P(box(.03, .3, .03), '#7d4321', -1.05 * q, 2.55, 0, g); P(ball(.26, 14, 10), '#ffdf70', -1.05 * q, 2.25, 0, g, 'glow'); P(ball(.2, 10, 6), SNOW, -1.05 * q, 2.44, 0, g).scale.y = .5;
  return bake(g);
}
function lichterkette() {
  const g = new T.Group(), c = new T.QuadraticBezierCurve3(new T.Vector3(-5.8, 9.2, 0), new T.Vector3(0, 7.4, 0), new T.Vector3(5.8, 9.2, 0));
  P(new T.TubeGeometry(c, 24, .03, 4), '#7d4321', 0, 0, 0, g);
  for (const x of [-5.8, 5.8]) P(new T.CylinderGeometry(.09, .12, 9.3, 8), '#7d4321', x, 4.65, 0, g);
  for (let i = 1; i < 16; i++) { const p = c.getPoint(i / 16); P(ball(.19, 8, 6), LICHT[i % 4], p.x, p.y - .13, 0, g, 'glow'); }
  return bake(g);
}
function sternGeo(R) {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? R * .52 : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: R * .22, bevelSize: R * .12, bevelThickness: R * .12, bevelSegments: 3 }); g.translate(0, 0, -R * .11); return g;
}
function stern() {
  const g = new T.Group(); P(sternGeo(.8), '#ffc928', 0, 0, 0, g, 'gloss');
  for (const z of [-.2, .2]) { for (const x of [-.18, .18]) P(ball(.075, 8, 8), '#5a2c12', x, .06, z, g); P(new T.TorusGeometry(.14, .035, 6, 12, Math.PI), '#5a2c12', 0, -.08, z, g).rotation.z = Math.PI; }
  return bake(g);
}
function apfel() {
  const g = new T.Group(), pts = [];
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; pts.push(new T.Vector2(Math.sin(a) * .52 * (1 + .08 * Math.cos(a)), -Math.cos(a) * .48 + (i > 10 ? -(i - 10) * .035 : 0))); }
  P(new T.LatheGeometry(pts, 20), '#f0222d', 0, 0, 0, g, 'gloss');
  P(new T.CylinderGeometry(.035, .05, .3, 6), '#6b4226', 0, .46, 0, g);
  const l = P(ball(.2), '#58b14a', .18, .54, 0, g); l.scale.set(1, .28, .55); l.rotation.z = .4; return bake(g);
}
function schneemann() {
  const g = new T.Group();
  [[.72, .6], [.52, 1.5], [.4, 2.2]].forEach(([r, y]) => P(ball(r, 18, 14), '#fff', 0, y, 0, g));
  P(new T.ConeGeometry(.09, .5, 8), '#f08a2c', 0, 2.2, .55, g).rotation.x = Math.PI / 2;
  for (const x of [-.15, .15]) P(ball(.06, 8, 6), '#222', x, 2.34, .35, g);
  for (const y of [1.35, 1.65]) P(ball(.06, 8, 6), '#222', 0, y, .5, g);
  P(new T.TorusGeometry(.39, .12, 8, 18), '#3f7fd0', 0, 1.88, 0, g).rotation.x = Math.PI / 2;
  P(new T.CylinderGeometry(.3, .3, .45, 14), '#27324a', 0, 2.75, 0, g); P(new T.CylinderGeometry(.5, .5, .07, 14), '#27324a', 0, 2.53, 0, g);
  for (const q of [-1, 1]) P(new T.CylinderGeometry(.04, .04, .9, 5), '#6b4226', q * .85, 1.75, 0, g).rotation.z = -q * 1.05;
  return bake(g);
}
function lebkuchenmann() {
  const g = new T.Group(), C = '#a9622f', cap = (r, l, x, y, rz) => { const a = P(new T.CapsuleGeometry(r, l, 4, 12), C, x, y, 0, g); a.rotation.z = rz; a.scale.z = .6; const b = P(new T.TorusGeometry(r * .98, .045, 5, 14), '#fff', x, y, 0, g); b.rotation.set(Math.PI / 2, 0, 0); b.scale.y = .64; return a; };
  cap(.24, .55, -.3, .45, -.12); cap(.24, .55, .3, .45, .12); cap(.2, .6, -.68, 1.42, -1.1); cap(.2, .6, .68, 1.42, 1.1);
  P(new T.CapsuleGeometry(.42, .5, 4, 16), C, 0, 1.2, 0, g).scale.z = .55;
  P(ball(.56, 18, 14), C, 0, 2.15, 0, g).scale.z = .55;
  for (const x of [-.19, .19]) P(ball(.08, 8, 6), '#fff', x, 2.25, .29, g);
  P(new T.TorusGeometry(.2, .045, 6, 14, Math.PI), '#fff', 0, 2.1, .3, g).rotation.z = Math.PI;
  [['#e4385f', 1.5], ['#57c4b8', 1.2], ['#ffc94d', .9]].forEach(([c, y]) => P(ball(.1, 8, 6), c, 0, y, .25, g)); return bake(g);
}
function schneekugel() { const g = new T.Group(); P(new T.IcosahedronGeometry(.85, 2), '#fff', 0, 0, 0, g); for (let i = 0; i < 9; i++) { const v = new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).setLength(.8); P(ball(.17, 7, 6), i % 2 ? '#dcecff' : '#cfe2fa', v.x, v.y, v.z, g); } return bake(g); }

function ziel() {
  const g = new T.Group();
  for (const q of [-1, 1]) { P(streifen([[q * 4.3, 0, 0], [q * 4.3, 3, 0], [q * 4.1, 5, 0], [q * 2.4, 6.3, 0], [0, 6.7, 0]], .34, 70, 12), '', 0, 0, 0, g, 'gloss'); P(ball(.7, 16, 10), SNOW, q * 4.3, .15, 0, g); }
  P(sternGeo(1.1), '#ffc928', 0, 7.2, 0, g, 'glow');
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; P(ball(.24), BUNT[i % 4], Math.cos(a) * 4, 2.8 + Math.sin(a) * 3.2, .35, g, 'gloss'); }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) P(box(.55, .03, .55), (i + j) % 2 ? '#e4385f' : '#fff', -3.03 + i * .55, .06, j * .55, g);
  return bake(g);
}

// Kleines E-Auto, eigene Form ohne Markenlogo
function auto() {
  const g = new T.Group(), body = new T.Group(), L = '#7fd6cd', S = '#1b2636';
  const ex = (f, w, b) => { const s = new T.Shape(); f(s); const e = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 14 }); e.translate(0, 0, -(w - 2 * b) / 2); e.rotateY(Math.PI / 2); return e; };
  P(ex(q => { q.moveTo(-1.75, .42); q.lineTo(1.7, .42); q.quadraticCurveTo(1.95, .45, 1.92, .7); q.quadraticCurveTo(1.85, .98, 1.1, 1.08); q.lineTo(-1.5, 1.16); q.quadraticCurveTo(-1.9, 1.14, -1.9, .85); q.quadraticCurveTo(-1.92, .45, -1.75, .42); }, 2.15, .16), L, 0, 0, 0, body, 'gloss');
  P(ex(q => { q.moveTo(-1.55, 1.1); q.quadraticCurveTo(-1, 1.78, -.1, 1.8); q.quadraticCurveTo(.6, 1.78, 1.15, 1.08); q.closePath(); }, 1.75, .12), S, 0, 0, 0, body, 'gloss');
  P(ex(q => { q.moveTo(-.95, 1.76); q.quadraticCurveTo(-.2, 2.06, .55, 1.74); q.quadraticCurveTo(-.2, 1.84, -.95, 1.76); }, 1.5, .06), L, 0, 0, 0, body, 'gloss');
  P(box(1.75, .1, .12, .04), '#ff2f45', 0, .98, 2, body, 'glow');
  for (const x of [-.86, .86]) { P(box(.36, .17, .14, .06), '#ff2f45', x, .95, 1.97, body, 'glow'); P(ball(.17, 12, 8), '#fff6c9', x * .85, .82, -1.98, body, 'glow').scale.set(1.4, .75, .5); P(box(.24, .17, .18, .06), L, x * 1.3, 1.25, -.62, body, 'gloss'); }
  P(new T.TorusGeometry(.42, .035, 6, 20, 2), '#1b2636', 0, .98, -2.06, body).rotation.z = Math.PI + .57;
  P(box(.62, .2, .05), '#fff', 0, .68, 2.06, body); P(box(1.7, .16, .12), '#27324a', 0, .42, 2, body);
  P(new T.TorusGeometry(.24, .08, 7, 16), '#2f9e62', 0, .62, -2.08, body); P(ball(.08, 8, 6), '#e4385f', 0, .4, -2.14, body);
  const b = bake(body); g.add(b);
  const w = new T.Group(); P(new T.CylinderGeometry(.43, .43, .34, 22), '#1f2430', 0, 0, 0, w).rotation.z = Math.PI / 2; P(new T.CylinderGeometry(.27, .27, .37, 16), '#fff', 0, 0, 0, w).rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; P(box(.39, .1, .22), '#e4385f', 0, Math.cos(a) * .15, Math.sin(a) * .15, w).rotation.x = -a + Math.PI / 2; }
  const wb = bake(w), wheels = [];
  for (const x of [-1.02, 1.02]) for (const z of [-1.15, 1.15]) { const k = wb.clone(); k.position.set(x, .43, z); g.add(k); wheels.push(k); }
  return { g, body: b, wheels };
}
function tukan() {
  const g = new T.Group(), K = '#1e2130', e = (x, y, z, a, b, c, col, p) => { const k = P(ball(1, 20, 14), col, x, y, z, p); k.scale.set(a, b, c); return k; };
  const B = new T.Group();
  e(0, .78, 0, .58, .74, .62, K, B).rotation.x = .12; e(0, .8, -.2, .44, .55, .5, '#fff6dd', B);
  P(box(.42, .75, .12, .05), K, 0, .2, .72, B).rotation.x = -.95; e(0, .3, .55, .26, .14, .2, '#e23d35', B);
  for (const q of [-1, 1]) for (const d of [-.06, .06]) P(new T.CapsuleGeometry(.07, .22, 3, 7), '#4d9fd6', q * .25 + d, .08, -.36, B).rotation.x = Math.PI / 2;
  P(new T.TorusGeometry(.4, .13, 10, 22), '#2f9e62', 0, 1.28, 0, B).rotation.x = Math.PI / 2;
  g.add(bake(B));
  const schal = new T.Group(); schal.position.set(.2, 1.27, .4); const sg = new T.Group(); P(box(.24, .1, .95, .04), '#2f9e62', 0, 0, .45, sg); P(box(.25, .11, .12, .03), '#fff', 0, 0, .72, sg); schal.add(bake(sg)); g.add(schal);
  const wings = [-1, 1].map(q => { const w = new T.Group(), i = new T.Group(); e(q * .06, -.42, 0, .15, .54, .4, '#2d3348', i); w.add(bake(i)); w.position.set(q * .5, 1.18, .1); g.add(w); return w; });
  const h = new T.Group();
  e(0, 0, 0, .47, .46, .46, K, h); e(0, -.13, -.12, .4, .36, .4, '#ffd34a', h);
  const bg = new T.SphereGeometry(1, 24, 30).toNonIndexed(), p = bg.attributes.position, col = [], C = new T.Color();
  for (let i = 0; i < p.count; i += 3) {
    const mz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, my = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, u = (1 - mz) / 2;
    C.set(u > .84 || u < .09 ? '#1e2130' : my < -.12 ? '#ffc63a' : u > .55 ? '#ff5a26' : '#ff9d1f'); for (let j = 0; j < 3; j++) col.push(C.r, C.g, C.b);
  }
  const bi = new T.SphereGeometry(1, 24, 30), warp = q => { const a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), u = (1 - a.getZ(i)) / 2, k = 1 - .45 * u; a.setXYZ(i, x * .2 * k, y * .3 * k - Math.pow(u, 2.2) * .36 + .05, -.28 - u * 1.35); } };
  warp(bi); bi.computeVertexNormals(); const sm = bi.toNonIndexed(); warp(bg); bg.setAttribute('normal', sm.attributes.normal); bg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); P(bg, '', 0, 0, 0, h, 'gloss');
  for (const q of [-1, 1]) { e(q * .37, .09, -.2, .11, .17, .17, '#38b0e8', h); e(q * .44, .1, -.22, .07, .115, .115, '#fff', h); e(q * .48, .1, -.24, .05, .08, .08, '#11131c', h); e(q * .525, .13, -.265, .018, .025, .025, '#fff', h); }
  P(new T.TorusGeometry(.38, .1, 10, 24), '#fff', 0, .34, .06, h).rotation.x = Math.PI / 2 - .12;
  const cv = new T.CatmullRomCurve3([[0, .3, .06], [0, .7, .12], [0, .88, .36], [0, .7, .66]].map(a => new T.Vector3(...a))), tg = new T.TubeGeometry(cv, 18, .38, 16), tp = tg.attributes.position;
  for (let i = 0; i <= 18; i++) { const c = cv.getPointAt(i / 18), k = 1 - .86 * i / 18; for (let j = 0; j <= 16; j++) { const o = i * 17 + j; tp.setXYZ(o, c.x + (tp.getX(o) - c.x) * k, c.y + (tp.getY(o) - c.y) * k, c.z + (tp.getZ(o) - c.z) * k); } }
  tg.computeVertexNormals(); P(tg, '#e2262f', 0, 0, 0, h); e(0, .66, .7, .14, .14, .14, '#fff', h);
  const head = bake(h); head.position.set(0, 1.62, -.02); g.add(head);
  return { g, head, wings, schal };
}
