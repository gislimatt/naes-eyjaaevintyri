/* Mannlífið: krakkar að leita að pysjum á kvöldin, eldra fólk, bæjarbúar og túristar á daginn, og einn og einn bíll.
   Persónurnar eru gerðar með sömu teikningu og hetjan (PERS.kid) en svo brædd saman í eitt létt net hver, svo símar ráði við margar í einu.
   Allt fólkið er skáldað. Leikurinn kallar á init, upd, draw og adgerd */
const MANNLIF = {};
{
const T3 = THREE, { sin, cos, PI, max, min, abs, hypot, floor, random, atan2 } = Math, V = (x, y, z) => new T3.Vector3(x, y, z), af = L => L[floor(random() * L.length)], horn = a => atan2(sin(a), cos(a));
const { ball, spun, ring, mesh, shade } = PERS.tools, { kassi } = PERS.smidi;
let G, gd = 0;

/* ---------- Bræðsla: margar flíkur og hlutir verða að einu neti með einni mynd ---------- */
const TOL = { ms: 0, fjoldi: 0 };
const einfalda = (H, reitur) => { const P = [], N = [], U = [], K = [], S = [], I = [], ur = [], st = [], hn = []; /* st: í hvaða stað punkturinn er, hn: fjöldi í hverjum stað. Saumar á mynd deila stað svo ekki komi rifa */
  for (const h of H) { const M = new Map(), kort = new Int32Array(h.n), r = h.heilt ? 1e-4 : reitur * h.k; for (let i = 0; i < h.n; i++) { const x = h.p[i * 3], y = h.p[i * 3 + 1], z = h.p[i * 3 + 2], a = h.m[i * 3], b = h.m[i * 3 + 1], c = h.m[i * 3 + 2], u = h.u[i * 2], hl = h.heilt ? Math.round(u * 4096) : h.saumur ? u < h.saumur[0] ? 1 : u > h.saumur[1] ? 2 : 0 : 0;
      const key = h.heilt ? `${Math.round(x / r)},${Math.round(y / r)},${Math.round(z / r)}` : ((floor(x / r + .5) + 512) * 1024 + floor(y / r + .37) + 512) * 1024 + floor(z / r + .41) + 512; let L = M.get(key), s = -1; if (!L) M.set(key, L = []); for (const q of L) if (h.heilt || N[q.s * 3] * a + N[q.s * 3 + 1] * b + N[q.s * 3 + 2] * c > -.1 * hn[q.s]) { s = q.s; if (q.hl === hl) break; }
      if (s < 0) { s = hn.length; hn.push(0); P.push(0, 0, 0); N.push(0, 0, 0); } let j = (L.find(q => q.s === s && q.hl === hl) || {}).j; if (j === undefined) { j = ur.length; L.push({ s, hl, j }); ur.push(0); st.push(s); U.push(0, 0); K.push(0, 0, 0); S.push(h.b); }
      ur[j]++; hn[s]++; P[s * 3] += x; P[s * 3 + 1] += y; P[s * 3 + 2] += z; N[s * 3] += a; N[s * 3 + 1] += b; N[s * 3 + 2] += c; U[j * 2] += u; U[j * 2 + 1] += h.u[i * 2 + 1]; for (let q = 0; q < 3; q++) K[j * 3 + q] += h.c[i * 3 + q]; kort[i] = j; }
    const n = h.i ? h.i.length : h.n, sed = new Set(); for (let t = 0; t < n; t += 3) { const a = kort[h.i ? h.i[t] : t], b = kort[h.i ? h.i[t + 1] : t + 1], c = kort[h.i ? h.i[t + 2] : t + 2]; if (st[a] === st[b] || st[b] === st[c] || st[a] === st[c]) continue; const m = min(a, b, c), key = m === a ? a * 1e10 + b * 1e5 + c : m === b ? b * 1e10 + c * 1e5 + a : c * 1e10 + a * 1e5 + b; if (sed.has(key)) continue; sed.add(key); I.push(a, b, c); } }
  const n = ur.length, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), PP = new Float32Array(n * 3), NN = new Int8Array(n * 3); for (let j = 0; j < n; j++) { const s = st[j], l = hypot(N[s * 3], N[s * 3 + 1], N[s * 3 + 2]) || 1; for (let q = 0; q < 3; q++) { PP[j * 3 + q] = P[s * 3 + q] / hn[s]; NN[j * 3 + q] = Math.round(N[s * 3 + q] / l * 127); K[j * 3 + q] /= ur[j]; } U[j * 2] /= ur[j]; U[j * 2 + 1] /= ur[j]; si[j * 4] = S[j]; sw[j * 4] = 255; }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(PP, 3)); g.setAttribute('normal', new T3.BufferAttribute(NN, 3, true)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T3.Uint8BufferAttribute(K.map(v => Math.round(min(1, v) * 255)), 3, true)); g.setAttribute('skinIndex', new T3.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T3.BufferAttribute(sw, 4, true)); g.setIndex(I); g.boundingSphere = new T3.Sphere(V(0, .85, 0), 1.7); return g; };
function* baka(k, lidir) { const t0 = performance.now(), N = gd > 1 ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), h = N / 2, L = [k.bolur, k.head, k.eyes, k.aL, k.elb[0], k.aR, k.elb[1], k.mj, k.lL, k.knees[0], k.lR, k.knees[1], ...lidir]; k.g.updateMatrixWorld(true); const inv = k.g.matrixWorld.clone().invert(), m = new T3.Matrix4(), nm = new T3.Matrix3(), v = V();
  x.fillStyle = '#fff'; x.fillRect(h * 1.5, h, h / 2, h / 2); const HVITT = [.875 + 0, .375], reitir = new Map(); let hufa = 0;
  const reitur = (map, efni, o) => { if (reitir.has(map)) return reitir.get(map); let r = null; const i = map.image; if (o.parent === k.bolur || o.parent === k.aL) r = [0, 0, N, h]; else if (efni.transparent) r = [h, h, h / 2, h / 2]; else if (i.width === i.height && i.width > 200) r = [0, h, h, h]; else if (i.width > 200 && !hufa) { hufa = 1; r = [h, h * 1.5, h, h / 2]; }
    if (r) x.drawImage(i, ...r); else { const q = document.createElement('canvas'); q.width = q.height = 1; const y = q.getContext('2d'); y.drawImage(i, 0, 0, 1, 1); r = [...y.getImageData(0, 0, 1, 1).data].slice(0, 3).map(w => w / 255); r.litur = 1; } reitir.set(map, r); return r; };
  const H = [], burt = [], P3 = m.elements, Q3 = nm.elements; let telja = 0; k.g.traverse(o => { if (o.isMesh) burt.push(o); }); for (const o of burt) { let falin = false; for (let a = o; a && a !== k.g; a = a.parent) if (!a.visible) falin = true; if (falin) continue; let b = -1; for (let a = o; a && b < 0; a = a.parent) b = L.indexOf(a); const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, col = o.material.vertexColors && g.attributes.color, map = uv && o.material.map, r = map && reitur(map, o.material, o), C = o.material.color, w = p.count; m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m);
    const e = { n: w, p: new Float32Array(w * 3), m: new Float32Array(w * 3), u: new Float32Array(w * 2), c: new Float32Array(w * 3), i: g.index && g.index.array, b: max(0, b), heilt: o.material.transparent, k: b === 1 ? map ? .45 : .8 : map ? 1 : b === 4 || b === 6 ? .5 : .68 }; if (r && !r.litur && !e.heilt) e.saumur = [(r[0] + r[2] * .22) / N, (r[0] + r[2] * .78) / N];
    for (let i = 0; i < w; i++) { { let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); e.p[i * 3] = P3[0] * X + P3[4] * Y + P3[8] * Z + P3[12]; e.p[i * 3 + 1] = P3[1] * X + P3[5] * Y + P3[9] * Z + P3[13]; e.p[i * 3 + 2] = P3[2] * X + P3[6] * Y + P3[10] * Z + P3[14]; X = n.getX(i); Y = n.getY(i); Z = n.getZ(i); const a = Q3[0] * X + Q3[3] * Y + Q3[6] * Z, c = Q3[1] * X + Q3[4] * Y + Q3[7] * Z, d = Q3[2] * X + Q3[5] * Y + Q3[8] * Z, l = hypot(a, c, d) || 1; e.m[i * 3] = a / l; e.m[i * 3 + 1] = c / l; e.m[i * 3 + 2] = d / l; } if (r && !r.litur) { let s = uv.getX(i), t = uv.getY(i); e.u[i * 2] = (r[0] + 1 + s * (r[2] - 2)) / N; e.u[i * 2 + 1] = 1 - (r[1] + 1 + (1 - t) * (r[3] - 2)) / N; } else { e.u[i * 2] = HVITT[0]; e.u[i * 2 + 1] = HVITT[1]; } const l = r && r.litur ? r : null; e.c[i * 3] = (col ? col.getX(i) : 1) * C.r * (l ? l[0] : 1); e.c[i * 3 + 1] = (col ? col.getY(i) : 1) * C.g * (l ? l[1] : 1); e.c[i * 3 + 2] = (col ? col.getZ(i) : 1) * C.b * (l ? l[2] : 1); } H.push(e); if ((telja += w) > 6000) { telja = 0; yield; } }
  yield;
  const T = new T3.CanvasTexture(c); T.anisotropy = 4; const mt = PERS.tools.mat(), E = new T3.MeshToonMaterial({ map: T, vertexColors: true, gradientMap: mt.gradientMap, side: 2, alphaTest: .45 }); E.onBeforeCompile = mt.onBeforeCompile;
  const naer = einfalda(H, .046); yield; const fjaer = einfalda(H, .13); yield; const beinagrind = new T3.Skeleton(L); for (const o of burt) { o.parent.remove(o); o.geometry.dispose(); if (o.userData.eigin) { if (o.material.map) { o.material.map.dispose(); } o.material.dispose(); } }
  k.net = [naer, fjaer].map((g, i) => { const o = new T3.SkinnedMesh(g, E); k.g.add(o); o.updateMatrixWorld(true); o.bind(beinagrind, o.matrixWorld); o.receiveShadow = !i; o.name = 'mannlif'; return o; }); k.bond = []; k.tails = []; T.onUpdate = () => { c.width = c.height = 0; T.onUpdate = null; }; TOL.ms += performance.now() - t0; TOL.fjoldi++; k.tri = [naer.index.count / 3, fjaer.index.count / 3]; return k; }

