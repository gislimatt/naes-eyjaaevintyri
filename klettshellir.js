/* Klettshellir: sjávarhellir í Ystakletti, austan við Klettsvík. Hátt svart op niðri við sjó í gulbrúnu móbergi, dökkt hraunlag fyrir ofan og gras efst.
   Inni er rými fyrir bát: birtan kemur aðeins inn um opið, hlýr veggur næst því, myrkur innst og speglun í sjónum.
   Hamarinn sjálfur er landið úr heimaklettur.js. grafa: grasbalinn framan við hann skorinn burt, kallað úr world.js á eftir HEIMAKL.skerpa. opna: rýmið opnað í landinu sem gengið er á. hamar og skera: taumar, holur og opið í neti hamarsins, kallað úr heimaklettur.js. smida: veggirnir inni, sjórinn og kassarnir, kallað úr strond.js á eftir HEIMAKL.smida. Kemur á eftir kirkja.js og á undan world.js */
{
const { max, min, floor, abs, sqrt, sin, cos } = Math, hypot = (a, b, c = 0) => sqrt(a * a + b * b + c * c);
const KH = window.KLETTSH = {}, ss = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => { const h = max(0, k - abs(a - b)) / k; return min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const h3 = (a, b, c) => { let v = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177); v = Math.imul(v ^ v >>> 13, 1103515245); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
const n3 = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w); const q = c => lerp(lerp(h3(i, j, c), h3(i + 1, j, c), u), lerp(h3(i, j + 1, c), h3(i + 1, j + 1, c), u), v); return lerp(q(k), q(k + 1), w); };
/* Staðbundin hnit: s til hægri þegar horft er á opið af sjó, y upp, n út á sjó. Opið snýr í vestsuðvestur, að hrauninu */
const CX = 467, CZ = -352, HORN = -.963, CA = cos(HORN), SA = sin(HORN), wx = (s, n) => CX + s * CA + n * SA, wz = (s, n) => CZ + n * CA - s * SA, ls = (x, z) => (x - CX) * CA - (z - CZ) * SA, ln = (x, z) => (x - CX) * SA + (z - CZ) * CA;
KH.wx = wx; KH.wz = wz; KH.ls = ls; KH.ln = ln;
/* Rýmið: hálf breidd, hæð og miðja eftir dýpt. Hátt hvelft op, lægra rétt innan við, svo salur og þröngt innst */
const FR = -3, breidd = n => 7.4 + 1.6 * ss(-6, 3, n) + 3.8 * ss(-8, -18, n) - 7.2 * ss(-23, -35, n), haed = n => 16.5 - 4.5 * ss(-3.5, -15, n) + 2.5 * ss(-15, -21, n) - 8.5 * ss(-23, -34, n), midja = n => 1 + 1.6 * ss(-10, -30, n), halla = (y, n) => .17 * max(0, y - 4) * ss(-15, -5, n);
const INNST = -34;
const rymi = (s, y, n) => { const w = breidd(n), h = haed(n), a = (s - midja(n) - halla(y, n)) / w, b = max(0, y) / h, k = Math.pow(Math.pow(abs(a), 2.3) + Math.pow(b, 2.3), 1 / 2.3); return smax((k - 1) * min(w, h) * .9, INNST - n, 4); };
/* Bergveggurinn inni: stoðir með skörpum skorum, syllur og holur. Neikvætt í rýminu */
const holur = (u, y, q) => { let m = 0; const a = u / 3.1, b = y / 3.9; for (let j = floor(b) - 1; j <= floor(b) + 1; j++) for (let i = floor(a) - 1; i <= floor(a) + 1; i++) { if (h3(i, j, q) > (q === 11 ? .3 : .52)) continue; const r = (q === 11 ? 1.1 : .55) + .95 * h3(i, j, q + 1), e = hypot((i + .2 + .6 * h3(i, j, q + 2)) * 3.1 - u, ((j + .2 + .6 * h3(i, j, q + 3)) * 3.9 - y) / 1.45) / r; m = max(m, ss(1.05, q === 11 ? .1 : .45, e) * min(1, r)); } return m; };
const gat = KH.gat = (s, y, n) => { let r = rymi(s, y, n); if (abs(r) > 6) return r; const u = n * .85 + s * .5, inn = ss(-3, -7, n);
  const hr = (a, b, c) => { const v = 1 - abs(2 * n3(a, b, c) - 1); return v * v; };
  r += (n3(s * .17, y * .12, n * .17) - .5) * 2.4 - (hr(u * .30 + n3(u * .2, 3, y * .07) * .8, 3, y * .035) - .45) * 2.0 * (.35 + .65 * inn) - (hr(u * .72, 8, y * .06) - .45) * .7 * inn;
  r += (hr(s * .05 + n * .04, y * .30 + n3(u * .12, 5, 2) * 1.2, 7) - .45) * .8 * inn - holur(u, y, 11) * .8 * inn * ss(1, 3, y); return r + (n3(s * .7, y * .5, n * .7) - .5) * .5; };
