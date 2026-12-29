/* Atvikin þrjú í kafla 1: eitthvað hvítt á þaki, ljósin í bænum slokkna og pysja á götunni. Ekkert þeirra getur mistekist */
const ATVIK = window.ATVIK = {};
{
const T3 = THREE, { sin, PI, min, max, abs, hypot, atan2 } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)); let G = null, hv = null, bid = 0, tekid = 0, slT = -1, bill = null, hver = null;
const v3 = new T3.Vector3(), ray = new T3.Raycaster(), nidur = new T3.Vector3(0, -1, 0);
/* Er staðurinn á skjánum og ekki undir spjöldunum efst? */
const sest = (x, y, z) => { v3.set(x, y, z).project(G.cam); return v3.z < 1 && abs(v3.x) < (G.cam.aspect < 1 ? .5 : .82) && v3.y > -.5 && v3.y < (G.cam.aspect < 1 ? v3.x > .05 && v3.x < .16 ? .72 : .42 : abs(v3.x) < .28 ? .68 : .34); };
/* Ekkert hús í veginum */
const opid = (x, y, z) => { const c = G.cam.position, L = []; G.scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.material && !o.material.transparent && !(hv && o.parent && (o.parent === hv.c.g || o.parent.parent === hv.c.g || o.parent.parent && o.parent.parent.parent === hv.c.g))) L.push(o); }); const d = v3.set(x, y, z).sub(c).length(), far = ray.far; ray.set(c, v3.normalize()); ray.far = d - .7; const h = ray.intersectObjects(L, false).length; ray.far = far; return !h; };
/* Mænir á húsi nálægt, framan við myndavélina */
const maenir = () => { const P = G.pl.p, B = BAER.hus, L = []; for (let i = 0; i < B.length; i += 6) { const x = B[i] / 10, z = B[i + 1] / 10, d = hypot(x - P.x, z - P.z); if (d < 8 || d > 42) continue; v3.set(x, P.y + 5, z).project(G.cam); if (v3.z > 1 || abs(v3.x) > .9) continue; L.push([d + abs(v3.x) * 14, x, z]); } if (!L.length) return null; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } const thok = []; G.scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.name === 'thok') thok.push(o); });
  for (const [, X, Z] of L.concat(L).slice(0, 8)) { const x = X + (Math.random() - .5) * 5, z = Z + (Math.random() - .5) * 5; ray.set(v3.set(x, 80, z), nidur); const h = ray.intersectObjects(thok, false)[0]; if (h && h.point.y > W.terrain(x, z) + 2 && sest(x, h.point.y + .6, z) && opid(x, h.point.y + .9, z) && opid(x, h.point.y + .3, z)) if (G.cam.position.distanceTo(h.point) < 40) return [x, h.point.y, z]; } return null; };
const hvittBurt = () => { if (hv) { G.scene.remove(hv.c.g); hv = null; } };
const hvitt = (dt, K) => { if (!hv) { if ((bid -= dt) > 0) return; bid = .35; const q = maenir(); if (!q) return; const c = KAFLI.hvitPysja(); c.g.scale.multiplyScalar(1.35 * cl(G.cam.position.distanceTo(v3.set(...q)) / 15, 1, 2.3)); c.g.children.forEach(o => { if (o.isSprite) { o.material.opacity = .3; o.scale.setScalar(2.6); } }); c.g.traverse(o => { if (o.material && o.material.emissive) { o.material = o.material.clone(); o.material.emissive.set('#1c1e22'); } }); c.g.position.set(...q); G.scene.add(c.g); hv = { c, q, t: 0, s: 0 }; }
  const P = G.pl.p, [x, y, z] = hv.q, a = atan2(P.x - x, P.z - z), g = hv.c.g; hv.t += dt;
  if (hv.s < 1.7) { if ((hv.p = (hv.p || 0) - dt) < 0) { hv.p = .25; hv.o = sest(x, y + .6, z) && opid(x, y + .7, z); } if (hv.o) { if (!hv.s) G.tone(784, 1175, .7, .035, 'sine'); hv.s += dt; } else if (hv.t > 5) return hvittBurt(); g.rotation.y = a + sin(hv.t * 1.2) * .3; g.position.y = y + abs(sin(hv.t * 5)) * .05; return; }
  /* sást: hún snýr sér við og hverfur niður hinum megin */
  hv.u = (hv.u || 0) + dt; const u = hv.u; g.rotation.y = a + PI * cl(u / .35); const f = cl((u - .35) / .8); g.position.set(x - sin(a) * f * 3.4, y + sin(f * PI) * .8 - f * f * 3.6, z - Math.cos(a) * f * 3.4); if (f >= 1) { K.a_hvt = 1; hvittBurt(); } };
