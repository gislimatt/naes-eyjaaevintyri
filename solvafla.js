/* Sölvaflá: hvelfingin undir brekkunni við Lundakofann á Stórhöfða (hugmynd Gísla). Kemur á eftir strond.js og á undan game.js.
   Landið á einum reit er mótað upp á nýtt í þrívídd (þéttleiki -> net), svo bergið getur slútt fram og myndað boga. Allt er reiknað hér, engin ljósmynd eða kortagögn.
   Tvær hæðir eru á reitnum: þakið (grasið ofan á) og gólfið inni í flánni. SOLVAFLA.nidri segir hvor þeirra W.terrain gefur; W.ground velur sjálft eftir hæð hetjunnar.
   Þangað kemst maður bara á tuðru: me.flaa = 1 opnar flána. Þangað til er sá sem dettur þangað niður settur aftur upp á brúnina. */
const SOLVAFLA = window.SOLVAFLA = {};
{
const { min, max, abs, floor, hypot, sqrt, sin, cos, PI } = Math, T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), ss = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const X0 = -430, Z0 = 1580, X1 = -310, Z1 = 1690, Y0 = -3, UPP = [-314, 1649], TIU = 10; // reiturinn fellur á 10 eininga net landsins. TIU: hve mörg söl koma í einu handtaki
let WT = W.terrain, WG = W.ground, G = null, C = 1.25, nx, ny, nz, D, gX0, gZ0, THAK, GOLF, LOFT, tilbuin = false, net = null, bunkar = [], efni, efniL;
SOLVAFLA.nidri = false; SOLVAFLA.stadur = UPP; SOLVAFLA.loft = () => false; SOLVAFLA.inni = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;

/* ---------- Suð ---------- */
const PT = new Float32Array(4096); { let s = 77; for (let i = 0; i < 4096; i++) { s = s * 16807 % 2147483647; PT[i] = s / 2147483647 * 2 - 1; } }
const hs = (i, j, k) => PT[(i * 1619 + j * 31337 + k * 6971) & 4095];
const n3 = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const l = (k) => { const p = hs(i, j, k), q = hs(i, j + 1, k); return lerp(p + (hs(i + 1, j, k) - p) * a, q + (hs(i + 1, j + 1, k) - q) * a, b); }; return lerp(l(k), l(k + 1), c); };
const n2 = (x, z) => n3(x, .37, z), n1 = x => n3(x, 7.4, 2.6);
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25; }, smin = (a, b, k) => -smax(-a, -b, k);

/* ---------- Lögunin: rætur hamranna, hryggurinn, gólfið, hvelfingin og steinarnir ---------- */
const RAETUR = [[-300, 1626], [-311, 1631], [-323, 1639], [-335, 1647], [-347, 1652], [-353, 1657], [-357, 1631], [-361, 1621], [-371, 1610], [-383, 1602], [-392, 1604], [-398, 1614], [-401, 1628], [-406, 1645], [-416, 1658], [-427, 1671], [-440, 1690], [-440, 1720], [-300, 1720]];
const HRYGGUR = [[-372, 1692, 36], [-375, 1668, 30], [-379, 1646, 23.5], [-383, 1628, 14.5], [-387, 1612, 6.5], [-389, 1602, 3]];
const FLAIN = [[-318, 1629, 3], [-327, 1636, 6], [-338, 1641, 9], [-349, 1645, 10], [-361, 1650, 12], [-374, 1656, 16]];
const HVELF = [[-355, 0, 1643.5, 13, 13.6, 12.4], [-368, .5, 1650, 15, 13.0, 14], [-376, 1, 1657, 11, 9, 10]]; // miðja og geislar
const STEINAR = [[-339.5, .2, 1633.5, 2.9, 3.3, 2.3, .5, 1], [-336.2, .1, 1634.6, 2.0, 2.3, 1.9, 1.1, 1], [-364, 1.2, 1651, 3.1, 2.7, 2.4, .6, 2], [-356.5, .2, 1646, 2.0, 1.7, 1.7, .2, 3], [-360, .5, 1654.5, 1.6, 1.4, 1.9, 2.1, 3], [-370.5, .9, 1645.5, 3.6, 2.9, 3.0, 1.4, 3], [-351, .3, 1649.8, 1.1, .9, 1.3, .9, 3]]; // tegund: 1 ljós, 2 með mosakolli, 3 dökkur
const DRANGI = [-409, 1606, 5.2, 13];
const seg = (P, x, z) => { let d = 1e9, w = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], u = b[0] - a[0], v = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))), e = hypot(x - a[0] - u * t, z - a[1] - v * t); if (e < d) { d = e; w = lerp(a[2], b[2], t); } } return [d, w]; };
const land = (x, z) => { let d = 1e9, inn = false; for (let i = 0, j = RAETUR.length - 1; i < RAETUR.length; j = i++) { const a = RAETUR[i], b = RAETUR[j], u = b[0] - a[0], v = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); d = min(d, hypot(x - a[0] - u * t, z - a[1] - v * t)); if ((a[1] > z) !== (b[1] > z) && x < u * (z - a[1]) / v + a[0]) inn = !inn; } return inn ? d : -d; };
const jadar = (x, z) => min(x - X0, X1 - x, z - Z0, Z1 - z);
/* Allt sem fer bara eftir x og z er reiknað einu sinni fyrir hverja súlu */
const sula = (x, z) => { const e = jadar(x, z), W0 = WT(min(X1 + 9, max(X0 - 9, x)), z), dL = land(x, z); let zc = z, s = 0; while (s < 26 && land(x, zc) < 7) { zc += 2; s += 2; } let t0 = 0; for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) t0 += WT(x + a, zc + max(0, b)) / 5; t0 -= s * .50;
  const [dh, hh] = seg(HRYGGUR, x, z), hr = hh - dh * .27 - max(0, dh - 16) * .5, tussa = abs(n2(x / 4.6, z / 4.6)) * -1.5 + n2(x / 2.4 + 9, z / 2.4) * .45 + n2(x / 9, z / 9) * 1.1 + .3, T1 = smax(t0, hr, 5), rif = ss(.02, .30, n2(x / 15 + 4, z / 11)) * ss(-404, -396, x), T = T1 + tussa + n1((T1 - .34 * (z - 1630)) * .42 + 20) * 2.2 * rif;
  const [df, wf] = seg(FLAIN, x, z), fl = ss(wf + 6, wf - 3, df), inn = ss(-346, -380, x), rasir = abs(n2(x / 5.5 + 3, z / 4.2)), F = lerp(-6, .75 + inn * 1.7 + n2(x / 6.5, z / 6.5) * .75 + n2(x / 2.4, z / 2.4 + 4) * .28 - ss(.13, .02, rasir) * .85, fl);
  const tg = ss(1640, 1618, z) * ss(-352, -366, x), dd = hypot(x - DRANGI[0], z - DRANGI[1]); return { x, z, e: ss(.5, 9, e), W0, dL, T, F, tg, dd, dyp: ss(-6, -2, W0) }; };
