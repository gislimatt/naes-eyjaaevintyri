/* Fótboltinn á Hásteinsvelli: bolti sem má rekja og sparka í, markvörður og vítakeppni.
   Hnit við markið: u eftir marklínunni, v upp og d út á völlinn. game.js opnar, lokar og sýnir takkana. */
const BOLTI = {};
{
const { sin, cos, abs, min, max, hypot, atan2, PI, random } = Math, { clamp, lerp, ss } = W, T3 = THREE, V3 = T3.Vector3;
const [PX, PZ, PR] = W.PITCHES[0], K = .62, X = 20.5 * K, Z = 13 * K, HALF = 3.6 * K, TOP = 3.4 * K, R = .26, SPOT = 8 * K; // stærðirnar úr world.js
const cr = cos(PR), sr = sin(PR), toWorld = (x, z) => [PX + x * cr + z * sr, PZ - x * sr + z * cr], toPitch = (x, z) => [(x - PX) * cr - (z - PZ) * sr, (x - PX) * sr + (z - PZ) * cr];
const st = BOLTI.st = { phase: '' }, call = BOLTI.call = {}; let Y = 0, ball, keeper, ring, glove, ringT;
const b = BOLTI.b = { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, wait: 0 }, npc = { z: 0 }, q1 = new T3.Quaternion(), ax = new V3(), tv = new V3();
BOLTI.at = { x: PX, z: PZ };

/* Boltinn: hvítur með dökkum blettum, gylltur eftir þrjá sigra */
const paintBall = (o, gold) => { const g = o.geometry, p = g.attributes.position, c = new Float32Array(p.count * 3), ico = new T3.IcosahedronGeometry(1, 0).attributes.position, col = new T3.Color(), m = new V3(), d = new V3(); for (let i = 0; i < p.count; i += 3) { m.set(0, 0, 0); for (let j = 0; j < 3; j++) m.add(tv.fromBufferAttribute(p, i + j)); m.normalize(); let k = 0; for (let j = 0; j < ico.count; j++) k = max(k, d.fromBufferAttribute(ico, j).normalize().dot(m)); col.set(k > .945 ? gold ? '#a86f10' : '#23262f' : gold ? '#ffd23f' : '#fbfaf4'); for (let j = 0; j < 3; j++) col.toArray(c, (i + j) * 3); } g.setAttribute('color', new T3.BufferAttribute(c, 3)); };
BOLTI.ball = gold => { const o = new T3.Mesh(new T3.IcosahedronGeometry(R, 3), new T3.MeshLambertMaterial({ vertexColors: true })); paintBall(o, gold); o.castShadow = true; return o; };
BOLTI.gold = g => { if (ball.userData.gold !== g) { ball.userData.gold = g; paintBall(ball, g); } };
BOLTI.init = (scene, kid) => { Y = W.ground(PX, PZ); ball = BOLTI.ball(false); ball.userData.gold = false; scene.add(ball); keeper = kid; keeper.g.rotation.order = 'YXZ'; keeper.box.visible = false; scene.add(keeper.g);
  const flat = (geo, color) => { const o = new T3.Mesh(geo, new T3.MeshBasicMaterial({ color, transparent: true, opacity: .95, depthTest: false, depthWrite: false, side: T3.DoubleSide, fog: false })); o.renderOrder = 9; o.visible = false; o.rotation.y = PR + PI / 2; scene.add(o); return o; };
  ring = flat(new T3.RingGeometry(.26, .37, 28), '#ff6b1a'); ringT = flat(new T3.RingGeometry(.42, .52, 28), '#ffffff'); glove = flat(new T3.CircleGeometry(.4, 24), '#7ed957'); glove.material.opacity = .55; };

const goalAt = (u, v, d, out) => { const [x, z] = toWorld(X - d, u); return out.set(x, Y + v, z); };
BOLTI.near = p => { const [x, z] = toPitch(p.x, p.z); return abs(x) < X + 6 && abs(z) < Z + 6; };
BOLTI.canKick = p => { const [x, z] = toPitch(p.x, p.z); return !b.wait && abs(p.y - Y) < 1.5 && hypot(b.x - x, b.z - z) < 1.7 && b.y < 1.4; };
BOLTI.byKeeper = p => { const [x, z] = toPitch(p.x, p.z); return hypot(X - .5 - x, npc.z - z) < 2.8; };
BOLTI.kick = (p, a) => { const [x, z] = toWorld(0, 0), [dx, dz] = toPitch(x + sin(a), z + cos(a)); b.vx = dx * 15; b.vz = dz * 15; b.vy = 4.6; b.y = max(b.y, R + .05); call.sound('spark'); };
const home = () => Object.assign(b, { x: 0, y: 2.5, z: 0, vx: 0, vy: 0, vz: 0, wait: 0 });

/* Frjáls leikur: boltinn rúllar, skoppar og fer í netið */
BOLTI.play = (dt, p, a, speed, ride) => { const [x, z] = toPitch(p.x, p.z); if (hypot(x, z) > 70) return;
  if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) { home(); return; } }
  b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < R) { b.y = R; if (b.vy < -2.5) { call.sound('skopp', min(1, -b.vy / 12)); b.vy *= -.55; } else b.vy = 0; } const f = b.y < R + .05 ? 1.15 : .12; b.vx -= b.vx * f * dt; b.vz -= b.vz * f * dt;
  const dx = b.x - x, dz = b.z - z, d = hypot(dx, dz) || 1e-3, r = ride ? 1.6 : .85; if (!b.wait && d < r && b.y < 1.3 && abs(p.y - Y) < 1.5) { const nx = dx / d, nz = dz / d, [ox, oz] = toWorld(0, 0), [fx, fz] = toPitch(ox + sin(a), oz + cos(a)), v = max(1.5, speed * (ride ? 1.5 : 1.22)); b.x = x + nx * r; b.z = z + nz * r; b.vx = lerp(nx, fx, .6) * v; b.vz = lerp(nz, fz, .6) * v; if (ride) b.vy = 3; }
  /* Markvörðurinn eltir boltann */
  const want = b.x > 0 && !b.wait ? clamp(b.z, -HALF + .5, HALF - .5) : sin(performance.now() / 1400) * .5, step = clamp(want - npc.z, -1.6 * dt, 1.6 * dt); npc.v = lerp(npc.v || 0, step / dt, .15); npc.z += step; if (!b.wait && abs(b.x - (X - .55)) < .5 && abs(b.z - npc.z) < .5 && b.y < 1.75 && b.vx > 0) { b.vx *= -.5; b.vz += (b.z - npc.z) * 5; call.sound('varid'); }
  /* Mark eða línan */
  const s = b.x > 0 ? 1 : -1; if (!b.wait && abs(b.x) > X + R) { if (abs(b.z) < HALF - .1 && b.y < TOP) { b.wait = 2.2; call.goal(b, s); } }
  if (b.wait) { b.x = clamp(b.x, -X - 1.05, X + 1.05); b.z = clamp(b.z, -HALF + .25, HALF - .25); b.vx *= .9; b.vz *= .9; } else { if (abs(b.x) > X + 2.2) { b.x = (X + 2.2) * s; b.vx *= -.5; } if (abs(b.z) > Z + .55) { b.z = (Z + .55) * Math.sign(b.z); b.vz *= -.5; } } };
