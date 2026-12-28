/* Léttara fyrir síma: hlutir sem ná yfir alla eyjuna (götur, stigar, ljósastaurar, grjót) eru klipptir í reiti,
   svo skjákortið teikni bara þá reiti sem sjást. Útlitið er nákvæmlega eins. Kallað einu sinni, þegar allt er byggt. */
const LETTIR = {};
{
const REITUR = 220, MARGIR = new Set(['ljosastaurar', 'grjotgardur', 'stakkrunnar', 'dalfolk', 'runnar']);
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
}
