/* Lóa pysjuvörður: skálduð, glöð og skrýtin kona á sjötugsaldri. Úfnir silfurlokkar með fjöðrum, stór kringlótt gleraugu, síð prjónakápa með bótum, sitt hvort stígvélið og pysja í hárinu. Neðst: fjöðrin sem hún gefur. */
{
const T3 = THREE, { ball, spun, ring, mesh, shade } = PERS.tools, { kassi, peysa } = PERS.smidi, { sin, cos, PI, abs, max } = Math, V = (x, y, z) => new T3.Vector3(x, y, z);
const PLOMA = '#7b3f78', RAUTT = '#cf3b2e', GULT = '#f0b22a', GRAENT = '#4d7f5a', KREM = '#f4ead2';
const fjodur = (x, y, z, rx, rz, col, s = 1) => [[ball(.15 * s, 10), col, x, y, z, rx, 0, rz, .30, 1.5, .10], [spun([[.012, -.34 * s], [.008, .20 * s]], 5), KREM, x, y, z + .012, rx, 0, rz]];
PERS.loa = () => {
  const k = PERS.kid({ skin: 0, eyes: '#5d86a8', face: 8, size: 1, style: 3, hair: '#d9d6cf', hat: 0, hatc: 0, coat: PLOMA, pat: 3, patc: GULT, legs: '#d9772f', boots: RAUTT, neck: 0, neckc: '#e0702a', back: 0, backc: 0, belt: 3, berar: 1 }, {}, []); k.box.visible = false; k.olar.visible = false;
  /* Sitt hvort stígvélið */
  k.knees[1].traverse(o => { const g = o.geometry; if (!g || !g.attributes.color) return; const c = g.attributes.color, q = new T3.Color(), a = new T3.Color(GULT); for (let i = 0; i < c.count; i++) { q.fromBufferAttribute(c, i); const h = {}; q.getHSL(h); if (h.s > .35) { a.set(GULT).multiplyScalar(.55 + h.l); c.setXYZ(i, a.r, a.g, a.b); } } });
  k.g.scale.set(1.06, 1.02, 1.06); for (const e of k.eyes.children) e.scale.y = .86;
  /* Úfnara hár: fleiri lokkar út til hliðanna, fjaðrir og blýantur */
  const H = k.head.children[0], L = []; let q0 = 5; const r = () => (q0 = q0 * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const a = .95 + r() * (PI * 2 - 1.9), y = -.45 + r() * 1.35, w = Math.sqrt(max(.1, 1 - (y / 1.35) ** 2)) * 1.20; L.push([ball(.17 + r() * .11, 8), shade('#d9d6cf', r() * .16 - .10), sin(a) * w, y, cos(a) * w * 1.02 - .10]); }
  L.push(...fjodur(1.30, .86, .20, .1, -.75, '#3b4049', 1.15), ...fjodur(1.48, .52, .16, .1, -1.1, '#f6f2e6', .95), [spun([[.030, -.42], [.030, .36], [.001, .46]], 6), GULT, -1.02, .16, .40, .9, 0, .55]);
  /* Stór kringlótt gleraugu */
  for (const s of [-1, 1]) L.push([ring(.265, .030, 30), RAUTT, s * .345, -.10, .865, 0, s * .26, 0, 1, 1, 1], [new T3.TubeGeometry(new T3.CatmullRomCurve3([V(s * .60, -.06, .77), V(s * .80, -.05, .4), V(s * .87, -.08, 0)]), 8, .022, 6), RAUTT]); L.push([new T3.TubeGeometry(new T3.CatmullRomCurve3([V(-.10, -.05, .92), V(0, .0, .97), V(.10, -.05, .92)]), 8, .024, 6), RAUTT]);
  H.add(mesh(L));
  /* Síð prjónakápa sem opnast að framan */
  const m = new T3.MeshToonMaterial({ map: peysa(PLOMA, 3, GULT).map, side: 2 }), g = new T3.LatheGeometry([[.176, .16], [.200, .06], [.222, -.05], [.250, -.20], [.285, -.36], [.312, -.50], [.300, -.515]].map(p => new T3.Vector2(...p)), 46, .30, PI * 2 - .60); g.scale(1, 1, .80); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), v = max(0, .05 - p.getY(i)) / .55, f = 1 + .07 * v * sin(a * 8 + 1); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } g.computeVertexNormals(); }
  const kapa = new T3.Mesh(g, m); kapa.castShadow = kapa.receiveShadow = true; k.bolur.add(kapa);
  const B = []; for (const [x, y, z, ry, col, w, h] of [[.176, -.20, .165, .75, GRAENT, .062, .068], [-.182, -.10, .130, -.95, '#d9772f', .056, .056], [-.215, -.36, .150, -.95, '#3f7fa8', .058, .062]]) B.push([kassi(.4), col, x, y, z, -.12, ry, 0, w, h, .010]);
  for (const [i, y] of [[0, .10], [1, .20], [2, .30]]) B.push([ball(.021, 10), [RAUTT, GULT, '#3f9fa8'][i], 0, y, .150 - (i - 1) * (i - 1) * .004, 0, 0, 0, 1, 1, .5]);
  /* Fiskur upp úr vasanum */
  B.push([kassi(.5), shade(PLOMA, -.16), .135, .02, .150, -.1, .55, 0, .062, .058, .018], [ball(.05, 10), '#b9c9d2', .135, .100, .150, 0, .5, .25, .55, 1.35, .35], [ball(.034, 8), '#93a8b5', .152, .172, .143, 0, .5, .25, 1.1, .6, .3], [ball(.008, 6), '#22262c', .128, .078, .172]);
  k.bolur.add(mesh(B));
  /* Pysja með umbúðir situr í hárinu eins og í hreiðri */
  const C = PERS.chick(), c = C.g; ATHVARF.merkja(C, 'v'); c.scale.setScalar(1.6); c.position.set(-.16, .90, -.10); c.rotation.set(-.04, -.30, .10); H.add(c); k.pysja = c;
  k.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return k; };