/* gögnin í klettur.js eru í metrum; haed0 er sama umreiknun og rawH í world.js og ur er hún öfug */
const haed0 = h => lerp(-6.5, 1.5 + h / 2.5, ss(.3, .62, h / 4)), ur = y => { if (y > 2.6) return (y - 1.5) * 2.5; let a = 0, b = 4; for (let i = 0; i < 14; i++) { const c = (a + b) / 2; haed0(c) > y ? b = c : a = c; } return b; };
/* t0 er landið eins og það sést: hamarinn heill. W.terrain er opið niður í sjó þar sem rýmið er */
let G = null; const t0 = KH.t0 = (x, z) => { if (!G) return -6.5; const u = (x - G.x) / G.c, v = (z - G.z) / G.c, i = floor(u), j = floor(v); if (i < 0 || j < 0 || i >= G.w - 1 || j >= G.n - 1) return -6.5; const a = u - i, b = v - j, q = j * G.w + i; return haed0(lerp(lerp(G.H[q], G.H[q + 1], a), lerp(G.H[q + G.w], G.H[q + G.w + 1], a), b)); };
/* Grasbalinn framan við hamarinn er skorinn burt svo bergið gangi beint niður í sjó */
const framan = s => FR + 1.2 + (n3(s * .16, 2, 2) - .5) * 2.4 + 9 * ss(-13, -27, s) + 14 * ss(27, 44, s);
KH.grafa = (H, K) => { for (let j = 0; j < K.n; j++) for (let i = 0; i < K.w; i++) { const x = K.x + i * K.c, z = K.z + j * K.c, s = ls(x, z), n = ln(x, z); if (s < -28 || s > 46 || n < -8 || n > 30) continue; const g = ss(-1.4, 1.4, n - framan(s)) * ss(-28, -25, s) * ss(46, 42, s), q = j * K.w + i, y = haed0(H[q]); if (g > 0 && y > -6.4) H[q] = ur(lerp(y, -6.5, g)); } G = { x: K.x, z: K.z, c: K.c, w: K.w, n: K.n, H: Float32Array.from(H) }; };
/* syllan innst, þar sem má stíga á land */
const sylla = n => lerp(-6.5, 1.35, ss(-16, -26, n));
KH.thak = t0;
const vid = (x, z) => { const s = ls(x, z), n = ln(x, z); return n < 3 && n > INNST - 4 && abs(s) < 20; };
/* Rýmið opnað í landinu sem gengið er á, eftir að landið sem sést er teiknað */
KH.opna = () => { opnaLand(); const t = UTLIT.U.hmap.value, D = t.image.data, w = t.image.width; for (let j = 0; j < w; j++) { const z = -660 + (j + .5) / w * 2800; if (abs(z - CZ) > 60) continue; for (let i = 0; i < w; i++) { const x = -1240 + (i + .5) / w * 2800; if (abs(x - CX) > 60) continue; const s = ls(x, z), n = ln(x, z); if (n > 8 || n < INNST || abs(s - midja(n)) > breidd(n) + 1.5) continue; D[(j * w + i) * 4] = 0; } } t.needsUpdate = true; };
const opnaLand = () => { const F = W.fine; for (let j = 0; j <= F.nz; j++) for (let i = 0; i <= F.nx; i++) { const x = F.x0 + i * F.c, z = F.z0 + j * F.c; if (!vid(x, z)) continue; const s = ls(x, z), n = ln(x, z), g = ss(4.2, 2.8, abs(s - midja(n)) - breidd(n)) * ss(INNST - 3, INNST, n), q = j * (F.nx + 1) + i; if (g > 0) F.H[q] = min(F.H[q], lerp(F.H[q], -6.5, g)); } };
/* Hæð landsins sem sést, fyrir netið í heimaklettur.js */
KH.land = (x, z) => vid(x, z) || hypot(x - CX, z - CZ) < 30 ? t0(x, z) : W.terrain(x, z);
/* Er punkturinn inni í berginu? Myndavélin spyr að þessu inni í hellinum */
KH.berg = (x, y, z) => { if (x < 430 || x > 515 || z < -395 || z > -310 || y > 19) return false; const s = ls(x, z), n = ln(x, z); if (n > FR - 1 || abs(s) > 16 || n < INNST) return false; return rymi(s, y, n) > -.9; };
KH.inni = (x, z) => { const s = ls(x, z), n = ln(x, z); return n < FR && n > INNST && abs(s - midja(n)) < breidd(n) ? ss(FR, FR - 6, n) : 0; };
/* Hamarinn utan við: lóðréttir taumar, holur og dökkt hraunlag sem hangir yfir opinu. d er hve langt bergið stendur út, h er hola eða bunga fyrir litinn */
const vaegi = (s, n) => ss(-34, -22, s) * ss(40, 27, s) * ss(-15, -9, n) * ss(16, 9, n);
Object.defineProperty(KH, 'L', { get: () => UTLIT.minnst ? 2.3 : 1.3 }); KH.fin = (x, y, z) => { const s = ls(x, z), n = ln(x, z); return s > -32 && s < 38 && n > -15 && n < 14 && y < 36; };
KH.hamar = (x, y, z, D) => { const s = ls(x, z), n = ln(x, z), m = vaegi(s, n); if (m <= 0) return D; const r = gat(s, y, n), yb = 19.5 + 3.5 * ss(-4, 14, s) - 5 * ss(-6, -24, s) + (n3(s * .16, 4, 4) - .5) * 6, jag = (n3(s * .55, y * .5, 6) - .5) * 3, band = ss(-2.2, .4, y - yb + jag) * ss(5.6, 2.6, y - yb + jag);
  const f1 = sqrt(abs(n3(s * .21 + n3(s * .1, y * .05, 1) * .9, 3, y * .016) - .5) * 2), f2 = sqrt(abs(n3(s * .62 + 9, 5, y * .035) - .5) * 2), hl = holur(s + n * .4, y, 31) * ss(2.5, 5, y) * (1 - band);
  let d = (f1 - .55) * 2.6 + (f2 - .55) * 1.1 - hl * 1.5 + (n3(s * .3, y * .22, 3) - .5) * 1.1, h = max(-1, min(1, d * .55)) - hl * .9; d += band * (1.7 + jag * .35); h = lerp(h, -1.75 + jag * .25, band * .92); h -= .7 * ss(-3.5, -.5, y - yb + jag) * (1 - band) * ss(1, -1, y - yb + jag); 
  h -= .5 * ss(2.2, .2, r); return [lerp(D[0], d, m), lerp(D[1], h, m)]; };
