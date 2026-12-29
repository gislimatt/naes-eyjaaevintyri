/* Rúgbrauðið: Amma Bobba, mjólkurfernan, brauðið, skóflan, gufan og hiti jarðar á Eldfelli. game.js segir hvenær er grafið og hvað brauðið gefur. */
const RUG = {};
{
const T3 = THREE, { ball, spun, ring, mesh, shade } = PERS.tools, { sin, cos, PI, max, min, hypot, exp, abs } = Math;
const bx = (w, h, d) => new T3.BoxGeometry(w, h, d);

/* Mjólkurferna með opinn topp og deigi, um tveir þriðju full */
const ferna = (s = 1, x = 0, y = 0, z = 0) => [[bx(.20 * s, .32 * s, .20 * s), '#f7f4ea', x, y + .16 * s, z], [bx(.204 * s, .11 * s, .204 * s), '#3f86b8', x, y + .10 * s, z], [ball(.034 * s, 10), '#f7f4ea', x, y + .10 * s, z + .102 * s, 0, 0, 0, 1.5, 1, .3], ...[-1, 1].map(q => [bx(.20 * s, .11 * s, .012 * s), '#ece7d8', x, y + .355 * s, z + q * .055 * s, q * -1.0, 0, 0]), [bx(.20 * s, .06 * s, .02 * s), '#3f86b8', x, y + .405 * s, z]];
PERS.ferna = () => { const g = new T3.Group(); g.add(mesh(ferna(1.6))); return g; };
/* Dökkt, kantað brauð sem er skorið úr mjólkurfernu, með tveimur sneiðum fyrir framan */
PERS.rugbraud = () => { const g = new T3.Group(), { kassi } = PERS.smidi, D = '#3a2014', M = '#6a3d24', V = '#f7f4ea', B = '#3f86b8';
  g.add(mesh([[kassi(.22), D, -.06, .125, 0, 0, 0, 0, .27, .125, .125], [bx(.012, .222, .222), M, .208, .125, 0], ...Array.from({ length: 16 }, (_, i) => [ball(.007, 5), i % 2 ? '#8f5a37' : D, .212, .125 + cos(i * 2.4) * .024 * Math.sqrt(i), sin(i * 2.4) * .024 * Math.sqrt(i)]),
    [bx(.28, .262, .262), V, -.235, .131, 0], [bx(.284, .10, .266), B, -.235, .085, 0], [bx(.12, .26, .012), '#ece7d8', -.42, .131, .062, 0, .5, 0], [bx(.12, .26, .012), '#ece7d8', -.42, .131, -.062, 0, -.5, 0], [bx(.05, .26, .02), B, -.485, .131, 0],
    [bx(.225, .035, .225), D, .20, .0175, .27, 0, .5, 0], [bx(.200, .004, .200), M, .20, .037, .27, 0, .5, 0], [bx(.225, .035, .225), D, .29, .05, .20, .22, .9, .1], [bx(.200, .004, .200), '#f1d38a', .292, .070, .203, .22, .9, .1]])); return g; };
/* Heklað teppi úr dúllum: hver dúlla er ferningur í ferningi, kremaður kantur og kögur. Bylgjast örlítið eins og það hangi */
PERS.teppi = () => { const { kassi } = PERS.smidi, C = ['#a8323c', '#2f6f93', '#5f8a4a', '#e6b23c', '#3a9a94', '#d8703a', '#7d5a8c'], K = '#f6eeda', N = [], S = .15, bylgja = x => sin(x * 9) * .028, halli = x => -Math.atan(cos(x * 9) * .25);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = (i - 2) * S, y = (j - 1.5) * S, z = bylgja(x), a = halli(x), q = i * 3 + j * 5, d = (s, c, o) => N.push([kassi(.3), c, x + sin(a) * o, y, z + cos(a) * o, 0, a, 0, S * s, S * s, .012]); d(.53, K, 0); d(.43, C[q % 7], .007); d(.29, K, .013); d(.20, C[(q + 3) % 7], .019); N.push([ball(.013, 10), '#f3cf62', x + sin(a) * .03, y, z + cos(a) * .03]); }
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const x = (i - 7) * .0515; N.push([spun([[.004, -.045], [.008, 0], [.005, .045]], 6), i % 2 ? K : '#e9dcbc', x, s * .345, bylgja(x), 0, 0, 0]); } const g = new T3.Group(); g.add(mesh(N)); return g; };
/* Sölin í sólinni: trégrind með þremur slám og rauðum blöðum */
PERS.solgrind = () => { const N = [], T = '#a07a4c'; for (const s of [-1, 1]) for (const z of [-1, 1]) N.push([spun([[.03, 0], [.026, 1.25]], 8), T, s * .85, -.08, z * .34, z * -.26, 0, 0]); for (const [y, z] of [[1.08, 0], [.72, .12], [.72, -.12]]) { N.push([spun([[.02, -.95], [.02, .95]], 8), shade(T, .06), 0, y, z, 0, 0, PI / 2]); for (let i = 0; i < 11; i++) { const x = (i - 5) * .155, l = .15 + .05 * sin(i * 2.7 + y * 9); N.push([ball(.075, 9), ['#7a1f33', '#8f2a3a', '#64182c'][(i + (z > 0 ? 1 : 0)) % 3], x, y - l * .8, z + .02, .1 * sin(i * 3), .3 * sin(i * 5), .12 * sin(i * 2), .8, l / .075, .22]); } } const g = new T3.Group(); g.add(mesh(N)); return g; };
PERS.skofla = () => mesh([[spun([[.017, 0], [.017, .95]], 8), '#a9804e'], [ring(.06, .016, 14), '#5a4030', 0, 1.0, 0], [bx(.24, .30, .025), '#8f9499', 0, -.13, .01, -.12, 0, 0], [spun([[.026, -.03], [.024, .14]], 8), '#6d7378']]);

