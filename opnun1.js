/* Byrjunin á kafla 1: Amma Bobba og hetjan sitja á gyllta bekknum við málaða vegginn á NÆS og hún segir söguna um hvíta lundann.
   Klippt er á milli bekkjarins og gamla tímans. Textinn er eftir Gísla Matt, orð fyrir orð.
   Röddin: hver lína í LINUR er [sekúnda í upptökunni þegar línan byrjar, texti]. Myndin eltir upptökuna. Ef skipt er um upptöku
   þarf bara að breyta þessum sekúndum og skránni rodd-bobba.js. Er hljóðið af gengur textinn á sama hraða. */
const KAFLI = {};
KAFLI.LINUR = [
  [0, ''],
  [2.4, 'Einu sinni sást varla til himins hérna.'],
  [9.7, 'Lundarnir voru svo margir að það dimmdi yfir bænum um hábjartan dag.'],
  [19.1, 'Og fremstur flaug einn hvítur lundi.'],
  [26.4, 'Allir hinir eltu hann.'],
  [30.8, 'Amma mín sagði að hann gæti ekki dáið.'],
  [38.2, 'En svo einn daginn var hann horfinn.'],
  [44.4, 'Enginn veit af hverju.'],
  [48.7, 'Og síðan hefur himinninn verið svona.'],
  [55.1, 'Nánast…'],
  [58.3, 'Nánast… tómur.'],
  [61.6, 'Jæja, elskan. Nú fer að dimma'],
  [66.6, 'og þá lenda pysjurnar í bænum'],
  [69.5, 'því þær halda að ljósin í bænum séu sjórinn,'],
  [74.1, 'eftir að þær fara útúr lundaholunum í fyrsta sinn.'],
  [83.3, 'Þær eru ekkert rosalega góðar að fljúga.'],
  [91.3, 'Reyndu þitt besta að bjarga þeim…'],
  [98.0, '']];
{
const T3 = THREE, { ball, spun, mesh, shade } = PERS.tools, { sin, cos, PI, min, max, abs, atan2 } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mjuk = t => { t = clamp(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
let G = null, S = null;

/* Sviðið: hnit í metrum, x til hægri eftir veggnum, z út á götu, y upp. Fólk og bekkur eru í réttri stærð við dyrnar og gluggann á NÆS */
const M = 1.08, HORN = PI - .3246, MIDJA = [15.30, .93], O = [-80.4, -98.95], K = .46;
const svid = () => { const [x, z] = MIDJA, X = O[0] + K * (-.9478 * x + .3189 * z), Z = O[1] + K * (-.3189 * x - .9478 * z); return { x: X, z: Z, y: 2.925 }; };
let C0 = null; const C = (x, y, z) => { C0 ||= svid(); return [C0.x + M * (cos(HORN) * x + sin(HORN) * z), C0.y + M * y, C0.z + M * (-sin(HORN) * x + cos(HORN) * z)]; }; KAFLI.C = C;

/* Planki með mjúkum köntum, fáir þríhyrningar */
const planki = (a, b, c, r = min(a, b, c) * .45) => { const g = new T3.BoxGeometry(2 * a, 2 * b, 2 * c, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [a, b, c]; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((q, k) => abs(abs(q) - H[k]) < 1e-5 ? q : Math.sign(q) * (H[k] - r)), m = v.map((q, k) => clamp(q, r - H[k], H[k] - r)), d = v.map((q, k) => q - m[k]), l = Math.hypot(...d); p.setXYZ(i, ...m.map((q, k) => q + d[k] / l * r)); n.setXYZ(i, ...d.map(q => q / l)); } return g; };
const GYLLT = '#cf9420', bekkur = () => { const D = shade(GYLLT, -.10), N = []; for (const z of [-.15, -.01, .13]) N.push([planki(.78, .020, .062), GYLLT, 0, .44, z, 0, 0, 0]); for (const [y, z] of [[.62, -.245], [.78, -.275]]) N.push([planki(.78, .062, .018), GYLLT, 0, y, z, -.18, 0, 0]);
  for (const s of [-1, 1]) N.push([planki(.030, .215, .030), D, s * .66, .21, .13, 0, 0, 0], [planki(.030, .215, .030), D, s * .66, .21, -.17, 0, 0, 0], [planki(.030, .235, .022), D, s * .66, .62, -.27, -.18, 0, 0], [planki(.026, .026, .19), D, s * .66, .395, -.02, 0, 0, 0], [planki(.034, .018, .21), D, s * .66, .63, -.03, 0, 0, 0], [planki(.024, .10, .024), D, s * .66, .53, .13, 0, 0, 0]); return mesh(N); };
const ICO = (r, d) => new T3.IcosahedronGeometry(r, d).toNonIndexed();
/* Blómapottur: [litir blóma, litur potts, stærð]. Hringlaga runni úr laufkúlum og blóm ofan á */
const pottur = (LB, PL, k = 1, n = 26) => { const N = [[spun([[.001, 0], [.12, 0], [.175, .36], [.185, .385], [.16, .385], [.15, .33], [.001, .33]], 14), PL, 0, 0, 0]]; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .02 + .17 * Math.sqrt(i / 15); N.push([ICO(.075, 1), ['#4f8a38', '#3f742e', '#62a045'][i % 3], cos(a) * r, .40 + .10 * (1 - r / .19), sin(a) * r, 0, a, 0, 1, .85, 1]); }
  for (let i = 0; i < n; i++) { const a = i * 2.4 + .7, r = .215 * Math.sqrt((i + .4) / n), h = .515 - r * r * 2.2 + .025 * sin(i * 5.1), c = LB[i % LB.length]; for (let q = 0; q < 4; q++) { const b = q * PI / 2 + i; N.push([ICO(.020, 0), c, cos(a) * r + cos(b) * .020, h, sin(a) * r + sin(b) * .020, 0, b, 0, 1, .55, 1]); } N.push([ICO(.012, 0), '#f3c43a', cos(a) * r, h + .012, sin(a) * r]); } const g = mesh(N); g.scale.setScalar(k); return g; };
/* Fólkið er nákvæmlega jafn stórt og í leiknum sjálfum (Gísli): .8 er HS í game.js */
const rett = (k, s = [1, 1, 1]) => { k.g.scale.multiply(new T3.Vector3(...s)).multiplyScalar(.8 / M); return k; };

/* Fuglager: eitt net, átta þríhyrningar á fugl og vængjatakið reiknað í skjákortinu, svo síminn ráði við þúsundir */
const ger = (n, stad) => { const q = [0, .02, .62, .13, 0, .1, -.13, 0, .1, .13, 0, .1, 0, 0, -.5, -.13, 0, .1, 0, -.12, .1, .13, 0, .1, 0, .02, .62, 0, -.12, .1, 0, .02, .62, -.13, 0, .1, ...[-1, 1].flatMap(s => [s * .08, 0, .26, s * .62, 0, .10, s * .08, 0, -.12, s * .62, 0, .10, s * 1.05, 0, -.16, s * .52, 0, -.12])];
  const g = new T3.InstancedBufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(q, 3)); const A = new Float32Array(n * 4), B = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const [x, y, z, s] = stad(i); A.set([x, y, z, s], i * 4); B.set([Math.random() * 6.283, 11 + Math.random() * 5, Math.random() * 2 - 1], i * 3); } g.setAttribute('a', new T3.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new T3.InstancedBufferAttribute(B, 3)); g.instanceCount = n;
  const m = new T3.ShaderMaterial({ side: 2, uniforms: { t: { value: 0 }, off: { value: new T3.Vector3() }, dreif: { value: 0 }, mid: { value: new T3.Vector3() }, himinn: { value: new T3.Color('#9fb4c4') } },
    vertexShader: 'attribute vec4 a;attribute vec3 b;uniform float t,dreif;uniform vec3 off,mid;varying float d;void main(){vec3 p=position;float v=sin(t*b.y+b.x);p.y+=abs(p.x)*v*.75;p.x*=1.-.18*abs(v);float h=b.z*.22+dreif*b.z*2.2;p.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*p.xz;vec3 q=a.xyz+vec3(sin(t*.9+b.x),sin(t*1.3+b.x*2.)*.7,cos(t*.8+b.x*3.))*1.3;q+=(q-mid)*dreif*1.6+vec3(sin(b.x*9.),abs(cos(b.x*7.))*.9,cos(b.x*5.))*dreif*70.;vec4 w=viewMatrix*vec4(vec3(p.z,p.y,-p.x)*a.w+q+off,1.);d=-w.z;gl_Position=projectionMatrix*w;}',
    fragmentShader: 'uniform vec3 himinn;varying float d;void main(){gl_FragColor=vec4(mix(vec3(.052,.056,.078),himinn,clamp(d/1100.,0.,.42)),1.);}' });
  const o = new T3.Mesh(g, m); o.frustumCulled = false; G.scene.add(o); return o; };
