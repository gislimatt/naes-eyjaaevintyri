/* Flugið yfir eyjuna á undan sögu Ömmu Bobbu (ósk Gísla 29.12.): kyrr og miðjusett skot sem renna mjúkt saman, án tals, og enda nákvæmlega þar sem fyrsta skotið á bekknum byrjar.
   Alltaf í heild í hverjum nýjum leik (Gísli 29.12.); „Hoppa yfir“ sleppir því. Lagið (TONLIST.flug) er aðalstefið, hægt og hlýtt, og myndin eltir það.
   KAFLI.flug(G, fyrsta, end): fyrsta er fyrsta skotið í opnuninni (p, q, vidd, timi, inn, upd). Skilar { M, end, rodd } eins og KAFLI.opnun. */
{
const T3 = THREE, { sin, cos, PI, min, max, abs, hypot, atan2, tan } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mjuk = t => { t = clamp(t); return t * t * (3 - 2 * t); }, lerp = (a, b, k) => a + (b - a) * k, blanda = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
const LYSA = 1.2, TAKTUR = 3.84 / 2; /* hálfur taktur í laginu: öll skot byrja á takti */
let G = null, S = null;
const upp = () => innerWidth < innerHeight, mjo = () => upp() ? .72 : 1.15, /* hópurinn þéttari í mjóum ramma */ L = (x, z, h = 0) => [x, max(W.terrain(x, z), 0) + h, z];

/* Leikararnir: eigin kindur, hestar, lundar og hvönn sem standa rétt í rammanum og hverfa eftir flugið */
const hopur = f => { const g = new T3.Group(); G.scene.add(g); f(g); S.g.push(g); return g; };
/* Staður séð frá myndavélinni: d fram, h til hægri */
const fra = (p, q) => { const a = atan2(q[0] - p[0], q[2] - p[2]); return { a, at: (d, h) => [p[0] + sin(a) * d - cos(a) * h, p[2] + cos(a) * d + sin(a) * h] }; };
const halli = (o, x, z) => { const e = .5; o.position.set(x, W.terrain(x, z), z); o.rotation.order = 'YXZ'; const a = o.rotation.y; o.rotation.x = Math.atan((W.terrain(x - sin(a) * e, z - cos(a) * e) - W.terrain(x + sin(a) * e, z + cos(a) * e)) / (2 * e)); };
const kindur = (F, R) => hopur(g => { g.k = R.map(([d, h, a, i, lamb]) => { const s = PERS.sheep(i), [x, z] = F.at(d, h * mjo()); s.g.scale.setScalar(lamb ? .62 : 1); if (lamb) s.head.scale.setScalar(1.2); s.g.rotation.y = F.a + a; halli(s.g, x, z); s.i = i; g.add(s.g); return s; }); g.upd = t => g.k.forEach((s, n) => { const u = n % 3 === 1 ? 1 - mjuk((t - .3 - n * .1) / 1.2) : mjuk((sin(t * .55 + n * 1.9) + .75) * 1.5); s.head.rotation.x = u * 1.05 + (u > .7 ? sin(t * 7 + n * 2) * .06 : 0); s.head.rotation.y = (1 - u) * sin(t * .5 + n) * .25; s.head.position.y = 1.18 - u * .32; s.head.position.z = .62 + u * .08; }); });
const hestar = (F, R) => hopur(g => { g.k = R.map(([d, h, a, i, bit]) => { const o = PERS.hestur(i), [x, z] = F.at(d, h * mjo()); o.g.rotation.y = F.a + a; halli(o.g, x, z); o.g.rotation.x *= .85; o.b = bit; g.add(o.g); return o; }); g.upd = (t, dt) => g.k.forEach((o, n) => PERS.hestaganga(o, { dt, sp: 0, t: t + n * 3, bit: o.b })); });
const lundar = (F, R) => hopur(g => { g.k = R.map(([d, h, a]) => { const o = PERS.lundi(), [x, z] = F.at(d, h); o.scale.setScalar(1.15); o.position.set(x, W.terrain(x, z) - .02, z); o.a = F.a + a; o.rotation.y = o.a; g.add(o); return o; }); g.upd = t => g.k.forEach((o, n) => { const s = n ? -1 : 1; o.rotation.y = o.a + s * (.6 * mjuk((t - 1.2 - n * .5) / .8)) + sin(t * .8 + n * 2) * .05; o.rotation.z = sin(t * 2 + n) * .025; }); });
/* Jurtirnar eru þær sömu og í leiknum, bara utan söfnunarlistans */
const jurtir = (F, R) => hopur(g => { g.k = R.map(([d, h, s, k = 'hvonn']) => { const [x, z] = F.at(d, h), n = G.herbs.length; G.addHerb(k, x, z); const o = G.herbs.splice(n, 1)[0].g; o.scale.setScalar(s); g.add(o); o.q0 = o.quaternion.clone(); return o; }); const v = new T3.Quaternion(), as = new T3.Vector3(.51, 0, -.86).normalize(); g.upd = t => g.k.forEach((o, n) => { v.setFromAxisAngle(as, -.05 - sin(t * 1.5 + o.position.x * .8 + n * .4) * .05); o.quaternion.copy(o.q0).premultiply(v); }); });

/* Öll eyjan úr suðvestri, hátt uppi en með himni og skýjum. Loftið er tærara hér (taer) svo hún sjáist öll */
const TAERT = .17, forsyn = () => { const u = upp(); return { p: u ? [-330, 430, 2250] : [-300, 420, 2300], q: [40, u ? 70 : 120, 0], p2: u ? [-360, 385, 1960] : [-340, 370, 1980], q2: [40, u ? 75 : 115, -40], vidd: 60 }; };
/* Skotin: [hálfir taktar, tími dags, miðja, p, q, p2, q2, vidd, hópur]. Í uppréttum síma er myndin mjó, þá er staðið aðeins fjær */
const SKOT = {
  /* Sama sýn og forsíðan (FORSYN), svo forsíðan og flugið séu eitt og sama atriðið */
  eyjan: () => ({ n: 3, timi: [.66, .665], midja: [-20, 300], ...forsyn(), nafn: 1, taer: TAERT }),
  klettur: () => ({ n: 2, timi: [.66, .67], midja: [60, -250], p: [22, 46, -50], q: [150, 56, -400], p2: [40, 38, -98], q2: [155, 60, -400] }),
  jurtir: () => { const p = L(-335, 1722, 1.0), q = [-324, 54, 1800], F = fra(p, q); return { n: 2, timi: [.70, .705], midja: [-335, 1732], p, q, p2: [p[0], p[1] + .5, p[2]], q2: [q[0], q[1] + .4, q[2]], hopur: () => jurtir(F, upp() ? [[2.3, -.52, 1.0], [2.5, .62, 1.1], [3.5, -1.0, 1.15], [3.3, .98, .95], [4.7, -1.05, 1.0], [5.2, 1.25, 1.1], [7.4, -1.6, 1.0], [8, 1.7, 1.0]] : [[2.3, -1.15, 1.05], [2.4, 1.2, 1.1], [2.9, -2.1, 1.15], [3.0, 2.2, 1.05], [3.9, -1.5, 1.0], [4.2, 1.65, 1.1], [5.2, -3.3, 1.1], [5.3, 3.4, 1.0], [6.4, -1.9, 1.0], [6.9, 2.1, 1.1], [8.4, -3.6, 1.0], [8.8, 3.6, 1.0]]) }; },
  sjorinn: () => ({ n: 2, timi: [.73, .735], midja: [-160, 1440], p: [-172, 5.5, 1392], q: [-190, 2, 1600], p2: [-176, 4.2, 1400], q2: [-192, 3, 1600] }),
  hraunid: () => ({ n: 2, timi: [.765, .77], midja: [360, 120], p: [345, 62, -20], q: [455, 62, 360], p2: [360, 58, 25], q2: [455, 66, 360] }),
  kindur: () => { const p = L(-250, 900, 1.7), q = [244, 74, 524], F = fra(p, q); return { n: 2, timi: [.80, .805], midja: [-245, 895], p, q, p2: [p[0], p[1] + .25, p[2]], q2: q, vidd: 60, hopur: () => kindur(F, [[8, 0, PI + .3, 0], [8.6, 1.35, PI + .9, 5, 1], [11, -2.3, .9, 1], [11.4, 2.7, -1.1, 2], [16, -1.2, -.4, 3], [17, 4, 2, 4], [18, -5, 1.4, 6]]) }; },
  hestar: () => { const p = L(-424, 822, 1.9), q = [-322, 53, 1800], F = fra(p, q); return { n: 2, timi: [.835, .84], midja: [-424, 830], p, q, p2: [p[0], p[1] + .35, p[2]], q2: q, vidd: 60, hopur: () => hestar(F, [[11, 0, PI - .5, 0, 0], [13, -3, 1.2, 2, 1], [13.4, 3.1, -1.3, 4, 1], [19, -1.8, -1.0, 1, 0], [20, 5, 2.4, 3, 1]]) }; },
  dalurinn: () => ({ n: 2, timi: [.87, .875], midja: [-490, -45], p: L(-440, -21, 13), q: L(-540, -57, 8), p2: L(-448, -24, 9), q2: L(-540, -57, 8) }),
  lundar: () => { const x = 526, z = -425, q = [1218, 34, -308], a = atan2(q[0] - x, q[2] - z), p = [x - sin(a) * 4, W.terrain(x, z) + .8, z - cos(a) * 4], F = fra(p, q); return { n: 2, timi: [.90, .905], midja: [x - 5, z], p, q, p2: [p[0] + sin(a) * .5, p[1] + .05, p[2] + cos(a) * .5], q2: q, vidd: upp() ? 38 : 50, hopur: () => lundar(F, [[4, -.52, -.95], [4.05, .54, .95]]) }; } };
const ROD = ['eyjan', 'klettur', 'jurtir', 'sjorinn', 'hraunid', 'kindur', 'hestar', 'dalurinn', 'lundar'];

/* Mjúk skipting: síðasta myndin er geymd á teikniflöt og dofnar ofan af næsta skoti */
const geyma = () => { try { const c = $c(), b = S.blad, k = min(1, 1100 / max(c.width, c.height)); b.width = c.width * k | 0; b.height = c.height * k | 0; STIL.render(G.clock); b.getContext('2d').drawImage(c, 0, 0, b.width, b.height); b.style.opacity = 1; } catch (e) { b0(); } };
const $c = () => document.querySelector('#c'), b0 = () => { if (S) S.blad.style.opacity = 0; };
const byggja = () => { const k = document.querySelector('#kmynd'), b = document.createElement('canvas'), n = document.createElement('div'); b.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;opacity:0'; b.width = b.height = 1; n.style.cssText = 'position:absolute;left:5%;right:5%;top:50%;transform:translateY(-50%);text-align:center;color:#fff;font-weight:900;line-height:1;letter-spacing:-.02em;text-shadow:0 .04em .5em #06202fcc,0 .03em .08em #06202f99;opacity:0;font-size:clamp(46px,10vw,104px)'; n.innerHTML = '<small style="display:block;font-size:.42em;letter-spacing:0;margin-bottom:.18em">Sögur úr Eyjum</small>Hvíta pysjan'; k.classList.add('flug'); k.prepend(b); k.append(n); S = { g: [], blad: b, nafn: n }; };
const rifa = () => { KAFLI.taer = 1; if (!S) return; for (const g of S.g) { G.scene.remove(g); g.traverse(o => { if (o.isMesh && !o.userData.sameign) { /* netin geta verið sameiginleg með leiknum, þau eru látin vera */ } }); } S.blad.width = S.blad.height = 1; S.blad.remove(); S.nafn.remove(); document.querySelector('#kmynd').classList.remove('flug'); S = null; };

const skot = (s, fyrst) => { const T = s.n * TAKTUR; return { T, beint: 1, jafnt: 1, midja: s.midja, timi: s.timi[0], p: s.p, q: s.q, p2: s.p2, q2: s.q2, ...(s.vidd ? { vidd: s.vidd } : {}),
  inn: () => { if (s.hopur) s.h = s.hopur(); if (S && !fyrst) S.blad.style.opacity = 1; },
  upd: (t, dt) => { if (!S) return; KAFLI.taer = s.taer || 1; KAFLI.timi = lerp(s.timi[0], s.timi[1], clamp(t / T)); S.blad.style.opacity = fyrst ? 0 : 1 - mjuk(t / LYSA); if (s.nafn) S.nafn.style.opacity = mjuk((t - 1.0) / 1.0) * (1 - mjuk((t - T + 1.5) / 1.1)); if (s.h) s.h.upd(t, dt); },
  ut: () => { if (!S) return; geyma(); S.nafn.style.opacity = 0; if (s.h) s.h.visible = false; } }; };

/* Lokaskotið: yfir höfnina og bæinn, niður götuna og beint inn í fyrsta skotið á bekknum */
const lending = (o, n) => { const T = n * TAKTUR, b = o.p, d = [b[0] - o.q[0], b[2] - o.q[2]], l = hypot(...d), u = [d[0] / l, d[1] / l], st = (d, h, y) => [b[0] + u[0] * d + u[1] * h, y, b[2] + u[1] * d - u[0] * h], /* d út á götu, h til hægri: yfir grasið og hornið, fram hjá tönkunum */ P = [st(66, 34, 40), st(30, 30, 27), st(9, 5, b[1] + 5), b], Q = [[o.q[0], 9, o.q[2]], [o.q[0], 5, o.q[2]], o.q, o.q], bez = (A, k) => A[0].map((_, i) => { const m = 1 - k; return m * m * m * A[0][i] + 3 * m * m * k * A[1][i] + 3 * m * k * k * A[2][i] + k * k * k * A[3][i]; });
  const m = { T, beint: 1, jafnt: 1, midja: o.midja, timi: .925, vidd: 78, p: P[0], q: Q[0], inn: () => { if (o.inn) o.inn(); }, upd: (t, dt) => { if (!S) return; KAFLI.taer = 1; const k = clamp(t / T), e = 1 - (1 - k) ** 1.9; m.p = bez(P, e); m.q = bez(Q, e); m.vidd = lerp(78, o.vidd || 58, mjuk(k)); KAFLI.timi = lerp(.925, o.timi ?? .965, k); S.blad.style.opacity = 1 - mjuk(t / LYSA); if (o.upd) o.upd(0, dt); } }; return m; };

KAFLI.flug = (g, fyrsta, end, stutt = false) => { G = g; rifa(); byggja(); KAFLI.flugid = true; const R = stutt ? ['eyjan'] : ROD, M = R.map((k, i) => skot(SKOT[k](), !i)); M.push(lending(fyrsta, stutt ? 4 : 5)); TONLIST.flug.byrja(M.reduce((a, m) => a + m.T, 0));
  /* Myndin eltir lagið þegar það heyrist, svo skiptingarnar lendi á takti líka í hægum síma */
  return { M, rodd: nu => TONLIST.flug.nu(nu), end: () => { KAFLI.flugid = false; TONLIST.flug.haetta(); rifa(); end(); } }; };
KAFLI.flugSkot = SKOT; KAFLI.forsyn = forsyn; KAFLI.TAERT = TAERT;
}
