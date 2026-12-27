/* Sprangmeistarinn: skálduð unglingsstelpa, um 16 ára. Röndóttur bolur, lopapeysa bundin um mittið, sprangband yfir öxlina og sjógrænir hárendar. Neðst: hlutirnir sem hún gefur. */
{
const T3 = THREE, { ball, spun, ring, mesh, shade, mat } = PERS.tools, { kassi, peysa } = PERS.smidi, { sin, cos, PI, abs, max, min } = Math, V = (x, y, z) => new T3.Vector3(x, y, z);
const SJOR = '#1fa79a', HAR = '#8f3516', BAND = '#e2cfa2', TEIP = '#f1ead8', ULL = '#f0ac22', BLAR = '#24324c';
const ror = (P, r, n = 40, lokud = false) => new T3.TubeGeometry(new T3.CatmullRomCurve3(P.map(p => V(...p)), lokud), n, r, 6, lokud);
const strigi = g => { const o = new T3.Mesh(g[0], g[1]); o.castShadow = o.receiveShadow = true; return o; };
/* Merkið sem einhver rispaði í bergið fyrir löngu: einföld barnateikning af pysju */
let MERKI = null; PERS.merkid = (h, litur = '#4a3020') => { MERKI ||= {}; if (!MERKI[litur]) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = litur; x.fillStyle = litur; x.lineWidth = 13; x.lineCap = x.lineJoin = 'round'; const l = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
    x.beginPath(); x.ellipse(122, 152, 62, 72, .1, 0, 7); x.stroke(); x.beginPath(); x.ellipse(142, 66, 41, 38, 0, 0, 7); x.stroke(); l([181, 58], [222, 70], [180, 82]); x.beginPath(); x.arc(152, 58, 9, 0, 7); x.fill(); l([92, 124], [80, 160], [104, 184]); l([104, 224], [98, 246], [82, 246]); l([142, 222], [146, 246], [162, 246]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; l([128 + cos(a) * 116, 128 + sin(a) * 116], [128 + cos(a) * 124, 128 + sin(a) * 124]); }
    const t = new T3.CanvasTexture(c); t.anisotropy = 8; MERKI[litur] = new T3.MeshLambertMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }); } return new T3.Mesh(new T3.PlaneGeometry(h, h), MERKI[litur]); };
