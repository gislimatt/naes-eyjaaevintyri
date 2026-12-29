/* Byrjunin á kafla 1: Amma Bobba og hetjan sitja á gyllta bekknum við málaða vegginn á NÆS og hún segir söguna um hvíta lundann.
   Klippt er á milli bekkjarins og gamla tímans. Textinn er eftir Gísla Matt, orð fyrir orð.
   Röddin: hver lína í LINUR er [sekúnda í upptökunni þegar línan byrjar, texti, heiti]. Heitið velur skotið, svo línu má bæta við eða sleppa án þess að hitt ruglist. Myndin eltir upptökuna. Ef skipt er um upptöku
   þarf bara að breyta þessum sekúndum og skránni rodd-bobba.js. Er hljóðið af gengur textinn á sama hraða. */
const KAFLI = {};
KAFLI.LINUR = [
  [0, 'Hæ, elskan. Ég er amma hans Gísla hérna á NÆS.', 'hae'],
  [6.7, 'Fyrir langa löngu voru lundarnir hér svo margir', 'margir'],
  [11.55, 'að það dimmdi oft yfir bænum um hábjartan dag.', 'dimmt'],
  [15.4, 'Fremstur flaug einn hvítur', 'hvitur'],
  [19.35, 'og allir hinir eltu hann.', 'eltu'],
  [21.35, 'Okkur var sagt að hann gæti ekki dáið,', 'dai'],
  [25.3, 'en einn daginn var hann horfinn.', 'horfinn'],
  [28.8, 'Sumir segja að hann sofi einhvers staðar.', 'sofi'],
  [33.9, 'En síðan að þetta gerðist þá hefur lundunum fækkað með hverju árinu.', 'faekkar'],
  [40.2, 'Og núna er himinninn svona.', 'svona'],
  [43.45, 'Nánast…', 'nanast'],
  [45.0, 'Nánast… tómur.', 'tomur'],
  [47.65, 'En nú er farið að rökkva,', 'rokkur'],
  [50.4, 'og þá fara pysjurnar á stjá úr lundaholunum í fyrsta sinn.', 'stja'],
  [55.65, 'Þær elta oft ljósin í bænum,', 'ljosin'],
  [58.35, 'því þær halda að þar sé sjórinn.', 'sjor'],
  [62.4, 'Þær kunna varla að fljúga strax og enda því úti um allt hér í bænum.', 'fljuga'],
  [67.75, 'Við þurfum öll að hjálpast að við að bjarga þeim,', 'bjarga'],
  [72.1, 'svo lundarnir hverfi ekki alveg.', 'hverfi'],
  [75.2, 'Viltu ekki hjálpa til?', 'hjalpa'],
  [78.35, 'Ég gef þér þetta tjald sem ég er hætt að nota.', 'tjald'],
  [81.9, 'Þú getur sofið í því á milli tarna.', 'sofa'],
  [85.7, 'Sjáumst síðar, elskan mín…', 'bless'],
  [90.6, '', 'endir']];
{
const T3 = THREE, { ball, spun, mesh, shade } = PERS.tools, { sin, cos, PI, min, max, abs, atan2, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mjuk = t => { t = clamp(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
let G = null, S = null; const autt = [];

/* Sviðið: hnit í metrum, x til hægri eftir veggnum, z út á götu, y upp. Fólk og bekkur eru í réttri stærð við dyrnar og gluggann á NÆS */
const M = 1.08, HORN = PI - .3246, MIDJA = [20.652, .93], O = [-80.4, -98.95], K = .46;
const svid = () => { const [x, z] = MIDJA, X = O[0] + K * (-.9478 * x + .3189 * z), Z = O[1] + K * (-.3189 * x - .9478 * z); return { x: X, z: Z, y: 2.925 }; };
let C0 = null; const C = (x, y, z) => { C0 ||= svid(); return [C0.x + M * (cos(HORN) * x + sin(HORN) * z), C0.y + M * y, C0.z + M * (-sin(HORN) * x + cos(HORN) * z)]; }; KAFLI.C = C;

/* Planki með mjúkum köntum, fáir þríhyrningar */
const planki = (a, b, c, r = min(a, b, c) * .45) => { const g = new T3.BoxGeometry(2 * a, 2 * b, 2 * c, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [a, b, c]; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((q, k) => abs(abs(q) - H[k]) < 1e-5 ? q : Math.sign(q) * (H[k] - r)), m = v.map((q, k) => clamp(q, r - H[k], H[k] - r)), d = v.map((q, k) => q - m[k]), l = Math.hypot(...d); p.setXYZ(i, ...m.map((q, k) => q + d[k] / l * r)); n.setXYZ(i, ...d.map(q => q / l)); } return g; };
const GYLLT = '#e2a51e', bekkur = () => { const D = shade(GYLLT, -.16), N = [], L = .62; for (const z of [-.175, -.065, .045, .155]) N.push([planki(L, .017, .048), GYLLT, 0, .445, z, 0, 0, 0]); for (const [y, z] of [[.575, -.243], [.69, -.262], [.805, -.281]]) N.push([planki(L, .045, .015), GYLLT, 0, y, z, -.165, 0, 0]);
  for (const s of [-1, 1]) { const x = s * (L - .09); N.push([planki(.024, .215, .024), D, x, .215, .150, 0, 0, 0], [planki(.024, .215, .024), D, x, .215, -.185, 0, 0, 0], [planki(.024, .225, .018), D, x, .625, -.272, -.165, 0, 0], [planki(.022, .024, .195), D, x, .405, -.015, 0, 0, 0], [planki(.018, .016, .165), D, x, .13, -.018, 0, 0, 0], [planki(.032, .015, .205), GYLLT, x, .645, -.055, 0, 0, 0], [planki(.020, .10, .020), D, x, .54, .120, 0, 0, 0]); } N.push([planki(L - .10, .014, .018), D, 0, .13, -.018, 0, 0, 0]); return mesh(N); };
const ICO = (r, d) => new T3.IcosahedronGeometry(r, d).toNonIndexed();
/* Blómapottur: [litir blóma, litur potts, stærð]. Hringlaga runni úr laufkúlum og blóm ofan á */
const pottur = (LB, PL, k = 1, n = 26) => { const N = [[spun([[.001, 0], [.12, 0], [.175, .36], [.185, .385], [.16, .385], [.15, .33], [.001, .33]], 14), PL, 0, 0, 0]]; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .02 + .17 * Math.sqrt(i / 15); N.push([ICO(.075, 1), ['#4f8a38', '#3f742e', '#62a045'][i % 3], cos(a) * r, .40 + .10 * (1 - r / .19), sin(a) * r, 0, a, 0, 1, .85, 1]); }
  for (let i = 0; i < n; i++) { const a = i * 2.4 + .7, r = .215 * Math.sqrt((i + .4) / n), h = .515 - r * r * 2.2 + .025 * sin(i * 5.1), c = LB[i % LB.length]; for (let q = 0; q < 4; q++) { const b = q * PI / 2 + i; N.push([ICO(.020, 0), c, cos(a) * r + cos(b) * .020, h, sin(a) * r + sin(b) * .020, 0, b, 0, 1, .55, 1]); } N.push([ICO(.012, 0), '#f3c43a', cos(a) * r, h + .012, sin(a) * r]); } const g = mesh(N); g.scale.setScalar(k); return g; };
/* Fólkið er nákvæmlega jafn stórt og í leiknum sjálfum (Gísli): .8 er HS í game.js */
const rett = (k, s = [1, 1, 1]) => { k.g.scale.multiply(new T3.Vector3(...s)).multiplyScalar(.8 / M); return k; };

const ljomi = r => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#fff8dccc'); g.addColorStop(.3, '#ffeeb055'); g.addColorStop(1, '#ffeeb000'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); const s = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(c), depthWrite: false, transparent: true, fog: false })); s.scale.set(r, r, 1); return s; };
/* Hvíti lundinn á flugi: fullorðinn lundi, hvítur, með gogg í lit. Fuglarnir eru í lundar.js */
const hviti = () => { const g = LUNDAR.einn(1); g.lj = ljomi(3.2); g.lj.position.z = -.1; g.add(g.lj); return g; }, ger = (n, stad, auga, d) => { const g = LUNDAR.ger(n, stad, auga, d); G.scene.add(g); return g; };

const byggja = () => { if (S) return; S = { g: new T3.Group() }; const o = svid(), g = S.g; g.position.set(o.x, o.y, o.z); g.rotation.y = HORN; g.scale.setScalar(M);   const bo = S.bobba = rett(PERS.bobba(1), PERS.BOBBA_ST), he = S.hetja = rett(PERS.kid(PERS.fix({ ...G.me.look, back: 0, svip: 1 }), {}, [])); if (he.box) he.box.visible = false; if (bo.ferna) bo.ferna.visible = false; for (const k of [bo, he]) g.add(k.g); const gi = S.gisli = rett(PERS.gisli()); gi.g.visible = false; g.add(gi.g); G.scene.add(g); };
/* Bekkurinn og blómapotturinn standa alltaf þarna, líka eftir myndina */
KAFLI.bekkur = scene => { const o = svid(), g = new T3.Group(); g.position.set(o.x, o.y, o.z); g.rotation.y = HORN; g.scale.setScalar(M); g.add(bekkur()); const mx = u => (u - 9.50) / M; for (const [x, z, LB, PL, k] of [[7.06, .00, ['#ffffff', '#fbf6ea'], '#474d55', 1.0], [8.02, -.02, ['#e8447a', '#f58bb0', '#d92b63'], '#b5623f', .84], [8.50, .03, ['#f6a21c', '#f2c230', '#ef7a26'], '#474d55', .98], [10.80, .00, ['#ffffff', '#f2c230'], '#474d55', .90], [4.98, .02, ['#7d5cc4', '#a88be0', '#f2c230'], '#474d55', .96], [4.52, .07, ['#e4432e', '#f0674a'], '#b5623f', .78]]) { const p = pottur(LB, PL, k); p.position.set(mx(x), 0, z - .12); g.add(p); } g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); scene.add(g); };
const rifa = () => { if (!S) return; for (const k of autt.splice(0)) STIL.AUTT.delete(k); G.scene.remove(S.g); for (const n of ['ger1', 'ger2']) if (S[n]) { G.scene.remove(S[n]); S[n].burt(); } if (S.hv) { G.scene.remove(S.hv); S.hv.burt(); } if (S.pysja) G.scene.remove(S.pysja.g); S = null; };
/* Sitjandi: mjaðmir á setunni, hnén fram af, hendur í kjöltu. Barnið dinglar fótunum */
const sest = (k, x, dt, t, barn) => { PERS.hreyfa(k, { t, dt, sp: 0, f: 0, carrying: false, ham: '', stig: 0, vind: [0, 0] }); const s = k.g.scale.y, H = k.lL.position.y + k.mj.position.y * 0; k.g.position.set(x, .46 + (barn ? .055 : .075) - H * s, barn ? -.05 : -.04); k.g.rotation.y = 0; for (const [l, z] of [[k.lL, -1], [k.lR, 1]]) l.rotation.set(-1.50, 0, z * (barn ? .03 : .05)); k.knees[0].rotation.x = barn ? 1.25 + sin(t * 2.6) * .22 : 1.46; k.knees[1].rotation.x = barn ? 1.25 - sin(t * 2.6) * .22 : 1.46; k.bolur.rotation.set(-.03 + sin(t * 1.3) * .012, 0, 0); if (barn) { PERS.hond(k, 0, -.17, .03, .27, .4); PERS.hond(k, 1, .17, .03, .27, .4); } else { PERS.hond(k, 0, -.05, -.02, .27, .55); PERS.hond(k, 1, .05, .01, .29, .55); } k.merki = [k.aL.rotation.x, k.aR.rotation.x, k.lL.rotation.x, k.lR.rotation.x]; PERS.live(k, t + (barn ? 0 : 1.3), 0); };
/* Svipbrigðin fylgja línunum. Hver lína: [heiti línu, sekúndur inn í hana, höfuð til hliðar, höfuð upp og niður, augu x, augu y, bros, brúnir upp, innri endi brúna, lok, kinnar, opinn munnur].
   Hlýtt bros er bara í kveðjunni og í lokin. Hún horfir út í himininn þegar hún man og aftur á krakkann. Krakkinn hlustar, segir aldrei neitt og er alltaf aðeins á eftir henni */
const SVIPUR = { bobba: [
  ['hae', 0, -.58, .03, -.50, 0, .62, .25, .05, .12, .55, 0], ['hae', 3.4, -.56, .03, -.50, 0, .30, .20, .10, .14, .25, 0], ['margir', .1, -.50, .02, -.45, 0, .12, .25, .15, .14, .10, 0], ['margir', 1.4, -.02, -.32, .10, .45, .16, .55, .20, .05, .05, 0],
  ['dai', -.2, -.58, .02, -.55, 0, .02, .12, .30, .16, 0, 0], ['dai', 1.9, -.30, .13, .05, -.45, -.02, .05, .35, .26, 0, 0], ['dai', 3.1, -.60, .02, -.55, 0, .04, .18, .35, .14, 0, 0],
  ['sofi', -.2, -.56, .04, -.55, 0, -.08, .10, .50, .20, 0, 0], ['sofi', 2.2, .06, -.24, .20, .40, -.12, .35, .55, .10, 0, 0],
  ['tomur', -.2, .02, -.30, .10, .45, -.26, .30, .75, .12, 0, 0], ['tomur', 1.9, -.16, .14, -.05, -.50, -.20, .05, .60, .36, 0, 0],
  ['rokkur', .3, -.06, -.16, .15, .30, .10, .30, .25, .12, .08, 0], ['rokkur', 2.0, -.50, .02, -.50, 0, .18, .25, .25, .14, .15, 0],
  ['hverfi', -.2, -.58, .03, -.55, 0, .02, .10, .40, .16, 0, 0], ['hverfi', 1.7, -.58, .04, -.55, 0, .10, .22, .45, .12, .05, 0], ['hjalpa', 0, -.62, .05, -.55, 0, .34, .45, .35, .06, .30, 0], ['hjalpa', 2.0, -.60, .05, -.55, 0, .60, .30, .20, .12, .50, 0],
  ['tjald', 0, -.34, .22, -.25, -.45, .32, .20, .15, .16, .30, 0], ['tjald', 1.7, -.60, .08, -.55, -.10, .44, .28, .15, .12, .40, 0], ['sofa', .4, -.60, .04, -.55, 0, .30, .22, .20, .12, .30, 0], ['bless', 0, -.60, .05, -.55, 0, .60, .25, .20, .12, .50, 0]], hetja: [
  ['hae', 0, .80, .02, .55, 0, .28, .10, 0, 0, .10, 0], ['hae', 3.8, .80, .02, .55, 0, .10, .15, 0, 0, 0, 0], ['margir', 1.9, .26, -.36, .15, .45, .06, .75, .10, -.08, 0, .10], ['margir', 3.6, .16, -.42, -.10, .50, .10, .85, .10, -.10, 0, .16],
  ['dai', -.2, .82, .02, .55, 0, 0, .25, .10, 0, 0, 0], ['dai', 2.2, .82, .02, .55, 0, -.02, .45, .15, -.05, 0, .05],
  ['sofi', -.2, .80, .02, .55, 0, -.08, .20, .35, 0, 0, 0], ['sofi', 2.9, .34, -.28, .20, .40, -.08, .45, .35, 0, 0, .05],
  ['tomur', -.2, .12, -.38, 0, .50, -.10, .45, .45, 0, 0, .07], ['tomur', 2.3, .72, .04, .55, -.10, -.14, .20, .55, .05, 0, 0],
  ['rokkur', .7, .40, -.14, .25, .25, .04, .45, .15, 0, 0, 0], ['rokkur', 2.3, .78, .02, .55, 0, .06, .35, .10, 0, 0, 0],
  ['hverfi', -.2, .80, .02, .55, 0, -.02, .40, .35, -.04, 0, .04], ['hjalpa', .9, .80, .02, .55, 0, .30, .45, 0, -.04, .15, 0],
  ['tjald', .5, .56, .22, .45, -.40, .16, .60, .05, -.05, .10, .12], ['tjald', 2.4, .30, .32, .10, -.55, .34, .50, 0, -.02, .20, .06], ['sofa', .2, .20, .34, 0, -.60, .30, .40, 0, 0, .18, 0], ['sofa', 1.6, .78, .02, .55, 0, .36, .35, 0, 0, .20, 0], ['bless', 0, .78, .02, .55, 0, .34, .40, 0, 0, .15, 0]] };
/* Hvenær lína byrjar. Vanti línuna í LINUR eru svipbrigði hennar ekki notuð */
const HVEN = n => { const l = KAFLI.LINUR.find(q => q[2] === n); return l ? l[0] : null; }, SV = {}; for (const n in SVIPUR) SV[n] = SVIPUR[n].filter(q => HVEN(q[0]) !== null).map(([h, d, ...m]) => [max(0, HVEN(h) + d), ...m]);
/* Augun fara á undan höfðinu, svipurinn kemur hægt */
const HRADI = [3.4, 3.4, 9, 9, 2.4, 3, 2.6, 5, 2.6, 4];
const leika = (a, dt) => { const T = G.clock, l = S.l ||= {}, nytt = !(abs(a - (S.la ?? -9)) < .5); S.la = a; sest(S.bobba, .30, dt, T); sest(S.hetja, -.32, dt, T, 1); const tal = KAFLI.tal(a);
  for (const n of ['bobba', 'hetja']) { const K = SV[n], k = S[n]; let i = K.length - 1; while (i && K[i][0] > a) i--; const m = K[i].slice(1); if (nytt || !l[n]) l[n] = [...m]; const q = l[n]; for (let j = 0; j < 10; j++) q[j] = lerp(q[j], m[j], 1 - Math.exp(-dt * HRADI[j]));
    const b = n === 'bobba', w = b ? 0 : 1.9, kinkar = (h, d, l) => { const q = HVEN(h); return q === null ? 0 : sin(clamp((a - q - d) / l) * PI * (l > 1 ? 2 : 1)) ** 2; }, ja = b ? 0 : (kinkar('hjalpa', 1.5, 1.3) + kinkar('hae', 2.4, .9) * .8) * .10;
    k.head.rotation.set(q[1] + sin(T * .9 + w) * .012 + ja + (b ? tal * .045 : 0), q[0] + sin(T * .53 + w) * .022, sin(T * .41 + w) * .02 + (b ? -.03 : .04) * max(0, 1 - abs(q[1]) * 4)); if (b) k.bolur.rotation.x += tal * .012;
    /* Blikkar ójafnt og oftar þegar hún segir það sorglega */
    const c = (T + w * 1.3) % 7.3, bl = [.9, 3.6, 3.95, 6.1].reduce((s, x, j) => j === 2 && !b ? s : max(s, 1 - abs(c - x) / .085), 0); k.eyes.scale.y = max(.08, 1 - max(0, bl));
    k.svip({ gx: q[2] + sin(floor(T * .7 + w) * 7.3) * .05, gy: q[3], b: q[4], bh: q[5] + (b ? tal * .10 : 0), bv: q[6], lok: q[7], kinn: q[8], o: b ? tal * .62 : q[9] }); } tjaldid(a); };
/* Samanbrotna tjaldið: það er í kjöltu Ömmu Bobbu og hún réttir hetjunni það */
const rulla = () => { const N = [[new T3.CylinderGeometry(.078, .078, .36, 16).rotateZ(PI / 2), '#e0913a', 0, 0, 0], [new T3.CylinderGeometry(.050, .050, .366, 14).rotateZ(PI / 2), '#f3e4c4', 0, 0, 0], [new T3.CylinderGeometry(.022, .022, .372, 10).rotateZ(PI / 2), '#b9552c', 0, 0, 0]]; for (const x of [-.10, .10]) N.push([new T3.CylinderGeometry(.082, .082, .026, 16, 1).rotateZ(PI / 2), '#7d5a3c', x, 0, 0], [planki(.013, .012, .016), '#d9b65a', x, .055, .060, -.8, 0, 0]); N.push([planki(.13, .008, .012), '#7d5a3c', 0, .098, 0], [planki(.010, .014, .012), '#7d5a3c', -.12, .088, 0], [planki(.010, .014, .012), '#7d5a3c', .12, .088, 0]); return mesh(N); };
const hv1 = new T3.Vector3(), halda = (k, i, x, y, z, ut, w) => { hv1.set(x, y, z); S.g.localToWorld(hv1); k.g.updateWorldMatrix(true, true); (i ? k.aR : k.aL).parent.worldToLocal(hv1); const l = k === S.bobba ? [i ? .05 : -.05, i ? .01 : -.02, i ? .29 : .27] : [i ? .17 : -.17, .03, .27]; PERS.hond(k, i, lerp(l[0], hv1.x, w), lerp(l[1], hv1.y, w), lerp(l[2], hv1.z, w), ut); };
const tjaldid = a => { const h = HVEN('tjald'); if (h === null || !S.g.visible) return; if (a < h - .02) { if (S.tj) S.tj.visible = false; return; } if (!S.tj) { S.tj = rulla(); S.tj.traverse(q => { q.castShadow = true; }); S.tj.scale.setScalar(.84); S.g.add(S.tj); } S.tj.visible = true;
  const t = a - h, u = mjuk((t - 1.5) / 1.5), upp = sin(u * PI), x = lerp(.30, -.32, u), y = lerp(.665, .690, u) + upp * .10, z = lerp(.20, .20, u) + upp * .12; S.tj.position.set(x, y, z); S.tj.rotation.set(0, upp * -.22, upp * .06);
  const wb = 1 - mjuk((t - 2.7) / .7), wh = mjuk((t - 1.9) / .7); if (wb > 0) for (const i of [0, 1]) halda(S.bobba, i, x + (i ? .085 : -.085), y - .045, z + .05, .55, wb); if (wh > 0) for (const i of [0, 1]) halda(S.hetja, i, x + (i ? .085 : -.085), y - .045, z + .05, .55, wh); };
const aBekk = h => (t, dt) => { hitaBuid(); leika(HVEN(h) + t, dt); };
/* Hversu hátt hún talar á þessari sekúndu (0 til 1), svo munnurinn fylgi röddinni. Reiknað einu sinni úr upptökunni. Sé hljóðið af hreyfist munnurinn á meðan línan er sögð */
const HZ = 30; let umslag = null; const reiknaUmslag = b => { const d = b.getChannelData(0), n = floor(b.length / b.sampleRate * HZ), w = b.sampleRate / HZ, U = new Float32Array(n); let h = 0; for (let i = 0; i < n; i++) { let s = 0; const o = floor(i * w), m = floor(w); for (let j = 0; j < m; j += 4) s += d[o + j] * d[o + j]; U[i] = Math.sqrt(s / m * 4); h = max(h, U[i]); } const V = Float32Array.from(U).sort(), topp = V[floor(n * .95)] || h || 1; for (let i = 0; i < n; i++) U[i] = clamp((U[i] / topp - .06) * 1.15); umslag = U; };
KAFLI.tal = a => { if (umslag) { const f = max(0, a * HZ), i = floor(f), q = j => umslag[min(umslag.length - 1, max(0, j))] || 0; return a * HZ < umslag.length ? lerp(q(i), q(i + 1), f - i) * .7 + (q(i - 1) + q(i + 2)) * .15 : 0; } const L = KAFLI.LINUR; let i = L.length - 1; while (i && L[i][0] > a) i--; const t = a - L[i][0], n = L[i][1].length * .066; return t > .2 && t < n ? (.35 + .35 * sin(t * 13)) * (.6 + .4 * sin(t * 4.7)) * clamp((n - t) * 4) : 0; }; KAFLI.umslag = u => { umslag = u; };
const skuggi = v => { const e = document.querySelector('#kmynd .skuggi'); if (e) e.style.opacity = v; };

/* Röddin er sótt þegar byrjað er á nýrri sögu og fer í gang um leið og hún er tilbúin, á réttum stað miðað við myndina */
let R = null;
let sott = 0; /* 0 ekki byrjað, 1 í gangi, 2 komin, 3 gafst upp */
/* Skráin er stór: hún er sótt um leið og sagan er á forsíðunni, og reynt aftur ef sambandið dettur út */
KAFLI.saekjaRodd = () => { R ||= { u: null, ac: null, s: null }; if (KAFLI.RODD) { sott = 2; return; } if (sott === 1) return; sott = 1; let n = 0; const reyna = () => { const e = document.createElement('script'); e.src = 'rodd-bobba.js?v=87' + (n ? '&r=' + n : ''); e.onload = () => { sott = KAFLI.RODD ? 2 : 3; }; e.onerror = () => { e.remove(); if (++n < 6) setTimeout(reyna, 700 * n); else sott = 3; }; document.head.append(e); }; reyna(); };
/* Á atriðið að bíða? Já, á meðan röddin er á leiðinni og kveikt er á hljóði */
const bidur = () => { const h = G.hljod(); return !!(R && h.a && h.AC && h.AC.state === 'running' && !R.b && !R.villa && sott !== 3); };
const thegja = () => { if (R && R.s) { try { const n = R.ac.currentTime; R.g.gain.setTargetAtTime(0, n, .05); R.s.stop(n + .3); } catch (e) { /* þegar hætt */ } } R = null; G.daufa(1); };
const rodd = nu => { const h = G.hljod(); if (!R || !h.AC || !KAFLI.RODD) return null; if (!R.u) { R.u = 1; const b = Uint8Array.from(atob(KAFLI.RODD), c => c.charCodeAt(0)), q = R; h.AC.decodeAudioData(b.buffer, x => { q.b = x; reiknaUmslag(x); }, () => { q.villa = 1; }); }
  if (!R.b || h.AC.state !== 'running') return null; if (R.ac !== h.AC) { if (nu > R.b.duration - .5) return null; R.ac = h.AC; R.g = h.AC.createGain(); R.s = h.AC.createBufferSource(); R.s.buffer = R.b; R.s.connect(R.g).connect(h.TAL || h.UT); R.g.gain.setValueAtTime(0, h.AC.currentTime); R.g.gain.linearRampToValueAtTime(2.2, h.AC.currentTime + .08); R.s.start(0, max(0, nu)); R.t0 = h.AC.currentTime - nu; G.daufa(.38); } const t = h.AC.currentTime - R.t0; return t < R.b.duration ? t : null; };

/* Pysjan. stada setur hana á flug eða í veltu um miðjuna á búknum: halli 0 er standandi, 1,2 á flugi. op segir hve útbreiddir vængirnir eru og slag hvar þeir eru í takinu */
const q1 = new T3.Quaternion(), q2 = new T3.Quaternion(), XA = new T3.Vector3(1, 0, 0), ZA = new T3.Vector3(0, 0, 1), mv = new T3.Vector3(), KV = .40;
const pysja = () => { if (!S.pysja) { const c = S.pysja = PERS.chick('dunud'); c.g.scale.setScalar(1.2); c.g.traverse(o => { o.frustumCulled = false; }); G.scene.add(c.g); } S.pysja.g.visible = true; return S.pysja; };
const stada = (c, x, y, z, snu, halli, velta, op, slag) => { const g = c.g; g.rotation.set(halli, snu, velta, 'YXZ'); mv.set(0, KV * g.scale.y, 0).applyEuler(g.rotation); g.position.set(x - mv.x, y - mv.y, z - mv.z); for (const [v, h] of [[c.l, -1], [c.r, 1]]) v.quaternion.copy(q1.setFromAxisAngle(XA, -.75 * min(halli, 1.3) * op)).multiply(q2.setFromAxisAngle(ZA, h * op * (1.42 + .62 * sin(slag)))); };
/* Mjúk leið í gegnum punkta [sekúnda, x, y, z] */
const leid = (P, t) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)], h = c[0] - b[0], u = clamp((t - b[0]) / h), u2 = u * u, u3 = u2 * u; return [1, 2, 3].map(j => (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * (c[j] - a[j]) / (c[0] - a[0]) * h + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * (d[j] - b[j]) / (d[0] - b[0]) * h); };
/* Fyrsta flugið, frá Heimakletti og inn að ljósunum */
const yfirBae = (T, txt) => { let c = null; const A = [-16, 44, -226], B = [-58, 18, -138], at = u => [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * u), p = at(0), a = atan2(B[0] - A[0], B[2] - A[2]), bak = (v, d, h) => [v[0] - sin(a) * d, v[1] + h, v[2] - cos(a) * d];
  return { T, txt, timi: .10, midja: [-60, -190], p: bak(p, 4.4, .95), q: bak(p, -14, -2.2), p2: bak(at(.8), 3.7, .75), q2: bak(at(.8), -14, -2.4), jafnt: 1, inn: () => { S.g.visible = false; c = pysja(); }, upd: t => { const v = at(t / T * .8), s = sin(t * 2.3) * .45; stada(c, v[0] + s * cos(a), v[1] + sin(t * 3.1) * .22, v[2] - s * sin(a), a + cos(t * 2.3) * .16, 1.12 + sin(t * 3.1 + 1) * .08, -cos(t * 2.3) * .24, 1, t * 27); c.h.rotation.set(-.62, sin(t * 1.4) * .25, 0); if (t % 1.9 < .02) G.peep(.035); }, ut: () => { if (c) c.g.visible = false; c = null; } }; };