BOLTI.ballWorld = o => { const [x, z] = toWorld(b.x, b.z); return o.set(x, Y + b.y, z); };

/* ---------- Vítakeppnin: fimm víti á lið og svo bráðabani ---------- */
BOLTI.start = wins => { Object.assign(st, { phase: 'midun', me: [], you: [], mine: true, u: 0, v: 1, pow: 0, hold: false, t: 0, real: 0, wins, slow: 1, ax: 0, ay: 0, lean: 0, ku: 0, kv: 0, msg: '' }); setUp(); };
BOLTI.stop = () => { st.phase = ''; ring.visible = ringT.visible = glove.visible = false; home(); b.y = R; };
const setUp = () => { st.phase = st.mine ? 'midun' : 'bid'; st.t = 0; st.pow = 0; st.hold = false; st.res = ''; st.slow = 1; st.lean = st.ku = st.kv = 0; if (st.mine) { st.u = 0; st.v = 1; } else { st.u = 0; st.v = .9; st.tu = (random() < .5 ? -1 : 1) * (.45 + random() * 1.4); st.tv = .3 + random() * 1.35; } st.bu = 0; st.bv = R; st.bd = SPOT; call.sound(st.mine ? 'flauta' : ''); };
BOLTI.point = ray => { if (!st.phase) return; const n = tv.set(cr, 0, -sr), c = goalAt(0, 0, 0, new V3()), k = (n.dot(c) - n.dot(ray.origin)) / n.dot(ray.direction); if (!(k > 0)) return; const w = ray.origin.clone().addScaledVector(ray.direction, k), [, z] = toPitch(w.x, w.z); st.wu = z; st.wv = w.y - Y; st.pointed = 1; };
BOLTI.press = () => { if (st.phase === 'midun' && st.t > .25) st.hold = true; }; BOLTI.release = () => { if (st.phase === 'midun' && st.hold) shoot(); };
const shoot = () => { const p = st.pow; st.hold = false; st.phase = 'skot'; st.t = 0; st.T = .88 - .42 * p; const wild = max(0, p - .86) * 3.2; st.tu = st.u + (random() - .5) * wild * 1.6; st.tv = max(R, st.v + wild * random() * 2.6); const s = min(3.05, 2.25 + st.wins * .1), knows = random() < min(.78, .42 + st.wins * .06), go = knows ? st.tu : (random() < .5 ? -1 : 1) * (.7 + random()); st.go = clamp(go, -HALF + .2, HALF - .2); st.goV = knows ? min(1.7, st.tv) : .3 + random() * 1.2; st.ks = s; call.sound('spark'); };
const inside = (u, v) => abs(u) < HALF - .1 && v < TOP - .1, onPost = (u, v) => !inside(u, v) && abs(u) < HALF + .22 && v < TOP + .22;
const settle = res => { st.phase = 'eftir'; st.t = 0; st.res = res; const mark = res === 'mark'; (st.mine ? st.me : st.you).push(mark); call.result(res, st.mine, st.mine && mark && abs(st.tu) > 1.5 && st.tv > 1.35); };
const score = a => a.filter(Boolean).length; BOLTI.score = () => [score(st.me), score(st.you)];
const over = () => { const [a, c] = BOLTI.score(), m = st.me.length, y = st.you.length; if (m <= 5 && y <= 5) return a > c + (5 - y) || c > a + (5 - m) || m === 5 && y === 5 && a !== c; return m === y && a !== c; };
BOLTI.upd = dt => { if (!st.phase) return; st.real += dt; dt *= st.slow; st.t += dt;
  if (st.pointed && (st.phase === 'midun' || !st.mine)) { const k = st.mine ? 9 : 4.2, du = clamp(st.wu, -HALF - .3, HALF + .3) - st.u, dv = clamp(st.wv, .25, TOP + .25) - st.v, l = hypot(du, dv), m = min(l, k * dt); if (l > .01) { st.u += du / l * m; st.v += dv / l * m; } }
  if (st.ax || st.ay) { st.pointed = 0; const k = st.mine ? 2.6 : 5.2; st.u = clamp(st.u + st.ax * k * dt, -HALF - .3, HALF + .3); st.v = clamp(st.v + st.ay * k * dt, .25, TOP + .25); }
  if (st.phase === 'midun') { if (st.hold) { st.pow = min(1, st.pow + dt * .95); if (st.pow >= 1) shoot(); } }
  else if (st.phase === 'bid') { st.lean = ss(.5, 1.1, st.t); if (st.t > 1.25) { st.phase = 'skot'; st.t = 0; st.T = max(.62, 1 - st.wins * .045 - st.you.length * .015); call.sound('spark'); } }
  else if (st.phase === 'skot') { const u = clamp(st.t / st.T); st.bu = lerp(0, st.tu, u); st.bd = SPOT * (1 - u); st.bv = lerp(R, st.tv, u) + sin(u * PI) * (st.mine ? .55 * (1.1 - st.pow) : .4);
    if (st.mine) { const r = max(0, st.t - .1); st.ku = clamp(st.go, -st.ks * r, st.ks * r); st.kv = min(st.goV, r * 4.5); st.slow = lerp(st.slow, u > .45 ? .45 : 1, .12); }
    if (u >= 1) { const hu = st.mine ? st.ku : st.u, hv = st.mine ? st.kv : st.v, near = hypot(st.tu - hu, (st.tv - hv) * .8) < (st.mine ? .55 : .5); settle(near && (inside(st.tu, st.tv) || onPost(st.tu, st.tv)) ? 'varid' : inside(st.tu, st.tv) ? 'mark' : onPost(st.tu, st.tv) ? 'stong' : 'framhja'); } }
  else if (st.phase === 'eftir') { st.slow = lerp(st.slow, st.t < .35 ? .4 : 1, .1); const t = st.t; if (st.res === 'mark') { st.bd = max(-1, -t * 5); st.bv = max(R, st.tv - 9 * t * t); } else if (st.res === 'framhja') { st.bd = -t * 11; st.bv = max(R, st.tv + 1.2 * t - 4 * t * t); st.bu = st.tu * (1 + t * .6); } else { st.bd = min(7, t * 5); st.bu = st.tu + Math.sign(st.tu) * t * 2.4; st.bv = max(R, st.tv + 1.6 * t - 9 * t * t); }
    if (t > 1.7) { st.mine = !st.mine; if (over()) { st.phase = 'buid'; const [a, c] = BOLTI.score(); call.sound('flauta'); call.done(a > c, a, c); } else setUp(); } } };

