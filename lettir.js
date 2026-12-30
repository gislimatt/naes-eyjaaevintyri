/* Léttara fyrir síma: hlutir sem ná yfir alla eyjuna (götur, stigar, ljósastaurar, grjót) eru klipptir í reiti,
   svo skjákortið teikni bara þá reiti sem sjást. Útlitið er nákvæmlega eins. Kallað einu sinni, þegar allt er byggt. */
const LETTIR = {};
{
const REITUR = 220, MARGIR = new Set(['ljosastaurar', 'grjotgardur', 'stakkrunnar', 'dalfolk', 'runnar', 'eldfellsgrjot', 'urdahraunsgrjot']);
const eins = (o, n) => { n.castShadow = o.castShadow; n.receiveShadow = o.receiveShadow; n.renderOrder = o.renderOrder; n.layers.mask = o.layers.mask; n.name = o.name; n.userData = o.userData; n.matrixAutoUpdate = false; n.frustumCulled = true; if (o.customDepthMaterial) n.customDepthMaterial = o.customDepthMaterial; return n; };
const lykill = (x, z) => Math.floor(x / REITUR) + ',' + Math.floor(z / REITUR);
/* Eitt stórt net: þríhyrningarnir flokkaðir eftir miðju */
const net = o => { const G = o.geometry, p = G.attributes.position.array, M = new Map(); for (let i = 0; i < p.length; i += 9) { const k = lykill((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3); M.has(k) ? M.get(k).push(i / 9) : M.set(k, [i / 9]); } if (M.size < 2) return 0;
  const ut = []; for (const L of M.values()) { const g = new THREE.BufferGeometry(); for (const a in G.attributes) { const A = G.attributes[a], s = A.itemSize * 3, b = new A.array.constructor(L.length * s); L.forEach((t, i) => b.set(A.array.subarray(t * s, t * s + s), i * s)); g.setAttribute(a, new THREE.BufferAttribute(b, A.itemSize, A.normalized)); } g.computeBoundingSphere(); ut.push(eins(o, new THREE.Mesh(g, o.material))); }
  o.geometry = new THREE.BufferGeometry(); o.geometry.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); o.geometry.boundingSphere = new THREE.Sphere(); G.dispose(); o.add(...ut); return ut.length; };
/* Margir eins hlutir: hver reitur fær sinn hóp og sína kúlu utan um sig */
const hopur = o => { const G = o.geometry, M = new Map(), m = new THREE.Matrix4(), c = new THREE.Color(), kula = new THREE.Sphere(), box = new THREE.Box3(); if (!G.boundingSphere) G.computeBoundingSphere(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const k = lykill(m.elements[12], m.elements[14]); M.has(k) ? M.get(k).push(i) : M.set(k, [i]); }
  const sera = Object.keys(G.attributes).filter(a => G.attributes[a].isInstancedBufferAttribute), ut = []; for (const L of M.values()) { const g = new THREE.BufferGeometry(); g.index = G.index; for (const a in G.attributes) { const A = G.attributes[a]; if (!sera.includes(a)) { g.setAttribute(a, A); continue; } const s = A.itemSize, b = new A.array.constructor(L.length * s); L.forEach((t, i) => b.set(A.array.subarray(t * s, t * s + s), i * s)); g.setAttribute(a, new THREE.InstancedBufferAttribute(b, s, A.normalized)); }
    const n = eins(o, new THREE.InstancedMesh(g, o.material, L.length)); box.makeEmpty(); L.forEach((t, i) => { o.getMatrixAt(t, m); n.setMatrixAt(i, m); if (o.instanceColor) { o.getColorAt(t, c); n.setColorAt(i, c); } kula.copy(G.boundingSphere).applyMatrix4(m); box.expandByPoint(kula.center.clone().addScalar(kula.radius)); box.expandByPoint(kula.center.clone().addScalar(-kula.radius)); }); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); ut.push(n); }
  o.count = 0; o.add(...ut); return ut.length; };
LETTIR.skipta = scene => { const L = []; scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || o.children.length) return; if (o.isInstancedMesh) { if (MARGIR.has(o.name) && o.count > 20) L.push([hopur, o]); return; }
    const G = o.geometry, p = G.attributes.position; if (!p || G.index || !p.array || G.morphAttributes.position || o.userData.land || o.name === 'land' || !o.material.isMeshLambertMaterial || p.count < 9000 || p.usage !== THREE.StaticDrawUsage) return; if (!G.boundingSphere) G.computeBoundingSphere(); if (G.boundingSphere.radius > 170) L.push([net, o]); });
  LETTIR.n = L.map(([f, o]) => [o.name, f(o)]); };