/* Hún villist að ljósastaur rétt hjá NÆS og lendir í grasinu við hliðina: ein pysja og ein samfelld leið í báðum skotunum. Hún veltur tvo hringi, sest upp, hristir sig og lítur í kringum sig, ómeidd */
const STAUR = [-100, -67.3], GRAS = [-104.2, -63];
const lending = (T0, Tb, Tc) => { const Ta = max(T0, 6.3), D = Ta - T0; /* sé línan stutt sleppum við byrjun flugsins */ const l = Math.hypot(GRAS[0] - STAUR[0], GRAS[1] - STAUR[1]), e = [(GRAS[0] - STAUR[0]) / l, (GRAS[1] - STAUR[1]) / l], y0 = W.terrain(...GRAS), P = (d, t, h) => [STAUR[0] + e[0] * d + e[1] * t, y0 + h, STAUR[1] + e[1] * d - e[0] * t], PP = (s, d, t, h) => [s, ...P(d, t, h)];
  const MID = [0, 2].map(i => P(9.8, 3.4, 0)[i]); let c = null; const LENT = Ta + 1.35, VELT = 2.3, a0 = [5.0, -1.9], a1 = [6.1, .75], jord = (d, t) => { const q = P(d, t, 0); return W.terrain(q[0], q[2]); }, OX = .42 * 1.2, OY = .27 * 1.2;
  const FLUG = [PP(0, -15, -5.5, 9.5), PP(1.5, -6, -3.2, 6.6), PP(2.6, .4, -2.2, 4.7), PP(3.5, 2.3, .2, 4.3), PP(4.3, .7, 1.9, 4.9), PP(5.0, -1.5, .3, 5.3), PP(5.7, .2, -2.5, 4.4), PP(Ta, 2.4, -4.0, 3.3), PP(LENT, a0[0], a0[1], .42), PP(LENT + .4, a0[0] + .5, a0[1] + 1.1, .2)];
  const snuningur = t => { const a = leid(FLUG, t - .06), b = leid(FLUG, t + .06); return [atan2(b[0] - a[0], b[2] - a[2]), (b[1] - a[1]) / .12]; };
  const rek = (() => { const a = P(a0[0], a0[1], 0), b = P(a1[0], a1[1], 0); return atan2(b[0] - a[0], b[2] - a[2]); })(), heim = atan2(e[0], e[1]) + .10;
  /* Nokkur strá þyrlast upp þar sem hún veltur */
  const STRA = 16; let bitar = null, nst = 0; const byggjaStra = () => { const m = ['#7fa845', '#94bb55', '#5f8a35'].map(c => new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(.62), side: 2 })), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([-.014, 0, 0, .014, 0, 0, .004, .17, .02], 3)); bitar = Array.from({ length: STRA }, (_, i) => { const o = new T3.Mesh(g, m[i % 3]); o.visible = false; o.t0 = -9; G.scene.add(o); return o; }); };
  /* Mjúkur skuggi undir henni og nokkrir grastoppar þar sem hún sest, svo hún sitji í grasinu en ekki ofan á því */
  let blettur = null, toppar = null; const byggjaSaeti = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(8,14,10,.80)'); gr.addColorStop(.45, 'rgba(8,14,10,.45)'); gr.addColorStop(1, 'rgba(8,14,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    blettur = new T3.Mesh(new T3.PlaneGeometry(1.25, 1.25).rotateX(-PI / 2), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); G.scene.add(blettur);
    const p = [], k = [], litir = ['#3f5f24', '#4d7229', '#5c8632', '#688f3a'].map(q => new T3.Color(q)), h = i => { const v = sin(i * 127.1 + 3.7) * 43758.5; return v - floor(v); };
    for (let i = 0; i < 150; i++) { const naer = i < 46, a = naer ? i / 46 * 2 * PI + h(i) * .2 : h(i) * 2 * PI, ra = naer ? .20 + h(i + 400) * .16 : .42 + Math.sqrt(h(i + 400)) * 2.0, q = P(a1[0] + cos(a) * ra, a1[1] + sin(a) * ra, 0), y = W.terrain(q[0], q[2]) - .02, hh = naer ? .10 + h(i + 90) * .10 : .16 + h(i + 90) * .22, w = .012 + h(i + 50) * .010, b = h(i + 20) * 2 * PI, cb = cos(b), sb = sin(b), hx = .10 * hh / .2 + (h(i + 7) - .5) * .10, hz = (h(i + 9) - .5) * .12, l = litir[i % 4];
      const mx = q[0] + hx * .35, mz = q[2] + hz * .35, my = y + hh * .6; p.push(q[0] - cb * w, y, q[2] - sb * w, q[0] + cb * w, y, q[2] + sb * w, mx + cb * w * .7, my, mz + sb * w * .7, q[0] - cb * w, y, q[2] - sb * w, mx + cb * w * .7, my, mz + sb * w * .7, mx - cb * w * .7, my, mz - sb * w * .7, mx - cb * w * .7, my, mz - sb * w * .7, mx + cb * w * .7, my, mz + sb * w * .7, q[0] + hx, y + hh, q[2] + hz); for (const v of [.55, .55, .85, .55, .85, .85, .85, .85, 1.1]) k.push(l.r * v, l.g * v, l.b * v); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(k, 3)); toppar = new T3.Mesh(g, new T3.MeshBasicMaterial({ vertexColors: true, side: 2 })); G.scene.add(toppar); };
  const saeti = () => { const q = c.p, y = W.terrain(q[0], q[2]), hh = max(0, q[1] - y - .9); blettur.position.set(q[0], y + .03, q[2]); blettur.material.opacity = 1 / (1 + hh * hh * 1.5); blettur.scale.setScalar(1 + hh * .35); };
  const sudar = (x, y, z, n) => { for (let i = 0; i < n; i++) { const o = bitar[nst++ % STRA], a = nst * 2.4; o.t0 = c.t; o.v = [sin(a) * (.5 + (nst % 3) * .35), 1.5 + (nst % 4) * .32, cos(a) * (.5 + (nst % 3) * .35)]; o.o = [x + sin(a) * .15, y, z + cos(a) * .15]; } };
  const straLifa = t => { for (const o of bitar) { const u = t - o.t0; o.visible = u >= 0 && u < 1.1; if (o.visible) { o.position.set(o.o[0] + o.v[0] * u * (1 - u * .3), o.o[1] + o.v[1] * u - 2.1 * u * u, o.o[2] + o.v[2] * u * (1 - u * .3)); o.rotation.set(u * 5 + o.id, o.id * 1.7, u * 3); o.scale.setScalar(1 - u * .5); } } };
  const syna = t => { let p, k = 0; if (t < LENT) { p = leid(FLUG, t); const [a, vy] = snuningur(t), b = snuningur(t + .12)[0], bg = Math.max(-.6, min(.6, atan2(sin(b - a), cos(b - a)) * -1.6)), f = mjuk((t - Ta) / 1.35); stada(c, p[0], p[1] + sin(t * 5.1) * .06 * (1 - f), p[2], a, lerp(1.10 - clamp(vy * .06, -.25, .25), .55, mjuk((t - LENT + .5) / .5)), bg + sin(t * 4.3) * .07, 1, t * lerp(27, 40, f)); c.h.rotation.set(-.6, sin(t * 1.9) * .2, 0); return p; }
    const s = t - LENT, u = clamp(s / VELT), k2 = 1 - (1 - u) ** 2.1, d = lerp(a0[0], a1[0], k2), h = lerp(a0[1], a1[1], k2), eft = s - VELT, th = eft < 0 ? lerp(.55, PI * 4, k2) : PI * 4 + .30 * Math.exp(-eft * 3.2) * sin(eft * 8.5), hopp = max(0, sin(clamp(s / .55) * PI)) * .20 + max(0, sin(clamp((s - .55) / .45) * PI)) * .07, c1 = Math.hypot(OX * cos(th), OY * sin(th)), stend = mjuk((eft + .25) / .5); p = P(d, h, 0); p[1] = jord(d, h) + lerp(c1, KV * 1.2, stend) + hopp - lerp(.05, .155, stend);
    /* Hristir sig og snýr sér svo að myndavélinni */
    const hr = clamp((eft - 1.15) / .85), hrist = hr > 0 && hr < 1 ? sin(hr * PI) : 0, sn = mjuk((eft - 2.15) / .7), x = eft - 2.9, vaengur = u < 1 ? .55 * (1 - u) + .12 : .12 * Math.exp(-max(0, eft) * 4) + hrist * .30;
    stada(c, p[0], p[1] + (sn > 0 && sn < 1 ? abs(sin(sn * PI * 3)) * .035 : 0), p[2], rek + atan2(sin(heim - rek), cos(heim - rek)) * sn + sin(s * 46) * hrist * .16, th, (u < 1 ? sin(u * 9) * .22 * (1 - u) : 0) + (sn > 0 && sn < 1 ? sin(sn * PI * 3) * .10 : 0), vaengur, s * (hrist ? 44 : 20));
    /* Ringluð fyrst, svo forvitin */
    const ring = eft > 0 ? mjuk(eft / .3) * (1 - mjuk((eft - .9) / .3)) : 0, lit = mjuk(x / .35) - mjuk((x - .75) / .35), lit2 = mjuk((x - .95) / .35) - mjuk((x - 1.7) / .3); c.h.rotation.set((1 - mjuk((s - VELT * .75) / .5)) * .5 + ring * sin(eft * 7) * .16 - lit2 * .10, ring * cos(eft * 7) * .24 + sin(s * 46 + 1) * hrist * .5 + lit * .55 - lit2 * .15, ring * sin(eft * 7 + .6) * .14 + lit2 * .30);
    return p; };
  const hljod = t => { const s = t - LENT; const v = (k, x, f) => { if (!c[k] && s > x) { c[k] = 1; f(); } }; v('b1', 0, () => { const p = c.p; G.tone(150, 85, .13, .09); G.peep(.06); sudar(p[0], p[1] + .1, p[2], 9); }); v('b2', .55, () => { const p = c.p; G.tone(130, 80, .10, .05); sudar(p[0], p[1], p[2], 6); }); v('b3', 1.05, () => sudar(c.p[0], c.p[1], c.p[2], 4)); v('b5', VELT + 3.0, () => G.peep(.05)); };
  const inn = () => { S.g.visible = false; if (!c) { c = pysja(); delete c.m; for (const k of ['b1', 'b2', 'b3', 'b5']) delete c[k]; if (!bitar) byggjaStra(), byggjaSaeti(); } }, ut = () => { if (c) c.g.visible = false; for (const o of bitar || []) G.scene.remove(o); for (const o of [blettur, toppar]) if (o) { G.scene.remove(o); o.geometry.dispose(); o.material.dispose(); } bitar = blettur = toppar = null; c = null; }, B = { p: P(10.2, -.9, 1.15), q: P(4.6, -2.6, 2.4) };
  const elt = t => { const n = c.p, k = 1 - Math.exp(-t.dt * 5), f = mjuk((t.t - 3.4) / 3.2), m = [n[0], lerp(n[1], y0 + .62, .6) + (simi() ? .10 : -.26), n[2]]; if (!c.m) c.m = [...m]; for (let i = 0; i < 3; i++) c.m[i] = lerp(c.m[i], m[i], t.t < .1 ? 1 : k); B.q.splice(0, 3, ...c.m); B.p.splice(0, 3, ...P(lerp(10.0, 8.75, f), lerp(-1.0, .85, mjuk((t.t - .6) / 3.6)), lerp(1.15, .92, f))); };
  return [{ T: T0, timi: .10, midja: MID, p: P(10.8, -1.4, 1.2), q: P(0, -.6, 4.4), p2: P(10.2, -1.0, 1.15), q2: P(1.0, -1.6, 3.7), beint: 1, vidd: 62, inn, upd: t => { c.p = syna(t + D); saeti(); if (t % 1.7 < .02 && t > .6) G.peep(.045); }, ut: () => {} },
    { T: Tb, timi: .10, midja: MID, p: B.p, q: B.q, vidd: 56, beint: 1, inn, upd: (t, dt) => { c.t = t; c.p = syna(Ta + t); hljod(Ta + t); straLifa(t); saeti(); elt({ t, dt }); }, ut: () => {} },
    { T: Tc, timi: .10, midja: MID, p: B.p, q: B.q, vidd: 56, jafnt: 1, beint: 1, inn: () => {}, upd: (t, dt) => { t += Tb; c.t = t; c.p = syna(Ta + t); hljod(Ta + t); straLifa(t); saeti(); elt({ t, dt }); }, ut }]; }; /* þriðja skotið er framhald af lendingunni með nýjum texta */

