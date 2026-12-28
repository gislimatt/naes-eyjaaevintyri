/* Íslenski fjárhundurinn: líkan, feldur, litir og hreyfingar. Hegðunin er í felagi.js.
   PERS.hundur(litur, fin): fin 1 er þéttasti feldurinn (myndir), .5 tölvur, .28 spjaldtölvur, .18 símar. PERS.hundaganga hreyfir hann. */
{
const T3 = THREE, { ball: kula, spun: rennt, mesh, mat, shade } = PERS.tools, { sin, cos, PI, max, min, abs, sqrt, hypot } = Math, V = (x, y, z) => new T3.Vector3(x, y, z), K = h => new T3.Color(h), sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* [heiti, bak, hlið, undirtónn, trýni og augu] */
const LITIR = PERS.HUNDAR = [
  ['Gulur', '#a85f2c', '#cc8743', '#e9bd80', '#1d1715'],
  ['Svartur', '#1f1e23', '#2b292e', '#b9713c', '#141317'],
  ['Mórauður', '#452a1e', '#613c29', '#9c6a45', '#3a231b']];
let FIN = 1, BR = 1; const minna = n => max(5, Math.round(n * (.45 + .3 * FIN))), ball = (r, n = 14) => kula(r, minna(n)), spun = (P, n = 16) => rennt(P, minna(n));
const HVITT = K('#fbf5e8');
/* Safnar þríhyrningum: form með lit eftir stað og hártoppa með mjúkum flötum */
const safn = () => { const P = [], N = [], C = []; return { P, N, C,
  form(g0, f, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(new T3.Matrix4().compose(V(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), V(sx, sy, sz))); const a = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < a.count; i++) { const c = typeof f === 'function' ? f(a.getX(i), a.getY(i), a.getZ(i)) : K(f); P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); } return this; },
  /* hártoppur: frá p, stefna d, út n, lengd l, breidd r */
  topp(p, d, n, l, r, f, dekk = 0) { const D = d.clone().normalize(), S = V(0, 0, 0).crossVectors(D, n).normalize(), U = V(0, 0, 0).crossVectors(S, D).normalize(), H = [], m = 2, q = 3; const c0 = f(p.x, p.y, p.z).clone(), e = p.clone().addScaledVector(D, l * .8), c1 = f(e.x, e.y, e.z).clone().lerp(c0, .5); c0.multiplyScalar(1 - dekk); c1.multiplyScalar(1 - dekk * .4);
    for (let i = 0; i <= m; i++) { const t = i / m, w = r * BR * (i === 0 ? .72 : 1 - t ** 2.2) , o = p.clone().addScaledVector(D, l * t).addScaledVector(U, l * (.20 * sin(t * PI * .8) - .05 * t)); const R = []; for (let j = 0; j < q; j++) { const a = j / q * PI * 2, s = cos(a), u = sin(a); R.push([o.clone().addScaledVector(S, s * w).addScaledVector(U, u * w * .42), n.clone().multiplyScalar(1.5).addScaledVector(U, .3 * u).addScaledVector(S, s * .38).normalize()]); } H.push([R, c0.clone().lerp(c1, t)]); }
    const v = ([a, b], c) => { P.push(a.x, a.y, a.z); N.push(b.x, b.y, b.z); C.push(c.r, c.g, c.b); };
    for (let i = 0; i < m; i++) for (let j = 0; j < q; j++) { const k = (j + 1) % q, [A, ca] = H[i], [B, cb] = H[i + 1]; v(A[j], ca); v(B[j], cb); v(A[k], ca); if (i < m - 1) { v(A[k], ca); v(B[j], cb); v(B[k], cb); } } return this; },
  net() { const g = new T3.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new T3.Float32BufferAttribute(a, 3)); const o = new T3.Mesh(g, mat()); o.castShadow = o.receiveShadow = true; return o; } }; };