const thettni = (o, y) => { const { x, z } = o; if (o.e <= 0) return (o.W0 - y) * .7;
  /* berglögin halla niður til norðurs á tanganum, eins og á staðnum */
  const vid = abs(o.T - y) < 9 || abs(o.dL) < 9, sc = y - (.10 + .24 * o.tg) * (z - 1630) + (vid ? n3(x / 13, y / 13, z / 13) * 1.6 : 0), lag = n1(sc * .62) * .95 + n1(sc * 1.7 + 40) * .55, gr = vid ? n3(x / 6.5, y / 8, z / 6.5) * 1.3 + n3(x / 2.6, y / 3.2, z / 2.6) * .45 : 0;
  let f = smin(o.dL + 1.6 + lag * (1 + o.tg * .7) + gr - max(0, y) * (.10 + .55 * o.tg), (o.T - y) * .75, 1.6);
  /* súlan sunnan við opið */ f = smax(f, min(4.6 - hypot(x + 348.5, (z - 1652.5) * .9) + gr * .7 + ss(3, 0, y) * 1.6 + ss(8, 15, y) * 1.4, (o.T - .6 - y) * .75), 1.2);
  let h = -9; for (const [a, b, c, p, q, r] of HVELF) { const k = sqrt(((x - a) / p) ** 2 + ((y - b) / q) ** 2 + ((z - c) / r) ** 2); h = h === -9 ? (1 - k) * min(p, q, r) : smax(h, (1 - k) * min(p, q, r), 3); }
  if (h > -5) f = smin(f, -(h + n3(x / 5, y / 4, z / 5) * 1.1 + lag * .35), 1.0);
  if (o.dd < 13) { const br = DRANGI[2] * (1 - .30 * ss(1, 13, y) + .5 * ss(4, -2, y)); f = smax(f, min(br - o.dd + lag * .8 + gr * .8, (DRANGI[3] + n2(x / 3, z / 3) * 1.5 + (x - DRANGI[0]) * .28 - y) * .8), 1.4); }
  f = smax(f, (o.F - y) * .85, 2.6);
  for (const s of STEINAR) { const a = x - s[0], b = z - s[2]; if (abs(a) + abs(b) > 8) continue; const u = a * cos(s[6]) + b * sin(s[6]), v = b * cos(s[6]) - a * sin(s[6]), k = sqrt((u / s[3]) ** 2 + ((y - s[1]) / s[4]) ** 2 + (v / s[5]) ** 2); f = smax(f, (1 - k) * min(s[3], s[4], s[5]) + n3(x / 1.6, y / 1.6, z / 1.6) * .42, .8); }
  return lerp((o.W0 - y) * .7, f, o.e); };

/* ---------- Netið ---------- */
const reikna = () => { nx = Math.round((X1 - X0) / C) + 3; nz = Math.round((Z1 - Z0) / C) + 3; ny = Math.ceil((41 - Y0) / C) + 1; gX0 = X0 - C; gZ0 = Z0 - C; D = new Float32Array(nx * ny * nz); const st = nx * nz; SULUR = [];
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const o = sula(gX0 + i * C, gZ0 + k * C); SULUR.push(o); const hi = max(o.W0, o.T, o.dd < 14 ? 17 : -3, 5) + 3; for (let j = 0; j < ny; j++) { const y = Y0 + j * C; D[j * st + k * nx + i] = y > hi ? -3 : thettni(o, y); } }
  /* Hæðirnar sem gengið er á: þakið, gólfið undir því og loftið á milli */
  THAK = new Float32Array(st); GOLF = new Float32Array(st); LOFT = new Float32Array(st).fill(99);
  for (let q = 0; q < st; q++) { const at = j => D[j * st + q], yf = j => Y0 + (j + at(j) / (at(j) - at(j + 1))) * C; let j = ny - 2; while (j >= 0 && at(j) <= 0) j--; if (j < 0) { THAK[q] = GOLF[q] = -6.5; continue; } THAK[q] = GOLF[q] = j > ny - 2 ? 40 : yf(j); let n = j; while (n >= 0 && at(n) > 0) n--; if (n < 1) continue; const lo = Y0 + (n + at(n) / (at(n) - at(n + 1))) * C; let g = n; while (g >= 0 && at(g) <= 0) g--; const go = g < 0 ? -6.5 : yf(g); if (lo - go > 2.3) { GOLF[q] = go; LOFT[q] = lo; } } };
