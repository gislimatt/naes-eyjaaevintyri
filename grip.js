'use strict';
/* Hetjan stekkur á pysjuna, tekur hana mjúklega upp og setur hana í kassann á bakinu (ósk Gísla 31.12. 02:43: „ekki cut scene“, „bara smoothly“).
   Myndavélin er ósnert. Spilarinn fær stjórnina aftur eftir um 0,9 s, á meðan pysjan fer yfir öxlina. Laskaðar pysjur eru teknar upp rólega, án stökks. */
var GRIP = {};
{
const T3 = THREE, { sin, cos, PI, max, min, abs, hypot, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/* Mjúk lína í gegnum lykilstöður [[tími, gildi...]], án þess að stoppa við hverja og án þess að skjóta yfir */
const lina = (K, t, j) => { const n = K.length; if (t <= K[0][0]) return K[0][j]; if (t >= K[n - 1][0]) return K[n - 1][j]; let i = 0; while (t > K[i + 1][0]) i++; const h = i => K[i + 1][0] - K[i][0], d = i => (K[i + 1][j] - K[i][j]) / h(i), m = i => i <= 0 || i >= n - 1 || d(i - 1) * d(i) <= 0 ? 0 : 2 * d(i - 1) * d(i) / (d(i - 1) + d(i)), H = h(i), u = (t - K[i][0]) / H, a = u * u, b = a * u;
  return (2 * b - 3 * a + 1) * K[i][j] + (b - 2 * a + u) * H * m(i) + (3 * a - 2 * b) * K[i + 1][j] + (b - a) * H * m(i + 1); };
/* [tími, fremri mjöðm, fremra hné, aftari mjöðm, aftara hné, bolur fram] */
const STOKK = [[0, -.55, .8, -.45, .8, .3], [.13, -.95, 1.45, -.75, 1.35, .55], [.28, -1.25, .85, .50, .50, .80], [.44, -1.50, 1.50, .02, 1.42, 1.12], [.56, -1.50, 1.52, .02, 1.45, 1.16], [.74, -.80, 1.0, -.15, .85, .52], [.94, -.02, .06, 0, .06, -.05], [1.12, 0, .03, 0, .03, 0]],
  HNE = [[0, -.55, .8, -.45, .8, .3], [.13, -.95, 1.45, -.85, 1.40, .55], [.28, -.75, .85, .30, .60, .85], [.44, -.42, 1.85, -.30, 1.80, 1.05], [.56, -.45, 1.88, -.34, 1.84, 1.10], [.74, -.95, 1.35, -.45, 1.10, .55], [.94, -.02, .06, 0, .06, -.05], [1.12, 0, .03, 0, .03, 0]],
  ROLEGA = [[0, -.1, .15, -.05, .15, .08], [.20, -.75, .95, -.10, .75, .40], [.42, -1.42, 1.45, .02, 1.40, .98], [.60, -1.42, 1.45, .02, 1.40, 1.0], [.78, -.75, .95, -.12, .80, .46], [.96, -.02, .06, 0, .06, 0], [1.12, 0, .03, 0, .03, 0]];
/* Leið pysjunnar í hnitum bolsins: í lófunum, upp að bringu, yfir öxlina og ofan í kassann */
const LEID = [[.56, 0, .30, .44], [.76, .02, .27, .37], [.94, .07, .33, .34], [1.06, .22, .62, .24], [1.17, .22, .80, -.02], [1.30, .06, .60, -.22]];
const LAUS = .94, NIDUR = 1.30, LOK = 1.52, FJ = .66; // stjórnin laus, pysjan komin í kassann, hendurnar komnar niður, hve langt frá henni er lent
let G = null, A = null, talning = Math.random() * 6 | 0; const v1 = V(), v2 = V(), v3 = V(), q0 = new T3.Quaternion(), q1 = new T3.Quaternion(), e0 = new T3.Euler(), lidir = k => [k.lL, k.lR, k.knees[0], k.knees[1], k.bolur, k.aL, k.aR, k.elb[0], k.elb[1]];
GRIP.init = g => { G = g; }; GRIP.naest = n => { talning = n; }; Object.defineProperty(GRIP, 'virk', { get: () => !!A && !A.komin }); Object.defineProperty(GRIP, 'st', { get: () => A });
/* Hve langt má fara í átt að henni án þess að lenda á vegg, bíl eða fara fram af brún */
const leidin = (p, x, z) => { const D = hypot(x - p.x, z - p.z), n = max(1, Math.ceil(D / .15)); let y = p.y, ok = 0; for (let i = 1; i <= n; i++) { const X = lerp(p.x, x, i / n), Z = lerp(p.z, z, i / n), g = W.ground(X, Z, y + .5); if (abs(g - y) > .22 || W.near(X, Z).some(s => y < s.top - .8 && W.inside(s, X, Z, .36)) || G.likamar().some(l => { const d = hypot(X - l[0], Z - l[1]); return d < l[2] + .3 && d < hypot(p.x - l[0], p.z - l[1]); })) break; y = g; ok = i; } return ok / n; };
GRIP.byrja = (c, buid) => { const pl = G.pl, p = pl.p, k = pl.kid, dx = c.p.x - p.x, dz = c.p.z - p.z, d = hypot(dx, dz), a = d > .05 ? atan2(dx, dz) : pl.a, rol = !!c.lask, x = c.p.x - sin(a) * FJ, z = c.p.z - cos(a) * FJ, u = leidin(p, x, z); talning++;
  const L = hypot(x - p.x, z - p.z) * u, hl = talning % 2 ? 1 : -1; A = { c, buid, k, me: G.me, t: 0, a, rol, hl, K: rol ? ROLEGA : talning % 3 === 2 ? HNE : STOKK, hopp: rol ? 0 : .07 + min(.20, L * .075), x0: p.x, y0: p.y, z0: p.z, x1: lerp(p.x, x, u), z1: lerp(p.z, z, u), L, ganga: rol ? max(0, L - .25) / 2.6 : 0, hradi: rol ? .66 : 1, stada: null, f: V().copy(c.g.position), fa: c.g.rotation.y, fs: c.g.scale.x, komin: 0 };
  A.y1 = W.ground(A.x1, A.z1, p.y + .6); A.bil = hypot(c.p.x - A.x1, c.p.z - A.z1) - FJ; c.haldid = 1; c.state = 'fly'; if (k.hetja) A.stada = lidir(k).map(o => o.quaternion.clone()), A.nid = k.nidri || 0;
  pl.leid = { grip: 1 }; pl.vy = 0; if (!rol) G.tone(240, 470, .16, .05, 'triangle'); };
const klara = () => { const a = A; if (!a || a.komin) return; a.komin = 1; a.k.box.scale.setScalar(1); G.scene.remove(a.c.g); if (G.pl.leid && G.pl.leid.grip) G.pl.leid = null; if (a.me === G.me) a.buid(); };
/* Leikjaskrefið: færir hetjuna. Ef eitthvað annað opnast á meðan klárast gripið strax svo engin pysja týnist */
GRIP.upd = dt => { const a = A; if (!a) return; const pl = G.pl; if (G.mode !== 'play' || a.me !== G.me || a.k !== pl.kid) { klara(); A = null; return; }
  if (a.ganga > 0) { a.gt = (a.gt || 0) + dt; const u = min(1, a.gt / a.ganga); pl.p.x = lerp(a.x0, a.x1, u); pl.p.z = lerp(a.z0, a.z1, u); pl.p.y = W.ground(pl.p.x, pl.p.z, pl.p.y + .5); pl.on = true; pl.speed = 2.6; pl.a += atan2(sin(a.a - pl.a), cos(a.a - pl.a)) * min(1, dt * 9); if (u >= 1) { a.ganga = 0; a.x0 = a.x1; a.z0 = a.z1; a.y0 = pl.p.y; pl.speed = 0; if (a.k.hetja) { a.stada = lidir(a.k).map(o => o.quaternion.clone()); a.nid = a.k.nidri || 0; } } return; }
  const t0 = a.t, t = a.t += dt * a.hradi;
  if (t < LAUS) { const u = a.rol ? ss(0, .3, t) : ss(.07, .43, t); pl.p.set(lerp(a.x0, a.x1, u), lerp(a.y0, a.y1, u) + a.hopp * sin(PI * clamp((t - .13) / .29)) ** 1.2, lerp(a.z0, a.z1, u)); pl.on = true; pl.vy = pl.air = 0; pl.swim = false; pl.speed = 0; pl.a += atan2(sin(a.a - pl.a), cos(a.a - pl.a)) * min(1, dt * 13); }
  else if (pl.leid && pl.leid.grip) pl.leid = null;
  if (t0 < .44 && t >= .44) { G.peep(a.rol ? .05 : .08); if (!a.rol) { G.tone(150, 80, .07, .05); G.burst(a.x1 + sin(a.a) * .3, a.y1 + .06, a.z1 + cos(a.a) * .3, ['#cdbf9f', '#b9ad8f'], 4, 1.3); } }
  if (t0 < NIDUR && t >= NIDUR) klara(); if (t >= LOK) A = null; };
/* Eftir PERS.hreyfa: fætur og bolur. Fyrst út frá stöðunni sem hetjan var í, síðast yfir í það sem hún gerir næst */
GRIP.stelling = k => { const a = A; if (!a || a.k !== k || !a.stada || a.ganga > 0) return; const t = a.t; if (t >= LAUS + .12) return; const inn = ss(0, a.rol ? .2 : .12, t), ut = 1 - ss(LAUS - .1, LAUS + .12, t), J = lidir(k), F = a.hl > 0 ? [1, 2, 3, 4] : [3, 4, 1, 2], v = F.map(j => lina(a.K, t, j)), b = lina(a.K, t, 5);
  const set = (i, x, y, z) => { q1.setFromEuler(e0.set(x, y, z)); const o = J[i]; if (t < .5) o.quaternion.copy(a.stada[i]).slerp(q1, inn); else o.quaternion.slerp(q1, ut); };
  const dj = (m, n) => max(.435 * cos(m) + .085, .435 * cos(m) + .49 * cos(m + n)); k.nidri = t < .5 ? lerp(a.nid, .925 - max(dj(v[0], v[1]), dj(v[2], v[3])), inn) : lerp(k.nidri, .925 - max(dj(v[0], v[1]), dj(v[2], v[3])), ut);
  set(0, v[0], 0, -.09); set(1, v[2], 0, .09); set(2, v[1], 0, 0); set(3, v[3], 0, 0); set(4, b, a.hl * .10 * sin(PI * clamp(t / .9)), 0); k.bolur.position.y = .98; k.head.rotation.x = -b * .48; };
/* Allra síðast: hendurnar og pysjan sjálf */
GRIP.hendur = (k, dt) => { const a = A; if (!a || a.k !== k || !a.stada) return; const t = a.ganga > 0 ? 0 : a.t, c = a.c, J = lidir(k); k.merki = [k.aL, k.aR, k.lL, k.lR].map(o => o.rotation.x); k.g.updateMatrixWorld(true);
  const s = k.g.scale.x, tak = ss(.42, .66, t), hv = -a.hl, m = v1.set(hv * lina(LEID, t, 1), lina(LEID, t, 2), lina(LEID, t, 3)); k.bolur.localToWorld(m);
  if (!a.komin) { /* kassinn birtist mjúklega á bakinu ef hann var ekki þar */ if (!k.box.visible) { const b = ss(.5, .95, t); k.box.visible = b > .02; k.box.scale.setScalar(max(.02, b)); } /* pysjan */ const g = c.g, bak = ss(1.0, NIDUR, t), sk = a.fs * lerp(lerp(1, .74, ss(.5, .9, t)), .42 * s / a.fs, bak), hr = 1 - .28 * ss(.55, .9, t); a.f0 ||= a.f.clone();
    g.position.set(lerp(a.f0.x, m.x, tak), lerp(a.f0.y, m.y - .20 * sk, tak) + max(0, a.bil) * .35 * sin(PI * tak), lerp(a.f0.z, m.z, tak)); g.scale.setScalar(sk); const ya = a.a + hv * .75; g.rotation.set(0, a.fa + atan2(sin(ya - a.fa), cos(ya - a.fa)) * ss(.42, .8, t), a.rol ? 0 : sin(t * 21) * .07 * ss(.4, .55, t) * (1 - bak)); g.visible = true;
    const fl = a.rol ? .06 : ss(.36, .5, t) * (1 - ss(.86, 1.12, t)) * (.62 + .5 * sin(t * 46)) * hr; c.l.rotation.z = -fl; c.r.rotation.z = c.lask === 'v' ? .6 : fl; c.h.rotation.set(a.rol ? .1 : -.12, sin(t * 7) * .35 * ss(.5, .7, t), sin(t * 5) * .12); }
  /* Báðar hendur utan um hana, önnur fylgir henni yfir öxlina, hin sleppir við bringuna */
  if (t <= 0) { k.merki = [k.aL, k.aR, k.lL, k.lR].map(o => o.rotation.x); return; }
  v2.copy(m); if (t < .67) { v2.set(a.c.p.x, a.y1 + .17, a.c.p.z).lerp(m, tak); if (a.bil > .3) v2.copy(m); } k.bolur.worldToLocal(v2); { const u = ss(1.02, 1.16, t); if (u) { v2.x = lerp(v2.x, hv * max(.19, hv * v2.x), u); v2.y = lerp(v2.y, max(.66, v2.y), u); v2.z = lerp(v2.z, max(-.03, v2.z), u); } } /* höndin nemur staðar yfir öxlinni og pysjan sígur sjálf ofan í kassann */
  for (const i of [0, 1]) { const h = i ? 1 : -1, fylgir = h === hv; if (t >= .5 && !a.komin) PERS.hond(k, i, h * .128, .30, .17, .7); /* hendurnar enda á ólunum, eins og alltaf þegar kassinn er á bakinu */ const w = ss(.04, .34, t) * (1 - (fylgir ? ss(NIDUR + .01, LOK, t) : ss(.96, 1.2, t))); if (w <= 0) continue; const e = k.elb[i], r = i ? k.aR : k.aL; if (t < .5) { r.quaternion.copy(a.stada[5 + i]); e.quaternion.copy(a.stada[7 + i]); } q0.copy(r.quaternion); q1.copy(e.quaternion); const br = .115 * (1 - .75 * (fylgir ? ss(1.0, 1.15, t) : 0));
    PERS.hond(k, i, v2.x + h * br, v2.y, v2.z, .55); r.quaternion.copy(q0.slerp(r.quaternion.clone(), w)); e.quaternion.copy(q1.slerp(e.quaternion.clone(), w)); }
  k.merki = [k.aL, k.aR, k.lL, k.lR].map(o => o.rotation.x); };
/* ---------- Oddný og fólkið í bænum grípa eins og hetjan (Gísli 31.12. 11:00: „Láta Oddnýju og alla aðra grípa pysjuna eins og við“) ----------
   Sömu lykilstöður og sama tímalína. Þau halda á henni við bringuna í stað þess að setja hana í kassa á bakinu. Ein stelling á mann í hverjum ramma, engin ný net.
   lok = { y, z, s, h }: hvar fætur hennar enda í hnitum bolsins, stærð og snúningur. Skilar null ef eitthvað er í veginum og nauð er ósatt */
const FRAM = [[.56, .30, .44], [.78, .27, .37], [1.02, .33, .33]], v4 = V(), v5 = V(), q2 = new T3.Quaternion();
GRIP.ANNARLOK = 1.24; GRIP.annar = (k, c, x0, y0, z0, lok, naud) => { const s = k.g.scale.x, fj = FJ * s / .92, a = atan2(c.g.position.x - x0, c.g.position.z - z0), p = { x: x0, y: y0, z: z0 }, d = hypot(c.g.position.x - x0, c.g.position.z - z0), X = d > .05 ? c.g.position.x - sin(a) * fj : x0, Z = d > .05 ? c.g.position.z - cos(a) * fj : z0, u = leidin(p, X, Z); if (u < 1 && !naud) return null;
  const n = GRIP.fj = (GRIP.fj || 0) + 1, L = hypot(X - x0, Z - z0) * u, x1 = lerp(x0, X, u), z1 = lerp(z0, Z, u); return { k, c, a, lok, hl: n % 2 ? 1 : -1, K: n % 3 === 2 ? HNE : STOKK, hopp: .07 + min(.20, L * .075), x0, y0, z0, x1, z1, y1: W.ground(x1, z1, y0 + .6), f: V().copy(c.g.position), fa: c.g.rotation.y, fs: c.g.scale.x, stada: null }; };
/* Hvar viðkomandi stendur á tíma t (skilar inn í o) */
GRIP.annarStad = (A, t, o) => { const u = ss(.07, .43, t); o.x = lerp(A.x0, A.x1, u); o.z = lerp(A.z0, A.z1, u); return A.hopp * sin(PI * clamp((t - .13) / .29)) ** 1.2; };
/* Kallað á eftir öllum öðrum stellingum. hopp kemur úr annarStad */
GRIP.annarStelling = (A, t, hopp) => { const k = A.k, g = k.g, J = lidir(k), c = A.c.g; if (t > GRIP.ANNARLOK) return; if (!A.stada) { A.stada = J.map(o => o.quaternion.clone()); A.hx = k.head.rotation.x; }
  const inn = ss(0, .12, t), ut = 1 - ss(LAUS - .1, LAUS + .12, t), w = t < .5 ? inn : ut, F = A.hl > 0 ? [1, 2, 3, 4] : [3, 4, 1, 2], v = F.map(j => lina(A.K, t, j)), b = lina(A.K, t, 5), dj = (m, n) => max(.435 * cos(m) + .085, .435 * cos(m) + .49 * cos(m + n));
  const set = (i, x, y, z) => { q1.setFromEuler(e0.set(x, y, z)); const o = J[i]; if (t < .5) o.quaternion.copy(A.stada[i]); o.quaternion.slerp(q1, w); }; set(0, v[0], 0, -.09); set(1, v[2], 0, .09); set(2, v[1], 0, 0); set(3, v[3], 0, 0); set(4, b, A.hl * .10 * sin(PI * clamp(t / .9)), 0);
  k.bolur.position.y = lerp(k.bolur.position.y, .98, w); k.head.rotation.x = A.hx - b * .48 * w; k.head.rotation.y *= 1 - w; g.position.y += hopp - w * (.925 - max(dj(v[0], v[1]), dj(v[2], v[3]))) * g.scale.y; k.merki = [k.aL, k.aR, k.lL, k.lR].map(o => o.rotation.x); g.updateMatrixWorld(true);
  const tak = ss(.42, .66, t), bak = ss(.70, 1.08, t), sk = lerp(A.fs, A.lok.s, ss(.5, 1.0, t)), m = k.bolur.localToWorld(v1.set(0, lina(FRAM, t, 1), lina(FRAM, t, 2))), e = k.bolur.localToWorld(v4.set(0, A.lok.y, A.lok.z)); v5.set(m.x, m.y - .20 * sk, m.z).lerp(e, bak);
  c.position.copy(A.f).lerp(v5, tak); c.scale.setScalar(sk); { const y = A.a + A.lok.h; c.rotation.set(0, A.fa + atan2(sin(y - A.fa), cos(y - A.fa)) * ss(.42, .9, t), sin(t * 21) * .07 * ss(.4, .55, t) * (1 - bak)); }
  { const fl = ss(.36, .5, t) * (1 - ss(.86, 1.12, t)) * (.62 + .5 * sin(t * 46)); A.c.l.rotation.z = -fl; A.c.r.rotation.z = fl; }
  if (t < .67) v2.set(A.f.x, A.f.y + .17, A.f.z).lerp(m, tak); else v2.copy(m); k.bolur.worldToLocal(v2); const hw = ss(.04, .34, t) * (1 - ss(.92, 1.2, t));
  for (const i of [0, 1]) { const el = k.elb[i], r = i ? k.aR : k.aL; if (t < .5) { r.quaternion.copy(A.stada[5 + i]); el.quaternion.copy(A.stada[7 + i]); } q0.copy(r.quaternion); q2.copy(el.quaternion); PERS.hond(k, i, v2.x + (i ? .115 : -.115), v2.y, v2.z, .55); r.quaternion.copy(q0.slerp(r.quaternion, hw)); el.quaternion.copy(q2.slerp(el.quaternion, hw)); }
  k.merki = [k.aL, k.aR, k.lL, k.lR].map(o => o.rotation.x); };
}
