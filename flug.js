/* Flugið: pysjunni er sleppt fram af brúninni. Fyrst er miðað með vindinum, svo er flugið sýnt hægt eins og í bíó.
   game.js opnar og lokar, telur pysjurnar og sýnir takkana. */
const FLUG = {};
{
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, { clamp, lerp, ss, terrain } = W, T3 = THREE, V3 = T3.Vector3;
const FULL = 7.4, SHORT = 4.7, REACH = 1.1; // lengd myndanna í sekúndum og hversu langt til hliðar má miða
const st = FLUG.st = { phase: '' }, call = FLUG.call = {}; // call: hljóð og texti frá game.js
const at = st.at = new V3(), pos = st.pos = new V3(), before = new V3(), after = new V3(), tv = new V3();
let scene, bird, flock = [], hinar = [], fan, arrow, streaks, sector = 0; const gusts = [], lens = new V3();

const paint = (color, opacity) => new T3.MeshBasicMaterial({ color, transparent: true, opacity, side: T3.DoubleSide, depthWrite: false, depthTest: false, fog: false });
FLUG.init = s => { scene = s;
  bird = PERS.chick(); bird.g.rotation.order = 'YXZ';
  for (let i = 0; i < 5; i++) { const b = PERS.chick('lundi'); b.g.rotation.order = 'YXZ'; b.g.visible = false; scene.add(b.g); flock.push(b); }
  for (let i = 0; i < 5; i++) { const b = PERS.chick(); b.g.rotation.order = 'YXZ'; b.g.visible = false; scene.add(b.g); hinar.push(b); } // „Sleppa öllum“: hinar pysjurnar í kassanum
  fan = new T3.Mesh(new T3.RingGeometry(3, 7.2, 30, 1, -PI / 2 - .4, .8), paint('#7ed957', .62)); fan.frustumCulled = false; /* fjarlægðarsían í utlit.js og lettir.js sleppir þá græna svæðinu, annars birtist það ekki strax (Gísli 31.12.) */ fan.rotation.x = -PI / 2; fan.renderOrder = 8;
  const w = new T3.Group(); w.add(fan); fan.userData.turn = w;
  const q = new T3.Shape([[-.13, 3], [.13, 3], [.13, 5.5], [.55, 5.5], [0, 6.9], [-.55, 5.5], [-.13, 5.5]].map(([x, y]) => new T3.Vector2(x, y))), a = new T3.Mesh(new T3.ShapeGeometry(q), paint('#ff6b1a', .95)); a.frustumCulled = false; a.rotation.x = PI / 2; a.renderOrder = 9; arrow = new T3.Group(); arrow.add(a);
  streaks = new T3.InstancedMesh(new T3.BoxGeometry(.05, .03, 1), new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false, fog: false }), 34); streaks.frustumCulled = false;
  for (let i = 0; i < 34; i++) gusts.push({ f: Math.random() * 34 - 6, s: Math.random() * 26 - 13, y: .6 + Math.random() * 6, v: .8 + Math.random() * .5 });
  for (const o of [w, arrow, streaks, bird.g]) { o.visible = false; scene.add(o); } };

/* tol er helmingurinn af breidd græna svæðisins í radíönum */
FLUG.start = (spot, p, tol) => { at.copy(p); st.sea = atan2(spot.ox, spot.oz); st.a = st.phase ? st.a : st.sea; if (tol !== sector) { sector = tol; fan.geometry.dispose(); fan.geometry = new T3.RingGeometry(3, 7.2, 30, 1, -PI / 2 - tol, tol * 2); }
  st.phase = 'aim'; st.fj = 0; for (const b of hinar) b.g.visible = false; st.t = st.real = 0; st.tol = tol; st.turn = 0; st.p1 = Math.random() * 6; st.p2 = Math.random() * 6; const side = st.side = -(st.side || (Math.random() < .5 ? 1 : -1)); st.w0 = side * (.22 + Math.random() * (innerWidth < innerHeight ? .16 : .5)); /* í uppréttum síma þarf svæðið að vera inni á myndinni */ st.shot = ''; st.slow = 1; blow(); };