/* Opið skorið í net hamarsins. N, C og HK fylgja með nýju punktunum og þríhyrningarnir við opið eru geymdir svo veggirnir inni endi nákvæmlega þar */
const FT = []; KH.skera = (Q, N, C, HK, T) => { const m = Q.length / 3, R = new Float32Array(m).fill(9); let br = false; for (let i = 0; i < m; i++) { const x = Q[i * 3], z = Q[i * 3 + 2]; if (abs(x - CX) > 32 || abs(z - CZ) > 32) continue; const s = ls(x, z), n = ln(x, z), y = Q[i * 3 + 1]; if (n < -14 || n > 9 || abs(s) > 22 || y > 27) continue; R[i] = gat(s, max(y, -6), n); br = true; } if (!br) return null;
  const q = [...Q], nn = [...N], c = [...C], hk = [...HK], U = [], M = new Map(); const mid = (a, b) => { const l = a < b ? a * 2097152 + b : b * 2097152 + a; let i = M.get(l); if (i !== undefined) return i; const t = R[a] / (R[a] - R[b]); i = q.length / 3; for (let e = 0; e < 3; e++) { q.push(lerp(q[a * 3 + e], q[b * 3 + e], t)); nn.push(lerp(nn[a * 3 + e], nn[b * 3 + e], t)); c.push(lerp(c[a * 3 + e], c[b * 3 + e], t)); } for (let e = 0; e < 2; e++) hk.push(lerp(hk[a * 2 + e], hk[b * 2 + e], t)); M.set(l, i); return i; };
  for (let i = 0; i < T.length; i += 3) { let a = T[i], b = T[i + 1], d = T[i + 2]; if (R[a] === 9 && R[b] === 9 && R[d] === 9) { U.push(a, b, d); continue; } FT.push([a, b, d].map(e => [ls(Q[e * 3], Q[e * 3 + 2]), Q[e * 3 + 1], ln(Q[e * 3], Q[e * 3 + 2])])); const k = (R[a] > 0) + (R[b] > 0) + (R[d] > 0); if (k === 3) { U.push(a, b, d); continue; } if (!k) continue;
    while (k === 1 ? R[a] <= 0 : R[a] > 0) [a, b, d] = [b, d, a]; const e = mid(a, b), f = mid(a, d); if (k === 1) U.push(a, e, f); else U.push(e, b, d, e, d, f); }
  return { Q: Float32Array.from(q), N: Float32Array.from(nn), C: c, HK: Float32Array.from(hk), T: U }; };