PERS.meistari = () => {
  const k = PERS.kid({ skin: 0, eyes: 3, face: 1, size: 1, style: 1, hair: HAR, hat: 0, hatc: 0, coat: BLAR, pat: 4, patc: '#40577c', legs: '#4a5262', boots: '#6e3f26', neck: 2, neckc: SJOR, back: 0, backc: 0, belt: 3, rond: 1, berar: 1, urlaus: 1 }, {}, []); k.box.visible = false; k.olar.visible = false;
  /* Unglingur: hærri, leggjalengri og með minna höfuð en hetjan */
  k.g.scale.set(1.07, 1.15, 1.07); k.head.scale.set(.95, .885, .95);
  /* Sjógrænir endar á taglinu og nokkrir lokkar */
  k.har.traverse(o => { const g = o.geometry; if (!g || !g.attributes.color) return; const p = g.attributes.position, c = g.attributes.color, a = new T3.Color(SJOR), q = new T3.Color(); for (let i = 0; i < p.count; i++) { const u = min(1, max(0, (-.95 - p.getY(i)) / .55)) * 1; if (u) { q.fromBufferAttribute(c, i).lerp(a, u); c.setXYZ(i, q.r, q.g, q.b); } } });
  /* Ennisband */
  const H = k.head.children[0], E = []; const lath = new T3.LatheGeometry([[1.0, -.105], [1.035, -.09], [1.05, 0], [1.035, .09], [1.0, .105]].map(q => new T3.Vector2(...q)), 40); E.push([lath, SJOR, 0, .52, -.085, .16, 0, 0, 1.0, 1, 1.065]); for (const y of [-.055, .055]) E.push([ring(1.05, .012, 40), TEIP, 0,   .52 + y, -.085, PI / 2 + .16, 0, 0, 1.0, 1.065, 1]); H.add(mesh(E));
  /* Þykk flétta fram yfir vinstri öxl með sjógrænum enda */
  { const C = new T3.CatmullRomCurve3([[.55, -.30, -.55], [.92, -.85, -.25], [.98, -1.45, .28], [.92, -2.05, .60], [.86, -2.65, .74]].map(q => V(...q))), F = [], a = new T3.Color(HAR), b = new T3.Color(SJOR), n = 17; for (let i = 0; i < n; i++) { const u = i / (n - 1), q = C.getPoint(u), v = min(1, max(0, (u - .60) * 99)), c = '#' + a.clone().lerp(b, v).getHexString(), w = .27 * (1 - .30 * u); F.push([ball(w, 12), shade(c, i % 2 ? .06 : -.05), q.x + (i % 2 ? .075 : -.075), q.y, q.z, .25, 0, i % 2 ? .7 : -.7, .98, .66, .85]); } const e = C.getPoint(1); F.push([ball(1, 22), shade(HAR, -.02), 0, .52, -.24, 0, 0, 0, .96, .76, .93]); F.push([ring(.10, .045, 14), ULL, e.x, e.y - .13, e.z, PI / 2, 0, 0], [spun([[.001, -.34], [.07, -.20], [.10, -.04], [.06, .04]], 10), SJOR, e.x, e.y - .16, e.z]); H.add(mesh(F)); }
  const B = [];
  /* Sprangbandið, vafið og borið yfir vinstri öxl niður á hægri mjöðm */
  for (let r = 0; r < 5; r++) { const P = [], d = r * .020 - .04, z0 = .166 + (r % 2) * .012; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2, s = sin(a), c = cos(a), u = Math.sign(c) * abs(c) ** .8, w = Math.sign(s) * abs(s) ** .72; P.push([-.115 + (1 - u) * .5 * .315 + d * .85, .525 - (1 - u) * .5 * .60 + d * .55, w * (z0 - .035 * u) + .004]); } B.push([ror(P, .0125, 84, true), r % 2 ? BAND : shade(BAND, -.16)]); }
  for (let i = 0; i < 4; i++) B.push([ring(.050, .011, 16), shade(BAND, .1), .075 + i * .009, .165 - i * .016, .176, 0, PI / 2, -.5, .9, 1, 1]);
  /* Lopapeysan bundin um mittið: belti, hnútur og ermar fram, bakhluti eins og stutt pils */
  B.push([ball(.042, 12), ULL, 0, .005, .165, 0, 0, 0, 1.15, .85, .75]);
  k.bolur.add(mesh(B)); const lop = new T3.MeshToonMaterial({ map: peysa(ULL, 0, '#fbf3df').map, side: 2 });
  const vaf = (pr, f0, w, n = 34) => { const g = new T3.LatheGeometry(pr.map(q => new T3.Vector2(...q)), n, f0 - w, w * 2); g.scale(1, 1, .76); return g; };
  k.bolur.add(strigi([vaf([[.186, .035], [.206, .03], [.214, .0], [.218, -.05], [.218, -.10], [.196, -.118]], PI, PI), lop]));
  { const g = vaf([[.200, .01], [.222, -.05], [.236, -.13], [.246, -.215], [.238, -.222]], PI, 1.75), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), v = max(0, -p.getY(i)) / .22; p.setX(i, p.getX(i) * (1 + .05 * v * sin(a * 9))); p.setZ(i, p.getZ(i) * (1 + .07 * v * sin(a * 9))); } g.computeVertexNormals(); k.pils = new T3.Group(); k.pils.add(strigi([g, lop])); k.bolur.add(k.pils); }
  for (const s of [-1, 1]) { const P = [[s * .01, .0, .170], [s * .045, -.045, .190], [s * .065, -.13, .195], [s * .075, -.235, .185]], g = ror(P, .034, 14), e = strigi([g, lop]); k.bolur.add(e); k.bolur.add(mesh([[ball(.036, 10), '#fbf3df', s * .076, -.245, .184, 0, 0, 0, 1, .55, 1]])); }
  /* Hálsmen með rispaða merkinu */
  k.bolur.add(mesh([[ror([[-.075, .535, .055], [-.045, .485, .118], [0, .452, .140], [.045, .485, .118], [.075, .535, .055]], .0045, 22), '#3a2a20'], [ball(.027, 12), '#e9dcc0', 0, .432, .146, 0, 0, 0, .95, 1.12, .4]])); { const q = PERS.merkid(.05); q.position.set(0, .432, .1585); k.bolur.add(q); }
  /* Teip á úlnliðum og hnjám */
  k.elb.forEach((e, i) => e.add(mesh([-.165, -.185, -.205, -.225].map((y, j) => [ring(.034 + j % 2 * .002, .0125, 16), j % 2 ? TEIP : shade(TEIP, -.08), 0, y, 0, PI / 2 + (j % 2 ? .10 : -.08), 0, 0, .95, 1.1, 1]))));
  k.knees.forEach((q, i) => q.add(mesh([[kassi(.55), i ? SJOR : shade(SJOR, -.12), 0, -.005, .060, -.05, 0, 0, .052, .062, .024]])));
  return k; };