let SULUR;
const les = (A, x, z) => { const u = (x - gX0) / C, v = (z - gZ0) / C, i = max(0, min(nx - 2, floor(u))), k = max(0, min(nz - 2, floor(v))), a = u - i, b = v - k, q = k * nx + i; return lerp(lerp(A[q], A[q + 1], a), lerp(A[q + nx], A[q + nx + 1], a), b); };
const naest = (A, x, z) => A[max(0, min(nz - 1, Math.round((z - gZ0) / C))) * nx + max(0, min(nx - 1, Math.round((x - gX0) / C)))];
const smidaNet = () => { const st = nx * nz, ID = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], d = (i, j, k) => D[j * st + k * nx + i];
  for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) for (let i = 0; i < nx - 1; i++) { let m = 0, a = 0, b = 0, c = 0, n = 0; const v = [d(i, j, k), d(i + 1, j, k), d(i, j + 1, k), d(i + 1, j + 1, k), d(i, j, k + 1), d(i + 1, j, k + 1), d(i, j + 1, k + 1), d(i + 1, j + 1, k + 1)]; for (let q = 0; q < 8; q++) if (v[q] > 0) m |= 1 << q; if (!m || m === 255) continue;
    for (const ax of [1, 2, 4]) for (let q = 0; q < 8; q++) { if (q & ax) continue; const r = q | ax; if ((v[q] > 0) === (v[r] > 0)) continue; const t = v[q] / (v[q] - v[r]); a += (q & 1) + (ax === 1 ? t : 0); b += ((q >> 1) & 1) + (ax === 2 ? t : 0); c += ((q >> 2) & 1) + (ax === 4 ? t : 0); n++; } a /= n; b /= n; c /= n;
    const lin = w => lerp(lerp(lerp(w[0], w[1], a), lerp(w[2], w[3], a), b), lerp(lerp(w[4], w[5], a), lerp(w[6], w[7], a), b), c); lin(v);
    const gx = lerp(lerp(v[1] - v[0], v[3] - v[2], b), lerp(v[5] - v[4], v[7] - v[6], b), c), gy = lerp(lerp(v[2] - v[0], v[3] - v[1], a), lerp(v[6] - v[4], v[7] - v[5], a), c), gz = lerp(lerp(v[4] - v[0], v[5] - v[1], a), lerp(v[6] - v[2], v[7] - v[3], a), b), l = hypot(gx, gy, gz) || 1; ID[j * st + k * nx + i] = P.length / 3; const x = gX0 + (i + a) * C, z = gZ0 + (k + c) * C; P.push(x, Y0 + (j + b) * C - (jadar(x, z) < .3 ? .05 : 0), z); N.push(-gx / l, -gy / l, -gz / l); }
  const id = (i, j, k) => ID[j * st + k * nx + i], fj = (a, b, c, e, snu) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; snu ? I.push(a, c, b, b, c, e) : I.push(a, b, c, b, e, c); };
  for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) for (let i = 0; i < nx - 1; i++) { const s = d(i, j, k) > 0; if (j && k && (d(i + 1, j, k) > 0) !== s) fj(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j - 1, k), id(i, j, k), !s); if (i && k && (d(i, j + 1, k) > 0) !== s) fj(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k - 1), id(i, j, k), !s); if (i && j && (d(i, j, k + 1) > 0) !== s) fj(id(i - 1, j - 1, k), id(i, j - 1, k), id(i - 1, j, k), id(i, j, k), !s); }
  return { P, N, I }; };
/* Hve mikið sést til himins úr hverjum punkti: djúpt inni er dimmt */
const ATT = []; for (let i = 0; i < 14; i++) { const y = -.15 + 1.1 * (i + .5) / 14, r = sqrt(max(0, 1 - y * y)), a = i * 2.39996; ATT.push([cos(a) * r, y, sin(a) * r]); }
const heilt = (x, y, z) => { const i = Math.round((x - gX0) / C), j = Math.round((y - Y0) / C), k = Math.round((z - gZ0) / C); return i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && D[j * nx * nz + k * nx + i] > 0; };
const birta = (x, y, z, a, b, c) => { let s = 0, w = 0; for (const [u, v, q] of ATT) { const n = u * a + v * b + q * c; if (n < .08) continue; w += n; let opid = 1; for (let r = 2; r < 27; r *= 1.45) if (heilt(x + a * 1.3 + u * r, y + b * 1.3 + v * r, z + c * 1.3 + q * r)) { opid = 0; break; } s += n * opid; } return w ? s / w : 1; };

