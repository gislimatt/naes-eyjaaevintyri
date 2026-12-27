/* Auðunn sjómaður á Arnari VE 38. Teiknimyndapersóna í smekkbuxum, engin merki fyrirtækja. */
{
const T3 = THREE, { ball, spun, ring, mesh, shade } = PERS.tools, { sin, cos, PI, abs } = Math, V = (x, y, z) => new T3.Vector3(x, y, z);
const BLATT = '#1f56a6', GULT = '#ff5f14', SVART = '#17171a', GRATT = '#c9ccca';
/* Rennd skel sem nær bara hluta hringsins; miðja hennar snýr í áttina m (0 er fram) */
const skel = (pr, m, w, n = 14) => new T3.LatheGeometry(pr.map(([r, y]) => new T3.Vector2(r, y)), n, m - w, w * 2);
const ror = (P, r, n = 22) => new T3.TubeGeometry(new T3.CatmullRomCurve3(P.map(p => V(...p))), n, r, 6);
const tvilit = pr => [[skel(pr, 0, .82), GULT], [skel(pr, PI, PI - .82, 26), BLATT]];
const tviMesh = L => { const m = mesh(L); m.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.side = T3.DoubleSide; } }); return m; };
/* Smekkbuxur sjómannsins, líka verðlaun handa krakkanum */
PERS.sjobuxur = k => {
  /* Smekkbuxurnar: mjaðmir, smekkur, bak og skálmar utan yfir stígvélin */
  const b = new T3.Group(); b.scale.z = .80; k.bolur.add(b);
  b.add(tviMesh([...tvilit([[.150, -.20], [.200, -.17], [.226, -.10], [.232, -.02], [.222, .06], [.200, .12]]),
    [skel([[.202, .11], [.204, .20], [.214, .30], [.216, .345]], 0, .72), GULT], [skel([[.202, .11], [.202, .20], [.212, .27]], PI, .80), BLATT],
    [ror(Array.from({ length: 13 }, (_, i) => { const a = -.72 + i * .12; return [sin(a) * .218, .345, cos(a) * .218]; }), .008), shade(GULT, -.18)], [ror(Array.from({ length: 13 }, (_, i) => { const a = PI - .8 + i * .1333; return [sin(a) * .214, .27, cos(a) * .214]; }), .008), shade(BLATT, -.2)]]));
  /* Axlabönd sem krossast á bakinu */
  k.bolur.add(mesh([-1, 1].flatMap(s => [[ror([[s * .105, .33, .160], [s * .112, .43, .128], [s * .108, .505, .045], [s * .096, .515, -.045], [s * .045, .455, -.120], [-s * .015, .385, -.148], [-s * .06, .26, -.176]], .0145, 34), '#8d939b'], [new T3.BoxGeometry(.046, .034, .014), SVART, s * .105, .325, .170, -.1], [new T3.BoxGeometry(.044, .034, .014), SVART, -s * .062, .262, -.180]]).concat([[new T3.BoxGeometry(.05, .04, .014), SVART, 0, .405, -.150, .2], [new T3.BoxGeometry(.012, .085, .008), '#8d939b', 0, .425, .112, -.24]])));
  for (const l of [k.lL, k.lR]) l.add(tviMesh(tvilit([[.112, .05], [.122, -.02], [.119, -.16], [.110, -.32], [.106, -.45], [.100, -.475]])));
  for (const q of k.knees) q.add(tviMesh(tvilit([[.090, .05], [.106, .01], [.104, -.12], [.106, -.26], [.112, -.385], [.108, -.39]])));
};
PERS.audunn = () => {
  const k = PERS.kid({ ...PERS.fix({ skin: 1, eyes: 0, face: 2, size: 2, style: 7, hair: 6, hat: 0, hatc: 0, coat: 6, pat: 4, patc: 1, legs: 3, boots: 2, neck: 2, neckc: 0, back: 0, backc: 0, belt: 3 }), berar: 1 }, {}, []); k.box.visible = false; k.olar.visible = false; k.bolur.traverse(o => { const m = o.material; if (m && m.map && o.geometry.attributes.uv && !k.head.getObjectById(o.id)) { o.material = m.clone(); o.material.color.set('#6b6664'); } });
  PERS.sjobuxur(k);
  k.head.position.y -= .030; k.head.children[0].scale.multiply(V(1.10, 1.02, 1.06)); k.eyes.scale.set(.94, .80, 1); k.bolur.add(mesh([[spun([[.074, .50], [.068, .56], [.070, .66]], 18), '#c98f68', 0, 0, .004], [spun([[.105, .500], [.094, .545], [.088, .585], [.080, .580]], 22), '#26252a', 0, 0, -.006, 0, 0, 0, 1.08, 1, 1]]));
  /* Derhúfa, yfirvaraskegg og toppur undir vör */
  const H = k.head.children[0]; const hufa = new T3.Group(); hufa.position.set(0, .10, -.05); hufa.rotation.x = .02; H.add(hufa);
  hufa.add(tviMesh([[spun([[1.03, .24], [1.06, .32], [1.06, .44], [1.08, .58], [1.04, .78], [.92, .91], [.55, .97], [.001, .98]], 34), SVART], [ring(1.06, .03, 34), '#2b2b30', 0, .44, 0, PI / 2], [skel([[1.0, .27], [1.30, .20], [1.50, .06], [1.52, .02], [1.30, .15], [1.0, .22]], 0, .80, 20), SVART]]));
  H.add(mesh([...[-1, 1].flatMap(s => Array.from({ length: 6 }, (_, i) => { const u = i / 5; return [ball(.105 - u * .035, 8), i % 2 ? GRATT : '#dfe1dd', s * (.05 + u * .27), -.475 - u * u * .11, .925 - u * u * .11, 0, s * u * .5, s * (-.25 - u * .55), 1.25, .78, .6]; })), ...[-1, 1].flatMap(s => Array.from({ length: 4 }, (_, i) => [ball(.055 - abs(i - 1.2) * .008, 7), GRATT, s * (.17 + i * .10), .115 + sin(i * .9) * .035, .93 - i * i * .018, 0, 0, s * -.15, 1.5, .62, .5])), ...[0, 1, 2].map(i => [ball(.05 - i * .008, 7), GRATT, (i - 1) * .035, -.745 - (i === 1 ? .03 : 0), .80, 0, 0, 0, 1, 1.1, .5])]));
  k.g.scale.set(1.17, 1.10, 1.17); return k; };
/* Stendur við bátinn, vaggar rólega og veifar þegar veif er 1 */
PERS.audunnLifir = (k, dt, t, veif = 0) => { PERS.hreyfa(k, { t, dt, sp: 0, f: 0, carrying: false, ham: '', stig: 0, vind: [.4, .2] }); PERS.hond(k, 0, -.21, .02, .16, .7); if (veif) PERS.hond(k, 1, .36 + sin(t * 6) * .05, .66, .10, .4); else PERS.hond(k, 1, .21, .02, .16, .7); PERS.live(k, t + 2.1, 0); };
}