const ljomi = r => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#fff8dccc'); g.addColorStop(.3, '#ffeeb055'); g.addColorStop(1, '#ffeeb000'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); const s = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(c), depthWrite: false, transparent: true, fog: false })); s.scale.set(r, r, 1); return s; };
/* Hvíti lundinn á flugi: alhvítur með lundagogg */
const hviti = () => { const g = new T3.Group(), HV = '#fdfbf3', b = mesh([[ball(.26, 18), HV, 0, 0, -.05, 0, 0, 0, .86, .82, 1.75], [ball(.185, 18), HV, 0, .06, .46], [ball(.13, 14), '#f07a28', 0, .03, .64, 0, 0, 0, .34, .72, .95], [ball(.10, 12), '#f3c34a', 0, .04, .585, 0, 0, 0, .40, .95, .4], [ball(.026, 8), '#20232c', .135, .10, .54], [ball(.026, 8), '#20232c', -.135, .10, .54], [ball(.13, 12), HV, 0, .02, -.52, 0, 0, 0, .9, .25, 1.2]]); g.add(b); g.v = [-1, 1].map(s => { const h = new T3.Group(); h.position.set(s * .17, .06, .06); h.add(mesh([[ball(.26, 14), HV, s * .34, 0, 0, 0, s * .10, 0, 1.55, .10, .62], [ball(.17, 12), HV, s * .78, 0, -.07, 0, s * .35, 0, 1.55, .09, .55]])); g.add(h); return h; }); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.material = new T3.MeshLambertMaterial({ vertexColors: true, emissive: '#6d6a60', transparent: true }); } }); g.lj = ljomi(5.5); g.lj.position.z = -.2; g.add(g.lj); return g; };