/* Amma Bobba: stutt liðað hár, röndóttur pólóbolur með hvítum kraga, ljósar buxur, úr og stórt bros. Teiknuð persóna í stíl leiksins */
PERS.bobba = svip => { const NAVY = '#17223d', HVITT = '#f7f4ec', k = PERS.kid({ ...PERS.fix({ skin: 0, eyes: 6, face: 0, size: 0, style: 0, hat: 0, hatc: 0, pat: 4, neck: 2, neckc: 0, back: 0, backc: 0, belt: 3 }), eyes: '#4d7891', hair: '#f0eee8', coat: HVITT, patc: NAVY, legs: '#ece7da', boots: '#8a6a4c', style: 8, face: 8, berar: 1, rond: 1, svip }, {}, []); k.box.visible = false; k.olar.visible = false;
  /* Kragi, hneppla og tvær tölur */
  const { kassi } = PERS.smidi, kr = s => { const S = new T3.Shape(); S.moveTo(0, 0); S.lineTo(s * .100, .030); S.quadraticCurveTo(s * .135, -.02, s * .115, -.065); S.lineTo(s * .055, -.088); S.lineTo(0, 0); const g = new T3.ExtrudeGeometry(S, { depth: .010, bevelEnabled: false }); return g; };
  k.bolur.add(mesh([[spun([[.128, .478], [.116, .520], [.092, .572], [.082, .570], [.098, .515]], 26), HVITT, 0, 0, -.012, 0, 0, 0, 1.05, 1, .92], [kr(-1), HVITT, 0, .497, .098, -.42, -.22, 0], [kr(1), HVITT, 0, .497, .098, -.42, .22, 0], [kassi(.4), NAVY, 0, .415, .121, -.13, 0, 0, .021, .075, .008], [ball(.010, 8), HVITT, 0, .440, .128], [ball(.010, 8), HVITT, 0, .390, .134]]));
  /* Beinar, ljósar skálmar utan yfir stígvélin */
  for (const l of [k.lL, k.lR]) l.add(mesh([[spun([[.100, .05], [.108, -.02], [.106, -.16], [.098, -.32], [.092, -.45], [.080, -.475]], 20), '#ece7da']])); for (const q of k.knees) q.add(mesh([[spun([[.080, .05], [.092, .01], [.092, -.12], [.094, -.26], [.098, -.375], [.090, -.38]], 20), '#ece7da']]));
  k.bolur.scale.set(1.24, 1, 1.36); k.head.scale.set(.87, 1.04, .79); for (const e of k.eyes.children) e.scale.y = .72; k.mj.scale.set(1.24, 1, 1.32); for (const l of [k.lL, k.lR]) { l.position.x *= 1.22; l.scale.x = l.scale.z = 1.18; }
  const f = new T3.Group(); f.position.set(0, .06, .25); f.rotation.x = .12; f.add(mesh([...ferna(.72), [ball(.062, 10), '#d8cba6', 0, .20, 0, 0, 0, 0, 1, .5, 1]])); k.bolur.add(f); k.ferna = f; k.g.scale.set(1.0, .92, 1.0); return k; };
PERS.bobbaLifir = (k, dt, t) => { PERS.hreyfa(k, { t, dt, sp: 0, f: 0, carrying: false, ham: '', stig: 0, vind: [.4, .2] }); k.bolur.rotation.x = .06 + sin(t * 1.3) * .012; PERS.hond(k, 0, -.080, .13, .235, .5); PERS.hond(k, 1, .080, .13, .235, .5); k.merki = [k.aL.rotation.x, k.aR.rotation.x, k.lL.rotation.x, k.lR.rotation.x]; PERS.live(k, t + 1.3, 0); };