const smida = scene => { const t0 = performance.now(); C = UTLIT.minnst > 1 ? 5 / 3 : 1.25; reikna(); const t1 = performance.now(), { P, N, I } = smidaNet(), n = P.length / 3, K = new Float32Array(n * 3), S = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], b = N[i * 3 + 1], e = ss(1, 8, jadar(x, z)), li = b < -.2 ? birta(x + N[i * 3] * 2, y - 3.5, z + N[i * 3 + 2] * 2, 0, 1, 0) * .85 : birta(x, y, z, N[i * 3], b, N[i * 3 + 2]), [df, wf] = seg(FLAIN, x, z), nalaegt = ss(wf + 7, wf + 1, df), yf = y < 7 ? 1 : 0;
    let ljos = ss(1640, 1616, z) * ss(-354, -368, x) * ss(2.0, 4, y); for (const q of STEINAR) if (q[7] === 1 && hypot(x - q[0], z - q[2]) < 4.6) ljos = max(ljos, ss(.9, 1.9, y)); const skor = ss(.74, .60, b); ljos = max(ljos, hypot(x - DRANGI[0], z - DRANGI[1]) < 10 ? ss(1.5, 3, y) : 0);
    const mk = STEINAR.find(q => q[7] === 2 && hypot(x - q[0], z - q[2]) < 3.4); S[i * 4] = nalaegt * yf * e; S[i * 4 + 1] = lerp(1, li, e); S[i * 4 + 2] = mk ? ss(2.2, 3.2, y) : 0; S[i * 4 + 3] = ljos * e;
    const gras = y > 3 && b > .3 && li > .35; K[i * 3] = gras ? .30 : .45; K[i * 3 + 1] = gras ? .47 : .40; K[i * 3 + 2] = gras ? .19 : .36; }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T3.BufferAttribute(K, 3)); g.setAttribute('sf', new T3.BufferAttribute(S, 4)); g.setIndex(I);
  /* Gamla landið á reitnum fer: heilir 10 eininga fletir, svo hvergi opnast gat */
  let jord = null; scene.traverse(o => { if (!o.isMesh || !o.userData.land) return; jord ||= o.material; const q = o.geometry; q.computeBoundingBox(); const bb = q.boundingBox; if (bb.max.x <= X0 || bb.min.x >= X1 || bb.max.z <= Z0 || bb.min.z >= Z1) return; const p = q.attributes.position, ix = q.index, m = ix ? ix.count : p.count, keep = []; for (let i = 0; i < m; i += 3) { const [a, b, c] = ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2], x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3; if (x > X0 && x < X1 && z > Z0 && z < Z1) continue; keep.push(a, b, c); }
    if (ix) q.setIndex(keep); else if (keep.length < m) { const h = new T3.BufferGeometry(); for (const l in q.attributes) { const A = q.attributes[l], w = A.itemSize, B = new A.array.constructor(keep.length * w); keep.forEach((v, i) => { for (let u = 0; u < w; u++) B[i * w + u] = A.array[v * w + u]; }); h.setAttribute(l, new T3.BufferAttribute(B, w, A.normalized)); } o.geometry = h; q.dispose(); } });
  efni = klaeda(jord); efniL = lettEfni(); net = new T3.Mesh(g, efni); net.castShadow = net.receiveShadow = true; net.renderOrder = 3; net.name = 'solvafla'; net.matrixAutoUpdate = false; scene.add(net);
  tengja(); dypt(); smidaGrodur(scene); smidaSjo(scene); tilbuin = true; SOLVAFLA.info = { ms: Math.round(performance.now() - t0), reikna: Math.round(t1 - t0), thri: I.length / 3, punktar: n }; };

/* ---------- Gönguland ---------- */
/* Á brúninni er þakið þunnt og bratt: sá sem gengur þar uppi er ekki kominn undir það fyrr en hann er vel fyrir neðan */
const undir = (x, y, z) => SOLVAFLA.nidri || les(THAK, x, z) - y > 6;
const tengja = () => { WT = W.terrain; WG = W.ground; const inni = SOLVAFLA.inni;
  W.terrain = (x, z) => inni(x, z) ? les(SOLVAFLA.nidri ? GOLF : THAK, x, z) : WT(x, z);
  W.ground = (x, z, y = 1e9) => { if (!inni(x, z)) return WG(x, z, y); let g = y < naest(LOFT, x, z) && y < 90 && naest(LOFT, x, z) < 90 && undir(x, y, z) ? les(GOLF, x, z) : W.terrain(x, z); for (const s of W.near(x, z)) if (s.top > g && y >= s.top - .8 && W.inside(s, x, z)) g = s.top; return g; };
  SOLVAFLA.loft = (x, y, z) => SOLVAFLA.nidri && inni(x, z) && y > naest(LOFT, x, z) - .5;
  const F = W.FJARA; for (let i = F.length - 4; i >= 0; i -= 4) if (inni(F[i], F[i + 1])) F.splice(i, 4);
  const g0 = STIL.grasOK; STIL.grasOK = (x, z) => inni(x, z) ? naest(LOFT, x, z) > 90 && naest(THAK, x, z) > 4.5 && hypot(les(THAK, x + 1, z) - les(THAK, x - 1, z), les(THAK, x, z + 1) - les(THAK, x, z - 1)) < 2.3 : g0(x, z); };