/* Belgur eftir ferli: [y, z, hálf breidd, hálf hæð]; at(t, a) gefur punkt og stefnu út */
const belgur = L => { const q = t => { const u = t * (L.length - 1), i = min(L.length - 2, u | 0), f = u - i, g = j => L[max(0, min(L.length - 1, j))]; return L[0].map((_, c) => { const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]]; return b + .5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }); };
  const at = (t, a) => { const [y, z, w, h] = q(t), A = q(max(0, t - .02)), B = q(min(1, t + .02)), dy = B[0] - A[0], dz = B[1] - A[1], l = hypot(dy, dz) || 1, T = V(0, dy / l, dz / l), U = V(0, dz / l, -dy / l), p = V(sin(a) * max(.004, w), 0, 0).addScaledVector(U, cos(a) * max(.004, h)); p.y += y; p.z += z; return { p, n: V(sin(a) / max(w, .02), 0, 0).addScaledVector(U, cos(a) / max(h, .02)).normalize(), T }; };
  const net = (n = 30, m = 28) => { n = minna(n); m = minna(m); return net0(n, m); }, net0 = (n, m) => { const P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) { const { p } = at(j / n, i / m * PI * 2); P.push(p.x, p.y, p.z); } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  return { at, net }; };

PERS.hundur = (i, fin = 1) => { FIN = fin; BR = 1 / Math.pow(fin, .42); const thett = Math.sqrt(fin),  N = n => max(3, Math.round(n * thett));
  const [, BAK, HLID, UNDIR, NEF] = LITIR[i % 3], cB = K(BAK), cH = K(HLID), cU = K(UNDIR), svart = i % 3 === 1, g = new T3.Group(); let fr = 911 + i * 37; const rnd = () => (fr = (fr * 16807) % 2147483647) / 2147483647, j = a => (rnd() - .5) * 2 * a;
  g.rotation.order = 'YXZ'; const hop = (to, x, y, z) => { const o = new T3.Group(); o.position.set(x, y, z); to.add(o); return o; };
  const bolur = hop(g, 0, 0, 0), Z = [];
  /* Litur eftir stað á búknum: hvítur kragi, bringa og kviður */
  const c = K('#fff'), bukur = (x, y, z) => { c.copy(cH).lerp(cB, sm(.50, .70, y)); if (!svart) c.lerp(cU, sm(.50, .36, y) * .8); else c.lerp(cU, sm(.47, .40, y) * sm(-.02, -.3, z) * .7);
    const kragi = sm(.13, .17, z + (y - .6) * .35 + sin(x * 21) * .012) * (i === 2 ? sm(.80, .72, y) : 1), kv = sm(.40, .355, y - abs(x) * .10), br = sm(.20, .26, z - (y - .5) * .25); return c.lerp(HVITT, max(kragi * .97, kv, br)); };
  const B = belgur([[.50, -.45, .01, .01], [.51, -.43, .10, .11], [.52, -.33, .162, .175], [.51, -.16, .165, .175], [.50, .02, .172, .185], [.51, .17, .175, .20], [.56, .27, .140, .18], [.63, .32, .10, .13], [.67, .335, .01, .01]]);
  const bs = safn(); bs.form(B.net(), bukur);
  const R1 = N(21), K1 = N(26), R2 = N(5), K3 = N(20), K4 = N(70);
  for (let r = 0; r < R1; r++) for (let k = 0; k < K1; k++) { const t = .04 + r / R1 * .92 + j(.02), a = (k + (r % 2) / 2) / K1 * PI * 2 + j(.09), { p, n, T } = B.at(t, a), nidur = V(0, -.55, 0), lo = p.y < .44 ? 1.25 : 1, bri = t > .72 ? 1.35 : 1; bs.topp(p.clone().addScaledVector(n, -.018), T.clone().multiplyScalar(-1).add(nidur.multiplyScalar(abs(n.x) + .15)).addScaledVector(n, .24), n, (.110 + rnd() * .06) * lo * bri, .023 + rnd() * .008, bukur, rnd() * .10); }
  /* Makki og kragi: þykkari hár um hálsinn */
  for (let r0 = 0; r0 < R2; r0++) for (let k = 0; k < K1; k++) { const r = r0 * 5 / R2, a = (k + r * .33) / K1 * PI * 2 + j(.08), R = .112 + r * .015, y = .725 - r * .030, z = .245 + r * -.012, n = V(sin(a), .05, cos(a)).normalize(), p = V(sin(a) * R, y - cos(a) * .045, z + cos(a) * R * .95); bs.topp(p, V(n.x * .5, -1, n.z * .5 - .15), n, .15 + rnd() * .07, .026, bukur, rnd() * .08); }
  /* Skálmar aftan á lærum */
  for (const s of [-1, 1]) for (let q = 0; q < K3; q++) { const k = q * 20 / K3, p = V(s * (.065 + rnd() * .07), .50 - k * .011, -.40 + k * .003); bs.topp(p, V(s * .15, -1, -.55), V(s * .3, .2, -1).normalize(), .12 + rnd() * .04, .022, (x, y, z) => c.copy(cU).lerp(HVITT, .55), rnd() * .06); }
  for (let k = 0; k < K4; k++) { const x = j(.10), y = .70 - (k / K4) * .30, z = .335 - abs(x) * .55 - max(0, .52 - y) * .45, n = V(x * 3, .1, 1).normalize(); bs.topp(V(x, y, z - .012), V(x * 1.2, -1, .10), n, .13 + rnd() * .05, .024, bukur, rnd() * .05); }
  bolur.add(bs.net());

  /* Haus */
  const hals = hop(bolur, 0, .70, .255), haus = hop(hals, 0, .125, .055), hs = safn(); haus.scale.setScalar(1.14);
  const hl = (x, y, z) => { const ax = abs(x); c.copy(cH).lerp(cB, sm(.02, .13, y)); 
    if (svart) c.lerp(cU, max(sm(.045, .062, ax) * sm(.030, -.015, y) * sm(.03, .07, z), sm(.030, .016, hypot(ax - .057, (y - .088) * 1.2)) * sm(.05, .09, z))); else c.lerp(cU, sm(.035, .06, ax) * sm(.02, -.04, y) * .75);
    const bl = sm(.034, .018, ax - max(0, z - .13) * .55 + sin(y * 60) * .003) * sm(.02, .07, z) * sm(.20, .13, y + .0), tr = sm(.125, .15, z + (-.02 - y) * .5) * sm(.045, .02, y - .0), kj = sm(-.055, -.085, y); return c.lerp(HVITT, max(bl, tr, kj)); };
  hs.form(ball(.148, 44), hl, 0, .025, -.004, 0, 0, 0, 1.04, .89, 1.0);
  const M = belgur([[-.018, .04, .118, .104], [-.026, .100, .094, .080], [-.034, .155, .066, .056], [-.036, .205, .050, .043], [-.034, .243, .037, .032], [-.032, .256, .006, .006]]); hs.form(M.net(24, 26), hl);
  hs.form(ball(.045, 18), hl, 0, -.082, .135, .12, 0, 0, .86, .50, 1.65); // neðri kjálki
  hs.form(ball(.03, 16), NEF, 0, -.008, .252, 0, 0, 0, 1.05, .80, .72).form(ball(.008, 8), '#fff', -.009, .008, .270, 0, 0, 0, 1.2, .55, .5);
  /* munnur sem brosir og tunga */
  const pip = (P, r, h) => hs.form(new T3.TubeGeometry(new T3.CatmullRomCurve3(P.map(p => V(...p))), minna(10), r, 5), h);
  for (const s of [-1, 1]) pip([[0, -.060, .246], [s * .024, -.070, .222], [s * .049, -.069, .170], [s * .070, -.052, .125], [s * .077, -.036, .108]], .0052, '#3a2320');
  pip([[0, -.030, .262], [0, -.060, .247]], .0042, '#3a2320');
  hs.form(ball(.030, 16), '#e8808a', 0, -.088, .212, .55, 0, 0, .85, .26, 1.25).form(ball(.04, 14), '#5b2b2c', 0, -.073, .185, .1, 0, 0, .95, .28, 1.15);
  for (const s of [-1, 1]) {
    /* möndlulaga, dökkbrún augu */
    const e = (r, h, dx, dy, dz, w, q, d) => hs.form(ball(r, 18), h, s * (.062 + dx), .036 + dy, .124 + dz, -.16, s * .42, s * .20, w, q, d);
    e(.030, '#17110f', 0, .001, -.004, 1.12, .92, .42); e(.0255, i === 2 ? '#7b4a22' : '#5a3218', .001, -.001, .003, 1.0, .95, .42); e(.0165, '#0d0a0a', .001, .000, .0085, 1, 1.05, .36); e(.0068, '#ffffff', -.005 * s - .002, .0095, .0150, 1, 1, .5); e(.0036, '#e9d8c4', .009, -.009, .0125, 1, 1, .5);
    /* eyru: upprétt, þríhyrnd með rúnnuðum oddi */
    const O = new T3.SphereGeometry(1, minna(18), minna(14)); { const p = O.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), b = y > 0 ? (1 - y * .80) : 1; p.setXYZ(k, p.getX(k) * b, y, p.getZ(k) * b); } O.computeVertexNormals(); }
    const eyra = (x, y, z) => c.copy(cB).lerp(cH, svart ? 0 : .25);
    hs.form(O, eyra, s * .094, .158, -.012, -.10, s * .32, -s * .24, .060, .100, .026); hs.form(O, svart ? '#6e5148' : '#c98d74', s * .097, .150, .004, -.10, s * .32, -s * .24, .039, .072, .018);
    for (let k = 0; k < 5; k++) hs.topp(V(s * (.072 + k * .010), .108 + (k % 2) * .008, .020 - k * .002), V(s * (.12 - k * .03), 1, .10), V(s * .2, 0, 1).normalize(), .062 + rnd() * .02, .012, () => c.copy(cU).lerp(HVITT, .45));
    /* vangahár */
    for (let r0 = 0; r0 < R2; r0++) for (let k = 0; k < N(11); k++) { const r = r0 * 5 / R2, t = k / (N(11) - 1), a = .25 + r * .42, p = V(s * (.128 + .018 * sin(t * PI) - r * .004), .075 - t * .15, .050 - r * .034); hs.topp(p, V(s * .50, -.55 - t * .4, -.75), V(s, .1, .25).normalize(), .080 + rnd() * .04, .016, hl, rnd() * .06); }
    for (let k = 0; k < 4; k++) hs.form(ball(.0032, 5), '#55433a', s * (.030 + (k % 2) * .011), -.040 - (k > 1 ? .012 : 0), .212 - (k % 2) * .016);
  }
  for (let k = 0; k < 3 * K3; k++) { const a = PI + (k % K3 / (K3 - 1) - .5) * 3.8, p = V(sin(a) * .135, .125 - (k / K3 | 0) * .05 + j(.012), cos(a) * .125); hs.topp(p, V(sin(a) * .35, -1, cos(a) * .55), V(sin(a), .1, cos(a)), .10 + rnd() * .04, .021, hl, rnd() * .06); }
  for (let k = 0; k < 7; k++) hs.topp(V((k - 3) * .020, .155 - abs(k - 3) * .004, .035), V((k - 3) * .05, .30, -1), V(0, 1, .1).normalize(), .085, .018, hl, .05);
  haus.add(hs.net());

  /* Hringaða skottið: liggur yfir bakið, hvítur broddur */
  const skott = hop(bolur, 0, .625, -.40), ss = safn(), Q = [], m = 26; for (let k = 0; k <= m; k++) { const t = k / m, a = -.55 + t * 4.9, R = .135 - t * .040; Q.push(V(.012 + sin(t * 3) * .035, .115 - cos(a + .55) * R + t * .02, -.012 - sin(a + .55) * R)); }
  const F = new T3.CatmullRomCurve3(Q), sk = t => c.copy(cB).lerp(cH, sm(.05, .4, t)).lerp(cU, svart ? 0 : sm(.2, .5, t) * .6).lerp(HVITT, sm(.56, .68, t));
  const R5 = N(34), K5 = N(13); for (let r = 0; r < R5; r++) { const t = r / R5, o = F.getPoint(t), T = F.getTangent(t), X = V(1, 0, 0), Y = V(0, 0, 0).crossVectors(T, X).normalize(), w = .040 + .030 * sin(min(1, t * 1.25 + .12) * PI); ss.form(ball(w * .92, 10), () => sk(t), o.x, o.y, o.z);
    for (let k = 0; k < K5; k++) { const a = (k + (r % 2) / 2) / K5 * PI * 2, n = X.clone().multiplyScalar(cos(a)).addScaledVector(Y, sin(a)).normalize(); ss.topp(o.clone().addScaledVector(n, w * .55), T.clone().multiplyScalar(.95).addScaledVector(n, .62), n, .085 + rnd() * .045 + .02 * sin(t * PI), .018, () => sk(min(1, t + .03)), rnd() * .08); } }
  skott.add(ss.net());

  /* Fætur með hvítum sokkum og tvöföldum sporum að aftan */
  const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const o = hop(bolur, s * (f ? .092 : .094), f ? .43 : .45, f ? .205 : -.29), sok = f ? .30 : .24, fc = (x, y, z) => { c.copy(cH).lerp(cU, svart ? sm(-.05, -.11, y) : sm(.0, -.15, y) * .8); return c.lerp(HVITT, sm(-.43 + sok + .015, -.43 + sok - .015, y + sin(x * 60 + z * 40) * .006)); }, L = safn(), lg = (P, n = 18) => spun(P, n);
    if (f) L.form(lg([[.001, -.24], [.036, -.235], [.038, -.20], [.047, -.10], [.066, 0], [.06, .06], [.001, .09]]), fc); else L.form(lg([[.001, -.24], [.040, -.225], [.052, -.17], [.082, -.06], [.092, .02], [.07, .08], [.001, .11]]), fc, 0, 0, .012, -.10, 0, 0, .74, 1, 1.12);
    const K6 = N(f ? 26 : 38); for (let q = 0; q < K6; q++) { const k = q * (f ? 26 : 38) / K6, a = q * 2.4, y = f ? .02 - k * .0075 : .06 - k * .0065, r = f ? .052 : .070, n = V(sin(a) * (f ? 1 : .8), 0, cos(a)).normalize(); L.topp(V(n.x * r, y, n.z * r + (f ? 0 : .01)), V(n.x * .22, -1, n.z * .22 - .25), n, .085, .018, fc, rnd() * .06); }
    for (let q = 0; q < N(12); q++) { const k = q * 12 / N(12); L.topp(V(j(.016), -.03 - k * .016, -.040), V(0, -1, -.45), V(0, .1, -1), .075, .014, fc, .03); }
    o.add(L.net()); const n = hop(o, 0, f ? -.22 : -.215, f ? 0 : -.006), H = safn(), nc = (x, y, z) => fc(x, y - .22, z);
    H.form(lg([[.001, -.195], [.033, -.19], [.031, -.10], [.034, 0], [.001, .035]]), nc, 0, 0, 0, f ? 0 : .02); H.form(ball(.047, 16), nc, 0, -.186, .022, 0, 0, 0, .95, .56, 1.28);
    for (const q of [-1.5, -.5, .5, 1.5]) { H.form(ball(.0175, 10), nc, q * .0195, -.188, .072 - abs(q) * .007, 0, 0, 0, .95, 1.0, 1.25); H.form(ball(.0055, 6), '#4a3c36', q * .0195, -.194, .094 - abs(q) * .007, 0, 0, 0, .8, .8, 1.4); }
    for (const q of f ? [0] : [0, 1]) { H.form(ball(.012, 8), nc, -s * .034, -.130 + q * .024, .010, 0, 0, s * .3, .8, 1.4, .9); H.form(ball(.0045, 6), '#4a3c36', -s * .040, -.144 + q * .024, .018); }
    n.add(H.net()); return { o, n, f, s }; });
  return { g, bolur, hals, haus, skott, legs, fasi: 0 }; };