/* ---------- Fólkið: litir, föt og það sem hver heldur á ---------- */
const PAPPI = '#b98a55', grunnur = { skin: 0, eyes: 0, face: 0, size: 1, style: 0, hair: 0, hat: 0, hatc: 0, coat: 0, pat: 4, patc: 0, legs: 0, boots: 2, neck: 2, neckc: 0, back: 0, backc: 0, belt: 3 };
const lidur = (p, x, y, z) => { const o = new T3.Group(); o.position.set(x, y, z); p.add(o); return o; };
const skalmar = (k, lit) => { for (const j of [k.lL, k.lR, ...k.knees]) for (const o of j.children) if (o.isMesh && o.material.map) o.visible = false; for (const l of [k.lL, k.lR]) l.add(mesh([[spun([[.100, .05], [.106, -.02], [.103, -.16], [.096, -.32], [.090, -.45], [.080, -.475]], 16), lit]])); for (const q of k.knees) q.add(mesh([[spun([[.080, .05], [.090, .01], [.090, -.12], [.090, -.26], [.094, -.375], [.086, -.38]], 16), lit]])); };
const fullordin = (k, b = 1) => { k.bolur.scale.set(1.14 * b, 1.04, 1.20 * b); k.head.scale.set(.88 / b, .96, .84 / b); for (const e of k.eyes.children) e.scale.y *= .86; k.mj.scale.set(1.14 * b, 1, 1.18 * b); for (const l of [k.lL, k.lR]) { l.position.x *= 1.12 * b; l.scale.x = l.scale.z = 1.08 * b; } k.g.scale.multiplyScalar(1.13); };
const jakki = (k, lit) => k.bolur.add(mesh([[spun([[.120, .485], [.112, .530], [.100, .575], [.088, .570], [.094, .515]], 22), shade(lit, -.08), 0, 0, -.012, 0, 0, 0, 1.05, 1, .95], [kassi(.4), shade(lit, -.35), 0, .235, .134, -.03, 0, 0, .009, .235, .006], [ball(.115, 12), shade(lit, -.04), 0, .500, -.105, .3, 0, 0, 1.15, .62, .62], ...[-1, 1].map(s => [kassi(.4), shade(lit, -.16), s * .095, .09, .128, -.05, s * .35, 0, .045, .034, .008])]));
/* Pappakassi í fanginu og vasaljós í hægri hendi. Bæði eru á eigin liðum svo hægt sé að fela þau á daginn */
const medKassa = k => { const o = lidur(k.bolur, 0, .17, .345); o.add(mesh([[kassi(.12), PAPPI, 0, 0, 0, 0, 0, 0, .165, .115, .125], [kassi(.1), shade(PAPPI, -.16), 0, .112, 0, 0, 0, 0, .150, .008, .110], ...[-1, 1].flatMap(s => [[kassi(.1), shade(PAPPI, .12), 0, .128, s * .165, s * .55, 0, 0, .160, .005, .050], [kassi(.1), shade(PAPPI, .06), s * .205, .128, 0, 0, 0, s * -.55, .050, .005, .120], [ball(.017, 8), '#5b4026', s * .07, .02, .126, 0, 0, 0, 1, 1, .3]])])); k.kassinn = o; return o; };
const medLjos = k => { const o = lidur(k.elb[1], .0, -.300, .02); o.add(mesh([[spun([[.001, -.150], [.044, -.150], [.046, -.115], [.026, -.085], [.024, .060], [.001, .064]], 14), '#2f3a46'], [spun([[.001, -.153], [.038, -.152]], 14), '#fff3c4'], [ring(.045, .007, 14), '#e8b22c', 0, -.135, 0, PI / 2]])); k.ljos = o; return o; };
const medMyndavel = k => { const o = lidur(k.bolur, 0, .26, .175); o.add(mesh([[kassi(.25), '#2b2d33', 0, 0, 0, 0, 0, 0, .070, .046, .030], [kassi(.25), '#8a8f95', 0, .050, 0, 0, 0, 0, .034, .012, .022], [spun([[.034, 0], [.036, .045], [.030, .062], [.001, .056]], 16), '#1c1d22', 0, 0, .025, PI / 2], [spun([[.001, .060], [.024, .060]], 14), '#6f93b8', 0, 0, .026, PI / 2]])); k.bolur.add(mesh([-1, 1].map(s => [PERS.smidi.tuba([[.004, 0], [.004, 1]], 3) && new T3.TubeGeometry(new T3.CatmullRomCurve3([V(s * .065, .28, .17), V(s * .11, .42, .125), V(s * .095, .53, .02), V(0, .565, -.075)]), 10, .008, 4), '#3b2f2a']))); k.vel = o; return o; };
const medKort = k => { const o = lidur(k.bolur, 0, .24, .36); o.rotation.x = -.75; const B = []; for (let i = 0; i < 4; i++) B.push([kassi(.05), i % 2 ? '#f4efdd' : '#e6dfc6', -.135 + i * .09, 0, i % 2 ? .008 : 0, 0, i % 2 ? .22 : -.22, 0, .046, .115, .003]); B.push([ball(.05, 10), '#8fb573', -.03, .01, .013, 0, 0, .5, 1.5, .9, .12], [ball(.014, 8), '#d8432f', .02, .03, .018, 0, 0, 0, 1, 1, .4]); o.add(mesh(B)); k.kort = o; return o; };
const medHandklaedi = k => k.bolur.add(mesh([[kassi(.2), '#f2f4ef', .135, .37, .150, -.10, 0, -.06, .062, .165, .012], [kassi(.2), '#f2f4ef', .125, .535, .01, 0, 0, -.3, .062, .014, .150], [kassi(.2), '#f2f4ef', .135, .40, -.150, .12, 0, -.06, .062, .140, .012], ...[.25, .29].map(y => [kassi(.2), '#4fa3b8', .138, y, .166, -.10, 0, -.06, .064, .010, .004])]));
const medStaf = k => { const o = lidur(k.g, .30, 0, .20); o.add(mesh([[spun([[.014, 0], [.014, .80]], 8), '#7a5230'], [new T3.TorusGeometry(.045, .015, 6, 12, PI), '#7a5230', 0, .80, -.045, 0, PI / 2]])); k.stafur = o; return o; };
const K1 = (id, l, hlutir) => ({ id, hop: 'krakki', nafn: 'Krakki', l, gera: k => hlutir.map(f => f(k)) }), F1 = (id, hop, nafn, l, b, buxur, f = () => []) => ({ id, hop, nafn, l: { ...l, urlaus: 1 }, gera: k => { fullordin(k, b); skalmar(k, buxur); return f(k).filter(o => o && o.isGroup); } });
const FOLK = [
  K1('k1', { size: 0, hair: 2, style: 2, hat: 1, hatc: 0, coat: 1, pat: 1, skin: 1 }, [medKassa, medLjos]),
  K1('k2', { size: 2, hair: 0, style: 0, coat: 2, pat: 0, patc: 1, legs: 1, boots: 3, eyes: 2 }, [medLjos]),
  K1('k3', { size: 0, hair: 4, style: 4, skin: 3, eyes: 2, coat: 0, pat: 3, boots: 1, legs: 3 }, [medLjos]),
  K1('k4', { size: 1, hair: 3, style: 3, face: 1, coat: 3, pat: 2, patc: 2, boots: 5, legs: 2 }, [medKassa, medLjos]),
  K1('k5', { size: 0, hair: 1, style: 7, face: 2, hat: 3, hatc: 1, coat: 6, pat: 4, boots: 4 }, [medLjos]),
  K1('k6', { size: 1, hair: 6, style: 11, hat: 1, hatc: 3, coat: 9, pat: 0, legs: 5, boots: 2 }, [medKassa, medLjos]),
  K1('k7', { size: 2, hair: 4, style: 12, skin: 2, eyes: 2, coat: 8, pat: 1, legs: 3, boots: 1 }, [medKassa, medLjos]),
  K1('k8', { size: 0, hair: 2, style: 0, face: 1, hat: 1, hatc: 1, coat: 4, pat: 3, boots: 5 }, [medLjos]),
  F1('f1', 'foreldri', 'Mamma', { size: 1, hair: 1, style: 2, coat: '#6b4a55', pat: 4 }, 1, '#2d3646', k => [medLjos(k)]),
  F1('f2', 'foreldri', 'Pabbi', { size: 2, hair: 0, style: 0, hat: 1, hatc: 6, coat: '#3f5a48', pat: 0, patc: '#d9d2bd' }, 1.05, '#30343b', k => [medLjos(k)]),
  F1('e1', 'eldri', 'Eldri kona', { size: 0, hair: '#eceae4', style: 3, face: 2, coat: '#7d5f86', pat: 4, skin: 0 }, 1.06, '#4a4650', k => [medStaf(k)]),
  F1('e2', 'eldri', 'Eldri maður', { size: 1, hair: '#dcdad3', style: 7, hat: 1, hatc: 6, coat: '#d9cfb8', pat: 1, patc: '#5b4636', skin: 1 }, 1.10, '#4b4438', k => [medStaf(k)]),
  F1('e3', 'eldri', 'Eldri kona', { size: 0, hair: '#cfcac2', style: 12, coat: '#4f7d86', pat: 0, patc: '#f3efe2', skin: 0, eyes: 6 }, 1.10, '#59524a'),
  F1('b1', 'baejar', 'Eyjakona', { size: 1, hair: 3, style: 1, coat: '#c9803a', pat: 4 }, 1, '#2f3d52'),
  F1('b2', 'baejar', 'Eyjamaður', { size: 2, hair: 4, style: 0, coat: '#30465c', pat: 1, patc: '#c9c3b2', skin: 1 }, 1.08, '#39342e'),
  F1('b3', 'baejar', 'Eyjamaður', { size: 2, hair: 1, style: 7, hat: 2, hatc: 1, coat: '#d8a92f', pat: 4, face: 0 }, 1.08, '#3e4a3c'),
  F1('t1', 'turisti', 'Túristi', { size: 1, hair: 2, style: 2, coat: '#ef5a3c', pat: 4, back: 1, backc: 1, legs: 1 }, 1, '#7d7f78', k => { jakki(k, '#ef5a3c'); return [medMyndavel(k)]; }),
  F1('t2', 'turisti', 'Túristi', { size: 2, hair: 0, style: 0, face: 2, hat: 3, hatc: 1, coat: '#f2c21f', pat: 4, back: 1, backc: 3, skin: 1 }, 1.05, '#f2c21f', k => { jakki(k, '#f2c21f'); return [medKort(k)]; }),
  F1('t3', 'turisti', 'Túristi', { size: 1, hair: 4, style: 12, coat: '#2fb3c4', pat: 4, skin: 2, eyes: 2, back: 1, backc: 0 }, 1, '#4c5563', k => { jakki(k, '#2fb3c4'); return [medMyndavel(k)]; }),
  F1('t4', 'turisti', 'Túristi', { size: 2, hair: 4, style: 7, hat: 1, hatc: 5, coat: '#e64f8d', pat: 4, skin: 5, eyes: 2, back: 1, backc: 4 }, 1.05, '#5d5747', k => { jakki(k, '#e64f8d'); medHandklaedi(k); k.handklaedi = 1; return []; }),
];
/* Persóna smíðuð í áföngum: smidast skilar sér eftir hvern áfanga, smida klárar allt í einu */
function* smidast(v) { const look = { ...grunnur, ...v.l }, li = k => typeof look[k] === 'string' ? look[k] : PERS.LOOK[k][1][look[k]], minar = new Set(); let til = new Set(PERS.peysur.keys()); const hle = function* (g) { for (;;) { til = new Set(PERS.peysur.keys()); const r = g ? g.next() : { done: true }; for (const q of PERS.peysur.keys()) if (!til.has(q)) minar.add(q); if (r.done) return; yield; } }, taka = f => { til = new Set(PERS.peysur.keys()); const r = f(); for (const q of PERS.peysur.keys()) if (!til.has(q)) minar.add(q); return r; };
  const hc = li('hatc'), PR = [[li('coat'), look.pat, li('patc')], [li('coat'), 4, li('patc')]]; if (look.hat === 1) PR.push([hc, 0, look.hatc === 5 ? '#c93a34' : '#fbf3df'], [PERS.tools.shade(hc, -.12), 4, hc]); for (const q of PR) yield* hle(PERS.smidi.prjona(...q)); yield;
  const k = taka(() => PERS.kid(look, {}, [])); yield; k.g.scale.multiplyScalar(.8); k.box.visible = false; k.olar.visible = !!k.poki; const L = taka(() => v.gera(k)); k.g.visible = false; yield; yield* baka(k, L.filter(Boolean));
  for (const q of minar) { const o = PERS.peysur.get(q); if (!o) continue; PERS.peysur.delete(q); if (PERS.prj.has(q)) { PERS.prj.get(q).dispose(); PERS.prj.delete(q); } if (o.map) { o.map.dispose(); if (o.map.image && o.map.image.getContext) o.map.image.width = o.map.image.height = 0; } if (o.dispose) o.dispose(); }
  if (k.ljos) k.ljosS = 1; G.scene.add(k.g); return k; }
const smida = v => { const g = smidast(v); let r; do r = g.next(); while (!r.done); return r.value; };