/* ---------- Það sem er of langt í burtu ----------
   Í símum og spjaldtölvum er það ekki teiknað sem er svo langt í burtu að það sést varla: bátar hinum megin á eyjunni, bekkir, stigar, ljósastaurar.
   Hús, fjöll, jörð og sjór sjást alltaf. Af fjöllum og í víðu skotunum yfir eyjuna sést miklu lengra. */
const SMATT = new Set(['stigar', 'ljosastaurar', 'stakkrunnar', 'stettir', 'linur', 'rudur', 'runnar', 'grjotgardur', 'dalfolk']); let fjar = null, rn = 0; const mi = new THREE.Vector3(), fv = new THREE.Vector3();
const MORK = (r, n, skip) => n === 'listar' ? 110 : n ? 340 : skip ? 340 : r < 4 ? 120 : r < 16 ? 210 : r < 50 ? 330 : r < 100 ? 480 : 1e9;
LETTIR.allt = () => { if (fjar) for (const q of fjar) q[0].layers.enable(0); fjar = null; };
LETTIR.fjarri = (scene, cam) => { if (!UTLIT.minnst || UTLIT.lettur_hamur) { if (fjar) LETTIR.allt(); return; } const stokk = cam.position.distanceToSquared(fv) > 400; if (rn++ % 8 && !stokk) return; fv.copy(cam.position);
  if (!fjar || rn > 900) { LETTIR.allt(); rn = 1; fjar = []; scene.updateMatrixWorld(); scene.traverse(o => { if (!o.isMesh || !o.frustumCulled || !(o.layers.mask & 1) || o.userData.land || o.name === 'land') return; const g = o.geometry; if (!g.attributes.position || g.attributes.rot || g.isInstancedBufferGeometry || o.isInstancedMesh && !(o.parent && o.parent.isInstancedMesh)) return; if (!g.boundingSphere) g.computeBoundingSphere(); const r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); if (!(r > 0)) return; let n = o.name; if (!n && o.parent) n = o.parent.name || ''; const m = MORK(r, n === 'listar' ? n : SMATT.has(n), /^skip-/.test(n)); if (m < 1e9) fjar.push([o, r, m]); }); }
  const c = cam.position, h = c.y - max0(W.terrain(c.x, c.z)), k = c.y > 300 ? 99 : UTLIT.taer < 1 ? 3 : h > 25 || c.y > 60 ? 2.6 : 1; for (const [o, r, m] of fjar) { if (!o.geometry.boundingSphere) { if (!o.geometry.attributes.position) continue; o.geometry.computeBoundingSphere(); } mi.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); if (mi.distanceTo(c) - r < m * k) o.layers.enable(0); else o.layers.disable(0); } };
const max0 = v => v > 0 ? v : 0;
/* ---------- Undirbúningur ----------
   Áður varð síminn að búa til tugi litforrita og taka við tugum megabæta í einum ramma þegar flugið byrjaði, og þá hikstaði allt.
   Nú er það gert í smáskömmtum á meðan forsíðan eða persónuvalið er uppi. Breytir engu í útlitinu. */
