/* Tjaldurinn (fuglinn): svartur með hvítan maga, rauðan gogg og rauða fætur. Í myrkri líkist hann pysju,
   en þegar maður kemur nálægt flýgur hann strax burt. Kemur aldrei á kortið og aldrei nálægt fyrstu pysjunni */
window.TJALDUR = {};
{
const T3 = THREE, { ball, spun, mesh } = PERS.tools, { sin, cos, PI, min, max, abs, atan2, hypot, random } = Math;
const SV = '#1b1d24', HV = '#f4f1e8', RA = '#e2401f', FA = '#e0705a';
const fugl = () => { const g = new T3.Group(), haus = new T3.Group();
  g.add(mesh([[ball(.15, 16), SV, 0, .33, -.03, .12, 0, 0, .90, .86, 1.45], [ball(.142, 16), HV, 0, .285, -.02, .10, 0, 0, .90, .80, 1.38], [ball(.10, 12), SV, 0, .40, .13, -.5, 0, 0, .85, 1.1, .9], [ball(.07, 10), SV, 0, .335, -.27, .2, 0, 0, .8, .35, 1.5],
    ...[-1, 1].flatMap(s => [[spun([[.013, 0], [.013, .20]], 6), FA, s * .055, .01, 0], [ball(.03, 8), FA, s * .055, .012, .03, 0, 0, 0, .9, .3, 1.5]])]));
  haus.position.set(0, .50, .17); haus.add(mesh([[ball(.092, 16), SV, 0, .02, 0, 0, 0, 0, .92, .95, 1.05], [spun([[.022, 0], [.016, .10], [.004, .235]], 8), RA, 0, .005, .075, PI / 2 + .06, 0, 0], ...[-1, 1].flatMap(s => [[ball(.024, 8), RA, s * .068, .045, .045], [ball(.013, 8), '#0c0c0f', s * .082, .046, .052]])])); g.add(haus);
  const m = new T3.MeshLambertMaterial({ vertexColors: true, side: 2 }), ve = [-1, 1].map(s => { const q = new T3.BufferGeometry(), P = [], C = [], pus = (a, c) => { P.push(...a); C.push(...new T3.Color(c).toArray()); }; const v = [[0, 0, .11], [.30, 0, .07], [.58, 0, -.06], [.28, 0, -.10], [0, 0, -.13]]; for (const [a, b, c, l] of [[0, 1, 4, SV], [1, 3, 4, HV], [1, 2, 3, SV]]) for (const i of [a, b, c]) pus(v[i].map((n, k) => k ? n : n * s), l); q.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); q.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); q.computeVertexNormals(); const o = new T3.Mesh(q, m); o.position.set(s * .08, .39, 0); o.visible = false; g.add(o); return o; });
  g.scale.setScalar(.86); return { g, haus, ve }; };
TJALDUR.fugl = fugl;
let G = null, T = 4, kall = 0, clock = 0; const L = TJALDUR.L = [], NAER = 8;
TJALDUR.init = g => { G = g; };
const nytt = () => { const n = G.nott(), P = G.pl.p; let q = null; if (n) q = G.nalaegt(20, 62); else for (let i = 0, gras = random() < .5; i < 40 && !q; i++) { const a = random() * PI * 2, d = 26 + random() * 40, x = P.x + sin(a) * d, z = P.z + cos(a) * d, y = W.terrain(x, z); if (y > 1.1 && y < (gras ? 60 : 4.5) && G.free(x, z) && !W.akvegur(x, z, 1) && (gras ? !G.gras || G.gras(x, z) : [0, 1, 2, 3].some(k => W.terrain(x + sin(k * PI / 2) * 14, z + cos(k * PI / 2) * 14) < .2))) q = [x, z]; }
  if (!q || G.chicks.some(c => hypot(c.p.x - q[0], c.p.z - q[1]) < 9) || L.some(o => hypot(o.x - q[0], o.z - q[1]) < 14)) return; const y = W.ground(q[0], q[1], W.terrain(q[0], q[1]) + 1); if (hypot(q[0] - P.x, q[1] - P.z) < 44 && !MANNLIF.osynilegt(q[0], y, q[1])) return;
  const o = { ...fugl(), x: q[0], z: q[1], y, a: random() * 6.28, st: 'kyrr', t: random() * 3, f: random() * 9 }; G.scene.add(o.g); L.push(o); };