/* ---------- Samtöl. h: hópur, hvar: staður, a: lína persónunnar, m: svar hetjunnar. Fremst íslenska, svo enska ---------- */
const S = MANNLIF.SAMTOL = [
  ['krakki', 'kvold', ['a', 'Uss, ég heyrði eitthvað undir bílnum!', 'Shh, I heard something under the car!']],
  ['krakki', 'kvold', ['a', 'Við fundum þrjár í gær og ein þeirra kúkaði í kassann!', 'We found three yesterday and one of them pooped in the box!']],
  ['krakki', 'kvold', ['a', 'Ég hélt að þetta væri pysja, en þetta var vettlingur.', 'I thought it was a puffling, but it was a mitten.']],
  ['krakki', 'kvold', ['a', 'Ég má vera úti þangað til batteríið í vasaljósinu klárast.', 'I can stay out until the battery in my torch runs out.']],
  ['krakki', 'kvold', ['a', 'Þær elta ljósin í bænum og lenda hjá okkur.', 'They follow the lights in town and land here with us.']],
  ['krakki', 'kvold', ['a', 'Pysjan mín heitir Kartafla og á morgun sleppi ég henni.', 'My puffling is called Potato and tomorrow I will let it go.']],
  ['krakki', 'kvold', ['a', 'Þessi gata er búin, en þú mátt kíkja samt.', 'This street is done, but you can look anyway.']],
  ['krakki', 'kvold', ['a', 'Mamma sagði að við mættum leita í einni götu enn, og það sagði hún líka í síðustu götu.', 'Mum said we could search one more street, and she said that in the last street too.']],
  ['krakki', 'kvold', ['a', 'Ég náði þremur, en ein þeirra var reyndar steinn.', 'I caught three, but one of them was actually a rock.']],
  ['krakki', 'kvold', ['a', 'Mín heitir Kleina.', 'Mine is called Doughnut.']],
  ['krakki', 'kvold', ['a', 'Bróðir minn lýsir alltaf beint í augun á mér.', 'My brother always shines his torch right in my eyes.']],
  ['krakki', 'kvold', ['a', 'Hún beit mig, en bara af því að hún þekkir mig ekki enn þá.', 'It bit me, but only because it doesn\'t know me yet.']],
  ['krakki', 'kvold', ['a', 'Ég má vaka þangað til kassinn er fullur!', 'I can stay up until the box is full!']],
  ['krakki', 'kvold', ['a', 'Við fundum eina í garðinum hjá kennaranum mínum!', 'We found one in my teacher\'s garden!']],
  ['krakki', 'kvold', ['a', 'Kassinn minn er orðinn að hóteli.', 'My box has turned into a hotel.']],
  ['krakki', 'kvold', ['a', 'Þegar ég verð stór ætla ég að vinna við þetta.', 'When I grow up, this will be my job.']],
  ['krakki', 'kvold', ['a', 'Ég sá eina hlaupa hraðar en afi!', 'I saw one run faster than Grandpa!']],
  ['krakki', 'kvold', ['a', 'Hlustaðu fyrst og hlauptu svo.', 'Listen first, then run.']],
  ['krakki', 'kvold', ['a', 'Pabbi hljóp á eftir plastpoka í alla nótt.', 'Dad chased a plastic bag all night.']],
  ['krakki', 'kvold', ['a', 'Mín er sætust, en þín er líka fín.', 'Mine is the cutest, but yours is nice too.']],
  ['krakki', 'kvold', ['a', 'Ég er með snúð í vasanum, en hann er bara fyrir mig.', 'I have a cinnamon bun in my pocket, but it\'s only for me.']],
  ['krakki', 'kvold', ['a', 'Systir mín talar pysjumál, en þær svara henni aldrei.', 'My sister speaks Puffling, but they never answer her.']],
  ['krakki', 'kvold', ['a', 'Við erum búin að ganga hringinn þrisvar!', 'We have walked the loop three times!']],
  ['krakki', 'kvold', ['a', 'Kassinn þinn er miklu flottari en minn!', 'Your box is much cooler than mine!']],
  ['krakki', 'kvold', ['a', 'Hún kúkaði á úlpuna mína og mér er alveg sama.', 'It pooped on my jacket and I don\'t care at all.']],
  ['krakki', 'kvold', ['a', 'Vasaljósið mitt er að deyja, en ég er rétt að byrja!', 'My torch is dying, but I\'m just getting started!']],
  ['krakki', 'kvold', ['a', 'Ég hvíslaði góða nótt að henni og hún lokaði augunum.', 'I whispered good night to it and it closed its eyes.']],
  ['krakki', 'kvold', ['a', 'Ég er ekkert að sofna, ég er bara að hvíla augun.', 'I\'m not falling asleep, I\'m just resting my eyes.']],
  ['krakki', 'kvold', ['a', 'Kötturinn okkar fær ekki að vera með.', 'Our cat is not allowed to join in.']],
  ['krakki', 'kvold', ['a', 'Besti vinur minn fann fimm, en ég fann þá sætustu.', 'My best friend found five, but I found the cutest one.']],
  ['krakki', 'kvold', ['a', 'Á morgun kasta ég minni alla leið til Surtseyjar!', 'Tomorrow I\'ll throw mine all the way to Surtsey!']],
  ['krakki', 'kvold', ['a', 'Uppáhaldsstaðurinn minn er xx', '']],
  ['foreldri', 'kvold', ['a', 'Kíktu undir bílana, þar fela þær sig oft.', 'Look under the cars, they often hide there.']],
  ['foreldri', 'kvold', ['a', 'Ljósin í bænum rugla þær, þess vegna lenda þær hér.', 'The town lights confuse them, that\'s why they land here.']],
  ['foreldri', 'kvold', ['a', 'Ég hef gert þetta í fjörutíu ár og hleyp enn jafn hægt.', 'I\'ve done this for forty years and I still run just as slowly.']],
  ['foreldri', 'kvold', ['a', 'Geymdu hana í kassa í nótt og slepptu henni á morgun.', 'Keep it in a box tonight and let it go tomorrow.']],
  ['foreldri', 'kvold', ['a', 'Aldrei sleppa þeim við höfnina, olían fer illa með fiðrið.', 'Never release them by the harbour, the oil ruins their feathers.']],
  ['foreldri', 'kvold', ['a', 'Ég fór bara út með ruslið og er enn að leita.', 'I only went out with the rubbish and I\'m still searching.']],
  ['foreldri', 'kvold', ['a', 'Yngstu krakkarnir sofnuðu fyrir klukkutíma, ég er bara hér fyrir mig.', 'The youngest kids fell asleep an hour ago, I\'m just here for me.']],
  ['foreldri', 'kvold', ['a', 'Á svona nótt sefur enginn í Eyjum.', 'On a night like this nobody in the islands sleeps.']],
  ['foreldri', 'kvold', ['a', 'Haltu þétt en mjúkt um vængina.', 'Hold the wings firmly but gently.']],
  ['foreldri', 'kvold', ['a', 'Amma mín bjargaði pysjum í þessari sömu götu.', 'My grandma rescued pufflings in this very street.']],
  ['foreldri', 'kvold', ['a', 'Konan í næsta húsi er með sjö í þvottahúsinu.', 'The woman next door has seven in her laundry room.']],
  ['foreldri', 'kvold', ['a', 'Vinnan byrjar klukkan átta, en það vita pysjurnar ekki.', 'Work starts at eight, but the pufflings don\'t know that.']],
  ['foreldri', 'kvold', ['a', 'Slökktu ljósið heima, þá villast færri.', 'Turn off the lights at home and fewer will get lost.']],
  ['foreldri', 'kvold', ['a', 'Þær koma þegar maður hættir að leita.', 'They come when you stop looking.']],
  ['foreldri', 'kvold', ['a', 'Ég lofaði að koma heim klukkan tíu, en sagði ekki hvaða kvöld.', 'I promised to be home at ten, but I didn\'t say which night.']],
  ['foreldri', 'kvold', ['a', 'Kaffið er búið, en nóttin er ung.', 'The coffee is finished, but the night is young.']],
  ['foreldri', 'kvold', ['a', 'Í morgun var ein í anddyrinu hjá mér og beið eftir að ég opnaði.', 'This morning one was in my porch, waiting for me to open.']],
  ['foreldri', 'kvold', ['a', 'Farðu hægt fyrir hornið, þær eru sneggri en þær líta út fyrir.', 'Go slowly round the corner, they are quicker than they look.']],
  ['foreldri', 'kvold', ['a', 'Þegar vindurinn snýst koma þær hinum megin í bæinn.', 'When the wind turns they come to the other side of town.']],
  ['foreldri', 'kvold', ['a', 'Einu sinni fann ég eina í stígvélinu mínu.', 'Once I found one in my boot.']],
  ['foreldri', 'kvold', ['a', 'Sá sem sleppir pysju sefur alltaf vel.', 'Whoever releases a puffling always sleeps well.']],
  ['foreldri', 'kvold', ['a', 'Hér þekkjast allir á vasaljósunum.', 'Here you know everyone by their torch.']],
  ['foreldri', 'kvold', ['a', 'Bíllinn minn lyktar af pysjum allt árið.', 'My car smells of pufflings all year round.']],
  ['foreldri', 'kvold', ['a', 'Settu gras í kassann, þá rennur hún ekki til.', 'Put grass in the box so it doesn\'t slide around.']],
  ['foreldri', 'kvold', ['a', 'Ég kom í heimsókn í eina nótt, og nú á ég þrjá kassa.', 'I came to visit for one night, and now I own three boxes.']],
  ['foreldri', 'kvold', ['a', 'Uppáhaldsstaðurinn minn er xx', '']],
  ['krakki', 'dagur', ['a', 'Í kvöld ætla ég út að leita að pysjum!', 'Tonight I am going out to look for pufflings!']],
  ['krakki', 'dagur', ['a', 'Ég er að safna kössum og á orðið ellefu.', 'I am collecting boxes and have eleven now.']],
  ['foreldri', 'kvold', ['a', 'Ég er bara bílstjórinn, krakkarnir ráða öllu.', 'I am only the driver, the kids decide everything.']],
  ['foreldri', 'kvold', ['a', 'Ég ætlaði að elda kvöldmat, en þá kallaði einhver „pysja!“', 'I was going to cook dinner, but then somebody shouted “puffling!”']],
  ['foreldri', 'kvold', ['a', 'Ég leitaði í þessari götu á þínum aldri, og þá voru runnarnir minni.', 'I searched this street at your age, and the bushes were smaller then.']],
  ['foreldri', 'kvold', ['a', 'Ég kom með þrjá krakka og nú sé ég bara einn.', 'I came with three kids and now I can only see one.']],
  ['eldri', 'alls', ['a', 'Hugsaðu þér, ég er eldri en Eldfell!', 'Imagine, I am older than Eldfell!']],
  ['eldri', 'alls', ['a', 'Nóttina sem gosið byrjaði var allur flotinn í höfn, og við sigldum upp á land.', 'The night the eruption began the whole fleet was in harbour, and we sailed to the mainland.']],
  ['eldri', 'alls', ['a', 'Þeir sprautuðu sjó á hraunið og hjálpuðu þannig til við að bjarga höfninni.', 'They sprayed sea water on the lava and so helped to save the harbour.']],
  ['eldri', 'alls', ['a', 'Gosið byrjaði í janúar 1973 og því lauk í júlí.', 'The eruption began in January 1973 and ended in July.']],
  ['eldri', 'alls', ['a', 'Eftir gosið hituðum við húsin með hita úr hrauninu.', 'After the eruption we heated our houses with heat from the lava.']],
  ['eldri', 'alls', ['a', 'Vatnið í krananum kemur með leiðslu eftir hafsbotninum, alla leið ofan af landi.', 'The water in our taps comes through a pipe on the sea floor, all the way from the mainland.']],
  ['eldri', 'alls', ['a', 'Lundinn verpir bara einu eggi á ári, svo hver pysja skiptir máli.', 'The puffin lays only one egg a year, so every puffling matters.']],
  ['eldri', 'alls', ['a', 'Lundinn kemur aftur í sömu holuna, ár eftir ár.', 'The puffin comes back to the same burrow, year after year.']],
  ['eldri', 'alls', ['a', 'Lundapar flýgur heim með síli um tíu sinnum á dag, og ég kvarta yfir einni búðarferð!', 'A puffin pair flies home with small fish about ten times a day, and I complain about one trip to the shop!']],
  ['eldri', 'alls', ['a', 'Í Spröngunni æfðu menn sig áður en þeir sigu í björgin.', 'At Sprangan people practised before going down the cliffs on ropes.']],
  ['eldri', 'alls', ['a', 'Í gamla daga var fiskur hertur á syllunum í Fiskhellum, og vindurinn sá um vinnuna.', 'Long ago fish was dried on the ledges at Fiskhellar, and the wind did the work.']],
  ['eldri', 'alls', ['a', 'Ég þekki alltaf á göngulaginu hverra manna fólk er.', 'I can always tell people\'s families by the way they walk.']],
  ['eldri', 'alls', ['a', 'Ég geng hringinn á hverjum degi og hann lengist með árunum.', 'I walk the loop every day and it gets longer with the years.']],
  ['baejar', 'alls', ['a', 'Logn, flýttu þér út áður en það klárast!', 'No wind, hurry outside before it runs out!']],
  ['baejar', 'alls', ['a', 'Ég hengdi þvottinn út í morgun og nú er hann líklega í Færeyjum.', 'I hung the washing out this morning and now it is probably in the Faroe Islands.']],
  ['baejar', 'alls', ['a', 'Ég ætlaði bara út með ruslið, en svo hitti ég alla.', 'I only meant to take out the rubbish, but then I met everybody.']],
  ['baejar', 'alls', ['a', 'Ég fór út í búð eftir mjólk og kom heim með allt nema mjólk.', 'I went to the shop for milk and came home with everything but milk.']],
  ['baejar', 'alls', ['a', 'Rokið tók húfuna mína í gær og nú á Heimaklettur hana.', 'The wind took my hat yesterday and now Heimaklettur owns it.']],
  ['baejar', 'hofn', ['a', 'Ég kem alltaf við á bryggjunni, hún er betri en sjónvarpið.', 'I always stop by the pier, it is better than television.']],
  ['baejar', 'hofn', ['a', 'Kötturinn veit alltaf á undan mér þegar báturinn kemur með ýsu.', 'The cat always knows before me when the boat brings haddock.']],
  ['turisti', 'dagur', ['a', 'Is this a penguin?'], ['a', 'Not a penguin? A puffin! Thank you!', undefined, 'nei']],
  ['turisti', 'fell', ['a', 'Where is the volcano?'], ['a', 'I am standing on it? Oh!', undefined, 'benda']],
  ['turisti', 'gos', ['a', 'Where is the flowing lava?'], ['a', 'Fifty years too late? My bus was slow.', undefined, 'nei']],
  ['turisti', 'handklaedi', ['a', 'Where are the hot springs?'], ['a', 'A swimming pool! Even better.', undefined, 'benda']],
  ['turisti', 'nordurljos', ['a', 'The northern lights are in the south! Are they still northern lights?'], ['a', 'Then tonight I call them southern lights.', undefined, 'yppta']],
  ['turisti', 'hofn', ['a', 'Is this the way to Reykjavík, my phone says I can walk?']],
  ['turisti', 'fell', ['a', 'My feet are warm, is that normal?']],
  ['turisti', 'dagur', ['a', 'I took 400 photos and all of them are my finger.']],
  ['turisti', 'dagur', ['a', 'How do you say “wow” in Icelandic?', undefined, 'hopp']],
  ['turisti', 'dagur', ['a', 'That sheep is looking at me, did I do something?']],
  ['turisti', 'dagur', ['a', 'My umbrella flew away, does it come back?']],
  ['turisti', 'safn', ['a', 'I was in the museum for three hours, and I only wanted to use the toilet.']],
  ['turisti', 'dagur', ['a', 'Do the puffins speak English?']],
  ['turisti', 'dagur', ['a', 'Is this rain or sea?']],
  ['turisti', 'dagur', ['a', 'What time do the puffins open?']],
  ['turisti', 'dagur', ['a', 'Is this the whole island, or is there a downstairs?']],
  ['turisti', 'dagur', ['a', 'I asked for the sheep’s name, but it just walked away.']],
  ['turisti', 'dagur', ['a', 'Do you turn the wind off at night?']],
  ['turisti', 'dagur', ['a', 'We came for one hour, that was three days ago.']],
  ['turisti', 'gos', ['a', 'Is the volcano finished, or should we come back later?']],
  ['turisti', 'dagur', ['a', 'My phone says it’s summer, but my ears say no.']],
  ['turisti', 'naes', ['a', 'Is that a puffin or a very small waiter?']],
  ['turisti', 'dagur', ['a', 'I ate dried fish, and now a cat is following me.']],
  ['turisti', 'dagur', ['a', 'Who mows the roof?']],
  ['turisti', 'dagur', ['a', 'We packed for four seasons and used them all before lunch.']],
  ['turisti', 'fell', ['a', 'Can I pet the lava?']],
  ['turisti', 'hestar', ['a', 'Is the horse small, or is it just far away?']],
  ['turisti', 'dagur', ['a', 'Does everybody here know everybody, or just me now?']],
  ['turisti', 'dagur', ['a', 'I bought a wool sweater, and now I live here.']],
  ['turisti', 'kvold', ['a', 'Is it night, or did someone forget the sun?']],
  ['turisti', 'dagur', ['a', 'The map said ten minutes, but the wind said forty.']],
];
MANNLIF.enska = { 'Krakki': 'Kid', 'Mamma': 'Mum', 'Pabbi': 'Dad', 'Eldri kona': 'Older woman', 'Eldri maður': 'Older man', 'Eyjakona': 'Islander', 'Eyjamaður': 'Islander', 'Túristi': 'Tourist', 'Spjalla': 'Chat' }; for (const [, , ...L] of S) for (const [, is, en] of L) if (en) MANNLIF.enska[is] = en;
let sidasti = null;
/* Línurnar eru dregnar úr bunka: engin kemur aftur fyrr en allar sem eiga við hafa heyrst, líka þótt leiknum sé lokað á milli (Gísli 28.12. 22:54). me.ml geymir upphafið á því sem hefur heyrst */
/* „Uppáhaldsstaðurinn minn er …“ (Gísli 28.12. 23:07): nefnir stað þar sem pysja er í raun núna, annars einhvern stað */
const UPPAHALD = [['bak við Landakirkju', 'behind Landakirkja church', -5, 156, 45], ['Stakkó', 'the Stakkó playground', 45, 43, 32], ['niðri við höfnina', 'down by the harbour', -80, -135, 60], ['við Safnahúsið', 'by the museum', 58, 84, 20], ['við Hásteinsvöll', 'by the football stadium', -314, 50, 55], ['hjá Skansinum', 'by Skansinn', 213, -169, 55]];
for (const [i, e] of UPPAHALD) MANNLIF.enska[`Uppáhaldsstaðurinn minn er ${i}.`] = `My favourite spot is ${e}.`;
let uppahald = null; const uppa = u => { uppahald = u; return ['', '', ['a', `Uppáhaldsstaðurinn minn er ${u[0]}.`]]; }, medPysju = a => UPPAHALD.filter(u => u !== uppahald && G.chicks.some(c => c.state !== 'fly' && hypot(c.p.x - u[2], c.p.z - u[3]) < u[4]));
const lykill = s => s[2][1].slice(0, 22);
const velja = a => { const n = nott(), vis = n && ['krakki', 'foreldri'].includes(a.v.hop) ? medPysju(a) : []; if (vis.length && random() < .25) return uppa(af(vis)); const t = a.v.hop === 'turisti', P = [...stadir(a), 'alls', n ? 'kvold' : 'dagur', ...(t ? ['dagur'] : []), ...(a.k.handklaedi ? ['handklaedi'] : []), ...(ljosin() ? ['nordurljos'] : [])]; const allar = S.filter(s => s[0] === a.v.hop); let L = allar.filter(s => P.includes(s[1])); if (!L.length) L = allar;
  let h = G.me.ml || []; let ny = L.filter(s => !h.includes(lykill(s))); if (!ny.length) { const B = new Set(L.map(lykill)), sein = new Set(h.filter(k => B.has(k)).slice(-floor(L.length * .6))); h = h.filter(k => !B.has(k) || sein.has(k)); ny = L.filter(s => !sein.has(lykill(s))); if (!ny.length) ny = L; }
  const ser = ny.filter(s => !['alls', 'dagur', 'kvold'].includes(s[1])), s = ser.length && random() < .7 ? af(ser) : af(ny); G.me.ml = [...h, lykill(s)]; return s[2][1].endsWith(' xx') ? uppa(af(vis.length ? vis : UPPAHALD.filter(u => u !== uppahald))) : s; };