/* ---------- Hiti jarðar: leynistaðir á Eldfelli. Heitast í miðju, um 140 gráður, og kólnar út frá honum ---------- */
const FELL = RUG.FELL = { x: 470, z: 362, r: 175 };
const bratt = (x, z) => hypot(W.terrain(x + 1.5, z) - W.terrain(x - 1.5, z), W.terrain(x, z + 1.5) - W.terrain(x, z - 1.5)) / 3;
RUG.finnaStadi = fra => { const o = []; for (let t = 0; t < 900 && o.length < 3; t++) { const a = Math.random() * PI * 2, r = 30 + Math.random() * 85, x = FELL.x + sin(a) * r, z = FELL.z + cos(a) * r; if (W.terrain(x, z) < 46 || bratt(x, z) > .62 || W.near(x, z).some(s => W.inside(s, x, z, 4)) || o.some(q => hypot(q[0] - x, q[1] - z) < 62) || hypot(HELLIR.HEITT.x - x, HELLIR.HEITT.z - z) < 58 || (fra || []).some(q => hypot(q[0] - x, q[1] - z) < 18)) continue; o.push([Math.round(x), Math.round(z)]); } return o; };
RUG.inni = (x, z) => hypot(x - FELL.x, z - FELL.z) < FELL.r && W.terrain(x, z) > 30;
RUG.hiti = (S, x, z) => { let m = 0; for (const [a, b] of S || []) { const d = hypot(a - x, b - z); m = max(m, 96 * exp(-((d / 13) ** 2)) + 34 * exp(-((d / 55) ** 2))); } { const d = hypot(HELLIR.HEITT.x - x, HELLIR.HEITT.z - z); m = max(m, 60 * exp(-((d / 7) ** 4)) + 24 * exp(-((d / 40) ** 2))); } /* staðurinn á teikningunni í Páskahelli: aldrei of heitt */ return Math.round(9 + m); };
/* [frá, til, útkoma, setning] */
RUG.domur = h => h < 70 ? ['hratt', 'Deigið er enn þá hrátt. Jörðin var bara'] : h > 112 ? ['brennt', 'Æ, brauðið brann! Jörðin var'] : h >= 82 && h <= 100 ? ['frabaert', 'Fullkomið rúgbrauð! Dökkt, þétt og sætt. Jörðin var'] : ['gott', 'Gott rúgbrauð! Jörðin var'];
RUG.litur = h => h < 40 ? '#5fa8d8' : h < 70 ? '#f2c14e' : h <= 112 ? '#5fbf62' : '#e2452f';

/* Gufan: fáeinir mjúkir blettir sem stíga upp yfir heitustu stöðunum */
let gufa = null, haugur = null, skofla = null;
RUG.init = scene => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const tx = new T3.CanvasTexture(c);
  gufa = Array.from({ length: 12 }, (_, i) => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0, color: '#f3efe8' })); s.visible = false; scene.add(s); return { s, i }; });
  haugur = new T3.Group(); haugur.add(mesh([[ball(.62, 14), '#8f4730', 0, -.05, 0, 0, 0, 0, 1, .42, 1], ...Array.from({ length: 16 }, (_, i) => [ball(.10 + (i % 3) * .035, 6), ['#a8553a', '#7a3527', '#5b403a', '#c4754f'][i % 4], sin(i * 2.4) * (.25 + (i % 5) * .13), .10 - (i % 5) * .025, cos(i * 2.4) * (.25 + (i % 5) * .13)]), ...ferna(.9, 0, .02, 0)])); const stika = mesh([[spun([[.02, 0], [.02, 1.1]], 6), '#a9804e'], [bx(.34, .20, .02), '#ff6b1a', .18, .96, 0]]); stika.position.set(.55, 0, -.2); haugur.add(stika); haugur.visible = false; scene.add(haugur);
  skofla = PERS.skofla(); skofla.visible = false; scene.add(skofla); };
RUG.grefur = (p, a, k) => { skofla.visible = k !== null; if (k === null) return; const s = sin(k * PI * 6); skofla.position.set(p.x + sin(a) * .62, p.y + .30 + s * .13, p.z + cos(a) * .62); skofla.rotation.set(-.55 + s * .35, a, 0, 'YXZ'); };
RUG.draw = (r, p, t, dt) => { const S = [], grof = r && r.st === 2 ? r.grof : null; if (r && r.st === 1 && hypot(p.x - FELL.x, p.z - FELL.z) < 260) for (const q of r.stadir || []) if (hypot(q[0] - p.x, q[1] - p.z) < 60) S.push(q); if (grof && hypot(grof.x - p.x, grof.z - p.z) < 90) S.push([grof.x, grof.z]);
  haugur.visible = !!grof && hypot(grof.x - p.x, grof.z - p.z) < 120; if (haugur.visible) haugur.position.set(grof.x, W.terrain(grof.x, grof.z), grof.z);
  gufa.forEach(({ s, i }) => { const q = S.length ? S[i % S.length] : null; s.visible = !!q; if (!q) return; const u = (t * .16 + i / 12) % 1, d = grof ? .3 : 3.2; const x = q[0] + sin(i * 2.4) * d + u * 1.6 + sin(t * .7 + i) * .25, z = q[1] + cos(i * 2.4) * d + u * .8; s.position.set(x, W.terrain(x, z) + .2 + u * 3.6, z); s.scale.setScalar(.9 + u * 2.6); s.material.opacity = sin(u * PI) * (grof ? .5 : .42); }); };
}