/* Dýptarkort sjávarins: froða við ströndina, en kyrr og dökkur sjór inni í flánni */
const dypt = () => { const t = UTLIT.U.hmap.value, A = t.image.data, n = t.image.width, w = 2800 / n; for (let j = floor((Z0 + 660) / w); j <= (Z1 + 660) / w; j++) for (let i = floor((X0 + 1240) / w); i <= (X1 + 1240) / w; i++) { const x = -1240 + (i + .5) * w, z = -660 + (j + .5) * w; if (!SOLVAFLA.inni(x, z)) continue; const kyrrt = ss(-334, -348, x) * ss(1626, 1634, z) * ss(-392, -385, x), y = les(GOLF, x, z), h = min(y, lerp(9, -4.6, kyrrt)); A[(j * n + i) * 4] = max(0, min(255, (h + 7) / 9 * 255)); } t.needsUpdate = true; };

/* ---------- Efnið: jörðin úr utlit.js með sölvaklöppum, mosa, ljósu lagskiptu bergi og myrkrinu inni ---------- */
/* Sjórinn inni í víkinni er dökkgrænn og kyrr: þunn himna ofan á sjónum sem margfaldar litinn, svo hún virki líka á nóttunni */
const smidaSjo = scene => { const P = [], K = [], I = [], x0 = -392, z0 = 1612, c = 2.5, a = 26, b = 18; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const x = x0 + i * c, z = z0 + j * c, li = birta(x, .3, z, 0, 1, 0), k = max(ss(.95, .35, li), .62 * ss(34, 10, hypot(x + 350, (z - 1640) * 1.25))) * ss(0, 7, min(x - x0, x0 + a * c - x, z - z0)); P.push(x, .16, z); K.push(lerp(1, .16, k), lerp(1, .31, k), lerp(1, .27, k)); if (i < a && j < b) { const q = j * (a + 1) + i; I.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2); } }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(K, 3)); g.setIndex(I); const o = new T3.Mesh(g, new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: T3.CustomBlending, blendEquation: T3.AddEquation, blendSrc: T3.ZeroFactor, blendDst: T3.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.renderOrder = 6; o.name = 'solvafla-sjor'; o.matrixAutoUpdate = false; scene.add(o); };
const auga = { value: 0 };
const LITUR = ` {float rg=smoothstep(0.,10.,min(min(vW.x+430.,-310.-vW.x),min(vW.z-1580.,1690.-vW.z)));vec2 tp=vW.xz+(vec2(vn(vW.xz*.31),vn(vW.zx*.31+7.))-.5)*2.2;float t1=vn(tp*.58),t2=vn(tp*1.25+5.),th=smoothstep(.22,.78,t1*.62+t2*.38),fa=smoothstep(170.,50.,dn)*rg*smoothstep(.55,.75,up)*smoothstep(3.2,5.,vW.y);
  o=mix(o,o*mix(vec3(.50,.58,.56),vec3(1.24,1.20,1.06),th),fa*.85);o=mix(o,vec3(.400,.245,.150),smoothstep(.76,.88,vn(vW.xz*.12+50.))*smoothstep(.45,.25,t2)*fa*.38);}
 if(vSf.y<.999||vSf.x>.001||vSf.w>.001){float n5=1.-smoothstep(10.,45.,dn);
  float l1=vn(vec2((vW.y-.10*(vW.z-1630.))*.95+vn(vW.xz*.13)*1.8,vn(vW.xz*.1)*4.)),l2=vn(vec2((vW.y-.10*(vW.z-1630.))*2.9+vn(vW.xz*.3)*1.2,3.)),k1,k2,k3;vec2 bq=vW.xz+vec2(360.,-1645.)+vW.y*vec2(.75,.95);bq=mat2(.83,.56,-.56,.83)*bq;k1=vn(bq*.31);k2=vn(bq*1.15+vn(bq.yx*.7)*.8+3.);k3=vn(mat2(.6,.8,-.8,.6)*bq*3.3+7.)*.6+vn(bq*7.1)*.4; // ein samfelld vörpun, svo hvergi sjáist samskeyti eða rúður í berginu
  // bergið í flánni: blásvart með ljósgráum taumum og ryðbrúnum blettum
  float inne=smoothstep(.93,.55,vSf.y)*smoothstep(.80,.55,up);vec3 bi=mix(vec3(.130,.125,.150),vec3(.400,.385,.390),smoothstep(.25,.80,l1*.30+k1*.35+k2*.20+k3*.15));bi=mix(bi,vec3(.360,.215,.125),smoothstep(.52,.76,vn(bq*.12+4.)*.6+k2*.4)*.75);bi=mix(bi,vec3(.610,.600,.580),smoothstep(.62,.84,vn(vec2(bq.x*.55,bq.y*.13+2.)))*.50);bi*=.72+.42*k3*n5+.21*(1.-n5);o=mix(o,bi,inne*.92);
  // ljósa, lagskipta móbergið á tanganum, dranganum og steininum í fjörunni
  float sc=vW.y-.34*(vW.z-1630.)+vn(vW.xz*.12)*1.5,m1=vn(vec2(sc*1.5,vn(vW.xz*.15)*3.)),m2=vn(vec2(sc*4.6,vn(vW.xz*.4)*2.+5.));vec3 lj=mix(vec3(.300,.250,.205),vec3(.660,.580,.465),smoothstep(.22,.72,m1*.45+m2*.25+k2*.30));lj=mix(lj,vec3(.185,.155,.145),smoothstep(.66,.84,m2)*.60);lj=mix(lj,vec3(.735,.690,.600),smoothstep(.66,.85,k1)*.45);lj*=.86+.26*k3*n5+.13*(1.-n5);lj*=1.+.35*smoothstep(-346.,-343.,vW.x);
  float gt=smoothstep(.72,.86,up+(k2-.5)*.24)*smoothstep(5.,8.,vW.y);o=mix(o,lj,vSf.w*(1.-gt));
  vec2 lq0=vW.xz+vec2(360.,-1645.); // nær núlli svo suðið verði ekki röndótt
  // sölin á klöppunum: fjólurauð og ryðrauð, þykkust þar sem flatt er, og klappirnar gráar á milli
  float s1=vn(lq0*.17+3.),s2=vn(lq0*.62+vn(lq0.yx*.5)*1.4),s3=vn(lq0*2.3),s4=vn(lq0*7.3),s5=vn(lq0*15.);
  vec3 kl=mix(vec3(.170,.160,.165),vec3(.430,.410,.375),smoothstep(.2,.85,s2*.4+s3*.35+s4*.25));kl=mix(kl,vec3(.250,.330,.150),smoothstep(.60,.78,vn(lq0*.31+40.))*.70);
  float hae=smoothstep(3.6,2.1,vW.y+(s2-.5)*1.6),sm=smoothstep(.34,.50,s1*.40+s2*.32+s3*.18+hae*.20)*smoothstep(.42,.70,up+(s3-.5)*.2)*hae;
  vec3 so=mix(vec3(.235,.070,.095),vec3(.430,.120,.120),smoothstep(.25,.75,s3*.5+s4*.5));so=mix(so,vec3(.500,.205,.100),smoothstep(.56,.76,vn(lq0*.24+17.))*.75);so=mix(so,vec3(.360,.120,.205),smoothstep(.55,.78,vn(lq0*.42+60.))*.70);so*=.62+.55*mix(.5,s4,n5)+.30*mix(.5,s5,n5);so+=vec3(.20,.19,.22)*smoothstep(.70,.90,s5*.5+s4*.5)*n5*.8;
  vec3 gf=mix(kl,so,sm);
  // brúnn þari næst sjónum
  gf=mix(gf,mix(vec3(.150,.105,.050),vec3(.400,.290,.110),s4*.5+s3*.5),smoothstep(.55,.0,vW.y+(s2-.5)*.6)*smoothstep(.38,.60,s3*.5+s2*.5)*.85);
  // kyrrir pollar í lautunum
  float po=smoothstep(.985,.997,up)*smoothstep(.40,.30,s1*.5+s2*.5);{vec3 sp=mix(hmi,hlo,.4)*(.25+.55*vSf.y);float fp=pow(1.-max(dot(normalize(camP-vW),vec3(0.,1.,0.)),0.),2.);gf=mix(gf,mix(gf*.55+vec3(.02,.05,.05),sp,.30+.65*fp),po);}
  float vv=smoothstep(.35,.62,up)*smoothstep(4.6,3.2,vW.y+(s2-.5));o=mix(o,gf,vSf.x*vv*(1.-vSf.w));
  // gulgrænn mosi neðst á berginu og á steininum
  float mb=k2*.5+vn(bq*2.6+4.)*.3+k3*.2;float ms=smoothstep(1.4,2.4,vW.y+(k2-.5)*1.2)*smoothstep(6.8,3.0,vW.y+(k1-.5)*4.)*smoothstep(.40,.62,vn(bq*.21+3.)*.6+mb*.4)*vSf.x*smoothstep(.85,.6,up);ms=max(ms,vSf.z);vec3 mo=mix(vec3(.170,.235,.060),vec3(.500,.540,.130),smoothstep(.25,.75,mb));o=mix(o,mo,ms*.85*(1.-vSf.w));
  // birtan: því minna sem sést til himins, því dimmra. Augun venjast þegar gengið er inn
  float li=smoothstep(.02,.92,vSf.y);o*=mix(mix(.17,1.5,auga),1.,li);o*=mix(mix(vec3(.80,.86,1.10),vec3(1.05,1.,.98),auga),vec3(1.),li);}
`;
const klaeda = jord => { const m = jord.clone(), gamla = jord.onBeforeCompile; m.onBeforeCompile = (s, r) => { gamla.call(m, s, r); s.uniforms.auga = auga; s.vertexShader = 'attribute vec4 sf;varying vec4 vSf;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSf=sf;'); s.fragmentShader = 'varying vec4 vSf;uniform float auga;\n' + s.fragmentShader.replace(' diffuseColor.rgb=o;}', LITUR + ' diffuseColor.rgb=o;}'); }; m.customProgramCacheKey = () => 'solvafla'; return m; };
/* Á allra hægustu tækjunum: sömu litir, fáar línur */
const lettEfni = () => { const m = new T3.MeshLambertMaterial(); m.onBeforeCompile = s => { s.uniforms.auga = auga; s.vertexShader = 'attribute vec4 sf;varying vec4 vSf;varying vec3 vW,vN2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSf=sf;vW=position;vN2=normal;');
  s.fragmentShader = `varying vec4 vSf;varying vec3 vW,vN2;uniform float auga;
 float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
` + s.fragmentShader.replace('#include <color_fragment>', `{float up=normalize(vN2).y,a=vn(vW.xz*.16+3.),b=vn(vW.xz*.9+vW.y*.4),c=vn(vec2(vW.y*1.3-.3*vW.z,vW.x*.1));vec3 o=mix(mix(vec3(.17,.33,.17),vec3(.45,.55,.20),a),mix(vec3(.16,.15,.17),vec3(.45,.40,.36),b*.5+c*.5),smoothstep(.72,.55,up));o=mix(o,mix(vec3(.33,.28,.23),vec3(.66,.58,.47),c*.6+b*.4),vSf.w*(1.-smoothstep(.72,.88,up)*smoothstep(5.,8.,vW.y)));o=mix(o,mix(vec3(.12,.11,.12),vec3(.20,.19,.19),b),smoothstep(2.6,1.6,vW.y));
 vec3 so=mix(vec3(.26,.08,.10),vec3(.48,.17,.12),b);o=mix(o,mix(vec3(.30,.29,.27),so,smoothstep(.30,.48,a*.5+b*.5)),vSf.x*smoothstep(.4,.7,up)*smoothstep(4.,3.,vW.y)*(1.-vSf.w));o=mix(o,vec3(.45,.50,.12),max(vSf.z,vSf.x*smoothstep(.8,.6,up)*smoothstep(1.6,2.4,vW.y)*smoothstep(6.,3.5,vW.y)*smoothstep(.45,.65,b))*.8);float li=smoothstep(.02,.92,vSf.y);diffuseColor.rgb=o*mix(mix(.22,.95,auga),1.,li);}`); }; m.customProgramCacheKey = () => 'solvafla-lett'; return m; };