const spjalla = (a, s = a.blettur && a.blettur.n === 'sprang' ? LINA : velja(a), eftir) => { const P = G.pl.p; tal = sidasti = a; a.sp = 0; G.pl.speed = 0; G.pl.a = atan2(a.x - P.x, a.z - P.z); G.tone(420, 560, .09, .05, 'triangle'); G.talk(s.slice(2).map(([, t, , l]) => [a.v.nafn, t, undefined, l]), () => { tal = null; a.snua = 2.2; a.bid = 9; if (eftir) eftir(); }, a.v.nafn); };

/* ---------- Tími og staðir ---------- */
const nott = () => { const h = G.hour(); return h >= 21 || h < 5; }, ljosin = () => nott() && !!G.me && (G.me.night || 0) % 3 === 1;
const STADIR = { fell: [470, 356, 62], eldheimar: [237, 245, 30], safn: [58, 84, 20], hofn: [-60, -96, 40] };
const stadir = a => { const n = stadur(a), P = n ? [n] : []; if (n === 'fell' || n === 'eldheimar') P.push('gos'); if (n === 'eldheimar') P.push('safn'); if (hypot(a.x + 92, a.z + 96) < 34) P.push('naes'); if (G.hagi && hypot(a.x - G.hagi.x, a.z - G.hagi.z) < 120) P.push('hestar'); return P; };
const stadur = a => { for (const n in STADIR) { const s = STADIR[n]; if (hypot(a.x - s[0], a.z - s[1]) < s[2] * 1.4) return n; } return ''; };
let BLETTIR = []; const finnaBletti = () => { const T = W.terrain, slett = (x, z) => abs(T(x + 1, z) - T(x - 1, z)) < .9 && abs(T(x, z + 1) - T(x, z - 1)) < .9; let f = 5; const r = () => (f = f * 16807 % 2147483647) / 2147483647; for (const n in STADIR) { const [sx, sz, R] = STADIR[n], L = []; for (let i = 0; i < 700 && L.length < 5; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R, x = sx + sin(a) * d, z = sz + cos(a) * d; if (T(x, z) < (n === 'fell' ? 52 : 2.4) || !G.free(x, z) || !slett(x, z) || W.akvegur(x, z, .6) || L.some(q => hypot(q.x - x, q.z - z) < 7)) continue; L.push({ n, x, z, a: a + (n === 'fell' ? 0 : PI), hver: n === 'hofn' && L.length < 2 ? 'baejar' : 'turisti' }); } BLETTIR.push(...L); }
  for (const [x, z, a] of [[57.1, 41.2, 1.05], [57.1, 46, 2.1], [50.9, 42.4, -1.2], [38, 41.2, 1.57]]) BLETTIR.push({ n: 'bekkur', x: x + sin(a) * .06, z: z + cos(a) * .06, a, hver: 'eldri', sitja: 1, y: T(x, z) + .5 }); };

/* ---------- Göturnar sem net: hnútar og leggir ---------- */
const NET = new Map(), lyk = q => q[0].toFixed(1) + ',' + q[1].toFixed(1); let HNUTAR = [];
const smidaNet = () => { for (const r of W.STREETS) { if (r.w < 2.5) continue; for (let i = 0; i < r.length - 1; i++) { const a = lyk(r[i]), b = lyk(r[i + 1]); if (a === b) continue; for (const [p, q] of [[r[i], a], [r[i + 1], b]]) if (!NET.has(q)) NET.set(q, { x: p[0], z: p[1], L: [] }); const A = NET.get(a), B = NET.get(b), e = { w: r.w, bill: r.w >= 2.8, l: hypot(A.x - B.x, A.z - B.z), A, B }; A.L.push(e); B.L.push(e); } } HNUTAR = [...NET.values()];
  /* Bílar fara ekki þar sem hús eða veggur stendur of nærri götunni */
  for (const h of HNUTAR) for (const e of h.L) if (e.bill && e.A === h) for (let t = 0; t <= e.l; t += .8) { const x = e.A.x + (e.B.x - e.A.x) * t / e.l, z = e.A.z + (e.B.z - e.A.z) * t / e.l; if (W.near(x, z).some(s => W.inside(s, x, z, 1.05))) { e.bill = false; break; } }
  for (let br = 1; br;) { br = 0; for (const h of HNUTAR) { const L = h.L.filter(e => e.bill); if (L.length === 1) { L[0].bill = false; br = 1; } } } };
const hinn = (e, h) => e.A === h ? e.B : e.A;
/* Hvar má fólk ganga? Hver leggur er mældur einu sinni: önnur hvor gangstéttin eða miðjan verður að vera greið alla leið, annars fer enginn þar */
/* Ljósastaurar eru ekki kassar í heiminum, svo þeir eru geymdir hér í reitum */
let STAURAR = null; const vidStaur = (x, z, r = .36) => { if (!STAURAR) { STAURAR = new Map(); for (const l of W.LAMPS || []) { const k = floor(l[0] / 4) * 4096 + floor(l[1] / 4); STAURAR.has(k) ? STAURAR.get(k).push(l) : STAURAR.set(k, [l]); } } for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = STAURAR.get((floor(x / 4) + i) * 4096 + floor(z / 4) + j); if (L && L.some(l => hypot(l[0] - x, l[1] - z) < r)) return true; } return false; };
const M0 = .62, greitt = (x, z) => W.terrain(x, z) > 1 && !W.near(x, z).some(s => W.inside(s, x, z, M0)) && !vidStaur(x, z);
const greidLina = (x, z, X, Z) => { const l = hypot(X - x, Z - z), n = Math.ceil(l / .35); let y = W.terrain(x, z); for (let i = 0; i <= n; i++) { const t = n ? i / n : 0, u = x + (X - x) * t, v = z + (Z - z) * t, k = W.terrain(u, v); if (!greitt(u, v) || abs(k - y) > .5) return false; y = k; } return true; };
const hlidar = (e, h) => { const g = hinn(e, h), k = e.A === h ? 'gA' : 'gB'; if (e[k] === undefined) { e[k] = null; const o = e.w / 2 + .15; for (const s of [o, o * .5, 0, -o * .5, -o]) { const p = vid(e, h, g, min(.5, .9 / e.l), s), q = vid(e, h, g, max(.5, 1 - .9 / e.l), s); if (greidLina(...p, ...q)) { e[k] = s; break; } } } return e[k]; };
const faerir = h => h.L.filter(e => hlidar(e, h) !== null);