/* Hreyfingar. sp: hraði í einingum á sekúndu, st: '' | 'situr' | 'liggur' | 'grefur', glad: 0 til 1 (hve hratt skottið dillar), nef: 0 til 1 (trýnið við jörðina),
   eyru: 0 til 1 (hlustar), horfa: snúningur höfuðsins. Allt mýkist á milli stellinga svo ekkert hoppi til. Fótaröð: [vinstri fram, hægri fram, vinstri aftur, hægri aftur] */
const TAKT = { fet: [.25, .75, 0, .5], brokk: [0, .5, .5, 0], stokk: [.55, .68, 0, .12] }, lerp = (a, b, t) => a + (b - a) * t;
PERS.hundaganga = (h, { dt, sp = 0, t = 0, st = '', glad = .3, nef = 0, eyru = 0, horfa = 0, loft = 0 }) => {
  const S = h.stada ||= { b: [0, 0, 0], hx: 0, hy: .70, hz: .255, ha: [0, 0, 0], o: [0, 0, 0, 0], n: [0, 0, 0, 0], sk: 0, sv: 0, dill: 0 }, kyrr = !!st, k = kyrr ? 0 : min(1, sp / .9), T = sm(2.2, 4.2, sp) * k, G = sm(8.2, 10.8, sp) * k, skref = lerp(lerp(1.0, 1.75, T), 3.9, G);
  h.fasi = (h.fasi + dt * sp / skref) % 1; const f = h.fasi * PI * 2, e = min(1, dt * (kyrr || k < .2 ? 7 : 20)), til = (a, b, q = e) => a + (b - a) * q, A = lerp(lerp(.34, .50, T), 1.0, G) * k, B = lerp(lerp(.62, .95, T), 1.15, G) * k;
  let by = 0, bz = 0, bx = 0, hx = .02, hax = 0, hy = .70, hz = .255, skx = 0, o = [0, 0, 0, 0], n = [0, 0, 0, 0];
  if (st === 'situr') { bx = -.62; by = -.045; bz = -.06; hx = .30; hax = .22; o = [.62, .62, -.70, -.70]; n = [0, 0, 1.38, 1.38]; skx = -.25; }
  else if (st === 'liggur') { by = -.285; bx = -.02; hx = .12; hax = .02; o = [-1.34, -1.27, -1.18, -1.18]; n = [.02, -.03, 1.35, 1.35]; skx = -.35; }
  else if (st === 'grefur') { bx = .30; by = -.06; hx = .80; hax = -.10; const g = t * 15; o = [-.95 + sin(g) * .55, -.95 - sin(g) * .55, -.42, -.30]; n = [.30 + max(0, cos(g)) * .8, .30 + max(0, -cos(g)) * .8, .15, .10]; }
  else { for (let i = 0; i < 4; i++) { const w = [TAKT.fet[i], TAKT.brokk[i], TAKT.stokk[i]].map(q => f - q * PI * 2), fram = i < 2, c = lerp(lerp(cos(w[0]), cos(w[1]), T), cos(w[2]), G), s = lerp(lerp(sin(w[0]), sin(w[1]), T), sin(w[2]), G); o[i] = c * A * (fram ? 1 : .92) - (fram ? .10 : -.04) * G; n[i] = fram ? max(0, s) * B : max(0, s) * B * .85 + .06 * k; }
    by = (T * (1 - G) * .022 * sin(f * 2) + G * (.055 + .055 * sin(f - .6)) + (1 - T) * k * .008 * sin(f * 2)) + (1 - k) * sin(t * 2.6) * .003; bx = G * .13 * cos(f - .4); hx += G * (.10 - cos(f) * .10) + (1 - T) * k * .05 * sin(f * 2);
    if (loft) { bx = -.18 * loft; o = [-.8, -.7, .7, .6]; n = [.5, .6, .2, .2]; } }
  const v = nef * (st ? 0 : 1); hx = lerp(hx, 1.16 + sin(t * 9) * .05, v); hax = lerp(hax - eyru * .10, -.28 + sin(t * 13) * .05, v); hy = lerp(hy, .64, v); hz = lerp(hz, .29, v); bx += v * .10; by -= v * .02;
  S.b[0] = til(S.b[0], bx); S.b[1] = til(S.b[1], by); S.b[2] = til(S.b[2], bz); S.hx = til(S.hx, hx); S.hy = til(S.hy, hy); S.hz = til(S.hz, hz); S.ha[0] = til(S.ha[0], hax); S.ha[1] = til(S.ha[1], max(-1.1, min(1.1, horfa)) * (1 - v * .7), min(1, dt * 6)); S.ha[2] = til(S.ha[2], eyru * .20 * (1 - v), min(1, dt * 5)); S.sk = til(S.sk, skx - T * .10);
  for (let i = 0; i < 4; i++) { S.o[i] = til(S.o[i], o[i], st === 'grefur' ? min(1, dt * 24) : e); S.n[i] = til(S.n[i], n[i], st === 'grefur' ? min(1, dt * 24) : e); h.legs[i].o.rotation.x = S.o[i]; h.legs[i].n.rotation.x = S.n[i]; h.legs[i].o.rotation.z = st === 'situr' && i > 1 ? h.legs[i].s * .12 : 0; }
  S.sv = til(S.sv, glad, min(1, dt * 4)); S.dill += dt * (3 + S.sv * 15); h.bolur.position.set(0, S.b[1], S.b[2]); h.bolur.rotation.set(S.b[0], 0, st ? 0 : sin(S.dill) * .03 * S.sv); h.hals.position.set(0, S.hy, S.hz); h.hals.rotation.set(S.hx, S.ha[1] * .45, 0); h.haus.rotation.set(S.ha[0], S.ha[1] * .55, S.ha[2]); h.skott.rotation.set(S.sk, 0, sin(S.dill) * (.07 + .30 * S.sv)); };
}