/* Rafmagnið fer: allt dimmt í 16 sekúndur, svo blikka ljósin og koma aftur */
const myrkur = (dt, K) => { if (slT < 0) { if ((bid += dt) < 4.5) return; bid = 0; slT = 0; G.tone(220, 70, .5, .07, 'triangle'); G.toast('Rafmagnið fór af bænum og pysjurnar róast!'); } slT += dt; const t = slT; W.slokkt = t < .5 ? (sin(t * 40) > 0 ? .4 : 1) : t < 16 ? 1 : t < 17.2 ? (sin(t * 23) > .2 ? .35 : 1) : 0; W.slU.value = W.slokkt; if (t >= 17.2) { slT = -1; K.a_ljos = 1; G.tone(330, 494, .4, .05, 'triangle'); G.toast('Ljósin eru komin aftur.'); G.save(); } };
const gata = (dt, K) => { if (!bill) { if ((bid -= dt) > 0) return; bid = 1.5; bill = MANNLIF.gotuatvik((x, z) => { const c = G.addChick(false, false, [x, z]); c.gata = c.saga = 1; c.state = 'sit'; return c; }); if (bill) { bill.sagt = 0; G.toast('Pysja á götunni, taktu hana upp!'); G.peep(.08); } return; }
  const c = bill.pysja; if (!G.chicks.includes(c) || !bill.virkur) { c.gata = 0; bill.saga = 0; bill = null; K.a_gata = 1; return; } if (!bill.sagt && bill.v < .1 && bill.stopp > .4 && hypot(c.p.x - bill.x, c.p.z - bill.z) < 9) { bill.sagt = 1; G.toast('Bíllinn stoppar og bíður eftir ykkur.'); } };
ATVIK.hv = () => hv; 
ATVIK.nullstilla = () => { if (G) hvittBurt(); W.slokkt = W.slU.value = 0; slT = -1; if (bill) { if (bill.pysja) bill.pysja.gata = 0; bill.saga = 0; } bill = null; bid = tekid = 0; };
const i0 = KAFLI.init; KAFLI.init = g => { i0(g); G = g; };
ATVIK.upd = dt => { if (!G) return; const K = KAFLI.on() && G.me && G.me.k1, s = K && K.s, n = K ? s + '|' + G.me.name : null; if (n !== hver) { ATVIK.nullstilla(); hver = n; } if (!K || G.mode !== 'play') return; const inni = W.inTown(G.pl.p.x, G.pl.p.z) > .3;
  if (s === 'tvaer' && !K.a_hvt && G.me.box.length < 3 && (hv || inni && K.t > 5)) hvitt(dt, K);
  if (s === 'nott2' && !K.a_ljos && !G.me.burdur && (slT >= 0 || inni && G.me.box.length === 2)) myrkur(dt, K);
  if (s === 'stora' && !K.a_gata && G.me.box.length < 6 && (bill || inni && G.me.box.length >= 3)) { if (!bill && (tekid += dt) < 4) return; gata(dt, K); } };
const u0 = KAFLI.upd; KAFLI.upd = dt => { u0(dt); ATVIK.upd(dt); };
}