/* ---------- Teikning ---------- */
const stand = (k, u, d, turn, clock, run = 0) => { goalAt(u, 0, d, k.g.position); k.g.rotation.set(0, turn, 0); const w = sin(clock * 11) * run; k.lL.rotation.set(w, 0, 0); k.lR.rotation.set(-w, 0, 0); k.aL.rotation.set(-w - .1, 0, -.25); k.aR.rotation.set(w - .1, 0, .25); k.head.rotation.y = 0; PERS.live(k, clock, run * 6); };
/* Markvörður teygir sig í (u, v) */
const dive = (k, u, v, clock) => { const s = Math.sign(u) || 1, far = clamp((abs(u) - .35) / 1.2), roll = -s * far * (v < .9 ? 1.45 : 1.05), sz = k.size; stand(k, u - s * far * 1.0 * sz, .35, PR + PI * 1.5, clock); k.g.position.y += far * clamp(v - .5, 0, 1.2) * .75 + max(0, v - 1.5) * (1 - far) * .8; k.g.rotation.z = roll; k.aL.rotation.set(-2.7 + (1 - far) * (v < 1 ? 1.4 : .2), 0, -.2); k.aR.rotation.set(-2.7 + (1 - far) * (v < 1 ? 1.4 : .2), 0, .2); k.lL.rotation.x = -.3 * far; k.lR.rotation.x = .5 * far; };
const spin = (dx, dz, dt) => { const l = hypot(dx, dz); if (l > 1e-4) ball.quaternion.premultiply(q1.setFromAxisAngle(ax.set(dz / l, 0, -dx / l), l / R)); }, lastB = new V3();
BOLTI.draw = (kid, clock, dt, far) => { ball.visible = keeper.g.visible = far < 90 || !!st.phase; if (!ball.visible) return; keeper.box.visible = false;
  if (!st.phase) { BOLTI.ballWorld(ball.position); stand(keeper, npc.z, .55, PR + PI * 1.5, clock, min(1, abs(npc.v || 0) * .5)); keeper.aL.rotation.x = keeper.aR.rotation.x = -.7; }
  else { goalAt(st.bu, st.bv, st.bd, ball.position); kid.box.visible = false; const facing = PR + PI / 2, mine = st.mine === (st.phase !== 'buid'), shot = st.phase === 'skot' || st.phase === 'eftir', run = st.phase === 'skot' ? clamp(1 - st.t * 3) : 0, me = st.mine;
    const kicker = me ? kid : keeper, goalie = me ? keeper : kid; const back = me ? 1.15 - (st.hold ? st.pow * .3 : 0) : 1.9 - st.lean * 1.1; stand(kicker, -.35 - .75 * (shot ? run : clamp(back)), SPOT + (shot ? .35 : back), facing, clock, !me && st.phase === 'bid' && st.lean > 0 && st.lean < 1 ? 1 : 0); if (shot) { kicker.lR.rotation.x = -1.3 * run - .1; kicker.aL.rotation.x = -.9 * run; } if (!me && st.phase === 'bid') kicker.head.rotation.y = -clamp(st.tu / HALF, -1, 1) * .7 * sin(clamp(st.t / .9) * PI);
    if (me) { if (shot) dive(goalie, st.ku, st.kv, clock); else { stand(goalie, sin(clock * 1.8) * .35, .35, PR + PI * 1.5, clock); goalie.aL.rotation.set(-.9, 0, -.7); goalie.aR.rotation.set(-.9, 0, .7); goalie.g.position.y += abs(sin(clock * 5)) * .06; } } else dive(goalie, st.u, st.v, clock);
    if (st.phase === 'buid' || st.phase === 'eftir' && (st.res === 'mark') === me && st.t > .5) { const o = st.phase === 'buid' ? (BOLTI.score()[0] > BOLTI.score()[1] ? kid : keeper) : kid; o.g.position.y = Y + abs(sin(clock * 7)) * .35; o.g.rotation.z = 0; o.aL.rotation.set(-2.8, 0, -.3); o.aR.rotation.set(-2.8, 0, .3); }
    ring.visible = me && st.phase === 'midun'; if (ring.visible) { goalAt(st.u, st.v, .02, ring.position); ring.scale.setScalar(1 + sin(clock * 6) * .06); } glove.visible = !me && (st.phase === 'bid' || st.phase === 'skot'); if (glove.visible) goalAt(st.u, st.v, .1, glove.position);
    ringT.visible = !me && st.phase === 'skot'; if (ringT.visible) { goalAt(st.tu, st.tv, .06, ringT.position); ringT.scale.setScalar(1 + 1.8 * (1 - clamp(st.t / st.T))); } }
  spin(ball.position.x - lastB.x, ball.position.z - lastB.z, dt); lastB.copy(ball.position); };
const eye = new V3(), look = new V3();
BOLTI.shoot = (cam, dt) => { const tall = cam.aspect < 1, want = goalAt(tall ? 1.1 : 1.9, tall ? 3.3 : 2.9, SPOT + (tall ? 6.4 : 5.2), new V3()), to = goalAt(tall ? 0 : -.1, .9, 0, tv); if (st.phase === 'buid') { const a = st.real * .4; goalAt(sin(a) * 2.5, 1.9, SPOT + 5 + cos(a), want); } const k = st.real < .1 ? 1 : min(1, dt * 4); eye.lerp(want, k); look.lerp(to, k); if (st.phase === 'skot' || st.phase === 'eftir') look.lerp(ball.position, min(1, dt * 1.5)); cam.position.copy(eye); cam.lookAt(look); const fov = (tall ? 58 : 44) - (1 - st.slow) * 7; if (abs(cam.fov - fov) > .05) { cam.fov = lerp(cam.fov, fov, st.real < .1 ? 1 : min(1, dt * 6)); cam.updateProjectionMatrix(); } };
}