/* Hlær: höfuð og axlir hristast, hendur saman eða önnur upp í hárið til pysjunnar */
PERS.loaLifir = (k, dt, t, hlaer = 1) => { PERS.hreyfa(k, { t, dt, sp: 0, f: 0, carrying: false, ham: '', stig: 0, vind: [.4, .2] }); const h = hlaer * sin(t * 13) * .012; k.bolur.rotation.set(-.03 + h, 0, -.05); k.head.rotation.set(-.06 - h * 2, -.14 + sin(t * .6) * .10, -.10); k.lL.rotation.set(-.10, -.3, -.12); k.lR.rotation.set(-.02, .3, .10);
  PERS.hond(k, 0, -.300, .56, .24, .55); k.aR && PERS.hond(k, 1, .16, .12, .23, .9); k.merki = [k.aL.rotation.x, k.aR.rotation.x, k.lL.rotation.x, k.lR.rotation.x]; k.pysja.rotation.z = .10 + h * 3; PERS.live(k, t + 2.2, 0); };
/* Fjaðranælan sem hetjan fær á peysuna eftir fyrstu pysjuna sem nær sér */
PERS.fjadranaela = k => { const f = (x, y, z, rz, col, l) => [[ball(.02, 10), col, x, y, z, -.12, .35, rz, 1, l, .28], [spun([[.0035, -.034 * l / 2], [.002, .02 * l / 2]], 5), KREM, x, y, z + .006, -.12, .35, rz]]; k.bolur.add(mesh([...f(.092, .235, .152, .42, '#ef6a3a', 2.9), ...f(.118, .239, .142, .02, '#fff6e2', 2.7), ...f(.070, .245, .157, .85, '#2f3a46', 2.4), [ball(.019, 12), GULT, .102, .287, .150, 0, .35, 0, 1, 1, .5]])); };
}