FLUG.stop = () => { st.phase = ''; for (const o of [fan.userData.turn, arrow, streaks, bird.g, ...flock.map(b => b.g), ...hinar.map(b => b.g)]) o.visible = false; };
const blow = () => { const t = st.real; st.wind = st.sea + clamp(st.w0 + .2 * sin(t * .5 + st.p1) + .07 * sin(t * 1.2 + st.p2), -REACH + .1, REACH - .1); st.gust = clamp(.5 + .46 * sin(t * 1.55 + st.p2) + .12 * sin(t * 3.7 + st.p1)); };
const off = () => st.a - st.wind;
FLUG.aim = d => { if (st.phase === 'aim') st.a = clamp(st.a + d, st.sea - REACH, st.sea + REACH); };
FLUG.ok = () => abs(off()) <= st.tol;

/* Kastið: gæðin ráðast af stefnunni (á miðju græna svæðisins er best) og vindhviðunni. Ein stjarna er auðveld, tvær þurfa gott kast,
   þrjár eru sjaldgæfar: nánast á miðjunni og í sterkustu hviðunni (Gísli 28.12.) */
FLUG.throw = long => { const good = FLUG.ok(), mid = good ? 1 - abs(off()) / st.tol : 0, q = good ? .5 * mid + .5 * st.gust : 0; Object.assign(st, { phase: 'fly', t: 0, good, q, stars: good ? mid > .86 && st.gust > .86 ? 3 : q > .56 ? 2 : 1 : 0, shot: '', said: 0, slow: 1, wa: st.wind });
  const H = at.y; st.metres = good ? Math.round(110 + 640 * q ** 1.3 + H * 6) : 0; st.long = good && long(st.metres); st.end = good ? st.long ? FULL : SHORT : 3.1;
  const sea = a => { let d = 2; while (d < 26 && terrain(at.x + sin(a) * d, at.z + cos(a) * d) > -.4) d += .5; return d; }; let d = sea(st.a); while (d > 17 && abs(st.a - st.sea) > .04) { st.a = lerp(st.a, st.sea, .15); d = sea(st.a); } st.shore = d; // aldrei kastað upp á land
  const up = 7 + st.stars * 4; st.k = good ? [[0, .8, H + 1.4], [.55, 3, H + 4.3], [1.25, max(6.5, d * .62), H + 1.9], [2, max(11, d + 2), 1.7 + H * .06], [2.7, max(18, d + 9), 2.1 + H * .12], [3.8, d + 25, 8 + H * .3], [5.2, d + 46, up + 2 + H * .3], [7.4, d + 84, up + 8 + H * .3], [9, d + 114, up + 10 + H * .3]]
    : [[0, .8, H + 1.4], [.5, 2.6, H + 3], [1.1, max(5, d * .55), H * .75 + 1.4], [1.75, d + 2.5, .1], [2.4, d + 2, .1], [3.6, d + .5, .1]];
  /* Myndavélin fer þeim megin sem sjórinn er opinn */
  path(good ? 2.45 : 1.6, tv); const land = q => { let h = 0; for (let i = 1; i < 9; i++) h += max(0, terrain(tv.x + cos(st.a) * q * i + sin(st.a) * i * .8, tv.z - sin(st.a) * q * i + cos(st.a) * i * .8)); return h; }; if (land(st.side) > land(-st.side) + .5) st.side = -st.side;
  call.sound('kast'); return good; };