/* hve langt punktur er innan við hamarinn: mælt beint út á sjó að neti hamarsins */
const innanvid = () => { const B = new Map(); for (const t of FT) { const a = floor(min(t[0][0], t[1][0], t[2][0])), b = floor(max(t[0][0], t[1][0], t[2][0])); for (let i = a; i <= b; i++) { let L = B.get(i); if (!L) B.set(i, L = []); L.push(t); } }
  return (s, y, n) => { if (n < -14) return 9; let m = -99; for (const [A, E, F] of B.get(floor(s)) || []) { const d = (E[1] - F[1]) * (A[0] - F[0]) + (F[0] - E[0]) * (A[1] - F[1]); if (abs(d) < 1e-7) continue; const u = ((E[1] - F[1]) * (s - F[0]) + (F[0] - E[0]) * (y - F[1])) / d, v = ((F[1] - A[1]) * (s - F[0]) + (A[0] - F[0]) * (y - F[1])) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; m = max(m, u * A[2] + v * E[2] + (1 - u - v) * F[2]); } return m < -50 ? -3 : m - n; }; };
const form = KH.form = (s, y, n) => { let d = -gat(s, y, n); if (n < -13) d = smin(d, y - sylla(n) - .22 - (n3(s * .5, 0, n * .5) - .5) * .55, 1.4); return d; };