/* Stysta greiða leið eftir götunum, sem punktar á gangstéttinni. Notað í kapphlaupinu og til að raða jurtum meðfram leiðinni */
MANNLIF.leidin = (x0, z0, x1, z1) => { const nal = (x, z) => { let b = null, bd = 1e9; for (const h of HNUTAR) { const d = hypot(h.x - x, h.z - z); if (d < bd && h.L.length) { bd = d; b = h; } } return b; }, s = nal(x0, z0), e = nal(x1, z1), D = new Map([[s, 0]]), F = new Map(), O = [s], B = new Set(); while (O.length) { let k = 0; for (let i = 1; i < O.length; i++) if (D.get(O[i]) < D.get(O[k])) k = i; const u = O.splice(k, 1)[0]; if (u === e) break; if (B.has(u)) continue; B.add(u); for (const l of u.L) { const v = hinn(l, u), c = D.get(u) + l.l * (hlidar(l, u) === null ? 4 : 1); if (c < (D.has(v) ? D.get(v) : 1e9)) { D.set(v, c); F.set(v, [u, l]); O.push(v); } } }
  const L = []; for (let h = e; F.has(h);) { const [u, l] = F.get(h), o = hlidar(l, u) || 0; L.unshift(vid(l, u, h, min(.5, .9 / l.l), o), vid(l, u, h, max(.5, 1 - .9 / l.l), o)); h = u; } return L; };

/* ---------- Fólk á ferð ---------- */
const M = MANNLIF.M = []; let tal = null, SMIDI = new Map(), bidsmid = 0, fyrstu = 3, tidSidast = null, spawnT = 0;
const fr = new T3.Frustum(), fm = new T3.Matrix4(), kula = new T3.Sphere(V(0, 0, 0), 2.2), sest = (x, y, z, r = 2.2) => { kula.center.set(x, y + .8, z); kula.radius = r; return fr.intersectsSphere(kula); };
/* Er hús á milli myndavélarinnar og staðarins? Þá má einhver birtast þar og ganga svo fyrir hornið */
const hulid = (x, y, z) => { const c = G.cam.position, l = hypot(x - c.x, z - c.z), n = Math.ceil(l / 1.6); for (let i = 1; i < n; i++) { const t = i / n, X = c.x + (x - c.x) * t, Z = c.z + (z - c.z) * t, Y = c.y + (y + 1.8 - c.y) * t; if (W.near(X, Z).some(s => s.top > Y && W.inside(s, X, Z, -.7))) return true; } return false; };
const osynilegt = (x, y, z, r) => !sest(x, y, z, r) || hulid(x, y, z);
const hae = (x, z, y = 1e9) => { const h = W.ground(x, z, y); return h + W.lyft(x, z, h); };
const laus = v => !M.some(a => a.v === v);
/* Hver persóna er smíðuð einu sinni, þegar fyrst þarf á henni að halda, og aldrei tvær í einu */
const na = v => { if (SMIDI.has(v)) return SMIDI.get(v); if (bidsmid > 0) return null; if (!verk) verk = { v, g: smidast(v) }; return null; };
/* Einn áfangi í hverjum ramma */
let verk = null; const afram = () => { if (!verk) return; const r = verk.g.next(); if (!r.done) return; if (SMIDI.has(verk.v)) G.scene.remove(r.value.g); else SMIDI.set(verk.v, r.value); verk = null; bidsmid = G.mode === 'play' ? .5 : .15; };
const nyr = (v, x, z, st, o = {}) => { const k = SMIDI.get(v), a = Object.assign({ v, k, x, z, y: hae(x, z), h: random() * 6.28, sp: 0, stig: random() * 6, st, t: 0, snua: 0, bid: 0, fas: random() * 20, hopur: null, hlid: random() < .5 ? 1 : -1 }, o); a.hradi = { krakki: 2.0, foreldri: 1.7, eldri: 1.0, baejar: 1.55, turisti: 1.25 }[v.hop] * (.92 + random() * .16); M.push(a); const n = nott(); if (k.kassinn) k.kassinn.scale.setScalar(n ? 1 : .0001); if (k.ljos) k.ljos.scale.setScalar(n ? 1 : .0001); return a; };
const burt = a => { a.k.g.visible = false; const i = M.indexOf(a); if (i >= 0) M.splice(i, 1); for (const b of M) if (b.hopur === a) b.hopur = null; if (a.pysja) { G.scene.remove(a.pysja.g); a.pysja = null; } if (tal === a) tal = null; };
const FJ = () => [[8, 7, 5, 4][gd], [5, 5, 4, 3][gd]]; // mest í einu að kvöldi og degi
const faela = () => { while (M.length) burt(M[0]); };
const bletturLaus = b => !M.some(a => a.blettur === b);
/* Krakkinn við Sprönguna: alltaf þar á meðan hún er læst í sögunni, segir línuna einu sinni í heimsókn og svo þegar spjallað er */
const VORDUR = { n: 'sprang', x: SPRANG.at.x + 3.2, z: SPRANG.at.z - 4.5, a: PI / 2 }, LINA = ['krakki', 'sprang', ['a', 'Hér sprangar enginn fyrr en Saga hefur kennt handtökin.']]; let sagt = false;
const vordur = () => { const P = G.pl.p, d = hypot(VORDUR.x - P.x, VORDUR.z - P.z), a = M.find(a => a.blettur === VORDUR); if (d > 26) sagt = false; if (!G.sprangLaest()) { if (a && a !== tal) { a.blettur = null; if (d > 45 || osynilegt(a.x, a.y, a.z)) burt(a); } return; }
  if (!a) { if (d > 70) return; const L = FOLK.filter(v => v.hop === 'krakki' && laus(v)), v = L.find(v => SMIDI.has(v)) || L[0]; if (v && na(v)) nyr(v, VORDUR.x, VORDUR.z, 'standa', { blettur: VORDUR, h: VORDUR.a, h0: VORDUR.a }); return; }
  if (!sagt && !tal && G.mode === 'play' && G.pl.on && !G.pl.ride && !G.pl.hest && !G.me.burdur && hypot(SPRANG.at.x - P.x, SPRANG.at.z - P.z) < 7 && d < 11 && P.y < SPRANG.foot + 3) { sagt = true; spjalla(a, LINA); } };
const fjolga = () => { const P = G.pl.p, n = nott(), hour = G.hour(), hop = {}; for (const a of M) hop[a.v.hop] = (hop[a.v.hop] || 0) + 1; const mest = FJ()[n ? 0 : 1], fela = (x, z) => fyrstu > 0 && hypot(x - P.x, z - P.z) > 26 || hypot(x - P.x, z - P.z) > 52 || osynilegt(x, W.terrain(x, z), z);
  if (M.length >= mest || hour >= 5 && hour < 7) return; const vantar = (h, k) => (hop[h] || 0) < k, get = h => { const L = FOLK.filter(v => v.hop === h && laus(v)); const til = L.filter(v => SMIDI.has(v)); if (til.length && (fyrstu > 0 || til.length > 2 || random() < .5)) return af(til); return L.length ? af(L) : null; };
  /* Fyrst þau sem eiga sinn stað: bekkur, höfn, söfn og Eldfell */
  if (!n && hour < 21) { const L = BLETTIR.filter(b => bletturLaus(b) && hypot(b.x - P.x, b.z - P.z) < 70 && fela(b.x, b.z) && M.filter(a => a.blettur && a.blettur.n === b.n).length < (b.n === 'bekkur' ? 1 : 2)); if (L.length) { const b = af(L), v = get(b.hver); if (v) { if (na(v)) { nyr(v, b.x, b.z, b.sitja ? 'sitja' : 'standa', { blettur: b, h: b.a, h0: b.a, ...(b.sitja ? { y: b.y } : {}) }); return; } return; } } }
  const H = HNUTAR.filter(h => { const d = hypot(h.x - P.x, h.z - P.z); return d > (fyrstu > 0 ? 9 : 14) && d < 40 && fela(h.x, h.z) && !M.some(a => hypot(a.x - h.x, a.z - h.z) < 7) && faerir(h).length; }); if (!H.length) return; const h = af(H), stad = () => { const e = af(faerir(h)), g = hinn(e, h); return [...vid(e, h, g, min(.5, .9 / e.l), hlidar(e, h)), e]; };
  const r = random(); let hv = n ? r < .74 ? 'krakki' : r < .90 && vantar('foreldri', 1) ? 'foreldri' : vantar('turisti', 1) && ljosin() ? 'turisti' : 'krakki' : vantar('eldri', 2) && r < .42 ? 'eldri' : r < .75 && vantar('baejar', 2) ? 'baejar' : vantar('krakki', 1) ? 'krakki' : vantar('turisti', 1) ? 'turisti' : 'eldri';
  const v = get(hv); if (!v || !na(v)) return; const [x, z, leggur] = stad(); if (!greitt(x, z) || !fela(x, z) || FOLKID().some(q => hypot(q.x - x, q.z - z) < 1.3)) return; const a = nyr(v, x, z, 'ganga', { hnutur: hinn(leggur, h), leggur, mark: vid(leggur, h, hinn(leggur, h), max(.5, 1 - .9 / leggur.l), hlidar(leggur, h)) });
  /* Krakkar koma oft tveir eða þrír saman, stundum með foreldri */
  if (n && hv !== 'turisti') { const leidtogi = M.find(b => b !== a && !b.hopur && !b.blettur && b.v.hop === 'krakki' && hypot(b.x - a.x, b.z - a.z) < 45 && M.filter(c => c.hopur === b).length < 2 && fela(b.x, b.z)); if (leidtogi && (hv === 'foreldri' || random() < .6)) { a.hopur = leidtogi; a.x = leidtogi.x - sin(leidtogi.h) * 1.3; a.z = leidtogi.z - cos(leidtogi.h) * 1.3; if (!greidLina(leidtogi.x, leidtogi.z, a.x, a.z) || M.some(b => b !== a && hypot(b.x - a.x, b.z - a.z) < .9)) { a.x = x; a.z = z; a.hopur = null; } } } };