/* ---------- Gróðurinn á klöppunum: sölvabreiður, stórir sölvabrúskar sem má tína, og brúnn þari við sjóinn ---------- */
const BRUSKAR = SOLVAFLA.BRUSKAR = []; let brusk = null;
const blod = (n, l, br, ris, L, k) => { const P = [], N = [], K = []; for (let i = 0; i < n; i++) { const a = i * 2.399, h = j => (hs(i, j, k) + 1) / 2, le = l * (.6 + .5 * h(1)), w = br * (.6 + .6 * h(2)), bg = hs(i, 3, k) * 1.3, r0 = .16 * h(4); let q = null; for (let t = 0; t <= L; t++) { const u = t / L, b = a + bg * u, d = r0 + le * u, y = ris * (.45 + .55 * h(5)) * sin(min(1, u * 1.35 + .12) * 2.5) + .05 * sin(u * 8 + i) + .03, e = w * (t === L ? .55 : .35 + 1.0 * u * (1.35 - u * .75)), sl = .30 * sin(u * 6 + i * 2), c = cos(b), s = sin(b), A = [[c * d - s * e, y + e * sl, s * d + c * e], [c * d + s * e, y - e * sl * .6, s * d - c * e], [c * (.2 + .5 * u), .85, s * (.2 + .5 * u)], .55 + .55 * u]; if (q) { P.push(...q[0], ...q[1], ...A[1], ...q[0], ...A[1], ...A[0]); N.push(...q[2], ...q[2], ...A[2], ...q[2], ...A[2], ...A[2]); for (const v of [q[3], q[3], A[3], q[3], A[3], A[3]]) K.push(v, v, v); } q = A; } }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(K, 3)); g.normalizeNormals(); return g; };
const SOLIT = ['#6e2126', '#822c2c', '#5a1a22', '#8c3f28', '#6c2638', '#965030'].map(h => new T3.Color(h)), THLIT = ['#6b4a1c', '#8a6526', '#57401c', '#a07a30'].map(h => new T3.Color(h));
const smidaGrodur = scene => { const m4 = new T3.Matrix4(), q = new T3.Quaternion(), q2 = new T3.Quaternion(), upp = V(0, 1, 0), nr = V(), p = V(), s = V(), c = new T3.Color(), minna = UTLIT.minnst > 1 ? .45 : UTLIT.minnst ? .7 : 1, g = (x, z) => les(GOLF, x, z), L = [[], [], []];
  const halli = (x, z) => { const e = .7; nr.set(g(x - e, z) - g(x + e, z), 2 * e, g(x, z - e) - g(x, z + e)); return nr.y / nr.length(); }, rnd = (i, j) => (hs(i, j, 11) + hs(i * 3 + 1, j + 5, i >> 4) + 2) % 1;
  for (let i = 0, n = 0; i < 40000 && n < 2600 * minna; i++) { const x = -384 + rnd(i, 1) * 68, z = 1626 + rnd(i, 2) * 44, [d, w] = seg(FLAIN, x, z); if (d > w + 5) continue; const y = g(x, z); if (y < .12 || y > 3.3 || halli(x, z) < .80 || n2(x / 4.5, z / 4.5) < -.18) continue; const li = birta(x, y, z, 0, 1, 0); L[0].push([x, y, z, .55 + .65 * rnd(i, 3), rnd(i, 4) * 6.28, floor(rnd(i, 5) * 6), li, nr.clone()]); n++; }
  for (let i = 0, n = 0; i < 9000 && n < 260 * minna; i++) { const x = -372 + rnd(i, 21) * 56, z = 1624 + rnd(i, 22) * 34, [d, w] = seg(FLAIN, x, z); if (d > w + 7) continue; const y = g(x, z); if (y < -.35 || y > .75 || halli(x, z) < .7) continue; L[1].push([x, max(y, -.05), z, .75 + .8 * rnd(i, 23), rnd(i, 24) * 6.28, floor(rnd(i, 25) * 4), birta(x, max(y, .1), z, 0, 1, 0), nr.clone()]); n++; }
  /* brúskarnir sem má tína standa hátt, þar sem gott er að ganga og langt á milli */
  for (let i = 0; i < 6000 && BRUSKAR.length < 30; i++) { const x = -380 + rnd(i, 31) * 58, z = 1630 + rnd(i, 32) * 36, [d, w] = seg(FLAIN, x, z); if (d > w - .5) continue; const y = g(x, z); if (y < .35 || y > 2.9 || halli(x, z) < .88 || naest(LOFT, x, z) - y < 3.2 || BRUSKAR.some(b => hypot(b.x - x, b.z - z) < 4.4)) continue; const o = { x, y, z, t: 0, i: BRUSKAR.length }; BRUSKAR.push(o); L[2].push([x, y, z, 1.25 + .4 * rnd(i, 33), rnd(i, 34) * 6.28, floor(rnd(i, 35) * 2), birta(x, y, z, 0, 1, 0), nr.clone()]); }
  const efniG = (sh, sp) => { const m = new T3.MeshPhongMaterial({ side: 2, vertexColors: true, shininess: sh, specular: sp }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); }; return m; }, ge = [blod(9, .36, .066, .13, 2, 1), blod(7, .95, .085, .16, 5, 2), blod(34, .62, .075, .46, 5, 3)], ef = [efniG(40, '#3a3238'), efniG(70, '#5a5648'), efniG(46, '#54444c')];
  bunkar = ge.map((a, j) => { const o = new T3.InstancedMesh(a, ef[j], max(1, L[j].length)); L[j].forEach(([x, y, z, st, r, li, b, n], i) => { q.setFromUnitVectors(upp, n.normalize()).multiply(q2.setFromAxisAngle(upp, r)); o.setMatrixAt(i, m4.compose(p.set(x, y, z), q, s.set(st, st, st))); c.copy((j === 1 ? THLIT : SOLIT)[li]).multiplyScalar(.62 + .60 * ss(.0, .8, b)); if (j === 2) c.multiplyScalar(1.15); o.setColorAt(i, c); }); o.count = L[j].length; o.frustumCulled = false; o.receiveShadow = true; o.name = 'solvafla-grodur' + j; scene.add(o); return o; }); brusk = L[2]; };