KH.smida = scene => { const tt = performance.now(), T = W.terrain, H = UTLIT.minnst ? 1.15 : .8, S0 = -19, Y0 = -3.2, N0 = -39, A = Math.ceil(40 / H), B = Math.ceil(24 / H), C = Math.ceil(46.4 / H), V = new Float32Array(A * B * C).fill(99), at = (i, j, k) => (k * B + j) * A + i, P = [], NO = [], D = [], BI = [], I = [], IN = [], vis = new Int32Array(A * B * C).fill(-1);
  const K = 4; for (let k = 0; k < C; k += K) for (let j = 0; j < B; j += K) for (let i = 0; i < A; i += K) { const d = form(S0 + (i + 1.5) * H, Y0 + (j + 1.5) * H, N0 + (k + 1.5) * H); if (abs(d) > 7) { if (d < 0) for (let c = k; c < min(C, k + K); c++) for (let b = j; b < min(B, j + K); b++) V.fill(-99, at(i, b, c), at(min(A, i + K) - 1, b, c) + 1); continue; } for (let c = k; c < min(C, k + K); c++) for (let b = j; b < min(B, j + K); b++) for (let a = i; a < min(A, i + K); a++) V[at(a, b, c)] = form(S0 + a * H, Y0 + b * H, N0 + c * H); }
  const E = .4, halli = (s, y, n) => { const a = form(s + E, y, n) - form(s - E, y, n), b = form(s, y + E, n) - form(s, y - E, n), c = form(s, y, n + E) - form(s, y, n - E), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * E)]; };
  /* birtan inni: hve mikið af opinu sést frá hverjum punkti */
  const OP = []; for (const a of [-4, 1, 6]) for (const b of [2.5, 7, 12]) OP.push([a, b]);
  const birta = (s, y, n, g) => { let L = 0; for (const [a, b] of OP) { const u = a - s, v = b - y, w = FR + 2 - n, r = hypot(u, v, w), c = max(0, (g[0] * u + g[1] * v + g[2] * w) / r + .18) / 1.18; L += c * max(0, w / r) * 26 / (r * r + 26); } return L / OP.length * 3.2; }, iv = innanvid();
  for (let k = 0; k < C - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) { let m = 0, a = 0, b = 0, c = 0; const v = []; for (let q = 0; q < 8; q++) v.push(V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); if (min(...v) >= 0 || max(...v) < 0) continue;
    for (let q = 0; q < 8; q++) for (const e of [1, 2, 4]) { if (q & e) continue; const g = v[q], h = v[q | e]; if ((g < 0) === (h < 0)) continue; const t = g / (g - h); a += (q & 1) + (e === 1 ? t : 0); b += (q >> 1 & 1) + (e === 2 ? t : 0); c += (q >> 2) + (e === 4 ? t : 0); m++; }
    let s = S0 + (i + a / m) * H, y = Y0 + (j + b / m) * H, n = N0 + (k + c / m) * H, g; for (let r = 0; r < 3; r++) { g = halli(s, y, n); const f = max(-.3, min(.3, form(s, y, n) / max(.7, g[3]))); s -= g[0] * f; y -= g[1] * f; n -= g[2] * f; } g = halli(s, y, n);
    const inn = ss(FR + 1.5, FR - 3.5, n), o1 = form(s + g[0] * .9, y + g[1] * .9, n + g[2] * .9) / .9, o2 = form(s + g[0] * 3, y + g[1] * 3, n + g[2] * 3) / 3; D.push(1 - max(0, min(1, .5 * o1 + .6 * o2))); BI.push(inn, birta(s, y, n, g)); IN.push(iv(s, y, n) + .12);
    vis[at(i, j, k)] = P.length / 3; P.push(s, y, n); NO.push(g[0], g[1], g[2]); }
  /* veggirnir klipptir þar sem hamarinn byrjar */
  const MM = new Map(), mid = (a, b) => { const l = a < b ? a * 2097152 + b : b * 2097152 + a; let i = MM.get(l); if (i !== undefined) return i; const t = IN[a] / (IN[a] - IN[b]); i = P.length / 3; for (let e = 0; e < 3; e++) { P.push(lerp(P[a * 3 + e], P[b * 3 + e], t)); NO.push(lerp(NO[a * 3 + e], NO[b * 3 + e], t)); } D.push(lerp(D[a], D[b], t)); BI.push(lerp(BI[a * 2], BI[b * 2], t), lerp(BI[a * 2 + 1], BI[b * 2 + 1], t)); IN.push(0); MM.set(l, i); return i; };
  const thr = (a, b, d) => { const k = (IN[a] > 0) + (IN[b] > 0) + (IN[d] > 0); if (k === 3) { I.push(a, b, d); return; } if (!k) return; while (k === 1 ? IN[a] <= 0 : IN[a] > 0) [a, b, d] = [b, d, a]; const e = mid(a, b), f = mid(a, d); if (k === 1) I.push(a, e, f); else I.push(e, b, d, e, d, f); };
  const fl = (a, b, c, d, r) => { if (min(a, b, c, d) < 0) return; if (r) { thr(a, c, b); thr(a, d, c); } else { thr(a, b, c); thr(a, c, d); } }; for (let k = 1; k < C - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) { const v = V[at(i, j, k)] < 0; if (v !== V[at(i + 1, j, k)] < 0) fl(vis[at(i, j - 1, k - 1)], vis[at(i, j, k - 1)], vis[at(i, j, k)], vis[at(i, j - 1, k)], !v); if (v !== V[at(i, j + 1, k)] < 0) fl(vis[at(i - 1, j, k - 1)], vis[at(i - 1, j, k)], vis[at(i, j, k)], vis[at(i, j, k - 1)], !v); if (v !== V[at(i, j, k + 1)] < 0) fl(vis[at(i - 1, j - 1, k)], vis[at(i, j - 1, k)], vis[at(i, j, k)], vis[at(i - 1, j, k)], !v); }
  for (let i = 0; i < P.length; i += 3) { const s = P[i], n = P[i + 2], a = NO[i], c = NO[i + 2]; P[i] = wx(s, n); P[i + 2] = wz(s, n); NO[i] = a * CA + c * SA; NO[i + 2] = -a * SA + c * CA; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NO, 3)); g.setAttribute('teg', new THREE.Float32BufferAttribute(D, 1)); g.setAttribute('bi', new THREE.Float32BufferAttribute(BI, 2)); g.setIndex(I); KH.thri = I.length / 3;
  const f1 = v => v.toFixed(4), HN = `vec2(dot(p-vec2(${f1(CX)},${f1(CZ)}),vec2(${f1(CA)},${f1(-SA)})),dot(p-vec2(${f1(CX)},${f1(CZ)}),vec2(${f1(SA)},${f1(CA)})))`;
  const m = KIRKJA.efni('klettshellir', UTLIT.LAND + `\nuniform float T;uniform vec3 mid,low;varying vec2 vBi;float hkS;vec2 stb(vec2 p){return ${HN};}`, `vec2 lp=stb(vWp.xz);float y=vWp.y,dn=length(camP-vWp);vec3 aN=abs(vNo);float wk=smoothstep(.38,.62,aN.x/(aN.x+aN.z)),up=vNo.y;
    vec2 pa=vec2(vWp.x,y)+vn(vWp.zy*.35)*1.6,pb=vec2(vWp.z+31.7,y)+vn(vWp.xy*.35)*1.6;
    #define BG(q) mix(vn(pa*q),vn(pb*q),wk)
    float K1=vn(vWp.xz*.055+11.),a0=BG(vec2(.34,.07)),a1=BG(vec2(.75,.16)),a2=BG(vec2(.10,1.25)),a3=BG(vec2(2.3,.55)),a4=BG(vec2(5.3,2.6));
    float r1=1.-abs(2.*BG(vec2(1.15,.13))-1.),r2=1.-abs(2.*BG(vec2(.20,.95))-1.);r1*=r1;r2*=r2*r2;  /* mjóar skorur, lóðréttar og eftir lögunum */
    float n4=1.-smoothstep(18.,60.,dn);
    float tn=.50+(a0-.5)*.42+(a1-.5)*.36+(a2-.5)*.26+(a3-.5)*.24+(a4-.5)*.16*n4-r1*.16-r2*.13-smoothstep(.15,.85,vTg)*.24;
    hkS=a0*1.1+a1*.8+a2*.30-r1*.45-r2*.30+(a3*.30+a4*.09)*n4;
    vec3 c=mix(vec3(.265,.215,.225),vec3(.455,.370,.315),smoothstep(.10,.44,tn));c=mix(c,vec3(.645,.540,.420),smoothstep(.36,.68,tn));c=mix(c,vec3(.790,.710,.575),smoothstep(.60,.94,tn)*.85);
    c*=vec3(1.10,1.04,.98);c=mix(c,c*vec3(1.22,.92,.66),smoothstep(.30,.75,a0*.6+K1*.4)*mix(.30,.70,vBi.x));
    c=mix(c,vec3(.800,.775,.700),smoothstep(.66,.84,BG(vec2(.62,.05))*.7+a3*.3)*smoothstep(4.,8.,y)*.40*(1.-vBi.x*.6));
    c=mix(c,vec3(.900,.640,.420)*(.42+.95*tn),vBi.x*smoothstep(-27.,-7.,lp.y)*.50);  /* hlýr veggur næst opinu */
    c=mix(c,mix(vec3(.080,.078,.088),vec3(.190,.165,.150),a3),smoothstep(2.6,1.1,y+(a1-.5)*1.6)*.88);c=mix(c,vec3(.150,.195,.085),smoothstep(3.9,2.4,y+(a3-.5)*1.6)*smoothstep(1.2,2.2,y)*.55);
    c*=mix(1.05,.42,smoothstep(.30,.95,vTg));diffuseColor.rgb=c;`), f0 = m.onBeforeCompile;
  m.extensions = { derivatives: true };
  m.onBeforeCompile = s => { f0(s); for (const u of ['T', 'mid', 'low']) s.uniforms[u] = UTLIT.U[u]; s.vertexShader = 'attribute vec2 bi;varying vec2 vBi;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBi=bi;');
    /* inni ræður aðeins birtan frá opinu og glampinn sem sjórinn kastar upp á bergið. Hún fylgir skorum og nibbum í berginu */
    s.fragmentShader = s.fragmentShader.replace('{float q=max(outgoingLight.r', `if(vBi.x>.001){vec2 lp=stb(vWp.xz);vec3 lj=mix(mid,low,.62)*1.12;
      vec3 N0=normalize(vNo),px=dFdx(vWp),py=dFdy(vWp);float hx1=dFdx(hkS),hy1=dFdy(hkS);vec3 q1=cross(py,N0),q2=cross(N0,px);float dt=dot(px,q1);vec3 gd=sign(dt)*(hx1*q1+hy1*q2);vec3 N1=normalize(max(abs(dt),1e-7)*N0-gd*.70);
      vec3 op=vec3(${f1(wx(1, FR + 2))},7.5,${f1(wz(1, FR + 2))})-vWp;op=normalize(op);float rl=clamp((dot(N1,op)+.22)/(max(dot(N0,op),0.)+.22),.34,1.65);
      float L=vBi.y*mix(1.,rl,.85);vec2 cp=vec2(lp.x*.55+vWp.y*.42,lp.y*.55-vWp.y*.30);cp+=vec2(vn(cp*.8+T*.21),vn(cp.yx*.8-T*.17+5.))*1.5;float n1=1.-abs(2.*vn(cp*1.25+vec2(T*.16,0.))-1.),n2=1.-abs(2.*vn(cp*1.7-vec2(0.,T*.19)+9.)-1.);float gl=pow(n1*.5+n2*.5,4.)*smoothstep(13.,1.5,vWp.y)*smoothstep(-31.,-8.,lp.y)*smoothstep(.9,.2,vNo.y);
      vec3 inn=diffuseColor.rgb*(lj*mix(.50,1.,smoothstep(3.,-9.,stb(camP.xz).y))*(5.0*L/(1.+1.7*L)+.09*smoothstep(-34.,-4.,lp.y))+vec3(.80,.70,.72)*dot(mid,vec3(.33))*(.07+.22*smoothstep(-36.,-8.,lp.y))*mix(1.,rl,.6)+mix(low,vec3(.75,1.,.95)*mid,.5)*gl*(.22+2.*vBi.y));outgoingLight=mix(outgoingLight,inn,vBi.x);}\n{float q=max(outgoingLight.r`); };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'klettshellir'; scene.add(o); KH.o = o;
  /* Sjórinn inni: dökkur og kyrr, og speglar opinu í gárunum */
  { const Q = [], J = [], nn = 26, ms = 14; for (let k = 0; k <= nn; k++) { const n = FR + 1 - k * 1.3; for (let i = 0; i <= ms; i++) { const s = midja(n) + (i / ms * 2 - 1) * (breidd(n) + 2.5); Q.push(wx(s, n), .15, wz(s, n)); } } for (let k = 0; k < nn; k++) for (let i = 0; i < ms; i++) { const p = k * (ms + 1) + i; J.push(p, p + 1, p + ms + 1, p + 1, p + ms + 2, p + ms + 1); }
    const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); gs.setIndex(J); const u = {}; for (const k of ['T', 'mid', 'low', 'top', 'camP', 'shal']) if (UTLIT.U[k]) u[k] = UTLIT.U[k];
    const ms2 = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: 2, vertexShader: 'varying vec3 w;uniform float T;void main(){w=position;vec3 p=position;p.y+=.05*sin(T*1.1+p.x*.3);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `varying vec3 w;uniform float T;uniform vec3 mid,low,top,camP;\n${UTLIT.NOISE}\nvec2 stb(vec2 p){return ${HN};}
     void main(){vec2 lp=stb(w.xz),vc=stb(camP.xz);float D=length(camP-w);vec2 q=lp*vec2(.55,.95);float h=.10+.05*smoothstep(40.,8.,D);
      vec2 gr=vec2(vn(q*1.1+vec2(T*.25,T*.1))-.5,vn(q*1.1+vec2(9.,-T*.3))-.5)+.6*(vec2(vn(q*2.9+vec2(-T*.4,3.)),vn(q*2.9+vec2(5.,T*.45)))-.5);
      vec3 N=normalize(vec3(gr.x*h*1.3,1.,gr.y*h*2.2)),V=normalize(vec3(lp.x-vc.x,w.y-camP.y,lp.y-vc.y)),R=reflect(V,N);R.y=abs(R.y);
      vec3 lj=mix(mid,low,.62);float f=.06+.94*pow(1.-max(dot(-V,N),0.),4.),dj=smoothstep(-2.,-31.,lp.y);
      vec3 sp=mix(vec3(.100,.105,.085),vec3(.022,.046,.052),dj)*lj;  /* bergið speglast */
      if(R.z>.02&&lp.y<-3.){float t=(-3.-lp.y)/R.z;vec2 hh=vec2(lp.x+R.x*t,w.y+R.y*t);float op=pow(pow(abs(hh.x-1.-.17*max(0.,hh.y-4.))/8.,2.3)+pow(max(hh.y,0.)/16.,2.3),1./2.3);float el=hh.y/max(t,1.);vec3 hi=mix(mix(low,mid,.35),mid,smoothstep(.1,.5,el));hi=mix(mix(vec3(.34,.27,.23)*lj,hi,.45),hi,smoothstep(.0,.16,el));sp=mix(sp,hi,smoothstep(1.06,.92,op));}
      vec3 vt=mix(vec3(.050,.26,.27),vec3(.016,.060,.072),dj)*lj*1.25;vec3 c=mix(vt,sp,clamp(f*1.15+.05,0.,1.));gl_FragColor=vec4(c,smoothstep(-2.5,-10.,lp.y+(vn(lp*.3+T*.05)-.5)*3.));}` });
    const v = new THREE.Mesh(gs, ms2); v.renderOrder = 4.5; v.name = 'klettshellir'; scene.add(v); }
  /* Gengið ofan á: þar er hamarinn eins og hann sést */
  const opid = (x, z) => vid(x, z) && T(x, z) < t0(x, z) - .5;
  const gr = W.ground; W.ground = (x, z, y = 1e9) => { const g0 = gr(x, z, y); if (abs(x - CX) > 45 || abs(z - CZ) > 45) return g0; const n = ln(x, z); if (y < 12 && n < FR - 1 && n > INNST - 1 && abs(ls(x, z) - midja(n)) < breidd(n) + 1) return n < -15 ? sylla(n) + .2 : min(g0, -4); if (!opid(x, z)) return g0; const t = t0(x, z); return t > g0 && y > 12 && y >= t - 3 ? t : g0; };
  const go = STIL.grasOK; STIL.grasOK = (x, z) => !(abs(x - CX) < 45 && abs(z - CZ) < 45 && (opid(x, z) || KH.inni(x, z))) && go(x, z);
  /* Kassar sem stoppa sundmann og báta við veggina inni */
  const br = 2; for (let n = INNST - 2; n < FR - 1; n += br) { let a = null; const loka = b => { if (a !== null && b - a > .3) W.solid(wx((a + b) / 2, n + br / 2), wz((a + b) / 2, n + br / 2), b - a, br + .2, 8, Math.atan2(SA, CA)); a = null; }; for (let s = -19; s <= 21; s += 1) { const x = wx(s + .5, n + br / 2), z = wz(s + .5, n + br / 2), inni = max(...[.4, 1.6].flatMap(y => [.4, 1.6].map(e => gat(s + .5, y, n + e)))) > .1 && T(x, z) < 6 && !(n < -16 && n > INNST && abs(s + .5 - midja(n + br / 2)) < breidd(n + br / 2) - 1.2); if (inni) { if (a === null) a = s; } else loka(s); } loka(21); }
  KH.ms = Math.round(performance.now() - tt); };
}