/* Allar í einu (Gísli 28.12. 22:59): fyrsta er alltaf kastað, svo mega hinar fljúga saman hver á eftir annarri. Engin met og engar stjörnur, þær koma bara úr köstum */
FLUG.allar = n => { st.a = st.wind; FLUG.throw(() => false); st.fj = n - 1; st.stars = 0; st.end = 5.6; return true; };
FLUG.skip = () => { if (st.phase === 'fly' && st.real > .5 && st.t < st.end - .1) { st.t = st.end - .1; } else if (st.phase === 'done' && st.t > .4) st.t = 9; };
const path = (t, out) => { const k = st.k; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], z = k[max(0, i - 1)], c = k[min(k.length - 1, i + 2)], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  const cur = j => { const m0 = (b[j] - z[j]) / (b[0] - z[0] || h) * h, m1 = (c[j] - a[j]) / (c[0] - a[0]) * h; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1; };
  const f = cur(1), y = cur(2), bend = st.good ? (st.wa - st.a) * ss(12, 90, f) : 0, x = at.x + sin(st.a + bend) * f, w = at.z + cos(st.a + bend) * f; return out.set(x, max(y, terrain(x, w) + .8, st.good ? 1.1 : W.wave(x, w, st.real) - .3), w); };

FLUG.upd = dt => { if (!st.phase) return; st.real += dt; if (st.phase === 'aim') { blow(); FLUG.aim(-st.turn * 1.35 * dt); return; }
  if (st.phase === 'done') { st.t += dt; if (st.t > (st.good ? 1.5 : .5)) { st.phase = 'next'; } return; } if (st.phase !== 'fly') return;
  const t = st.t, want = !st.good ? t > .3 && t < 1 ? .6 : 1 : t > .22 && t < .95 ? st.long ? .34 : .6 : t > 1.75 && t < 2.65 ? st.long ? .4 : .7 : t < 3 ? .9 : 1.05; st.slow = lerp(st.slow, want, min(1, dt * 8)); st.t += dt * st.slow;
  if (st.said < 1 && t > 1.2) { st.said = 1; call.sound(st.good ? 'dyfa' : 'fall'); } if (st.said < 2 && t > (st.good ? 2.05 : 1.7)) { st.said = 2; call.sound(st.good ? 'vindur' : 'plask', pos); } if (st.said < 3 && t > 3.4 && st.good) { st.said = 3; if (st.stars === 3) call.sound('hopur'); }
  if (st.t >= st.end) { st.phase = 'done'; st.t = 0; st.stop = st.end; call.sound('lok'); } };
const filmT = () => st.phase === 'fly' ? st.t : st.stop + st.t * .8;
FLUG.metresNow = () => st.phase === 'fly' ? Math.round(st.metres * ss(1.2, st.end, st.t)) : st.metres;