const vid = (e, h, g, t, o = 0) => { const dx = (g.x - h.x) / e.l, dz = (g.z - h.z) / e.l; return [h.x + (g.x - h.x) * t - dz * -o, h.z + (g.z - h.z) * t + dx * -o]; };
const naesti = a => { const h = a.hnutur, F = faerir(h), L = F.filter(e => { if (e === a.leggur) return false; const p = vid(e, h, hinn(e, h), min(.5, .9 / e.l), hlidar(e, h)); return greidLina(a.x, a.z, ...p); }), P = G.pl.p; if (!L.length && a.leggur && a.leggur.l < 5) L.push(...F.filter(e => e !== a.leggur)); let e = L.length ? af(L) : a.leggur && hlidar(a.leggur, h) !== null ? a.leggur : F[0]; if (!e) { a.mark = [a.x, a.z]; a.st = 'standa'; a.t = 0; a.lengd = 6; return; } /* þau sem eru komin langt frá leita aftur í átt að hetjunni */ if (L.length > 1 && a.d > 15 && random() < .8) e = L.reduce((p, q) => { const f = c => { const g = hinn(c, h); return hypot(g.x - P.x, g.z - P.z); }; return f(q) < f(p) ? q : p; }); const g = hinn(e, h); a.leggur = e; a.hnutur = g; const s = hlidar(e, h); a.mark = vid(e, h, g, min(.5, .9 / e.l), s); a.mark2 = vid(e, h, g, max(.5, 1 - .9 / e.l), s); };
/* Föst eða króuð af: ganga til baka eftir sama legg */
const snuaVid = a => { a.fast = 0; if (a.sx !== undefined && hypot(a.x - a.sx, a.z - a.sz) < 5) a.snuid = (a.snuid || 0) + 1; else { a.snuid = 0; a.sx = a.x; a.sz = a.z; } if (!a.leggur) return naesti(a); const e = a.leggur, h = a.hnutur; if (hlidar(e, h) === null) return naesti(a); a.hnutur = hinn(e, h); a.mark = vid(e, h, a.hnutur, max(.5, 1 - .9 / e.l), hlidar(e, h)); a.mark2 = null; };
/* Fjarlægð að næsta bíl, mæld frá miðlínu hans endilangri */
const aBil = (x, z) => { let m = 9; for (const b of BILAR) if (b.virkur) { const dx = x - b.x, dz = z - b.z, s = sin(b.h), c = cos(b.h), u = max(-1.05, min(1.05, dx * s + dz * c)); m = min(m, hypot(dx - s * u, dz - c * u)); } return m; };
const fyrirBil = (x, z) => aBil(x, z) < 1.15;
/* Allir sem taka pláss: hetjan, ókunnugir, fólkið í sögunni og þau sem eiga sinn stað. Enginn gengur í gegnum annan (Gísli 29.12.) */
const FOLKID = () => { const P = G.pl.p, L = [{ x: P.x, z: P.z, r: G.pl.ride || G.pl.hest ? 1.25 : .95, hetja: 1 }]; for (const a of M) L.push(a); if (typeof KAFLI !== 'undefined') for (const n in KAFLI.F) { const o = KAFLI.F[n]; if (o.on) L.push(o); } return L; };
let HINIR = []; const fyrirFolki = (a, x, z) => HINIR.some(q => { if (q === a) return false; const d = hypot(q.x - x, q.z - z); return d < (q.hetja ? q.r : .92) && d < hypot(q.x - a.x, q.z - a.z); });
/* Ef tveir lenda samt þétt saman ýtast þeir rólega í sundur. Þau sem eiga sinn stað hreyfast ekki */
const fastur = a => !a.v || a === tal || a.st === 'sitja' || !!a.blettur; const adskilja = dt => { for (let i = 1; i < HINIR.length; i++) { const a = HINIR[i]; if (fastur(a)) continue; for (const b of HINIR) { if (b === a) continue; let dx = a.x - b.x, dz = a.z - b.z, d = hypot(dx, dz); const D = b.hetja ? b.r - .3 : .78; if (d >= D) continue; if (d < .02) { dx = sin(a.fas); dz = cos(a.fas); d = 1; } const e = min(D - d * (d < 1 ? 1 : 0), dt * (b.hetja ? 4 : 1.6)), x = a.x + dx / d * e, z = a.z + dz / d * e; if (greitt(x, z)) { a.x = x; a.z = z; } else { const s = a.hlid, X = a.x + dz / d * e * s, Z = a.z - dx / d * e * s; if (greitt(X, Z)) { a.x = X; a.z = Z; } } } } };
const skref = (a, tx, tz, sp, dt) => { const vil = atan2(tx - a.x, tz - a.z), g0 = greitt(a.x, a.z); a.sp += (sp - a.sp) * min(1, dt * 5);
  if (!g0) { const p = V(a.x, a.y, a.z); W.pushOut(p, M0 + .02); const l = hypot(p.x - a.x, p.z - a.z), k = l ? min(1, dt * 2 / l) : 0; a.x += (p.x - a.x) * k; a.z += (p.z - a.z) * k; a.fast = (a.fast || 0) + dt; if (a.fast > 1.5 && a.st === 'ganga') snuaVid(a); return false; }
  for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const h = vil + o * a.hlid, X = a.x + sin(h) * .45, Z = a.z + cos(h) * .45; if (!greitt(X, Z) || abs(W.terrain(X, Z) - W.terrain(a.x, a.z)) > .7 || aBil(X, Z) < min(1.15, aBil(a.x, a.z) + .001) || fyrirFolki(a, X, Z)) continue;
    a.h += horn(h - a.h) * min(1, dt * 6); a.x += sin(h) * a.sp * dt; a.z += cos(h) * a.sp * dt; a.fast = o ? (a.fast || 0) + dt : max(0, (a.fast || 0) - dt); if (a.fast > 2.5) { a.hlid *= -1; if (a.st === 'ganga') snuaVid(a); else a.fast = 0; } return true; }
  a.hlid *= -1; a.sp = 0; a.fast = (a.fast || 0) + dt; if (a.fast > 1.2 && a.st === 'ganga') snuaVid(a); return false; };
const leitarstadur = a => { let b = null; for (const q of G.HIDES) { const d = hypot(q[0] - a.x, q[1] - a.z); if (d > 2 && d < 13 && (!b || random() < .35) && !W.akvegur(q[0], q[1], .1) && greidLina(a.x, a.z, q[0], q[1]) && !M.some(c => c !== a && c.leit && hypot(c.leit[0] - q[0], c.leit[1] - q[1]) < 3) && !G.chicks.some(c => hypot(c.p.x - q[0], c.p.z - q[1]) < 5)) b = q; } return b; };
const updMann = (a, dt) => { const P = G.pl.p, d = hypot(P.x - a.x, P.z - a.z); a.t += dt; a.bid -= dt; a.d = d;
  if (a === tal) { a.sp = 0; a.h += horn(atan2(P.x - a.x, P.z - a.z) - a.h) * min(1, dt * 7) * (a.st === 'sitja' ? 0 : 1); return; }
  if (a.snua > 0) { a.snua -= dt; a.sp = 0; if (a.st !== 'sitja') a.h += horn(atan2(P.x - a.x, P.z - a.z) - a.h) * min(1, dt * 5); return; }
  if (d < 2.4 && a.bid < 0 && !['leita', 'na'].includes(a.st)) { a.snua = 3.5; a.bid = 11; return; }
  if (a.st === 'sitja') return;
  if (a.st === 'na') { a.sp = 0; if (a.t > 3.6) { G.scene.remove(a.pysja.g); a.pysja = null; a.st = 'ganga'; a.t = 0; } return; }
  if (a.st === 'standa') { a.sp = 0; if (a.blettur) { const c = 7 + a.fas % 5; if (a.t % (c * 2) < c) a.h += horn(a.h0 - a.h) * min(1, dt * 2); else a.h += horn(a.h0 + 1.1 * a.hlid - a.h) * min(1, dt * 2); return; } if (a.t > a.lengd) { a.st = 'ganga'; a.t = 0; } return; }
  if (a.hopur) { const l = a.hopur, f = M.filter(b => b.hopur === l).indexOf(a), o = l.st === 'leita' && l.komin ? 1.5 : 1.35, s = f ? 1 : -1, tx = l.x - sin(l.h) * o + cos(l.h) * s * .75, tz = l.z - cos(l.h) * o - sin(l.h) * s * .75, q = hypot(tx - a.x, tz - a.z); if (q > 45 || (a.tynd = q > 6 ? (a.tynd || 0) + dt : 0) > 6) { a.hopur = null; a.st = 'ganga'; a.leggur = l.leggur; a.hnutur = l.hnutur; a.mark = l.mark; a.mark2 = l.mark2; a.tynd = 0; return; } if (q > .5) skref(a, tx, tz, min(3.6, a.hradi * (q > 2.5 ? 1.7 : 1.05)), dt); else { a.sp *= max(0, 1 - dt * 8); a.h += horn((l.sp > .3 ? l.h : atan2(l.x - a.x, l.z - a.z)) - a.h) * min(1, dt * 4); } return; }
  if (a.st === 'leita') { const [x, z] = a.leit; if (!a.komin) { if (hypot(x - a.x, z - a.z) < .55 || a.t > 9) { a.komin = 1; a.t = 0; let b = null, bd = 3; for (const c of W.CARS) { const e = hypot(c[0] - a.x, c[1] - a.z); if (e < bd) { bd = e; b = c; } } a.h1 = b ? atan2(b[0] - a.x, b[1] - a.z) : a.h; } else if (!skref(a, x, z, a.hradi * 1.1, dt)) a.t += dt * 2; return; } a.sp = 0; a.h += horn(a.h1 + sin(a.t * 1.5) * .35 - a.h) * min(1, dt * 4);
    if (a.t > a.lengd) { a.komin = 0; a.leit = null; a.t = 0; if (a.fra) { a.mark2 = a.mark2 || a.mark; a.mark = a.fra; a.fra = null; } if (random() < .28 && a.v.hop === 'krakki' && G.chicks.every(c => hypot(c.p.x - a.x, c.p.z - a.z) > 4)) { a.st = 'na'; a.pysja = PERS.chick(); a.pysja.g.scale.multiplyScalar(.62); G.scene.add(a.pysja.g); if (d < 22) G.peep(.04); } else a.st = 'ganga'; a.leitT = 3 + random() * 7; } return; }
  if (a.mark && a.mark2 && hypot(a.mark[0] - a.x, a.mark[1] - a.z) < .5) { a.mark = a.mark2; a.mark2 = null; }
  if (!a.mark || !a.mark2 && hypot(a.mark[0] - a.x, a.mark[1] - a.z) < .5) { if (a.mark && !['krakki', 'foreldri'].includes(a.v.hop) && random() < .25) { a.st = 'standa'; a.t = 0; a.lengd = 3 + random() * 5; naesti(a); return; } naesti(a); }
  a.leitT = (a.leitT ?? random() * 4) - dt; if (a.v.hop === 'krakki' && nott() && a.leitT < 0) { a.leitT = 5; const q = leitarstadur(a); if (q) { a.fra = [a.x, a.z]; a.st = 'leita'; a.leit = q; a.komin = 0; a.t = 0; a.lengd = 3.5 + random() * 3.5; return; } }
  skref(a, a.mark[0], a.mark[1], a.hradi, dt); };

/* Stellingar: sama hreyfikerfi og hetjan, svo hendur á kassa, vasaljós, kort, myndavél eða staf */
const ORIGO = V(0, 0, 0), hv = V(); const teikna = (a, dt) => { const k = a.k, t = G.clock + a.fas, sit = a.st === 'sitja', kropp = a.st === 'leita' && a.komin, s = k.g.scale.y; if (!sit) a.y = hae(a.x, a.z, a.y + .9); a.stig += dt * a.sp * 2.5;
  PERS.hreyfa(k, { t, dt, sp: a.sp, f: min(1, a.sp / 6), carrying: false, ham: sit ? 'sit' : kropp ? 'laumast' : '', stig: a.stig }); k.g.rotation.set(0, a.h, 0); k.g.position.set(a.x, sit ? a.y + .07 - .98 * s : a.y + (k.nidri ? -k.nidri * s * .8 : 0), a.z);
  const n = nott(), gamall = a.v.hop === 'eldri'; if (sit) { k.lL.rotation.z = -.10; k.lR.rotation.z = .10; k.knees[0].rotation.x = k.knees[1].rotation.x = 1.35; k.bolur.rotation.x = .02; PERS.hond(k, 0, -.13, .02, .32, .3); PERS.hond(k, 1, .13, .02, .32, .3); } else if (gamall) k.bolur.rotation.x += .10;
  if (k.stafur) { k.stafur.scale.setScalar(sit ? .0001 : 1); if (!sit) { const u = a.sp > .1 ? sin(a.stig) : 0; k.stafur.position.set(.30, 0, .20 + u * .10); k.stafur.rotation.x = u * -.12; PERS.hond(k, 1, .275, -.12, .16 + u * .10, .25); } }
  if (k.kassinn && n) { const h = a.st === 'na'; k.kassinn.position.set(0, h ? .10 : .17, .345); PERS.hond(k, 0, -.175, h ? .08 : .13, .345, .5); if (!k.ljos || h) PERS.hond(k, 1, .175, .13, .345, .5); }
  if (k.ljos && n && a.st !== 'na') { if (kropp) PERS.hond(k, 1, .17, .10, .46, .3); else PERS.hond(k, 1, .235, .10, .36, .3); }
  if (a.st === 'na') { const u = min(1, a.t * 2), nid = max(0, (a.t - 2.8) / .8), y = .30 + .16 * u - nid * .22; PERS.hond(k, 0, -.09, y, .34, .5); PERS.hond(k, 1, .09, y, .34, .5); k.g.position.y += a.t < 1.2 ? abs(sin(a.t * 7.8)) * .10 : 0; k.g.updateMatrixWorld(true); hv.set(0, y - .02, .37).applyMatrix4(k.bolur.matrixWorld); a.pysja.g.position.copy(hv); a.pysja.g.rotation.y = a.h + .5; a.pysja.l.rotation.z = -.5 - abs(sin(t * 16)) * .5; a.pysja.r.rotation.z = .5 + abs(sin(t * 16)) * .5; }
  if (k.vel) { const m = a !== tal && a.sp < .1 && a.snua <= 0 && t % 9 < 5, u = a.vel = (a.vel || 0) + ((m ? 1 : 0) - (a.vel || 0)) * min(1, dt * 6); k.vel.position.set(0, .26 + .43 * u, .175 + .16 * u); if (u > .05) { const y = .26 + .42 * u - .03; PERS.hond(k, 0, -.075, y, .19 + .14 * u, .5); PERS.hond(k, 1, .075, y, .19 + .14 * u, .5); } }
  if (k.kort) { const u = a.sp < .1 ? 1 : 0; k.kort.scale.setScalar(u ? 1 : .0001); if (u) { PERS.hond(k, 0, -.175, .22, .35, .5); PERS.hond(k, 1, .175, .22, .35, .5); k.head.rotation.x = a === tal || a.snua > 0 ? 0 : .32; } }
  if ((a === tal || a.snua > 0) && !kropp) { const P = G.pl.p, q = horn(atan2(P.x - a.x, P.z - a.z) - a.h); k.head.rotation.y = max(-1.1, min(1.1, q)); if (a === tal) k.head.rotation.x += sin(t * 5) * .04; } else k.head.rotation.y = a.sp > .1 ? sin(t * .8) * .25 : sin(t * .6) * .4;
  const b = t % 3.9; k.eyes.scale.y = b < .14 ? max(.08, abs(b - .07) / .07) : 1; k.merki = [k.aL.rotation.x, k.aR.rotation.x, k.lL.rotation.x, k.lR.rotation.x]; const nr = a.d < (gd > 1 ? 9 : 15); k.net[0].visible = nr; k.net[1].visible = !nr; k.net[0].castShadow = a.d < (gd > 1 ? 8 : 15); };