const byggja = () => { if (S) return; S = { g: new T3.Group() }; const o = svid(), g = S.g; g.position.set(o.x, o.y, o.z); g.rotation.y = HORN; g.scale.setScalar(M);   const bo = S.bobba = rett(PERS.bobba(), PERS.BOBBA_ST), he = S.hetja = rett(PERS.kid(PERS.fix({ ...G.me.look, back: 0 }), {}, [])); if (he.box) he.box.visible = false; if (bo.ferna) bo.ferna.visible = false; for (const k of [bo, he]) g.add(k.g); const gi = S.gisli = rett(PERS.gisli()); gi.g.visible = false; g.add(gi.g); G.scene.add(g); };
/* Bekkurinn og blómapotturinn standa alltaf þarna, líka eftir myndina */
KAFLI.bekkur = scene => { const o = svid(), g = new T3.Group(); g.position.set(o.x, o.y, o.z); g.rotation.y = HORN; g.scale.setScalar(M); g.add(bekkur()); const mx = x => (x - MIDJA[0]) * K / M; for (const [x, z, LB, PL, k] of [[17.62, .02, ['#ffffff', '#fbf6ea'], '#474d55', 1.0], [18.55, -.03, ['#e8447a', '#f58bb0', '#d92b63'], '#b5623f', .86], [19.35, .04, ['#f6a21c', '#f2c230', '#ef7a26'], '#474d55', .98], [11.30, .02, ['#7d5cc4', '#a88be0', '#f2c230'], '#474d55', .90], [10.68, .08, ['#e4432e', '#f0674a'], '#b5623f', .74]]) { const p = pottur(LB, PL, k); p.position.set(mx(x), 0, z - .12); g.add(p); } g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); scene.add(g); };
const rifa = () => { if (!S) return; G.scene.remove(S.g); for (const n of ['ger1', 'ger2']) if (S[n]) { G.scene.remove(S[n]); S[n].geometry.dispose(); S[n].material.dispose(); } if (S.hv) G.scene.remove(S.hv); S = null; };
/* Sitjandi: mjaðmir á setunni, hnén fram af, hendur í kjöltu. Barnið dinglar fótunum */
const sest = (k, x, dt, t, barn) => { PERS.hreyfa(k, { t, dt, sp: 0, f: 0, carrying: false, ham: '', stig: 0, vind: [0, 0] }); const s = k.g.scale.y, H = k.lL.position.y + k.mj.position.y * 0; k.g.position.set(x, .46 + (barn ? .055 : .075) - H * s, barn ? -.05 : -.04); k.g.rotation.y = 0; for (const [l, z] of [[k.lL, -1], [k.lR, 1]]) l.rotation.set(-1.50, 0, z * (barn ? .03 : .05)); k.knees[0].rotation.x = barn ? 1.25 + sin(t * 2.6) * .22 : 1.46; k.knees[1].rotation.x = barn ? 1.25 - sin(t * 2.6) * .22 : 1.46; k.bolur.rotation.set(-.03 + sin(t * 1.3) * .012, 0, 0); if (barn) { PERS.hond(k, 0, -.17, .03, .27, .4); PERS.hond(k, 1, .17, .03, .27, .4); } else { PERS.hond(k, 0, -.05, -.02, .27, .55); PERS.hond(k, 1, .05, .01, .29, .55); } k.merki = [k.aL.rotation.x, k.aR.rotation.x, k.lL.rotation.x, k.lR.rotation.x]; PERS.live(k, t + (barn ? 0 : 1.3), 0); };
/* Augnaráð: [Bobba y, x, hetja y, x]. Bobba kinkar kolli á meðan hún talar */
const aBekk = (A, tala = 1) => (t, dt) => { const T = G.clock, f = min(1, dt * 5); sest(S.bobba, .30, dt, T); sest(S.hetja, -.32, dt, T, 1); const l = S.l ||= [...A]; for (let i = 0; i < 4; i++) l[i] = lerp(l[i], A[i], f); S.bobba.head.rotation.set(l[1] + (tala ? sin(T * 4.3) * sin(T * 1.7) * .045 : 0), l[0], 0); S.hetja.head.rotation.set(l[3], l[2], 0); };
const skuggi = v => { const e = document.querySelector('#kmynd .skuggi'); if (e) e.style.opacity = v; };