/* ---------- Teikning ---------- */
const M = new T3.Matrix4(), Q = new T3.Quaternion(), S = new V3(), UP = new V3(0, 1, 0);
const wings = (b, k) => { b.l.rotation.z = -k; b.r.rotation.z = k; }, big = (b, s) => { b.l.scale.setScalar(s); b.r.scale.setScalar(s); };
FLUG.draw = (kid, clock, dt) => { if (!st.phase) return; const aim = st.phase === 'aim', film = !aim; const turn = fan.userData.turn; turn.visible = arrow.visible = aim; streaks.visible = bird.g.visible = true;
  /* Vindurinn sést: strikin eru löng og hröð í hviðum */
  const c = film ? pos : at, wx = sin(st.wind), wz = cos(st.wind), v = 5 + 20 * st.gust, slow = film ? st.slow : 1; Q.setFromAxisAngle(UP, st.wind); streaks.material.opacity = .18 + .5 * st.gust;
  gusts.forEach((g, i) => { g.f += v * g.v * dt * slow; if (g.f > 30) { g.f = -8 - Math.random() * 6; g.s = Math.random() * 26 - 13; g.y = .6 + Math.random() * 6; } const x = c.x + wx * g.f + wz * g.s, z = c.z + wz * g.f - wx * g.s; tv.set(x, max(c.y - (film ? 3 : 0) + g.y, terrain(x, z) + .4, .5) + sin(clock * 2 + i) * .15, z); const near = ss(5, 11, hypot(tv.x - lens.x, tv.y - lens.y, tv.z - lens.z)); M.compose(tv, Q, S.set(near, near, (.5 + 3.4 * st.gust * g.v) * near)); streaks.setMatrixAt(i, M); }); streaks.instanceMatrix.needsUpdate = true;
  kid.box.visible = false;
  if (aim) { lens.set(at.x - sin(st.a) * 7, at.y + 6, at.z - cos(st.a) * 7); const w = turn, y = at.y + .3; w.position.set(at.x, y, at.z); w.rotation.y = st.wind; arrow.position.set(at.x, y + .05, at.z); arrow.rotation.y = st.a; fan.material.color.set(FLUG.ok() ? '#8dff5a' : '#7ed957'); fan.material.opacity = FLUG.ok() ? .8 : .5;
    kid.aL.rotation.set(-1.5, 0, .22); kid.aR.rotation.set(-1.5, 0, -.22); const s = kid.size; bird.g.position.set(at.x + sin(st.a) * .72 * s, at.y + .82 * s + sin(clock * 5) * .02, at.z + cos(st.a) * .72 * s); bird.g.rotation.set(0, st.a, 0); big(bird, 1); wings(bird, .25 + max(0, sin(clock * 3)) * st.gust * 1.1); bird.h.rotation.set(0, sin(clock * 1.7) * .5, 0); pos.copy(bird.g.position); return; }
  if (st.phase === 'next') return;
  const t = filmT(); path(max(0, t - .04), before); path(t + .04, after); path(t, pos); const dx = after.x - before.x, dz = after.z - before.z, l = hypot(dx, dz) || 1e-3, yaw = atan2(dx, dz), climb = Math.atan((after.y - before.y) / l), wet = !st.good && t > 1.75;
  /* Hendurnar á lofti eftir kastið */
  const u = clamp(t / .3), wave = t > 1 ? sin(clock * 10) * .25 : 0; kid.aL.rotation.set(lerp(-1.5, -2.9, u) + wave, 0, -.25 * u); kid.aR.rotation.set(lerp(-1.5, -2.9, u) - wave, 0, .25 * u);
  bird.g.position.copy(pos); const flat = st.good ? ss(.2, 1, t) : wet ? 0 : ss(.1, .5, t), clumsy = (1 - ss(1.7, 2.3, t)) * flat; bird.g.rotation.set(wet ? -.1 : flat * 1.05 - climb * .55 * flat, yaw + clumsy * sin(st.real * 9) * .35 + (wet ? PI : 0), clumsy * sin(st.real * 11) * .5 + (st.good ? sin(st.real * 1.4) * .16 * ss(3, 4, t) : 0)); bird.h.rotation.set(-flat * .75, wet ? sin(clock * 5) * .4 : 0, 0);
  const glide = st.good && t > 4.4 ? .5 + .5 * sin(st.real * 1.9) : 1; big(bird, wet ? 1 : 1 + .75 * flat); wings(bird, wet ? .5 + sin(clock * 16) * .4 : 1.45 + sin(st.real * (t > 1.1 && t < 2.2 ? 46 : 30)) * .8 * max(.12, glide));
  hinar.forEach((b, i) => { b.g.visible = i < st.fj && t > .1; if (!b.g.visible) return; const e = max(0, t - .26 * (i + 1)), s = (i % 2 ? 1 : -1) * (.7 + (i >> 1) * .55) * (.35 + ss(.2, 2.4, e) * 1.6); path(e, tv); const px = tv.x, py = tv.y, pz = tv.z; path(e + .08, tv); const kl = Math.atan((tv.y - py) / (hypot(tv.x - px, tv.z - pz) || 1e-3)), fl = ss(.2, 1, e); b.g.position.set(px + cos(yaw) * s, max(.9, py + sin(st.real * 1.9 + i * 2) * .22 * fl), pz - sin(yaw) * s); b.g.rotation.set(fl * 1.05 - kl * .55 * fl, yaw, sin(st.real * 1.5 + i) * .18); b.h.rotation.set(-fl * .75, 0, 0); big(b, 1 + .75 * fl); wings(b, 1.45 + sin(st.real * 31 + i * 1.7) * .75); });
  /* Þrjár stjörnur: lundahópur slæst í för */
  flock.forEach((b, i) => { b.g.visible = st.good && st.stars === 3 && t > 2.9; if (!b.g.visible) return; const e = ss(2.9, 4.5 + i * .25, t), s = (i % 2 ? 1 : -1) * (1.7 + (i >> 1) * 1.5), f = -.7 - (i >> 1) * 1.1 - (1 - e) * 12, x = pos.x + sin(yaw) * f + cos(yaw) * s, z = pos.z + cos(yaw) * f - sin(yaw) * s; b.g.position.set(x, max(.8, pos.y + (i % 3) * .35 - (1 - e) * 5 + sin(st.real * 1.7 + i * 2) * .25), z); b.g.rotation.set(1.05 - climb * .55, yaw, sin(st.real * 1.3 + i) * .15); b.h.rotation.set(-.75, 0, 0); big(b, 1.75); wings(b, 1.45 + sin(st.real * 26 + i * 1.9) * .75); }); };