/* ---------- Ljósin: geislar og birta á jörðinni, öll í tveimur teikningum. Engin raunveruleg ljós, þau eru dýr í síma ---------- */
const LJ = 16; let geislar, pollar, nl = 0; const lm = new T3.Matrix4(), lq = new T3.Quaternion(), ls = V(), lp = V(), Z1 = V(0, 0, 1), Y1 = V(0, 1, 0), nor = V(), q2 = new T3.Quaternion();
const smidaLjos = () => { const E = (v, f) => new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: 2, uniforms: { b: { value: 1 } }, vertexShader: v, fragmentShader: f, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  geislar = new T3.InstancedMesh(new T3.CylinderGeometry(.05, 1, 1, 14, 1, true).translate(0, -.5, 0).rotateX(-PI / 2), E('varying float k,f;void main(){k=position.z;vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*vec3(position.xy,0.)),e=-normalize((modelViewMatrix*instanceMatrix*vec4(position,1.)).xyz);f=abs(dot(n,e));f*=.35+.65*f;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', 'varying float k,f;uniform float b;void main(){gl_FragColor=vec4(vec3(1.,.88,.6)*.21*b*f*pow(1.-k,1.4),1.);}'), LJ);
  pollar = new T3.InstancedMesh(new T3.CircleGeometry(1, 22).rotateX(-PI / 2), E('varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', 'varying vec2 p;uniform float b;void main(){float r=1.-dot(p,p);gl_FragColor=vec4(vec3(1.,.86,.56)*.42*b*r*r,1.);}'), LJ); for (const o of [geislar, pollar]) { o.frustumCulled = false; o.renderOrder = 3; o.visible = false; G.scene.add(o); } };