const LAG = 9, BUID = 0x91B1; let H = null;
const til = (R, f) => { const g = R.getContext(); H.ext ||= g.getExtension('KHR_parallel_shader_compile'); if (!H.ext) return true; for (const q of R.info.programs) if (!H.lokid.has(q)) { if (!g.isContextLost() && !g.getProgramParameter(q.program, BUID)) { if (!f || f(q)) return false; } else H.lokid.add(q); } return true; };
/* Setur af stað litforrit fyrir það sem sía velur, án þess að bíða. Sami litaháttur og þegar leikurinn teiknar (í mynd en ekki beint á skjáinn) */
const setjaAfStad = (R, scene, cam, sia) => { const a = R.getRenderTarget(); R.setRenderTarget(H.rt); R.compile(scene, cam, sia); R.setRenderTarget(a); };
const syndur = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
LETTIR.tengja = (R, scene, cam) => { R.debug.checkShaderErrors = false; H = { R, scene, cam, rt: new THREE.WebGLRenderTarget(4, 4), lokid: new Set(), efni: new WeakSet(), net: new WeakSet(), synt: new WeakSet(), bid: null, t: 0, vel: new THREE.PerspectiveCamera(1, 1, .1, 10) }; H.vel.layers.set(LAG); };
/* Fyrsta myndin: öll litforrit forsíðunnar sett af stað í einu svo síminn vinni þau samhliða, svo er beðið eftir þeim áður en teiknað er */
LETTIR.fyrst = (buid) => { const { R, scene, cam } = H, F = new THREE.Frustum(), k = new THREE.Sphere(); cam.updateMatrixWorld(); scene.updateMatrixWorld(); F.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const sest = o => { if (!o.material || !syndur(o) || !o.layers.test(cam.layers)) return false; const g = o.geometry; if (o.frustumCulled && g && g.attributes.position && !o.isInstancedMesh) { if (!g.boundingSphere) g.computeBoundingSphere(); if (!F.intersectsSphere(k.copy(g.boundingSphere).applyMatrix4(o.matrixWorld))) return false; } return true; };
  /* fá í einu, svo skjárinn svari á milli */
  const M = new Map(), L = []; scene.traverse(o => { if (o.isMesh || o.isLine || o.isPoints || o.isSprite) { if (sest(o)) { const k = (Array.isArray(o.material) ? o.material[0] : o.material).uuid + !!o.isInstancedMesh + !!o.receiveShadow + !!o.instanceColor; if (!M.has(k)) { M.set(k, 1); L.push(o); } } } });
  const t0 = performance.now(), bida = () => til(R) || performance.now() - t0 > 6000 ? buid() : setTimeout(bida, 16); const setja = () => { const t = performance.now(); let o; while (performance.now() - t < 8 && (o = L.pop())) { const q = o; setjaAfStad(R, scene, cam, v => v === q); } L.length ? setTimeout(setja, 0) : bida(); }; setja(); };
/* Eitt lítið skref: eitt litforrit eða nokkur net. Kallað í hverjum ramma á meðan ekkert liggur á */
const listi = () => { const L = []; H.scene.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.geometry.attributes.position && !o.userData.ekkiHita && (!H.efni.has(o.material) || !H.net.has(o.geometry))) L.push(o); }); return L; };
LETTIR.undirbua = () => { if (!H) return true; const { R, scene, cam, vel } = H; if (!H.bid || !H.bid.length && ++H.t > 90) { H.t = 0; H.bid = listi(); H.hratt = 0; } if (!H.bid.length) return true;
  { const t = performance.now(); let o, n = 0; while (performance.now() - t < 4 && (o = H.bid.find(q => !H.efni.has(q.material)))) { H.efni.add(o.material); setjaAfStad(R, scene, cam, q => q === o); n++; } if (n) return false; }
  if (!til(R)) return false; /* litforritin eru enn í vinnslu í bakgrunni */
  /* netin og myndirnar: teiknað í 4 sinnum 4 punkta mynd svo skjákortið taki við þeim */
  const N = [], sja = []; let n = 0, ny = 0; while (H.bid.length && n < 26000 && N.length < 24 && ny < 2) { const q = H.bid.pop(); if (H.net.has(q.geometry) && H.synt.has(q.material)) continue; if (!H.synt.has(q.material)) { H.synt.add(q.material); ny++; } let rot = q; while (rot.parent) rot = rot.parent; if (rot !== scene) continue; H.net.add(q.geometry); N.push([q, q.frustumCulled, q.layers.mask]); n += q.geometry.attributes.position.count; for (let u = q; u; u = u.parent) if (!u.visible) { sja.push(u); u.visible = true; } }
  if (!N.length) return !H.bid.length; for (const [q] of N) { q.frustumCulled = false; q.layers.enable(LAG); } const L = []; scene.traverseVisible(l => { if (l.isLight) { L.push([l, l.layers.mask]); l.layers.enable(LAG); } });
  const a = R.getRenderTarget(), s = R.shadowMap.autoUpdate, m = scene.matrixWorldAutoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(H.rt); vel.position.set(0, 9e4, 0); vel.updateMatrixWorld(); try { R.render(scene, vel); } finally { R.setRenderTarget(a); R.shadowMap.autoUpdate = s; for (const [q, f, l] of N) { q.frustumCulled = f; q.layers.mask = l; } for (const [l, k] of L) l.layers.mask = k; for (const u of sja) u.visible = false; }
  return false; };
}