/* ---------- Myndatakan ---------- */
const eye = new V3(), look = new V3(), wantEye = new V3(), wantLook = new V3();
FLUG.shoot = (cam, dt) => { const t = filmT(), a = st.a, fx = sin(a), fz = cos(a), side = st.side, sx = cos(a) * side, sz = -sin(a) * side, tall = cam.aspect < 1; let id, fov = 52, k = 8; const place = (o, f, s, y) => wantEye.set(o.x + fx * f + sx * s, o.y + y, o.z + fz * f + sz * s);
  if (!st.good) { id = 'plask'; const d = st.shore; wantEye.set(at.x + fx * (d * .6 + 3) + sx * (9 + at.y * .5), 1.6 + at.y * .35, at.z + fz * (d * .6 + 3) + sz * (9 + at.y * .5)); wantLook.copy(pos); fov = 50; }
  else if (t < 1.02) { id = 'kast'; place(at, 8.6, 4.8, 1.7); wantLook.copy(pos).lerp(tv.set(at.x, at.y + 1.6, at.z), .42); fov = 50; k = 5; }
  else if (t < 1.85) { id = 'fall'; place(pos, -4.4, .9, 3.2); wantLook.copy(pos); wantLook.x += fx * 2; wantLook.z += fz * 2; wantLook.y -= 1.2; fov = 66; k = 11; }
  else if (t < 2.95) { id = 'haf'; path(2.45, tv); wantEye.set(tv.x + fx * 4 + sx * 4.2, max(.85, tv.y - .9), tv.z + fz * 4 + sz * 4.2); wantLook.copy(pos); fov = 48; k = 14; }
  else if (t < 4.75 || !st.long) { id = 'svif'; const o = ss(2.95, 5, t); place(pos, lerp(5.4, 2.2, o), lerp(3.2, 6, o), .7 + o * .8); wantLook.copy(pos); wantLook.y += .2; fov = 50; k = 12; }
  else { id = 'burt'; path(5.05, tv); wantEye.set(tv.x - fx * 6 + sx * 2.5, tv.y - 1.6, tv.z - fz * 6 + sz * 2.5); wantLook.copy(pos); fov = lerp(56, 40, ss(4.75, 8, t)); k = 7; }
  if (tall) fov += 14; const cut = st.shot !== id; if (cut) k = 0; st.shot = id; const m = cut ? 1 : min(1, dt * k); eye.lerp(wantEye, m); look.lerp(wantLook, cut ? 1 : min(1, dt * 14)); eye.y = max(eye.y, terrain(eye.x, eye.z) + .7, .75); cam.position.copy(eye); cam.lookAt(look); lens.copy(eye); fov -= (1 - st.slow) * 6; if (abs(cam.fov - fov) > .05) { cam.fov = cut ? fov : lerp(cam.fov, fov, min(1, dt * 7)); cam.updateProjectionMatrix(); } };
}