/* Stendur sperrt: önnur hönd á mjöðm, hin á bandinu. veif = 1 veifar */
PERS.meistariLifir = (k, dt, t, veif = 0) => { PERS.hreyfa(k, { t, dt, sp: 0, f: 0, carrying: false, ham: '', stig: 0, vind: [.4, .2] }); k.lL.rotation.set(-.02, 0, -.13); k.lR.rotation.set(-.14, .25, .15); k.knees[1].rotation.x = .22; k.merki[2] = -.02; k.merki[3] = -.14; k.bolur.rotation.z = .035; k.head.rotation.set(-.04, .12 + sin(t * .7) * .08, -.06);
  PERS.hond(k, 0, -.225, -.01, .06, 1.25); if (veif) PERS.hond(k, 1, .34 + sin(t * 6) * .05, .72, .10, .4); else PERS.hond(k, 1, .13, .30, .20, .9); k.merki[0] = k.aL.rotation.x; k.merki[1] = k.aR.rotation.x; PERS.live(k, t + 1.3, 0); };
/* Það sem Saga gefur hetjunni: teip á úlnliði og ennisband */
PERS.teip = k => k.elb.forEach(e => e.add(mesh([-.150, -.172, -.194].map((y, j) => [ring(.052, .0135, 18), j % 2 ? TEIP : shade(TEIP, -.10), 0, y, 0, PI / 2 + (j % 2 ? .10 : -.08), 0, 0, .95, 1.06, 1]))));
PERS.ennisband = (k, style) => { const w = { 3: 1.17, 6: .93, 7: .915, 8: 1.05 }[style] || 1.06, g = new T3.LatheGeometry([[.985, -.105], [1.02, -.09], [1.035, 0], [1.02, .09], [.985, .105]].map(q => new T3.Vector2(...q)), 40); k.head.children[0].add(mesh([[g, SJOR, 0, .50, -.07, .16, 0, 0, w * .95, 1, w * 1.0], ...[-.055, .055].map(y => [ring(1.036, .012, 40), TEIP, 0, .50 + y, -.07, PI / 2 + .16, 0, 0, w * .95, w, 1])])); };
/* Gamla skóflan á leynisyllunni */
PERS.skofla = () => { const g = new T3.Group(); g.add(mesh([[spun([[.022, 0], [.024, 1.0], [.020, 1.05]], 10), '#8a5f38'], [ror([[-.085, 1.06, 0], [-.08, 1.17, 0], [0, 1.20, 0], [.08, 1.17, 0], [.085, 1.06, 0], [0, 1.04, 0]], .017, 24, true), '#6b4728'], [kassi(.55), '#7d8790', 0, -.13, 0, .06, 0, 0, .120, .175, .016], [kassi(.4), '#59626a', 0, .05, 0, 0, 0, 0, .032, .10, .026], [kassi(.5), '#a3533a', .05, -.21, .012, .06, 0, 0, .045, .05, .010]])); return g; };
}