/* Sama sjónarhornið yfir bæinn þrisvar: fullur himinn, og svo tómur */
const BAER = { hetja: 0, midja: [-60, -110], p: [-70, 8.9, -88], q: [40, 46, -330], timi: .88 };
const simi = () => innerWidth < innerHeight, taeki = n => Math.round(n * (G.lettur && G.lettur() ? .6 : 1));
/* Grasið og smáhlutirnir í kringum hetjuna eru smíðuð einu sinni, við lendingarstaðinn, og standa kyrr alla myndina. Áður var allt smíðað upp á nýtt í hvert sinn sem klippt var á annan stað og þá hikstaði í símum. Í síðasta skotinu færist það aftur að NÆS í stuttum skrefum */
const planta0 = STIL.plant; let frost = null; STIL.plant = (x, z) => frost ? planta0(frost[0], frost[1]) : planta0(x, z);
/* Fuglarnir eru teiknaðir í fyrsta rammanum, langt undir jörðinni, svo skjákortið sé búið að taka við þeim */
let hitun = 0; const hita = f => { frost = [...GRAS]; /* engin blóm þar sem pysjan veltur, þau stingast í gegnum hana */ { const fyrir = new Set(STIL.AUTT); STIL.autt(-104.6, -62.6, 2); for (const k of STIL.AUTT) if (!fyrir.has(k)) autt.push(k); } f(); S.ger1.visible = S.ger2.visible = S.hv.visible = true; S.ger1.U.off.value.set(0, -3000, 0); S.ger2.U.off.value.set(0, -3000, 0); S.hv.position.y = S.pysja.g.position.y = -3000; hitun = 1; S.hv.children[0].onAfterRender = () => { if (hitun === 1) hitun = 2; }; };
const hitaBuid = () => { if (hitun === 2 && S) hitun = 0, S.ger1.visible = S.ger2.visible = S.hv.visible = S.pysja.g.visible = false; };
KAFLI.opnun = (g, end) => { G = g; KAFLI.saekjaRodd(); byggja(); const L = KAFLI.LINUR, b = C0 ||= svid(), P = [b.x, b.z], KV = .965, NR = h => L.findIndex(q => q[2] === h), T = h => { const i = NR(h); return i < 0 ? 0 : L[i + 1][0] - L[i][0]; }, s = (h, o) => ({ T: T(h), txt: L[NR(h)][1], ...o }), bk = (i, p, q, p2, q2, o = {}) => s(i, { timi: KV, midja: P, p: C(...p), q: C(...q), p2: C(...p2), q2: C(...q2), upd: aBekk(i), beint: 1, vidd: 50, ...o, inn: () => { S.g.visible = true; skuggi(0); if (o.inn) o.inn(); } });
  const burt = f => () => { S.g.visible = false; if (f) f(); }, HV = [-21, 62.4, -257], HAF = { midja: [-30, -200], vidd: 74 }, af = () => { S.ger2.visible = S.hv.visible = false; }, pv = lending(T('sjor'), T('fljuga'), T('bjarga'));
  /* Allt þungt er smíðað og sent á skjákortið áður en sagan byrjar (hita), svo ekkert hiksti þegar klippt er á milli */
  const gerEitt = () => S.ger1 ||= ger(taeki(8000), () => { const u = Math.random() ** .75, z = -122 - u * 360; return [-70 + (-88 - z) * .42 + (Math.random() * 2 - 1) * (80 + u * 230), 20 + u * 14 + Math.random() * (46 + u * 130), z, (1.5 + Math.random() * 1.1) * (.9 + u * .8)]; }, BAER.p, [26, 75]), gerTvo = () => { S.ger2 ||= ger(taeki(4600), i => { if (i < 34) { const d = 5.4 + i * .72, h = i % 2 ? 1 : -1, v = (i * .618 % 1) * 2 - 1; return [HV[0] - d + Math.random() * .8, HV[1] - .2 + v * (2.0 + d * .42), HV[2] + h * (1.3 + d * .34) * (.45 + Math.random() * .75), 1.8 + Math.random() * .45]; } const d = Math.random() ** .75 * 190 + 9, w = 3 + d * .55, v = Math.random() * 2 - 1; return [-23 - d, 62 + v * w * .5 + d * .05, -262 + (Math.random() * 2 - 1) * w, (1.8 + Math.random() * .6) * (1 + d * .003)]; }, [-20, 58.5, -240], [30, 85]); if (!S.hv) { S.hv = hviti(); S.hv.scale.setScalar(3.0); G.scene.add(S.hv); } };
  hita(() => { gerEitt(); gerTvo(); pysja(); });
  const hvitt = n => burt(() => { gerTvo(); S.ger2.visible = true; S.hv.visible = true; if (n) G.jingle([523, 784]); });
  /* Myndavélin fylgir hvíta lundanum á flugi */
  const elta = (n, p, q, a = 0) => ({ p: [p[0] + a * 1.9, p[1], p[2]], q: [q[0] + a * 1.9, q[1], q[2]], p2: [p[0] + (a + n) * 1.9, p[1] + .4, p[2] - 1], q2: [q[0] + (a + n) * 1.9, q[1] + .3, q[2]] });
  /* Sýnir bara hluta af hópnum */
  const hlutfall = k => S.ger1.children.forEach(o => { const q = o.geometry; q.n0 ||= q.instanceCount; q.instanceCount = Math.ceil(q.n0 * k); });
  const SKOT = {
    hae: () => bk('hae', [.9, 1.35, 4.6], [-.45, .95, 0], [.45, 1.2, 3.2], [-.20, .92, 0], { vidd: 58 }),
    margir: () => bk('margir', [-.75, 1.12, 2.1], [.05, 1.0, 0], [-1.0, .80, 1.75], [.02, 1.16, 0], { vidd: 48, beint: 0 }),
    dimmt: () => s('dimmt', { ...BAER, q2: [40, 58, -330], inn: burt(() => { gerEitt(); S.ger1.visible = true; hlutfall(1); }), upd: t => { const k = mjuk(t / min(4.6, T('dimmt'))), U = S.ger1.U; U.t.value = t; U.off.value.set(-330 * (1 - k) + t * 5, 10 * (1 - k), 0); skuggi(.44 * mjuk((t - .6) / min(3.4, T('dimmt') - .8))); if (t > .2 && (t * 5 | 0) !== ((t - .016) * 5 | 0)) G.tone(92, 58, .16, .035, 'sine'); }, ut: () => { S.ger1.visible = false; skuggi(0); } }),
    hvitur: () => s('hvitur', { ...HAF, timi: .735, ...elta(T('hvitur'), [-20, 58.5, -238], [-23.5, 62.6, -262]), jafnt: 1, beint: 1, inn: hvitt(1), upd: t => flug(t, 0), ut: af }),
    eltu: () => s('eltu', { ...HAF, timi: .735, ...elta(T('eltu'), [-14, 66, -243], simi() ? [-26, 61, -262] : [-34, 61, -262], T('hvitur')), jafnt: 1, vidd: 80, inn: hvitt(), upd: t => flug(t + T('hvitur'), 0), ut: af }),
    dai: () => bk('dai', [-.55, 1.12, 1.95], [.25, 1.03, 0], [-.4, 1.12, 1.5], [.27, 1.07, 0], { vidd: 40, beint: 0 }),
    horfinn: () => { const l = T('horfinn'); return s('horfinn', { ...HAF, timi: .80, ...elta(l, [-20, 58.5, -238], [-23.5, 63, -262], T('hvitur')), inn: hvitt(), upd: t => flug(t + T('hvitur'), mjuk((t - l * .22) / (l * .55))), ut: af }); },
    /* Sama sjónarhorn og þegar dimmdi, en lundunum fækkar jafnt og þétt */
    faekkar: () => { const l = T('faekkar'); return s('faekkar', { ...BAER, timi: .90, p2: [-70, 9.4, -90], q2: [40, 52, -330], beint: 1, inn: burt(() => { gerEitt(); S.ger1.visible = true; hlutfall(.42); }), upd: t => { const U = S.ger1.U, k = clamp(t / l); U.t.value = t; U.off.value.set(t * 5, k * 6, 0); hlutfall(.42 * (1 - mjuk(k * 1.04)) ** 1.6 + .0012); }, ut: () => { S.ger1.visible = false; hlutfall(1); } }); },
    /* Ef orðrómurinn um að hann sofi verður með */
    sofi: () => bk('sofi', [.35, 1.15, 2.1], [0, 1.0, 0], [.25, 1.14, 1.75], [0, 1.04, 0], {}),
    svona: () => s('svona', { ...BAER, timi: .93, p: [-70, 9.4, -90], q: [40, 52, -330], q2: [40, 46, -330], beint: 1, inn: burt(() => { G.tone(294, 247, 1.6, .03, 'sine'); }) }),
    nanast: () => s('nanast', { ...HAF, timi: .93, p: [-20, 58.5, -238], q: [-23.5, 66, -262], p2: [-19, 58.6, -238], q2: [-20, 66.3, -262], jafnt: 1, beint: 1, inn: burt() }),
    /* „tómur“: þau horfa bæði upp í tóman himininn */
    tomur: () => bk('tomur', [-.10, .92, 1.75], [0, 1.10, 0], [-.05, .95, 1.62], [0, 1.09, 0], { timi: .955, vidd: 50 }),
    rokkur: () => bk('rokkur', [.80, 1.18, 2.3], [-.03, .98, 0], [.55, 1.15, 1.95], [-.02, 1.0, 0], { timi: .995, beint: 0 }),
    stja: () => yfirBae(T('stja'), L[NR('stja')][1]),
    ljosin: () => s('ljosin', { timi: .10, midja: [-60, -190], p: [-6, 50, -236], q: [-90, -4, -60], p2: [-14, 44, -222], q2: [-90, -4, -60], jafnt: 1, beint: 1, inn: burt() }),
    sjor: () => ({ ...pv[0], txt: L[NR('sjor')][1] }), fljuga: () => ({ ...pv[1], txt: L[NR('fljuga')][1] }),
    bjarga: () => ({ ...pv[2], txt: L[NR('bjarga')][1] }),
    hverfi: () => bk('hverfi', [-.50, 1.14, 1.95], [.22, 1.03, 0], [-.36, 1.14, 1.55], [.26, 1.07, 0], { timi: .999, vidd: 42 }),
    hjalpa: () => bk('hjalpa', [.62, 1.14, 1.90], [-.12, 1.02, 0], [.52, 1.13, 1.70], [-.14, 1.04, 0], { timi: .999, vidd: 46 }),
    tjald: () => bk('tjald', [-.05, 1.18, 2.05], [0, .86, .05], [-.08, 1.12, 1.80], [-.02, .88, .05], { timi: .999, vidd: 50 }),
    sofa: () => bk('sofa', [.50, 1.08, 1.90], [-.10, .92, 0], [.42, 1.08, 1.72], [-.12, .94, 0], { timi: .999, vidd: 48 }),
    bless: () => bk('bless', [.6, 1.5, 6.0], [-1.7, .95, .1], [.4, 1.4, 5.6], [-1.7, .95, .1], { timi: .999, vidd: 62, beint: 0, ...(simi() ? { vidd: 70, p: C(-1.55, 1.5, 7.32), q: C(-1.6, 1.0, .1), p2: C(-1.55, 1.45, 7.26), q2: C(-1.6, 1.0, .1) } : {}), inn: () => { S.gisli.g.position.set(-3.51, .02, -.30); S.gisli.g.visible = true; G.jingle([392, 494, 587]); }, upd: (t, dt) => { aBekk('bless')(t, dt); { const q = mjuk((t - .5) / 4); frost = [lerp(GRAS[0], P[0], floor(q * 3) / 3), lerp(GRAS[1], P[1], floor(q * 3) / 3)]; } const u = mjuk((t - .8) / 2), k = S.gisli; k.g.position.set(lerp(-3.51, -3.12, u), .02, lerp(-.30, .62, u)); k.g.rotation.y = lerp(0, .75, mjuk((t - 2.2) / .9)); PERS.gisliLifir(k, dt, G.clock, t > 3.1 ? 'veifar' : 'stendur', u > 0 && u < 1 ? 1.4 : 0, t * 5); } }) };
  const M1 = L.slice(0, -1).map(q => SKOT[q[2]]());
  const flug = (t, burtu) => { const U = S.ger2.U, o = S.hv; U.t.value = t; U.dreif.value = burtu; U.mid.value.set(-60, 64, -262); U.off.value.set(t * 1.9 + burtu * 3, 0, 0); o.position.set(HV[0] + t * 1.9 + burtu * 3, HV[1] + sin(t * 1.4) * .5 - burtu * 7, HV[2]); o.rotation.set(burtu * .25, PI / 2 - .30, sin(t * 1.1) * .08, 'YXZ'); o.U.f.value = t * 8.6; o.U.m.value = (.82 + .18 * sin(t * .9)) * (1 - burtu * .6); const a = 1 - mjuk((burtu - .35) / .6); o.lj.material.opacity = a * .22; o.U.al.value = a; };
  rodd.bidur = bidur; return { M: M1, rodd, end: () => { frost = null; pv[2].ut(); thegja(); rifa(); skuggi(0); end(); } }; };
KAFLI.opnunBurt = () => { frost = null; rifa(); skuggi(0); };
KAFLI.opnunSvid = g => { G = g; byggja(); return { S, C, svid, sest, aBekk }; };
}
