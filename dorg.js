/* Dorgið: veiðistaðir, fiskarnir, línan og flotið. game.js segir hvenær er veitt og hvað fiskurinn gefur. */
const DORG = {};
{
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, { clamp, lerp, box, cyl, mesh, merge } = W, T3 = THREE;
const ball = (r, n = 12) => new T3.SphereGeometry(r, n, Math.round(n * .7));

/* [nafn, þolfall, rétturinn, hvað hann gerir, litur, þyngd frá og til í kg, hvað hann togar fast, líkur við höfnina, líkur á öðrum stöðum] */
DORG.FISH = {
  thorskur: ['Þorskur', 'þorsk', 'Þorskvængir', 'Þú hoppar hátt og svífur niður', '#e9c46a', .8, 2.5, 1, 30, 34],
  ysa: ['Ýsa', 'ýsu', 'Plokkfiskur', 'Græna svæðið í kastinu er miklu stærra', '#f3e6c4', .5, 2.2, .75, 24, 22],
  ufsi: ['Ufsi', 'ufsa', 'Ufsabollur', 'Fjórhjólið er hraðara og pysjurnar heyra varla í því', '#8fb8c9', .5, 2.5, 1.05, 40, 18],
  karfi: ['Karfi', 'karfa', 'Steiktur karfi', 'Þú nærð pysjunum af lengra færi', '#f08a5d', .4, 1.6, .9, 8, 16],
  skotuselur: ['Skötuselur', 'skötusel', 'Grillaður skötuselur', 'Ljósið þitt lýsir miklu lengra', '#ffb25e', .9, 2.5, 1.2, 5, 20],
  luda: ['Lúða', 'lúðu', 'Lúðusúpa', 'Pysjurnar í kring koma sjálfar til þín', '#ffd3e0', 1, 2.5, 1.45, 1, 6] };
const FISH = DORG.FISH;

/* ---------- Fiskarnir: snúa hausnum í +x, um 1 eining á lengd ---------- */
const eye = (x, y, z, r = .045) => [[ball(r, 10), '#f6d96a', x, y, z], [ball(r * .62, 8), '#15181f', x + .008, y, z + (z > 0 ? 1 : -1) * r * .62]];
const tail = (x, c, h = .2) => [[ball(h, 9), c, x, h * .55, 0, 0, 0, .75, .42, 1.1, .12], [ball(h, 9), c, x, -h * .55, 0, 0, 0, -.75, .42, 1.1, .12]];
const round = (back, belly, fin, fat = 1) => [[ball(.3, 18), back, 0, 0, 0, 0, 0, 0, 1.65, .62 * fat, .5], [ball(.275, 18), belly, .03, -.045, 0, 0, 0, 0, 1.62, .58 * fat, .5], [ball(.2, 12), back, -.36, 0, 0, 0, 0, 0, 1.3, .42, .35],
  ...tail(-.62, fin), ...[[.12, .15], [-.1, .14], [-.3, .11]].map(([x, h]) => [ball(h, 8), fin, x, .17 * fat, 0, 0, 0, -.5, .62, .8, .12]), ...[-.08, -.3].map(x => [ball(.1, 8), fin, x, -.16 * fat, 0, 0, 0, .5, .7, .7, .12]), ...[-1, 1].map(s => [ball(.1, 8), fin, .17, -.03, s * .15, 0, s * .5, -.5, 1, .45, .2])];
const MODEL = {
  thorskur: () => [...round('#8d8a4e', '#efe6c8', '#7a7540'), ...Array.from({ length: 26 }, (_, i) => [ball(.022, 5), '#6a5f34', .32 - (i % 9) * .085, .07 + (i % 3) * .03, (i % 2 ? 1 : -1) * (.135 - (i % 3) * .018)]), ...[-1, 1].map(s => [box(.75, .014, .01), '#f7f0d6', -.02, .035, s * .152]), [cyl(.012, .006, .1, 5), '#efe6c8', .42, -.17, 0, 0, 0, .3], ...eye(.35, .06, .115), ...eye(.35, .06, -.115)],
  ysa: () => [...round('#7f8896', '#eef0ee', '#5e6675'), ...[-1, 1].flatMap(s => [[box(.8, .018, .01), '#23262e', -.04, .035, s * .153], [ball(.055, 9), '#23262e', .13, .035, s * .14, 0, 0, 0, 1, 1.1, .35]]), ...eye(.35, .05, .115, .055), ...eye(.35, .05, -.115, .055)],
  ufsi: () => [...round('#33443f', '#b9c4bd', '#26332f', .95), ...[-1, 1].map(s => [box(.82, .016, .01), '#e8ede6', -.03, .02, s * .152]), ...eye(.36, .05, .11), ...eye(.36, .05, -.11)],
  karfi: () => [...round('#d8452c', '#f6b89c', '#c23a25', 1.28), ...Array.from({ length: 9 }, (_, i) => [new T3.ConeGeometry(.016, .15 - i * .007, 5), '#e8705a', .2 - i * .055, .235 - i * .008, 0, 0, 0, .35]), ...[-1, 1].flatMap(s => [[ball(.05, 8), '#b8321f', .12, .06, s * .135, 0, 0, 0, 1.6, .7, .4], [ball(.045, 8), '#ef8a6c', -.12, .03, s * .14, 0, 0, 0, 1.8, .6, .4]]), [ball(.05, 8), '#c23a25', .46, -.05, 0, 0, 0, .4, 1.1, .6, 1], ...eye(.34, .075, .115, .068), ...eye(.34, .075, -.115, .068)],
  luda: () => [[ball(.42, 20), '#6b5b41', 0, .02, 0, 0, 0, 0, 1.5, .95, .16], [ball(.42, 20), '#f5f1e6', 0, .02, -.022, 0, 0, 0, 1.48, .93, .15], ...tail(-.7, '#5a4c35', .19), ...Array.from({ length: 15 }, (_, i) => [ball(.03 + (i % 3) * .012, 7), i % 2 ? '#8a7857' : '#52452f', -.4 + (i % 8) * .11, (i % 5 - 2) * .1, .055, 0, 0, 0, 1, 1, .25]),
    ...[-1, 1].map(s => [ball(.4, 16), '#5a4c35', -.06, .02 + s * .16, 0, 0, 0, s * -.12, 1.3, .72, .05]), ...eye(.46, .1, .07), ...eye(.5, -.02, .065), [box(.14, .014, .01), '#2c2418', .57, -.07, .035, 0, 0, .5]],
  skotuselur: () => [[ball(.36, 20), '#6f4f35', .16, 0, 0, 0, 0, 0, 1.05, .52, 1.2], [ball(.34, 16), '#e6d2ae', .16, -.05, 0, 0, 0, 0, 1.02, .46, 1.14], [ball(.22, 14), '#6f4f35', -.32, 0, 0, 0, 0, 0, 1.75, .5, .62], ...tail(-.72, '#54391f', .16),
    [ball(.27, 16), '#4a1f24', .3, .01, 0, 0, 0, 0, .95, .34, 1.12], ...Array.from({ length: 11 }, (_, i) => { const a = -1.15 + i * .23; return [new T3.ConeGeometry(.022, .09, 5), '#fffbe8', .28 + cos(a) * .27, .075, sin(a) * .31, i % 2 ? PI : 0]; }),
    [cyl(.008, .014, .42, 5), '#54391f', .26, .34, 0, 0, 0, -.45], [ball(.05, 9), '#ffd873', .36, .54, 0], ...[-1, 1].flatMap(s => [[ball(.16, 9), '#54391f', -.02, -.03, s * .42, 0, s * .5, 0, .8, .22, 1], [ball(.05, 8), '#8a6846', .1, .16, s * .24], ...eye(.18, .2, s * .17)])] };
const GEO = {}; let MAT;
DORG.fish = k => { MAT ||= mesh([[ball(.1), '#fff']]).material; const o = new T3.Mesh(GEO[k] ||= merge(MODEL[k]()), MAT); o.castShadow = true; return o; };

/* ---------- Veiðistaðir ---------- */
DORG.SPOTS = [['Höfnin', -82, -165, 1], ['Höfnin', 66, -124, 1], ['Höfnin', 30, -174, 1], ['Höfnin', -40, -262, 1], ['Eiðið', -104, -368], ['Vesturströndin', -600, 236], ['Klaufin', -236, 1400], ['Stórhöfði', -192, 1700], ['Nýja hraunið', 864, 120], ['Urðir', 600, -216]].map(([name, x, z, port]) => ({ name, x, z, port: !!port }));
const wet = (x, z, y) => W.ground(x, z) < -1.7 && !W.near(x, z).some(s => s.top > 0 && W.inside(s, x, z, .8)) && !(W.BOATS || []).some(b => hypot(b[0] - x, b[1] - z) < b[2]);
const stand = (x, z) => { const y = W.ground(x, z); return y > .7 && y < 5.5 && [[.9, 0], [-.9, 0], [0, .9], [0, -.9]].filter(([a, b]) => abs(W.ground(x + a, z + b) - y) < .9).length >= 3; };
const place = s => { let best = null; for (let i = -60; i <= 60; i += 2) for (let j = -60; j <= 60; j += 2) { const x = s.x + i, z = s.z + j, d = hypot(i, j); if (d > 60 || best && d > best.d + 6 || !stand(x, z) || s.port && abs(W.ground(x, z) - 3) > .1) continue;
    for (let a = 0; a < 6.28; a += .262) { const u = sin(a), v = cos(a); let e = 0; for (let t = .5; t < 6.5 && !e; t += .5) if (wet(x + u * t, z + v * t)) e = t; if (!e || !wet(x + u * (e + 1.8), z + v * (e + 1.8)) || !wet(x + u * (e + 4), z + v * (e + 4)) || !stand(x - u * 1.8, z - v * 1.8)) continue; const c = d + e * 3 + (W.STIGAR.some(q => hypot(q[0] - x, q[1] - z) < 7) ? 20 : 0); if (!best || c < best.c) best = { c, d, x, z, a, e }; } }
  if (!best) return false; const u = sin(best.a), v = cos(best.a); Object.assign(s, { x: best.x, z: best.z, a: best.a, y: W.ground(best.x, best.z), fx: best.x + u * (best.e + 2.4), fz: best.z + v * (best.e + 2.4) }); return true; };
let scene, float, line, rod, held, glow; const rings = [];
DORG.init = sc => { scene = sc; DORG.SPOTS = DORG.SPOTS.filter(place); const P = [];
  for (const s of DORG.SPOTS) { const x = s.x - cos(s.a) * 1.7 - sin(s.a) * .6, z = s.z + sin(s.a) * 1.7 - cos(s.a) * .6, y = W.ground(x, z), r = s.a; // skilti með fiski og fata
    P.push([cyl(.07, .09, 2.5, 7), '#8a6238', x, y + 1.2, z], [cyl(.62, .62, .09, 22), '#f7f3e6', x, y + 2.5, z, PI / 2, 0, -r], [cyl(.54, .54, .12, 22), '#2f7fb5', x, y + 2.5, z, PI / 2, 0, -r]);
    const c = cos(r), d = -sin(r); for (const e of [-1, 1]) { const ox = sin(r) * e * .08, oz = cos(r) * e * .08; P.push([ball(.27, 12), '#fff', x + c * .05 + ox, y + 2.5, z + d * .05 + oz, 0, r, 0, 1.05, .52, .12], [ball(.15, 10), '#fff', x - c * .3 + ox, y + 2.5, z - d * .3 + oz, 0, r, 0, .5, 1.15, .2], [ball(.035, 6), '#1d2126', x + c * .19 + ox * 1.5, y + 2.54, z + d * .19 + oz * 1.5]); }
    const bx = s.x + cos(s.a) * 1.5, bz = s.z - sin(s.a) * 1.5, by = W.ground(bx, bz); P.push([cyl(.32, .25, .5, 14), '#d8433a', bx, by + .25, bz], [cyl(.28, .28, .03, 14), '#7fc4dc', bx, by + .48, bz]);
    const g = new T3.Mesh(new T3.TorusGeometry(.8, .05, 5, 24), new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); g.rotation.x = PI / 2; g.position.set(s.fx, 0, s.fz); rings.push(g); scene.add(g); }
  scene.add(mesh(P));
  float = mesh([[ball(.17, 12), '#e8372c', 0, .06, 0], [ball(.172, 12), '#fff', 0, .02, 0, 0, 0, 0, 1, .7, 1], [cyl(.02, .02, .34, 5), '#1d2126', 0, .28, 0]], false); float.scale.setScalar(1.7); line = new T3.Mesh(new T3.CylinderGeometry(.014, .014, 1, 4), new T3.MeshBasicMaterial({ color: '#f4f4ee' }));
  rod = mesh([[cyl(.028, .055, 1.5, 7), '#a8703a', 0, .55, 0], [cyl(.06, .06, .34, 8), '#3b2a1e', 0, -.1, 0], [cyl(.1, .1, .09, 12), '#c9ced3', 0, .16, .08, 0, 0, PI / 2]], false); for (const o of [float, line, rod]) { o.visible = false; scene.add(o); } };

/* ---------- Veiðin sjálf: bíða, kippa, draga ---------- */
const st = DORG.st = { on: false, phase: '', t: 0 };
const say = DORG.say = {}; // game.js fyllir út: hljóð og skilaboð
const cast = () => { Object.assign(st, { phase: 'wait', t: 0, bite: 2.2 + Math.random() * 3.6, nib: .9 + Math.random(), dip: 0, tens: 0, prog: 0, snap: 0, fight: 0, hold: false, k: null }); if (held) { scene.remove(held); held = null; } say.sound('cast'); };
DORG.pick = port => { const i = port ? 8 : 9; let n = Object.values(FISH).reduce((a, f) => a + f[i], 0) * Math.random(); for (const k in FISH) if ((n -= FISH[k][i]) < 0) return k; return 'thorskur'; };
DORG.start = s => { st.on = true; st.spot = s; for (const o of [float, line, rod]) o.visible = true; cast(); };
DORG.stop = () => { st.on = false; st.phase = ''; for (const o of [float, line, rod]) if (o) o.visible = false; if (held) { scene.remove(held); held = null; } };
const lose = why => { st.phase = 'lost'; st.t = 0; st.why = why; say.sound('lost'); };
DORG.press = () => { if (st.phase === 'wait') { if (st.t > .5) lose('early'); } else if (st.phase === 'bite') { const k = st.k, f = FISH[k], r = Math.random(); st.kg = Math.round((f[5] + (f[6] - f[5]) * r * r) * 10) / 10; st.pull = f[7] * (1 + r * r * .25); st.phase = 'reel'; st.t = 0; st.prog = .08; st.tens = .25; st.next = 1.1 + Math.random(); st.hold = true; say.sound('hook'); } else if (st.phase === 'reel') st.hold = true; else if (st.phase === 'lost' && st.t > .5) cast(); else if (st.phase === 'got' && st.t > .7) cast(); };
DORG.release = () => { st.hold = false; };
/* Aðeins léttara á snertiskjá: lengri tími til að kippa og línan þolir meira */
const lett = () => document.body.classList.contains('touch') ? 1 : 0;
DORG.upd = dt => { st.t += dt; const L = lett();
  if (st.phase === 'wait') { st.dip = max(0, st.dip - dt * 3); st.nib -= dt; if (st.nib < 0 && st.bite - st.t > .8) { st.nib = 1 + Math.random() * 1.4; st.dip = .55; say.sound('nibble'); } if (st.t > st.bite) { st.phase = 'bite'; st.t = 0; st.k = DORG.pick(st.spot.port); say.sound('bite'); } }
  else if (st.phase === 'bite') { if (st.t > (st.k === 'luda' ? 1.15 : 1.4) + L * .4) lose('late'); }
  else if (st.phase === 'reel') { st.next -= dt; if (st.next < 0) { st.fight = .55 + Math.random() * .4; st.next = 1.6 + Math.random() * 1.6; say.sound('fight'); } st.fight = max(0, st.fight - dt);
    st.tens = clamp(st.tens + (st.hold ? (.3 + .16 * st.pull) * (st.fight ? 2.3 - L * .4 : 1) * (1 - L * .12) : -.95) * dt, 0, 1); st.prog = clamp(st.prog + (st.hold ? .27 / (st.pull * st.pull) : -.035) * (st.fight ? .35 : 1) * dt); st.snap = st.tens >= 1 ? st.snap + dt : 0;
    if (st.snap > .35 + L * .25) lose('snap'); else if (st.prog >= 1) { st.phase = 'got'; st.t = 0; held = DORG.fish(st.k); scene.add(held); say.got(st.k, st.kg); } } };
const UP = new T3.Vector3(0, 1, 0), A = new T3.Vector3(), B = new T3.Vector3(), D = new T3.Vector3();
DORG.draw = (kid, p, t, face) => { rings.forEach((g, i) => { const s = DORG.SPOTS[i], q = (t * .4 + i * .37) % 1; g.visible = hypot(s.x - p.x, s.z - p.z) < 70 && !(st.on && st.spot === s); g.position.y = .16; g.scale.setScalar(.5 + q * 1.5); g.material.opacity = (1 - q) * .75; });
  if (!st.on) return; const s = st.spot, u = sin(s.a), v = cos(s.a), sea = .1 + sin(t * 1.3) * .04, reel = st.phase === 'reel', got = st.phase === 'got';
  if (!kid.hetja) kid.box.position.set(.95, .16, -.1); const pump = reel && st.hold ? sin(t * 9) * .12 : 0, up = got ? -1.15 : reel ? -1.05 - st.tens * .35 + pump : -.95 + sin(t * 1.4) * .04; kid.aL.rotation.x = kid.aR.rotation.x = up; if (got) { kid.aL.rotation.z = -.35; kid.aR.rotation.z = .35; }
  const tilt = reel ? .75 - st.tens * .35 : st.phase === 'bite' ? 1.15 : .95; rod.visible = line.visible = float.visible = !got; rod.position.set(p.x + u * .5, p.y + 1.02, p.z + v * .5); rod.rotation.set(0, 0, 0); rod.quaternion.setFromUnitVectors(UP, D.set(u * sin(tilt), cos(tilt), v * sin(tilt)).normalize()); A.copy(D).multiplyScalar(1.3).add(rod.position);
  const dip = st.phase === 'bite' ? -.62 + sin(t * 26) * .08 : -st.dip * .3, k = reel ? st.prog : 0, w = reel ? sin(t * (st.fight ? 13 : 5)) * (st.fight ? .5 : .2) : 0; float.position.set(lerp(s.fx, s.x + u * 1.3, k * .75) + v * w, sea + .02 + dip, lerp(s.fz, s.z + v * 1.3, k * .75) - u * w); float.rotation.set(sin(t * 2) * .1, 0, reel ? .6 : sin(t * 1.7) * .12);
  B.copy(float.position); B.y += .7; const l = A.distanceTo(B); line.position.copy(A).add(B).multiplyScalar(.5); line.scale.y = l; line.quaternion.setFromUnitVectors(UP, D.copy(B).sub(A).normalize());
  if (got && held) { const f = FISH[st.k], z = clamp((st.kg - f[5]) / (f[6] - f[5])), big = (st.k === 'luda' ? 1.3 : 1) * (.62 + z * .33); held.scale.setScalar(big); const fu = sin(face), fv = cos(face), L = st.k === 'luda'; held.position.set(p.x + fu * (L ? .75 : .62), p.y + (L ? .95 : 1.02) * kid.size + abs(sin(t * 7)) * .06, p.z + fv * (L ? .75 : .62)); held.rotation.set(0, face, sin(t * 11) * .1); } };
}