const ljos = (x, y, z, h, halli, l, vidd, px, pz, r1, r2) => { if (nl >= LJ) return; lp.set(sin(h) * cos(halli), -sin(halli), cos(h) * cos(halli)); lq.setFromUnitVectors(Z1, lp); geislar.setMatrixAt(nl, lm.compose(ls.set(x, y, z), lq, hv.set(vidd, vidd, l))); const g = W.ground(px, pz, y + .3), T = W.terrain; nor.set(T(px - .6, pz) - T(px + .6, pz), 1.2, T(px, pz - .6) - T(px, pz + .6)).normalize(); lq.setFromUnitVectors(Y1, nor); q2.setFromAxisAngle(Y1, h); lq.multiply(q2); pollar.setMatrixAt(nl, lm.compose(ls.set(px, g + .13, pz), lq, hv.set(r1, 1, r2))); nl++; };
/* Norðurljós sum kvöld: dauf slæða á suðurhimni, ein einföld teikning */
let slaeda = null; const smidaSlaedu = () => { const g = new T3.CylinderGeometry(4200, 4200, 1500, 40, 1, true, -1.15, 2.3); slaeda = new T3.Mesh(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: 5, blendSrc: 201, blendDst: 205, /* dregur úr bláa himninum á bak við svo græni liturinn haldist grænn */ uniforms: { T: { value: 0 }, b: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float T,b;void main(){
   /* D: rólegt mest allan tímann, en annað slagið dansa ljósin í nokkrar sekúndur */
   float D=smoothstep(.55,.95,sin(T*.115)*.6+sin(T*.047+1.)*.5),x=u.x*9.+D*.10*sin(u.x*42.-T*1.5);
   float h=.16+.09*sin(x*.8+T*.07)+.05*sin(x*2.1-T*.11)+D*.035*sin(x*3.4-T*1.1),y=(u.y-h)/(1.-h);
   float r=.62+.38*sin(x*5.+sin(x*1.7+T*.13)*2.4+T*.21)*sin(x*2.3-T*.09);
   r*=1.+D*(.34*sin(x*13.-T*2.3)*sin(x*3.1+T*.7)+.18);
   float k=smoothstep(0.,.20,y)*pow(max(0.,1.-y),2.6-.5*D)*r*smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x);
   vec3 c=mix(vec3(.20,.92,.26),vec3(.12,.74,.34),smoothstep(.05,.42,y));c=mix(c,vec3(.32,.28,.60),smoothstep(.45,.85,y)*.75);
   gl_FragColor=vec4(c*k*b,min(.8,k*b*1.15)*(1.-.6*smoothstep(.45,.85,y)));}` })); slaeda.frustumCulled = false; slaeda.renderOrder = 1; slaeda.visible = false; G.scene.add(slaeda); };

/* ---------- Bílar: einn eða tveir, hægt, eftir götunum. Þeir stoppa langt frá öllu sem lifir ---------- */
const BILAR = MANNLIF.BILAR = []; const HR = 5.2; let bilT = 4;
const leid = b => { while (b.R.length < 7) { const h = b.hn, L = h.L.filter(e => e.bill && e !== b.leggur); if (!L.length) break; const w = L.map(e => { const g = hinn(e, h), u = b.att ? (b.att[0] * (g.x - h.x) + b.att[1] * (g.z - h.z)) / e.l : 0; return max(.02, u + .75) ** 2; }); let r = random() * w.reduce((s, v) => s + v, 0), i = 0; while (i < L.length - 1 && (r -= w[i]) > 0) i++; const e = L[i], g = hinn(e, h), dx = (g.x - h.x) / e.l, dz = (g.z - h.z) / e.l, o = min(.42, e.w * .14), n = max(1, Math.round(e.l / 3)); for (let j = b.R.length ? 1 : 0; j <= n; j++) { const t = (j / n) * .84 + .08; if (j === 1 && b.R.length) { const q = b.R[b.R.length - 1], X = h.x + (g.x - h.x) * t - dz * o, Z = h.z + (g.z - h.z) * t + dx * o; if (!breitt(q[0], q[1], X, Z)) b.R.push([h.x, h.z, 1]); } b.R.push([h.x + (g.x - h.x) * t - dz * o, h.z + (g.z - h.z) * t + dx * o]); } b.leggur = e; b.hn = g; b.att = [dx, dz]; } };
const breitt = (x, z, X, Z) => { const n = Math.ceil(hypot(X - x, Z - z) / .4); for (let i = 0; i <= n; i++) { const u = x + (X - x) * i / n, v = z + (Z - z) * i / n; if (W.near(u, v).some(s => W.inside(s, u, v, .78))) return false; } return true; };
const lifandi = b => { const P = G.pl.p, L = [[P.x, P.z, G.pl.ride || G.pl.hest ? .9 : .3, 1]]; for (const a of M) L.push([a.x, a.z, .3]); if (typeof KAFLI !== 'undefined') for (const n in KAFLI.F) if (KAFLI.F[n].on) L.push([KAFLI.F[n].x, KAFLI.F[n].z, .3]); for (const c of G.chicks) if (c.state !== 'fly') L.push([c.p.x, c.p.z, .35]); for (const c of G.cats) L.push([c.p.x, c.p.z, .3]); for (const q of G.dyr()) L.push([q[0], q[1], q[2] || .6]); for (const o of BILAR) if (o !== b && o.virkur) for (const s of [-1, 0, 1]) L.push([o.x + sin(o.h) * s, o.z + cos(o.h) * s, .6]); return L; };
const updBil = (b, dt) => { const P = G.pl.p, d = hypot(b.x - P.x, b.z - P.z); b.d = d; if (d > 115 || !b.R.length) { b.virkur = false; b.o.visible = false; bilT = 6 + random() * 16; return; }
  while (b.R.length > 1 && hypot(b.R[0][0] - b.x, b.R[0][1] - b.z) < (b.R[0][2] ? .9 : 1.9)) b.R.shift(); leid(b); const [tx, tz] = b.R[0], beygja = abs(horn(atan2(tx - b.x, tz - b.z) - b.h)); let vil = HR * max(.38, 1 - beygja * 1.5), hindrun = null;
  /* Það sem lifir og er framundan á leiðinni, eða alveg upp við bílinn */
  const st = 2.6 + b.v * .55 + b.v * b.v * .16, L = lifandi(b), sx = sin(b.h), sz = cos(b.h); for (const q of L) { const dx = q[0] - b.x, dz = q[1] - b.z, e = hypot(dx, dz); if (e > 14) continue; const f = dx * sx + dz * sz, l = abs(dx * sz - dz * sx); if (f > 0 && f < 1.6 + st + q[2] && l < 1.15 + q[2] || abs(f) < 1.9 + q[2] && l < 1.0 + q[2]) { hindrun = q; break; } let s = 0, px = b.x, pz = b.z; for (const r of b.R) { s += hypot(r[0] - px, r[1] - pz); px = r[0]; pz = r[1]; if (s > st + 2.2) break; if (hypot(q[0] - r[0], q[1] - r[1]) < 1.5 + q[2]) { hindrun = q; break; } } if (hindrun) break; }
  if (hindrun) vil = 0; b.stopp = hindrun ? b.stopp + dt : 0; b.hindrun = hindrun; b.v += max(-dt * 14, min(dt * 2.6, vil - b.v)); if (b.v < 0) b.v = 0; if (hindrun && hypot(hindrun[0] - b.x, hindrun[1] - b.z) < 2.9) b.v = 0;
  /* Ef leiðin lokast lengi: hverfa þegar enginn sér, annars snúa við */
  if (b.saga) b.stopp = min(b.stopp, 6); if (b.stopp > 10 && osynilegt(b.x, b.y, b.z, 3) && d > 14) { b.virkur = false; b.o.visible = false; bilT = 8; return; } if (b.stopp > 14) { b.stopp = 0; const e = b.leggur, h = b.hn; b.R.length = 0; b.hn = hinn(e, h); b.leggur = null; b.att = [-sx, -sz]; leid(b); }
  const vill = horn(atan2(tx - b.x, tz - b.z) - b.h); b.h += max(-1, min(1, vill * 3)) * min(1, b.v / 2) * 2.1 * dt; b.x += sin(b.h) * b.v * dt; b.z += cos(b.h) * b.v * dt;
  /* Bíllinn sveigir frá húshorni í stað þess að strjúkast við það */
  if (b.v > .05) for (const u of [1.15, -1.15]) { const q = { x: b.x + sin(b.h) * u, y: W.terrain(b.x, b.z), z: b.z + cos(b.h) * u }, X = q.x, Z = q.z; W.pushOut(q, .72); const ex = q.x - X, ez = q.z - Z, e = hypot(ex, ez); if (e > .001) { const k = min(1, 5 * dt / e); b.x += ex * k; b.z += ez * k; b.h += (ex * cos(b.h) - ez * sin(b.h)) * k * .35 * Math.sign(u); } }
  const f = hae(b.x + sin(b.h) * .8, b.z + cos(b.h) * .8), a = hae(b.x - sin(b.h) * .8, b.z - cos(b.h) * .8), y = (f + a) / 2; b.y += (y - b.y) * min(1, dt * 12); b.halli += (atan2(f - a, 1.6) - b.halli) * min(1, dt * 9);
  /* Bíllinn er fastur fyrir: hetjan gengur meðfram honum en aldrei í gegn */
  const dx = P.x - b.x, dz = P.z - b.z; if (abs(P.y - b.y) < 1.2 && hypot(dx, dz) < 2.4) { let u = dx * sin(b.h) + dz * cos(b.h), w = dx * cos(b.h) - dz * sin(b.h); const du = 1.62 - abs(u), dw = .92 - abs(w); if (du > 0 && dw > 0) { if (du < dw) u += (u < 0 ? -1 : 1) * du; else w += (w < 0 ? -1 : 1) * dw; const X = b.x + u * sin(b.h) + w * cos(b.h), Z = b.z + u * cos(b.h) - w * sin(b.h); if (G.canStep(X, Z, P.y)) { P.x = X; P.z = Z; } } } };
const nyrBill = () => { const P = G.pl.p, L = HNUTAR.filter(h => { const d = hypot(h.x - P.x, h.z - P.z); return d > 30 && d < 85 && h.L.some(e => e.bill) && (d > 68 || osynilegt(h.x, W.terrain(h.x, h.z), h.z, 4)) && !BILAR.some(b => b.virkur && hypot(b.x - h.x, b.z - h.z) < 30); }); if (!L.length) return; const b = BILAR.find(b => !b.virkur); if (!b) return; let h = null, bd = 9; for (let i = 0; i < 6; i++) { const q = af(L); for (const e of q.L) if (e.bill) { const g = hinn(e, q), u = ((P.x - q.x) * (g.x - q.x) + (P.z - q.z) * (g.z - q.z)) / e.l / hypot(P.x - q.x, P.z - q.z); if (-u < bd) { bd = -u; h = [q, e]; } } }
  Object.assign(b, { hn: h[0], leggur: null, R: [], v: 0, stopp: 0, halli: 0, att: null }); const g = hinn(h[1], h[0]); b.att = [(g.x - h[0].x) / h[1].l, (g.z - h[0].z) / h[1].l]; leid(b); if (b.R.length < 2) return; [b.x, b.z] = b.R.shift(); b.h = atan2(b.R[0][0] - b.x, b.R[0][1] - b.z); b.y = hae(b.x, b.z); if (lifandi(b).some(q => hypot(q[0] - b.x, q[1] - b.z) < 5)) return; b.v = 3; b.saga = 0; b.virkur = true; b.o.geometry = UTLIT.bill.net(b.t = floor(random() * 5), gd < 2); b.o.setColorAt(0, UTLIT.bill.litur(b.t)); b.o.instanceColor.needsUpdate = true; };
/* Kafli 1: pysja situr á miðri götu og bíll kemur eftir sömu götu. Hann stoppar alltaf (updBil sér um það). Skilar bílnum eða null */
MANNLIF.gotuatvik = setja => { const P = G.pl.p, b = BILAR.find(b => !b.virkur); if (!b) return null; let best = null, bs = 1e9; for (const g of HNUTAR) for (const e of g.L) { if (!e.bill || e.l < 9) continue; const h = hinn(e, g), t = .62, cx = h.x + (g.x - h.x) * t, cz = h.z + (g.z - h.z) * t, d = hypot(cx - P.x, cz - P.z); if (d < 10 || d > 30) continue; if (G.chicks.concat(G.cats).some(c => hypot(c.p.x - cx, c.p.z - cz) < 6)) continue;
    for (const f of h.L) { if (f === e || !f.bill) continue; const u = hinn(f, h), D = hypot(u.x - P.x, u.z - P.z); if (f.l + e.l * t < 22 || D < 22 || D > 90 || !(D > 60 || osynilegt(u.x, W.terrain(u.x, u.z), u.z, 4))) continue; const beint = ((h.x - u.x) * (g.x - h.x) + (h.z - u.z) * (g.z - h.z)) / f.l / e.l; if (beint < .2) continue; const s = d + f.l * .3 + (hulid(cx, W.terrain(cx, cz), cz) ? 14 : 0); if (s < bs) { bs = s; best = { u, f, h, e, g, cx, cz, t }; } } }
  if (!best) return null; const { u, f, h, e, g } = best, R = [], leggja = (A, B, q) => { const dx = (B.x - A.x) / q.l, dz = (B.z - A.z) / q.l, o = min(.42, q.w * .14), n = max(1, Math.round(q.l / 3)); for (let j = R.length ? 1 : 0; j <= n; j++) { const t = j / n * .84 + .08; R.push([A.x + (B.x - A.x) * t - dz * o, A.z + (B.z - A.z) * t + dx * o]); } return [dx, dz]; }; leggja(u, h, f); const v = leggja(h, g, e), o = min(.42, e.w * .14);
  Object.assign(b, { R, hn: g, leggur: e, att: v, v: 3, stopp: 0, halli: 0, hindrun: null, saga: 1 }); [b.x, b.z] = R.shift(); b.h = atan2(R[0][0] - b.x, R[0][1] - b.z); b.y = hae(b.x, b.z); b.virkur = true; b.o.geometry = UTLIT.bill.net(b.t = 0, gd < 2); b.o.setColorAt(0, UTLIT.bill.litur(0)); b.o.instanceColor.needsUpdate = true; b.pysja = setja(best.cx - v[1] * o, best.cz + v[0] * o); return b; };
const bm = new T3.Matrix4(), be = new T3.Euler(0, 0, 0, 'YXZ'), bq = new T3.Quaternion();
const drawBil = b => { b.o.visible = b.virkur; if (!b.virkur) return; be.set(0, b.h - PI / 2, b.halli); be.order = 'YZX'; b.o.setMatrixAt(0, bm.compose(ls.set(b.x, b.y + .02 + sin(G.clock * 17) * .003 * min(1, b.v), b.z), bq.setFromEuler(be), hv.set(.74, .8, .74))); b.o.instanceMatrix.needsUpdate = true; };

/* ---------- Tengingar við leikinn ---------- */
const VIRKT = new Set(['play', 'talk', 'hlutur', 'throw', 'fish']);
MANNLIF.init = L => { G = MANNLIF.L = L; smidaNet(); finnaBletti(); smidaLjos(); smidaSlaedu(); };
/* Bílarnir eru sóttir í smahlutir.js þegar allt er byggt */
const saekjaBila = () => { for (let i = 0; i < 2; i++) { const o = new T3.InstancedMesh(UTLIT.bill.net(0, true), UTLIT.bill.efni(), 1); o.setColorAt(0, new T3.Color('#fff')); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.visible = false; G.scene.add(o); BILAR.push({ o, virkur: false }); } };
MANNLIF.upd = dt => { if (!MANNLIF.a || !G.me || !['play', 'talk'].includes(G.mode)) return; if (!BILAR.length) saekjaBila(); gd = max(UTLIT.minnst, G.gaedi()); bidsmid -= dt; afram(); const t = G.time; if (tidSidast !== null && abs(t - tidSidast) > .02) { faela(); for (const b of BILAR) { b.virkur = false; b.o.visible = false; } fyrstu = 3; } tidSidast = t; if (tal && G.mode === 'play') { tal.snua = 1.5; tal = null; }
  const P = G.pl.p; if (hypot(P.x - (MANNLIF.px ?? P.x), P.z - (MANNLIF.pz ?? P.z)) > 25) { faela(); fyrstu = 3; } MANNLIF.px = P.x; MANNLIF.pz = P.z; fyrstu -= dt; const n = nott(); HINIR = FOLKID();
  for (const a of [...M]) { updMann(a, dt); const rangt = a.blettur === VORDUR ? false : n ? !['krakki', 'foreldri'].includes(a.v.hop) && !(a.v.hop === 'turisti' && ljosin()) : a.v.hop === 'foreldri' || a.v.hop === 'krakki' && a.kvold; if (n) a.kvold = 1; if (a !== tal && (a.d > 75 || a.d > 48 && !a.blettur && osynilegt(a.x, a.y, a.z) || rangt && (a.d > 62 || osynilegt(a.x, a.y, a.z)))) burt(a); else if (a.snuid > 3 && a !== tal && osynilegt(a.x, a.y, a.z)) burt(a); }
  adskilja(dt); vordur(); if (G.mode !== 'play') return; spawnT -= dt; if (spawnT < 0) { spawnT = fyrstu > 0 ? .12 : .8; fjolga(); }
  for (const b of BILAR) if (b.virkur) updBil(b, dt); bilT -= dt; if (bilT < 0) { bilT = 3; const k = BILAR.filter(b => b.virkur).length; if (k < (gd > 2 ? 1 : 2) && (k === 0 || random() < .12) && W.inTown(P.x, P.z) > .1) nyrBill(); } };
/* Nokkrir smíðaðir fyrir fram meðan valmyndin er opin, svo leikurinn hiksti síður þegar þeir birtast */
const FORSMID = ['k2', 'k4', 'k1', 'f1', 'e1', 'b2', 'k6', 't1']; const forsmida = dt => { if (verk && !(G.me && ['play', 'talk'].includes(G.mode))) return afram(); if (G.me && G.mode !== 'panel' && G.mode !== 'maker' || SMIDI.size >= FORSMID.length || (bidsmid -= dt) > 0) return; const v = FOLK.find(v => v.id === FORSMID.find(i => !SMIDI.has(FOLK.find(w => w.id === i)))); if (v && !verk) verk = { v, g: smidast(v) }; };
MANNLIF.draw = dt => { forsmida(dt); const a = !!G.me && VIRKT.has(G.mode) && MANNLIF.a, n = G.me && nott(), myrk = 1 - W.day; nl = 0; fr.setFromProjectionMatrix(fm.multiplyMatrices(G.cam.projectionMatrix, G.cam.matrixWorldInverse));
  const tala = typeof KAFLI !== 'undefined' && (KAFLI.film || KAFLI.svid && KAFLI.svid()); for (const m of M) { if (tala && m !== tal && hypot(m.x - G.pl.p.x, m.z - G.pl.p.z) < 15) { m.k.g.visible = false; if (m.pysja) m.pysja.g.visible = false; continue; } const s = a && sest(m.x, m.y, m.z); m.k.g.visible = s; if (m.pysja) m.pysja.g.visible = s; if (!s) { if (!(a && m.d < 14 && m.k.ljos && n)) continue; } teikna(m, dt); if (n && m.k.ljos && m.st !== 'na' && myrk > .3) { const k = m.st === 'leita' && m.komin, h = m.h + (k ? 0 : sin(G.clock * 1.1 + m.fas) * .22), q = m.k.g.scale.y, c = cos(m.h), z = sin(m.h), x = m.x + c * .22 * q + z * .52 * q, w = m.z - z * .22 * q + c * .52 * q, y = m.y + (k ? .62 : 1.02) * q, l = k ? 1.7 : 3.1; ljos(x, y, w, h, k ? .30 : .24, l * 1.35, k ? .55 : .85, x + sin(h) * l, w + cos(h) * l, k ? .75 : .85, k ? 1.1 : 1.7); } }
  for (const b of BILAR) { if (!a) { b.o.visible = false; continue; } drawBil(b); if (b.virkur && myrk > .25) for (const s of [-1, 1]) { const c = cos(b.h), z = sin(b.h), x = b.x + z * 1.32 + c * s * .42, w = b.z + c * 1.32 - z * s * .42; ljos(x, b.y + .52, w, b.h, .07, 6.2, 1.15, b.x + z * 4.6 + c * s * .45, b.z + c * 4.6 - z * s * .45, 1.25, 3.0); } }
  for (const o of [geislar, pollar]) { o.count = nl; o.visible = nl > 0; o.instanceMatrix.needsUpdate = true; o.material.uniforms.b.value = min(1, myrk * 1.3); }
  const s = a && ljosin() ? min(1, max(0, (myrk - .5) * 2)) : 0; slaeda.visible = s > .01; if (s > .01) { slaeda.material.uniforms.T.value = G.clock; slaeda.material.uniforms.b.value = s * .20; slaeda.position.set(G.cam.position.x, 700, G.cam.position.z); } };
/* Spjalla við þann sem er næstur, ef ekkert annað er að gera */
const naestur = MANNLIF.naestur = () => { const P = G.pl.p; if (!MANNLIF.a || G.pl.ride || G.pl.hest || G.pl.swim || G.pl.climb) return null; let b = null, bd = 2.7; for (const a of M) { const d = hypot(a.x - P.x, a.z - P.z); if (d < bd && abs(a.y - P.y) < 1.8 && a.st !== 'na') { bd = d; b = a; } } return b; };
MANNLIF.adgerd = () => { const b = naestur(); return b && ['Spjalla', () => spjalla(b)]; };
/* Fólkið sem hetjan rekst á: gangandi víkja um hálft skref, hin standa kyrr */
MANNLIF.likamar = (L, p) => { for (const a of M) if (abs(a.y - p.y) < 1.3 && hypot(a.x - p.x, a.z - p.z) < 4) L.push([a.x, a.z, .30, fastur(a) ? null : (x, z) => { if (greitt(a.x + x, a.z + z)) { a.x += x; a.z += z; return 1; } }]); if (typeof KAFLI !== 'undefined') for (const n in KAFLI.F) { const o = KAFLI.F[n]; if (o.on && hypot(o.x - p.x, o.z - p.z) < 4) L.push([o.x, o.z, .30, null]); } };
Object.assign(MANNLIF, { a: 1, fyrirBil, vidStaur, fot: { fullordin, skalmar, jakki }, FOLK, SMIDI, TOL, NET, greitt, faerir, hlidar, osynilegt, spjalla, faela, nyr, smida, smidast, burt, nyrBill, updBil, lifandi, BLETTIR, stadur, nott, set fyrstu(v) { fyrstu = v; }, set spawnT(v) { spawnT = v; } });
}