const stilla = o => { const [x, y, z, st, r, , , n] = brusk[o.i], k = max(.001, st * (o.t > 0 ? .12 + .88 * ss(6, 0, o.t) : 1)), m = new T3.Matrix4().compose(V(x, y, z), new T3.Quaternion().setFromUnitVectors(V(0, 1, 0), n).multiply(new T3.Quaternion().setFromAxisAngle(V(0, 1, 0), r)), V(k, k, k)); bunkar[2].setMatrixAt(o.i, m); bunkar[2].instanceMatrix.needsUpdate = true; };

/* ---------- Leikurinn ---------- */
const opin = () => { const m = G && G.me; return !!(m && m.flaa); };
const naestur = () => { const p = G.pl.p; let b = null, d = 2.5; for (const o of BRUSKAR) { if (o.t > 0 || abs(o.y - p.y) > 2) continue; const e = hypot(o.x - p.x, o.z - p.z); if (e < d) { d = e; b = o; } } return b; };
SOLVAFLA.adgerd = () => { if (!tilbuin || !G || !SOLVAFLA.nidri || G.pl.swim || !opin()) return null; const b = naestur(); return b && ['Tína söl', () => { if (b.t > 0) return; b.t = 45; stilla(b); G.fekk(b.x, b.y, b.z, TIU); }]; };
let nidurT = 0;
/* Er hetjan niðri í flánni eða uppi á brekkunni? */
const hvar = p => { if (!SOLVAFLA.inni(p.x, p.z)) return false; const l = naest(LOFT, p.x, p.z); if (l < 90) return p.y < l && undir(p.x, p.y, p.z); const [d, w] = seg(FLAIN, p.x, p.z); return d < w + 14 && p.y < 5.5 && naest(THAK, p.x, p.z) < 5.5; };
SOLVAFLA.skref = dt => { if (!tilbuin || !G) return; const p = G.pl.p; SOLVAFLA.nidri = hvar(p); if (G.mode !== 'play' || !G.me) return; for (const o of BRUSKAR) if (o.t > 0) { o.t = max(0, o.t - dt); if (o.t < 6) stilla(o); }
  if (SOLVAFLA.nidri && G.pl.on && !G.pl.swim && !opin()) { if ((nidurT += dt) > .7) { nidurT = 0; G.upp(UPP[0], UPP[1]); } } else nidurT = 0; };
SOLVAFLA.draw = dt => { if (!tilbuin) return; SOLVAFLA.skref(dt); const m = UTLIT.lettur_hamur ? efniL : efni; if (net.material !== m) net.material = m; const c = G ? G.cam.position : null; if (!c) return; const d = hypot(c.x + 360, c.z - 1645); bunkar[0].visible = d < 150; bunkar[0].count = floor(bunkar[0].instanceMatrix.count * (d < 45 ? 1 : d < 80 ? .6 : .35)); bunkar[1].visible = d < 130; bunkar[2].visible = d < 190; const inn = SOLVAFLA.nidri && naest(LOFT, G.pl.p.x, G.pl.p.z) < 90 ? 1 : SOLVAFLA.nidri ? .35 : 0; auga.value += (inn - auga.value) * min(1, dt * 1.6); for (const o of bunkar) o.material.color.setScalar(.50 + .85 * auga.value); };
SOLVAFLA.init = L => { G = L; };
SOLVAFLA.auga = auga;
const F0 = STIL.init; STIL.init = function* (L) { yield* F0(L); yield; WT = W.terrain; smida(L.scene); };
}
