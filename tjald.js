/* Tjaldið: Amma Bobba gefur það eftir söguna. Tjaldað er á grasi og sofið til klukkan 21.
   TJALD.byrja(x, z, a) setur það upp, TJALD.upd(dt) hreyfir það, TJALD.pakka() tekur það saman */
window.TJALD = {};
{
const T3 = THREE, { ball, spun, mesh, shade } = PERS.tools, { sin, cos, PI, min, max, abs, atan2, hypot } = Math;
const DUKUR = '#e0913a', KREM = '#f3e4c4', BOTN = '#7d5a3c', RUST = '#b9552c';
const L = 1.45, B = 1.12, H = 1.52; // hálf lengd, hálf breidd og hæð
/* Dúkhlið sem sígur aðeins á milli mænis og jarðar: net með n skrefum */
const flotur = (f, n, m, litur) => { const p = [], c = []; const col = new T3.Color(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (a, b) => f(a / n, b / m), A = q(i, j), Bb = q(i + 1, j), C = q(i + 1, j + 1), D = q(i, j + 1); p.push(...A, ...Bb, ...C, ...A, ...C, ...D); col.set(litur((i + .5) / n, (j + .5) / m)); for (let k = 0; k < 6; k++) c.push(col.r, col.g, col.b); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
const EFNI = () => TJALD.efni ||= new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide });
const likan = TJALD.likan = () => { const g = new T3.Group(), M = EFNI(), bae = (geo) => { const o = new T3.Mesh(geo, M); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const hlid = s => (u, v) => { const z = (u * 2 - 1) * L, sig = sin(v * PI) * .07 + sin(u * PI) * .06 * (1 - v); return [s * (v * B - sig * .55), H * (1 - v) - sin(u * PI) * .07 * (1 - v), z]; };
  for (const s of [-1, 1]) bae(flotur(hlid(s), 10, 8, (u, v) => v > .86 ? RUST : u < .07 || u > .93 ? KREM : shade(DUKUR, (s > 0 ? .03 : -.03) + (Math.floor(u * 5) % 2 ? .02 : -.02))));
  /* Bakhlið heil, framhlið með tveimur flipum sem eru dregnir frá */
  const gafl = (z, a, b) => (u, v) => { const x = (a + (b - a) * u) * v * B; return [x, H * (1 - v) - .01, z + sin(u * PI) * .03]; };
  bae(flotur(gafl(-L + .03, -1, 1), 6, 6, () => shade(DUKUR, -.06)));
  for (const s of [-1, 1]) bae(flotur((u, v) => { const x = s * (.30 + .70 * u) * v * B, o = (1 - u) * sin(v * PI * .9) * .22; return [x, H * (1 - v), L - .02 + o]; }, 6, 8, u => u < .2 ? KREM : shade(DUKUR, .02)));
  const N = [[new T3.BoxGeometry(B * 1.9, .04, L * 1.96), BOTN, 0, .02, 0], [new T3.BoxGeometry(.9, .10, L * 1.3), '#5f86a8', .25, .09, -.1], [ball(.2, 12), '#f4ecd8', .25, .17, -.75, 0, 0, 0, 1.3, .55, .8]];
  for (const z of [-1, 1]) { N.push([spun([[.028, 0], [.022, H + .16]], 8), '#8a6238', 0, 0, z * (L + .01)]); N.push([ball(.045, 10), RUST, 0, H + .17, z * (L + .01)]); }
  /* Stög og hælar */
  const stag = (a, b) => { const d = b.map((q, i) => q - a[i]), l = hypot(...d), m = a.map((q, i) => (q + b[i]) / 2); const ge = new T3.CylinderGeometry(.009, .009, l, 5); const q = new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0, 1, 0), new T3.Vector3(...d).normalize()); ge.applyQuaternion(q); return [ge, '#efe6d0', ...m]; };
  for (const z of [-1, 1]) { N.push(stag([0, H + .1, z * L], [z * .25, .03, z * (L + 1.0)]), [spun([[.022, 0], [.026, .16]], 6), '#6d4a2a', z * .25, -.02, z * (L + 1.0)]); for (const s of [-1, 1]) N.push(stag([s * B * .55, H * .45, z * L * .8], [s * (B + .55), .03, z * L * .9]), [spun([[.022, 0], [.026, .14]], 6), '#6d4a2a', s * (B + .55), -.02, z * L * .9]); }
  const o = mesh(N); o.castShadow = true; g.add(o); return g; };
FYRSTA.M.h_tjald = () => { const g = new T3.Group(), t = likan(); t.scale.setScalar(.30); t.position.y = -.02; t.rotation.y = .5; g.add(t); return g; };
/* st: 0 ekkert, 1 rís, 2 stendur, 3 fellur saman */
let G = null, o = null, lj = null, st = 0, t = 0; TJALD.st = () => st;
TJALD.init = g => { G = g; };
TJALD.byrja = (x, z, a) => { if (!o) { o = likan(); lj = new T3.PointLight('#ffb85c', 0, 6, 2); lj.position.set(0, .7, 0); G.scene.add(o); } o.position.set(x, W.ground(x, z) + .02, z); { const e = 1.1, f = (u, v) => W.terrain(x + sin(a) * u + cos(a) * v, z + cos(a) * u - sin(a) * v); o.rotation.set(0, a, 0, 'YXZ'); o.rotation.x = atan2(f(-e, 0) - f(e, 0), 2 * e); o.rotation.z = atan2(f(0, e) - f(0, -e), 2 * e); } o.visible = true; o.scale.setScalar(.001); st = 1; t = 0; G.tone(180, 320, .25, .08, 'triangle'); };
TJALD.pakka = () => { if (st) { st = 3; t = 0; } };
TJALD.burt = () => { st = 0; if (o) o.visible = false; };
TJALD.draw = dt => { if (!st) return; t += dt; if (st === 1) { const u = min(1, t / .7), k = 1 + sin(u * PI) * .12; o.scale.set(.9 * (u * .6 + .4) * k, max(.001, .9 * u * u * (3 - 2 * u) * k), .9 * (u * .6 + .4) * k); if (u >= 1) { st = 2; G.tone(260, 200, .12, .06, 'triangle'); } } else if (st === 3) { const u = min(1, max(0, t - 1.6) / .6); o.scale.set(.9 * (1 - u * .5), .9 * max(.001, 1 - u), .9 * (1 - u * .5)); if (u >= 1) TJALD.burt(); } };
/* Slétt gras fyrir framan hetjuna, eða rétt hjá */
TJALD.stadur = (x, z, a, gras) => { for (const d of [2.6, 3.4]) for (const s of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, PI]) { const X = x + sin(a + s) * d, Z = z + cos(a + s) * d; if (gras(X, Z) && [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([u, v]) => gras(X + u, Z + v))) return [X, Z, atan2(x - X, z - Z)]; } return null; };
}