const burt = o => { G.scene.remove(o.g); L.splice(L.indexOf(o), 1); o.g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
TJALDUR.taema = () => { while (L.length) burt(L[0]); };
const upp = (o, P) => { o.st = 'flug'; o.t = 0; o.b = atan2(o.x - P.x, o.z - P.z) + (random() - .5) * .9; o.s = random() < .5 ? 1 : -1; o.ve.forEach(v => { v.visible = true; }); if (clock > kall) { kall = clock + 14; for (const t of [0, .15]) G.tone(1750, 1450, .07, .022, 'triangle', t); } if (G.me && !G.me.tjTip && G.mode === 'play') { G.me.tjTip = 1; G.toast('Þetta var tjaldur, ekki pysja!'); } };
TJALDUR.draw = dt => { clock += dt; if (!G.me || G.mode === 'maker') return void TJALDUR.taema(); const P = G.pl.p, leik = G.mode === 'play'; if (G.byrjandi()) { if (L.length) TJALDUR.taema(); return; }
  if (leik && (T -= dt) < 0) { T = 3 + random() * 3; if (L.length < (G.nott() ? 5 : 4)) nytt(); }
  for (const o of [...L]) { const d = hypot(o.x - P.x, o.z - P.z); o.t += dt; if (o.st === 'flug') { const u = o.t, h = min(1, .4 + u * 1.2) * 10.5, b = o.b + o.s * min(u, 7) * .13; o.x += sin(b) * h * dt; o.z += cos(b) * h * dt; o.y = max(o.y + (u < .7 ? 3.6 : 2.0) * dt, W.ground(o.x, o.z) + 1.2 * min(1, u)); if (u > 9 || d > 95) { burt(o); T = max(T, 4 + random() * 6); continue; } o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(-.12, b, -o.s * .22, 'YXZ'); o.haus.rotation.x = 0; o.haus.position.set(0, .44, .24); o.ve.forEach((v, i) => { v.rotation.z = (i ? 1 : -1) * (.15 + sin(clock * 21 + o.f) * .8); }); continue; }
    if (d > 88 || G.nott() !== (o.n ??= G.nott()) && d > 40) { burt(o); continue; } if (leik && d < NAER && abs(P.y - o.y) < 6) { upp(o, P); continue; }
    /* Vappar um, stoppar og goggar í grasið */
    if (o.st === 'kyrr') { if (o.t > 2.6) { o.t = 0; o.st = random() < .5 ? 'goggar' : 'labbar'; o.a += (random() - .5) * 2.4; } } else if (o.st === 'goggar') { if (o.t > 1.8) { o.t = 0; o.st = 'kyrr'; } } else { const X = o.x + sin(o.a) * dt * .75, Z = o.z + cos(o.a) * dt * .75; if (o.t > 1.7 || !G.free(X + sin(o.a) * .4, Z + cos(o.a) * .4)) { o.t = 0; o.st = 'kyrr'; } else { o.x = X; o.z = Z; o.y = W.ground(X, Z, o.y + 1); } }
    o.g.position.set(o.x, o.y + (o.st === 'labbar' ? abs(sin(o.t * 13)) * .02 : 0), o.z); o.g.rotation.y += atan2(sin(o.a - o.g.rotation.y), cos(o.a - o.g.rotation.y)) * min(1, dt * 6); const k = o.st === 'goggar' ? max(0, sin(o.t * 7)) : 0; o.haus.rotation.x = k * .9; o.haus.position.set(0, .50 - k * .20, .17 + k * .07); } };
}