/* Röddin er sótt þegar byrjað er á nýrri sögu og fer í gang um leið og hún er tilbúin, á réttum stað miðað við myndina */
let R = null;
let sott = 0; /* 0 ekki byrjað, 1 í gangi, 2 komin, 3 gafst upp */
/* Skráin er stór: hún er sótt um leið og sagan er á forsíðunni, og reynt aftur ef sambandið dettur út */
KAFLI.saekjaRodd = () => { R ||= { u: null, ac: null, s: null }; if (KAFLI.RODD) { sott = 2; return; } if (sott === 1) return; sott = 1; let n = 0; const reyna = () => { const e = document.createElement('script'); e.src = 'rodd-bobba.js' + (n ? '?r=' + n : ''); e.onload = () => { sott = KAFLI.RODD ? 2 : 3; }; e.onerror = () => { e.remove(); if (++n < 6) setTimeout(reyna, 700 * n); else sott = 3; }; document.head.append(e); }; reyna(); };
/* Á atriðið að bíða? Já, á meðan röddin er á leiðinni og kveikt er á hljóði */
const bidur = () => { const h = G.hljod(); return !!(R && h.a && h.AC && h.AC.state === 'running' && !R.b && !R.villa && sott !== 3); };
const thegja = () => { if (R && R.s) { try { const n = R.ac.currentTime; R.g.gain.setTargetAtTime(0, n, .05); R.s.stop(n + .3); } catch (e) { /* þegar hætt */ } } R = null; G.daufa(1); };
const rodd = nu => { const h = G.hljod(); if (!R || !h.AC || !KAFLI.RODD) return null; if (!R.u) { R.u = 1; const b = Uint8Array.from(atob(KAFLI.RODD), c => c.charCodeAt(0)), q = R; h.AC.decodeAudioData(b.buffer, x => { q.b = x; }, () => { q.villa = 1; }); }
  if (!R.b || h.AC.state !== 'running') return null; if (R.ac !== h.AC) { if (nu > R.b.duration - .5) return null; R.ac = h.AC; R.g = h.AC.createGain(); R.s = h.AC.createBufferSource(); R.s.buffer = R.b; R.s.connect(R.g).connect(h.TAL || h.UT); R.g.gain.setValueAtTime(0, h.AC.currentTime); R.g.gain.linearRampToValueAtTime(1.15, h.AC.currentTime + .08); R.s.start(0, max(0, nu)); R.t0 = h.AC.currentTime - nu; G.daufa(.38); } const t = h.AC.currentTime - R.t0; return t < R.b.duration ? t : null; };

/* Sama sjónarhornið yfir bæinn þrisvar: fullur himinn, og svo tómur */
const BAER = { hetja: 0, midja: [-60, -110], p: [-70, 8.9, -88], q: [40, 46, -330], timi: .88 };
const simi = () => innerWidth < innerHeight, taeki = n => Math.round(n * (G.lettur && G.lettur() ? .6 : 1));
KAFLI.opnun = (g, end) => { G = g; KAFLI.saekjaRodd(); byggja(); const L = KAFLI.LINUR, b = C0 ||= svid(), P = [b.x, b.z], KV = .965, T = i => L[i + 1][0] - L[i][0], s = (i, o) => ({ T: T(i), txt: L[i][1], ...o }), bk = (i, p, q, p2, q2, A, o = {}) => s(i, { timi: KV, midja: P, p: C(...p), q: C(...q), p2: C(...p2), q2: C(...q2), upd: aBekk(A), beint: 1, vidd: 50, ...o, inn: () => { S.g.visible = true; skuggi(0); if (o.inn) o.inn(); } });
  const burt = f => () => { S.g.visible = false; if (f) f(); }, HV = [-21, 62.4, -257], HAF = { midja: [-30, -200], vidd: 74 }, af = () => { S.ger2.visible = S.hv.visible = false; }, pv = KAFLI.pysjaVidLjos(T(14), T(15));
  const hvitt = n => burt(() => { S.ger2 ||= ger(taeki(5000), () => { const d = Math.random() ** .75 * 190 + 4, w = 3 + d * .55, v = Math.random() * 2 - 1; return [-23 - d, 62 + v * w * .5 + d * .05, -262 + (Math.random() * 2 - 1) * w, (1.35 + Math.random() * .8) * (1 + d * .004)]; }); S.ger2.visible = true; if (!S.hv) { S.hv = hviti(); S.hv.scale.setScalar(3.1); G.scene.add(S.hv); } S.hv.visible = true; if (n) G.jingle([523, 784]); });
  /* Myndavélin fylgir hvíta lundanum á flugi */
  const elta = (n, p, q, a = 0) => ({ p: [p[0] + a * 1.9, p[1], p[2]], q: [q[0] + a * 1.9, q[1], q[2]], p2: [p[0] + (a + n) * 1.9, p[1] + .4, p[2] - 1], q2: [q[0] + (a + n) * 1.9, q[1] + .3, q[2]] });
  const M1 = [
    bk(0, [.9, 1.35, 4.6], [-.45, .95, 0], [.6, 1.25, 3.9], [-.35, .9, 0], [-.55, .04, .5, -.02], { vidd: 58 }),
    bk(1, [-.9, 1.12, 2.1], [.10, .99, 0], [-1.35, .74, 1.9], [.05, 1.2, 0], [-.55, .04, .5, -.04], { vidd: 48, beint: 0, upd: (t, dt) => aBekk(t < 3.4 ? [-.55, .04, .5, -.04] : [-.12, -.42, .2, -.46])(t, dt) }),
    s(2, { ...BAER, q2: [40, 58, -330], inn: burt(() => { S.ger1 ||= ger(taeki(9000), () => { const u = Math.random() ** .75, z = -122 - u * 360; return [-70 + (-88 - z) * .42 + (Math.random() * 2 - 1) * (80 + u * 230), 20 + u * 14 + Math.random() * (46 + u * 130), z, (1.5 + Math.random() * 1.1) * (.8 + u * .8)]; }); S.ger1.visible = true; }), upd: t => { const k = mjuk(t / 4.6), U = S.ger1.material.uniforms; U.t.value = t; U.off.value.set(-330 * (1 - k) + t * 5, 10 * (1 - k), 0); skuggi(.44 * mjuk((t - 1) / 3.4)); if (t > .2 && (t * 5 | 0) !== ((t - .016) * 5 | 0)) G.tone(92, 58, .16, .035, 'sine'); }, ut: () => { S.ger1.visible = false; skuggi(0); } }),
    s(3, { ...HAF, timi: .735, ...elta(T(3), [-20, 58.5, -238], [-23.5, 62.6, -262]), jafnt: 1, beint: 1, inn: hvitt(1), upd: t => flug(t, 0), ut: af }),
    s(4, { ...HAF, timi: .735, ...elta(T(4), [-14, 66, -243], simi() ? [-26, 61, -262] : [-34, 61, -262], T(3)), jafnt: 1, vidd: 80, inn: hvitt(), upd: t => flug(t + T(3), 0), ut: af }),
    bk(5, [-.55, 1.12, 1.95], [.25, 1.03, 0], [-.4, 1.12, 1.6], [.27, 1.07, 0], [-.58, .02, .62, -.08], { vidd: 40, beint: 0 }),
    s(6, { ...HAF, timi: .80, ...elta(T(6), [-20, 58.5, -238], [-23.5, 63, -262], T(3)), inn: hvitt(), upd: t => flug(t + T(3), mjuk((t - 1.4) / 3.2)), ut: af }),
    bk(7, [-.4, 1.14, 1.75], [.27, 1.07, 0], [-.36, 1.14, 1.6], [.28, 1.08, 0], [-.5, .10, .55, 0], { vidd: 40, beint: 0, upd: (t, dt) => aBekk([-.45 + sin(clamp((t - .4) / 2.2) * PI * 4) * .16, .10, .55, 0])(t, dt) }),
    s(8, { ...BAER, timi: .93, q: [40, 58, -330], q2: [40, 48, -330], beint: 1, inn: burt(() => { G.tone(294, 247, 1.6, .03, 'sine'); }) }),
    s(9, { ...HAF, timi: .93, p: [-20, 58.5, -238], q: [-23.5, 66, -262], p2: [-19, 58.6, -238], q2: [-20, 66.3, -262], jafnt: 1, beint: 1, inn: burt() }),
    s(10, { ...HAF, timi: .93, p: [-19, 58.6, -238], q: [-20, 66.3, -262], p2: [-18, 58.7, -238], q2: [-16.5, 66.6, -262], jafnt: 1, inn: burt() }),
    bk(11, [.95, 1.2, 2.7], [-.05, .92, 0], [.75, 1.15, 2.3], [-.05, .95, 0], [-.6, .04, .55, -.02], { timi: .995, beint: 0 }),
    s(12, { timi: .012, midja: [-60, -190], p: [-6, 50, -236], q: [-90, -4, -60], p2: [-14, 44, -222], q2: [-90, -4, -60], jafnt: 1, beint: 1, inn: burt() }),
    KAFLI.pysjaYfirBae(T(13), L[13][1]), { ...pv[0], txt: L[14][1] }, { ...pv[1], txt: L[15][1] },
    bk(16, [1.7, 1.45, 4.9], [-1.0, .95, .1], [1.5, 1.35, 4.3], [-1.0, .95, .1], [-.6, .03, -.55, -.02], { timi: .999, vidd: 62, beint: 0, ...(simi() ? { p: C(-.6, 1.5, 7.4), q: C(-1.15, 1.0, .1), p2: C(-.7, 1.4, 6.8), q2: C(-1.15, 1.0, .1) } : {}), inn: () => { S.gisli.g.visible = true; G.jingle([392, 494, 587]); }, upd: (t, dt) => { aBekk([-.6, .03, -.6, -.02])(t, dt); const u = mjuk((t - .8) / 2), k = S.gisli; k.g.position.set(-2.52, .02, lerp(-.30, .62, u)); k.g.rotation.y = lerp(0, .75, mjuk((t - 2.2) / .9)); PERS.gisliLifir(k, dt, G.clock, t > 3.1 ? 'veifar' : 'stendur', u > 0 && u < 1 ? 1.4 : 0, t * 5); } })];
  const flug = (t, burtu) => { const U = S.ger2.material.uniforms, o = S.hv; U.t.value = t; U.dreif.value = burtu; U.mid.value.set(-60, 64, -262); U.off.value.set(t * 1.9 + burtu * 3, 0, 0); o.position.set(HV[0] + t * 1.9 + burtu * 3, HV[1] + sin(t * 1.4) * .5 - burtu * 7, HV[2]); o.rotation.set(burtu * .25, PI / 2 - .30, sin(t * 1.1) * .08, 'YXZ'); const v = sin(t * (9 - burtu * 6)) * (.55 - burtu * .4); o.v[0].rotation.z = -v - .1; o.v[1].rotation.z = v + .1; const a = 1 - mjuk((burtu - .35) / .6); o.lj.material.opacity = a; o.traverse(m => { if (m.isMesh) m.material.opacity = a; }); };
  rodd.bidur = bidur; return { M: M1, rodd, end: () => { thegja(); rifa(); skuggi(0); end(); } }; };
KAFLI.opnunBurt = () => { rifa(); skuggi(0); };
KAFLI.opnunSvid = g => { G = g; byggja(); return { S, C, svid, sest, aBekk }; };
}
