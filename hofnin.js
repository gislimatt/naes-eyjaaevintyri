/* Fiskikör og netahrúgur á hafnarsvæðinu, þéttast úti á Eiði (eftir ljósmyndum Gísla, engin merki eða nöfn á körunum).
   REITIR segja hvar má raða. Hver reitur skiptist í hólf með gangvegi á milli, svo alls staðar er hægt að komast í gegn.
   Ekkert er sett á vegi, stíga, stiga, dorgstaði, bíla, staura eða leiðirnar í kafla 1. Hleðst á eftir strond.js, þegar stigarnir eru komnir. */
const HOFNIN = (() => {
const { hypot, sin, cos, abs, max, min, floor, PI, sqrt } = Math, B = 1.14, D = .98, H = .80, BIL = 3;
/* [x0, z0, x1, z1, þéttleiki, hlutfall neta, hæstu stæður] */
const REITIR = [
  /* Eiðið */
  [-66, -334, -58, -311, 1, .25, 5], [-46, -333, -19, -310, 1, .45, 5], [-9, -339, 19, -310, .97, .45, 5], [-104, -344, -68, -335, .9, .5, 3],
  [-84, -304, -52, -271, .95, .36, 5], [-33, -304, 5, -291, .9, .3, 5], [-32, -291, -22, -274, .9, .3, 4], [-106, -316, -70, -309, .8, .4, 4], [-116, -346, -104, -330, .8, .6, 3],
  [-129, -303, -115, -289, .8, .3, 4], [-108, -296, -86, -286, .8, .4, 3], [-112, -260, -78, -254, .7, .6, 2], [-128, -240, -120, -228, .8, .6, 2], [-60, -271, -46, -265, .6, .5, 2],
  /* Norðurkanturinn og vestan við hann */
  [-34, -264, -6, -258, .8, .7, 2], [0, -258, 26, -249, .8, .7, 2], [-178, -248, -140, -230, .75, .4, 4], [-172, -227, -134, -222, .45, .6, 2], [-214, -300, -166, -258, .6, .4, 5], [-218, -261, -182, -255, .5, .5, 3],
  /* Botninn og suðurkanturinn */
  [-226, -250, -217, -176, .7, .4, 4], [-236, -240, -228, -200, .6, .4, 3], [-212, -173, -170, -168, .6, .7, 2], [-176, -192, -100, -184.5, .9, .5, 3], [-156, -183, -128, -166, .5, .3, 4], [-170, -164, -160, -120, .6, .3, 4], [-96, -180, -88, -160, .5, .5, 2],
  /* Garðurinn, smábátabryggjan og austurhöfnin */
  [115, -238, 131, -221, .8, .5, 3], [122, -280, 132, -240, .7, .6, 3], [34, -173, 84, -169, .7, .8, 1], [40, -166, 84, -161, .5, .8, 1], [86, -170, 104, -160, .7, .6, 2], [130, -169, 176, -160, .7, .55, 3], [200, -200, 212, -160, .4, .5, 2]];
/* Það sem á að vera autt: [x, z, radíus] */
const AUTT = [[-40, -352, 17], [-72, -312, 5], [-40, -262, 5], [-104, -368, 7], [-42.4, -160.2, 5], [-86, -101, 8]];
const STIGVEL = [[-144, -268, -120, -290], [-72, -312, -56, -330], [-56, -334, -40, -352]];
const LITIR = [['#97bfc6', 4], ['#b2cdd0', 3], ['#918aab', 2], ['#8b7298', 2], ['#c9b48c', 4], ['#bfb69f', 5], ['#d6cdb4', 3], ['#d6a188', 2], ['#cf9f9b', 2], ['#b9c6cf', 3], ['#cfa06a', 2], ['#e9a13b', 1]];
const NETLITIR = [['djup', '#34465c', '#1c2836'], ['djup', '#2f6b86', '#17384a'], ['hnutar', '#1f7c68', '#0c3a33'], ['fin', '#8794b4', '#3d475f'], ['djup', '#6f98a6', '#38596a'], ['hnutar', '#27517f', '#122a45']];
let sad = 7; const rnd = (a = 1, b) => { sad = sad * 16807 % 2147483647; const r = sad / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const velja = L => { let r = rnd(L.reduce((s, q) => s + q[1], 0)); for (const [c, w] of L) if ((r -= w) <= 0) return c; return L[0][0]; };
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Myndir á fletina ---------- */
/* Karið: fjórar hliðar, hver með sitt slit. Liturinn sjálfur kemur á hvert kar fyrir sig */
const karMynd = () => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n * 2; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n * 2, n * 2);
  for (let k = 0; k < 4; k++) { const X = (k & 1) * n, Y = (k >> 1) * n; x.save(); x.beginPath(); x.rect(X, Y, n, n); x.clip(); x.translate(X, Y);
    for (let i = 0; i < 26; i++) { const a = rnd(n), b = rnd(n), r = rnd(14, 60), g = x.createRadialGradient(a, b, 0, a, b, r), d = rnd() < .5; g.addColorStop(0, d ? `rgba(70,58,42,${rnd(.05, .20)})` : 'rgba(255,255,255,.5)'); g.addColorStop(1, d ? 'rgba(70,58,42,0)' : 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
    let g = x.createLinearGradient(0, n * .62, 0, n); g.addColorStop(0, 'rgba(60,48,34,0)'); g.addColorStop(1, 'rgba(60,48,34,.42)'); x.fillStyle = g; x.fillRect(0, 0, n, n); // óhreint neðst
    for (let i = 0; i < 34; i++) { const a = rnd(n), b = rnd(n), l = rnd(8, 60), t = rnd(-.5, .5) + (rnd() < .3 ? 1.4 : 0); x.strokeStyle = rnd() < .6 ? `rgba(52,44,36,${rnd(.12, .42)})` : 'rgba(255,255,255,.5)'; x.lineWidth = rnd(.6, 2); x.beginPath(); x.moveTo(a, b); x.lineTo(a + cos(t) * l, b + sin(t) * l); x.stroke(); }
    /* innfellda ræman með tappagatinu og ryðtaumur */
    x.fillStyle = 'rgba(30,24,20,.13)'; x.fillRect(n * .06, n * .12, n * .19, n * .88); x.fillStyle = 'rgba(30,24,20,.30)'; x.fillRect(n * .245, n * .12, 3, n * .88);
    if (k !== 2) { g = x.createLinearGradient(0, k === 1 ? n * .1 : n * .76, 0, n); g.addColorStop(0, 'rgba(168,84,22,.75)'); g.addColorStop(1, 'rgba(168,84,22,.12)'); x.fillStyle = g; if (k === 1) x.fillRect(n * .08, n * .12, n * .11, n); else x.fillRect(n * .14, n * .78, 7, n); }
    x.fillStyle = 'rgba(40,32,26,.45)'; x.beginPath(); x.arc(n * .155, n * .78, 15, 0, 7); x.fill(); x.fillStyle = k === 3 ? '#e8e6de' : '#17130f'; x.beginPath(); x.arc(n * .155, n * .775, 10, 0, 7); x.fill();
    x.restore(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
/* Netið: tíglar sem endurtaka sig. Hnútar sjást á því grófa */
const netMynd = teg => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), m = teg === 'hnutar' ? 2 : teg === 'fin' ? 3 : 5, w = n / m, lw = teg === 'hnutar' ? 9 : teg === 'fin' ? 4.5 : 3;
  x.fillStyle = '#5c5c5c'; x.fillRect(0, 0, n, n); for (const [o, l, s] of [[w * .33, lw * .8, '#8a8a8a'], [0, lw, '#f4f4f4']]) { x.strokeStyle = s; x.lineWidth = l; for (let i = -m; i <= m * 2; i++) for (const e of [1, -1]) { x.beginPath(); x.moveTo(i * w + o, o * .6 - n * .5); x.lineTo(i * w + o + e * n * 2, o * .6 + n * 1.5); x.stroke(); } }
  if (teg !== 'djup') { x.fillStyle = '#fff'; for (let i = -1; i <= m; i++) for (let j = -1; j <= m * 2; j++) { x.beginPath(); x.ellipse(i * w + (j & 1 ? w / 2 : 0), j * w / 2, lw * .95, lw * .7, 0, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };

/* ---------- Karið ---------- */
/* Breiðast efst, skorin horn, brún efst og fætur undir. opid: sést ofan í það (bara efsta kar í stæðu) */
const karNet = opid => { const P = [], K = [], T = [], h = 1, ring = (y, s, f = .2) => { const b = B / 2 * s, d = D / 2 * s, e = f * .62; return [[b, d - e], [b - e, d], [-b + e, d], [-b, d - e], [-b, -d + e], [-b + e, -d], [b - e, -d], [b, -d + e]].map(q => [q[0], y, q[1]]); };
  const horn = (p, k, u, v) => { P.push(...p); K.push(k, k, k); T.push(u, v); }, fern = (a, b, c, d, k, uv = [.4, .6, .41, .61], k2 = k) => { const [u0, v0, u1, v1] = uv; horn(a, k, u0, v0); horn(c, k2, u1, v1); horn(b, k, u1, v0); horn(a, k, u0, v0); horn(d, k2, u0, v1); horn(c, k2, u1, v1); };
  /* hliðar: jafnar flötur 1, 3, 5, 7 eru langhliðar, hinar eru hornin */
  const belti = (A, C, k, k2, v0, v1, inn) => { for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, s = i >> 1, ox = (s & 1) * .5, oy = .5 - (s >> 1) * .5, u = i & 1 ? [.0, 1] : [.4, .6], U = q => ox + (.02 + q * .96) * .5, V = q => oy + (.01 + q * .98) * .5, uv = i & 1 ? [U(u[1]), V(v0), U(u[0]), V(v1)] : [U(.45), V(v0), U(.55), V(v1)], z = i & 1 ? 1 : .90; if (inn) fern(A[i], A[j], C[j], C[i], k * z, undefined, k2 * z); /* snýr inn í karið */ else fern(A[i], A[j], C[j], C[i], k * z, uv, k2 * z); } };
  const y0 = .15 * H, R0 = ring(y0, .90), R1 = ring(H * .90, .985), R2 = ring(H * .915, 1.04), R3 = ring(H, 1.045), R4 = ring(H, .93), R5 = ring(H * .30, .84);
  belti(R0, R1, .86, 1, 0, .9); belti(R1, R2, .72, .72, .9, .91); belti(R2, R3, 1.05, 1.08, .91, 1); const lok = (R, k, upp) => { for (let i = 1; i < 7; i++) { const q = upp ? [0, i + 1, i] : [0, i, i + 1]; for (const e of q) horn(R[e], k, .4, .62); } };
  if (opid) { belti(R3, R4, 1.12, 1.12, 0, 0); belti(R4, R5, .78, .42, 0, 0, true); /* veggir að innan */ lok(R5, .40, true); } else lok(R3, .7, true);
  lok(R0, .3, false);
  /* fætur: tveir langir sleðar með gati fyrir lyftarann á milli */
  for (const s of [-1, 1]) { const a = s * B * .36, w = .10, d = D * .43, q = (x, y, z) => [x, y, z], y = y0 + .01, L = [[a + w, d], [a - w, d], [a - w, -d], [a + w, -d]]; for (let i = 0; i < 4; i++) { const m = L[i], n = L[(i + 1) % 4]; fern(q(m[0], 0, m[1]), q(n[0], 0, n[1]), q(n[0], y, n[1]), q(m[0], y, m[1]), .62); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.computeVertexNormals(); return g; };

/* ---------- Netahrúgan ---------- */
/* Mjúkur haugur með fellingum. Kaðlar og flot liggja ofan á honum */
const Net = () => ({ P: [], N: [], K: [], T: [], I: [] });
const hrugaHaed = (s, a, r) => { const f = 1 + .13 * sin(a * 2 + s) + .09 * sin(a * 3 + s * 2.3) + .03 * sin(a * 7 + s * 4), q = r / f; if (q >= 1) return 0; const x = cos(a) * q, z = sin(a) * q, k = Math.pow(1 - q * q, .55), j = min(1, q * 2.6), bung = 1.5 * .17 * sin(x * 3.3 + s) * cos(z * 3.7 + s * 1.7) + .13 * sin(x * 6.1 - z * 4.3 + s * 3), v = q * 15 + 1.5 * sin(a * 2 + s * 2) + 1.1 * sin(a * 5 + s), fell = .050 * (1 - abs(sin(v))) * j + .03 * sin(a * 11 + q * 9 + s) * j; return max(0, k * (.86 + bung) + fell * min(1, (1 - q) * 4)); };
const hruga = (O, x, z, rx, rz, h, ry, s, ljos, dokk, nr, na, thett) => { const c1 = new THREE.Color(ljos), c2 = new THREE.Color(dokk), c = new THREE.Color(), b0 = O.P.length / 3, C = cos(ry), S = sin(ry), G = (u, v) => gr(x + u * C + v * S, z - u * S + v * C), NU = Math.round(PI * 1.5 * (rx + rz) / 2 * thett);
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const a = j / na * PI * 2, r = Math.pow(i / nr, .85) * 1.22, u = cos(a) * r * rx, v = sin(a) * r * rz, e = hrugaHaed(s, a, r) * h, y = G(u, v) + (e > .01 ? e : -.10); O.P.push(x + u * C + v * S, y, z - u * S + v * C); O.N.push(0, 1, 0);
    const lag = .5 + .5 * sin(r * 15 + 1.5 * sin(a * 2 + s * 2) + 1.1 * sin(a * 5 + s)), sk = .35 + .65 * min(1, e / h * 1.3); c.copy(c2).lerp(c1, min(1, .22 + .42 * lag * sk + .5 * sk * sk)); O.K.push(c.r, c.g, c.b); O.T.push(j / na * NU, (r * (rx + rz) / 2 + (h * .9 - e) * .8 + sin(a * 3 + s) * .12) * thett); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = b0 + i * (na + 1) + j, b = a + na + 1; O.I.push(a, a + 1, b, a + 1, b + 1, b); }
  return (px, pz) => { const u = (px - x) * C - (pz - z) * S, v = (px - x) * S + (pz - z) * C, U = u / rx, V = v / rz; return gr(px, pz) + hrugaHaed(s, Math.atan2(V, U), hypot(U, V)) * h; }; };
const gr = (x, z) => W.ground(x, z);
/* Kaðall eftir punktum. rond: litur á þræði sem vefst um hann */
const kadall = (O, L, r, litur, rond, n = 5) => { const a = new THREE.Color(litur), b = new THREE.Color(rond || litur), T = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), V = new THREE.Vector3(), b0 = O.P.length / 3, m = L.length;
  L.forEach((p, i) => { const e = L[min(m - 1, i + 1)], f = L[max(0, i - 1)]; T.set(e[0] - f[0], e[1] - f[1], e[2] - f[2]).normalize(); S.crossVectors(U, T); if (S.lengthSq() < .01) S.set(1, 0, 0); S.normalize(); V.crossVectors(T, S); for (let j = 0; j <= n; j++) { const t = j / n * PI * 2, c = cos(t), s = sin(t), k = rond && (i + j) % n === 0 ? b : a, d = .88 + .16 * s; O.P.push(p[0] + (S.x * c + V.x * s) * r, p[1] + (S.y * c + V.y * s) * r, p[2] + (S.z * c + V.z * s) * r); O.N.push(S.x * c + V.x * s, S.y * c + V.y * s, S.z * c + V.z * s); O.K.push(k.r * d, k.g * d, k.b * d); } });
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const p = b0 + i * (n + 1) + j, q = p + n + 1; O.I.push(p, p + 1, q, p + 1, q + 1, q); } };
/* Flot: tunnulaga, gulnað, með gati í gegn */
const flot = (O, x, y, z, a, r, litur) => { const n = 7, c = new THREE.Color(litur), b0 = O.P.length / 3, R = [[-.95, .35], [-.85, .78], [0, 1], [.85, .78], [.95, .35]]; R.forEach(([l, q], i) => { for (let j = 0; j <= n; j++) { const t = j / n * PI * 2, s = sin(t), k = cos(t), d = (i === 0 || i === 4 ? .45 : 1 + .12 * s); O.P.push(x + cos(a) * l * r * 1.15 - sin(a) * k * q * r, y + s * q * r, z - sin(a) * l * r * 1.15 - cos(a) * k * q * r); const nl = l * .5; O.N.push(cos(a) * nl - sin(a) * k, s, -sin(a) * nl - cos(a) * k); O.K.push(c.r * d, c.g * d, c.b * d); } });
  for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) { const p = b0 + i * (n + 1) + j, q = p + n + 1; O.I.push(p, p + 1, q, p + 1, q + 1, q); } };
const loka = (O, m, nafn, reikna) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(O.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(O.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(O.K, 3)); if (O.T.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(O.T, 2)); g.setIndex(O.I); if (reikna) g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.name = nafn; o.castShadow = o.receiveShadow = true; return o; };

/* ---------- Hvar má setja ---------- */
const naerLinu = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return hypot(x - a - u * t, z - b - v * t); };
let STIGAR_ = [];
const laust = (x, z, r) => { if (W.akvegur(x, z, r + .9)) return false; const y = W.ground(x, z); if (y < 1.2 || y > 7) return false; for (let i = 0; i < 8; i++) { const a = i * PI / 4, e = W.ground(x + cos(a) * r, z + sin(a) * r); if (abs(e - y) > .22) return false; if (W.ground(x + cos(a) * (r + 1.1), z + sin(a) * (r + 1.1)) < y - .9) return false; }
  for (const s of W.near(x, z)) if (W.inside(s, x, z, r + (s.top > y + .6 ? 1.0 : -.4)) && s.top > y + .2) return false;
  for (const [a, b, q] of AUTT) if (hypot(x - a, z - b) < q + r) return false; for (const l of STIGVEL) if (naerLinu(x, z, ...l) < r + 1.8) return false; for (const p of STIGAR_) if (naerLinu(x, z, p[0], p[1], p[2], p[3]) < r + 3) return false;
  for (const q of DORG.SPOTS) if (hypot(x - q.x, z - q.z) < r + 4) return false; for (const c of W.CARS) if (hypot(x - c[0], z - c[1]) < r + 2.6) return false; for (const c of W.LAMPS) if (hypot(x - c[0], z - c[1]) < r + .9) return false;
  if (x > 15 && x < 33 && z > -154 && z < -126) return false; for (const l of STIGIR) if (naerLinu(x, z, ...l) < r + 1.3) return false; return true; };
let STIGIR = [];

/* ---------- Smíðin ---------- */
let KLASAR = [], TOLUR = {};
const smida = scene => { sad = 7; const litid = typeof UTLIT === 'object' && UTLIT.minnst > 1; STIGAR_ = W.STIGAR; STIGIR = []; for (const l of W.PATHS) for (let i = 0; i < l.length - 1; i++) if (min(l[i][1], l[i + 1][1]) < -100 && l[i][0] > -320 && l[i][0] < 260) STIGIR.push([...l[i], ...l[i + 1]]);
  const mk = karMynd(), mKar = new THREE.MeshLambertMaterial({ vertexColors: true, map: mk }), mNet = {}, mSmatt = new THREE.MeshLambertMaterial({ vertexColors: true }), G = [karNet(false), karNet(true)], M = new Map(), nytt = [];
  for (const t of ['djup', 'hnutar', 'fin']) mNet[t] = new THREE.MeshLambertMaterial({ vertexColors: true, map: netMynd(t), side: THREE.DoubleSide });
  const klasi = (x, z) => { const k = floor(x / 60) + '_' + floor(z / 60); if (!M.has(k)) M.set(k, { kor: [[], []], net: {}, smatt: Net(), x: (floor(x / 60) + .5) * 60, z: (floor(z / 60) + .5) * 60 }); return M.get(k); };
  const staeda = (x, z, ry, n) => { const k = klasi(x, z), y = W.ground(x, z); for (let i = 0; i < n; i++) { const a = ry + rnd(-.035, .035) + (rnd() < .5 ? PI : 0); k.kor[i === n - 1 ? 1 : 0].push([x + rnd(-.05, .05), y + i * H * .985, z + rnd(-.05, .05), a, velja(LITIR), rnd(.88, 1.06)]); } nytt.push([x, z, B, D, y + n * H, ry]); TOLUR.kor += n; };
  const netahruga = (x, z, rx, rz, h, ry) => { const [t, a, b] = NETLITIR[floor(rnd(NETLITIR.length))], fr = sad * 48271 % 2147483647, k = klasi(x, z), s = rnd(40), O = k.net[t] = k.net[t] || Net(), th = t === 'djup' ? 2.4 : t === 'fin' ? 2 : 1.35, F = [hruga(O, x, z, rx, rz, h, ry, s, a, b, litid ? 9 : 18, litid ? 22 : 40, th)], f = (X, Z) => max(...F.map(q => q(X, Z))), Q = k.smatt;
    /* fellingar sem hafa runnið út til hliðanna */
    for (let i = 0, n = litid ? 1 : 2 + floor(rnd(2)), a0 = rnd(6.3); i < n; i++) { const e = a0 + i * 2.2 + rnd(.6), u = cos(e) * rx * .52, v = sin(e) * rz * .52; F.push(hruga(O, x + u * cos(ry) + v * sin(ry), z - u * sin(ry) + v * cos(ry), rx * rnd(.42, .60), rz * rnd(.42, .58), h * rnd(.62, .86), rnd(3), rnd(40), a, b, litid ? 6 : 11, litid ? 14 : 26, th)); } TOLUR.net++;
    /* sama röðun í síma og tölvu þótt smáatriðin séu færri þar */ const punktur = (u, v, l) => { const X = x + u * rx * cos(ry) + v * rz * sin(ry), Z = z - u * rx * sin(ry) + v * rz * cos(ry); return [X, f(X, Z) + l, Z]; };
    /* flotlínan */
    if (rnd() < .8) { const a0 = rnd(6.3), n = litid ? 16 : 44, w = rnd(.35, .6), fl = velja([['#f0d98c', 3], ['#f6e9b8', 2], ['#f0a04c', 2], ['#fbf6e4', 1]]), L = []; for (let i = 0; i <= n; i++) { const e = i / n, a2 = a0 + e * rnd(3.4, 3.6), q = w + .26 * sin(e * 9 + s); L.push(punktur(cos(a2) * q, sin(a2) * q, .07)); } kadall(Q, L, .035, '#cfe0d4', '#2f8a72', 4); for (let i = 1; i < n; i += litid ? 2 : 3) { const p = L[floor(i)], q = L[min(n, floor(i) + 1)]; flot(Q, p[0], p[1] + .07, p[2], Math.atan2(-(q[2] - p[2]), q[0] - p[0]), .125, fl); } }
    /* þykkur ljós kaðall í lykkjum */
    if (rnd() < .75) { const u0 = rnd(-.35, .35), v0 = rnd(-.35, .35), n = litid ? 34 : 96, L = [], v = rnd(1.6, 2.6); for (let i = 0; i <= n; i++) { const e = i / n * PI * 2 * v, q = .24 + .10 * sin(e * .37 + s) + i / n * .22; L.push(punktur(u0 + cos(e) * q * (1 + .2 * sin(e * .5)), v0 + sin(e) * q, .08 + .05 * (i / n))); } kadall(Q, L, .06, '#d9cdb4', rnd() < .6 ? '#c2453c' : null, 5); }
    nytt.push([x, z, rx * 1.35, rz * 1.35, W.ground(x, z) + h * .72, ry]); sad = fr; };
  TOLUR = { kor: 0, net: 0 };
  for (const [x0, z0, x1, z1, thett, hn, ht] of REITIR) { const w = 9.2, d = 5.6, nx = max(1, floor((x1 - x0 + BIL) / (w + BIL))), nz = max(1, floor((z1 - z0 + BIL) / (d + BIL))), sw = (x1 - x0 + BIL) / nx - BIL, sd = (z1 - z0 + BIL) / nz - BIL;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x0 + (i + .5) * (sw + BIL) - BIL / 2, cz = z0 + (j + .5) * (sd + BIL) - BIL / 2; const autt = rnd() > thett; if (autt && rnd() < .35) continue; const sn = rnd(-.05, .05);
      if (autt || rnd() < .18 + hn * .72) { /* net: ein stór hrúga eða tvær minni */ const tv = sw > 7 && rnd() < .8 ? 2 : 1; for (let k = 0; k < tv; k++) { let rx = min(sw / tv / 2 * .92, rnd(2.1, 3.6)), rz = min(sd / 2 * .96, rnd(1.7, 2.7)), X = cx + (tv > 1 ? (k - .5) * sw * .52 : rnd(-1, 1)), Z = cz + rnd(-.3, .3); for (let t = 0; t < 5; t++) { if (laust(X, Z, max(rx, rz) * .95)) { netahruga(X, Z, rx, rz, rnd(.95, 1.45) * sqrt(min(rx, rz) / 1.7), sn + (rx > sd / 2 ? 0 : rnd(-.5, .5))); break; } rx *= .82; rz *= .85; X += rnd(-.8, .8); Z += rnd(-.5, .5); if (rx < 1) break; } } continue; }
      /* kör: lítil þyrping í öðrum endanum og netahrúga við hliðina á */ const hlid = rnd() < .5 ? 1 : -1, breitt = sw > 7, c = max(1, min(4 + floor(rnd(3)), floor(sw / (B + .10)))), r = max(1, min(2, floor(sd / (D + .12)))), haest = max(1, floor(rnd(ht * .5, ht))), kx = breitt ? hlid * (sw / 2 - c * (B + .10) / 2) : 0;
      if (breitt && rnd() < .85) { const rx = min(1.9, (sw - c * (B + .10)) / 2 * .8), X = cx - hlid * (sw / 2 - rx * 1.05), Z = cz + rnd(-.5, .5), rz = min(sd / 2 * .9, rnd(1.5, 2.2)); if (rx > 1 && laust(X, Z, max(rx, rz) * .95)) netahruga(X, Z, rx, rz, rnd(.85, 1.25), sn); }
      const lausar = rnd() < .22; for (let v = 0; v < r; v++) for (let u = 0; u < c; u++) { if (lausar && rnd() < .5) continue; const du = kx + (u - (c - 1) / 2) * (B + .10), dv = (v - (r - 1) / 2) * (D + .12), x = cx + du * cos(sn) + dv * sin(sn), z = cz - du * sin(sn) + dv * cos(sn); if (!laust(x, z, .8)) continue; const jadar = u === 0 || u === c - 1; staeda(x, z, sn, max(1, (lausar ? 1 + floor(rnd(2)) : haest) - (rnd() < .28 ? 1 : 0) - (jadar && rnd() < .4 ? 1 + floor(rnd(2)) : 0))); } } }
  for (const q of nytt) W.solid(...q);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color(); let tri = 0; KLASAR = [];
  for (const k of M.values()) { const g = new THREE.Group(); g.name = 'hofnin'; k.kor.forEach((L, i) => { if (!L.length) return; const o = new THREE.InstancedMesh(G[i], mKar, L.length); L.forEach(([x, y, z, a, l, b], j) => { o.setMatrixAt(j, m.compose(p.set(x, y, z), q.setFromAxisAngle(U, a), s)); o.setColorAt(j, c.set(l).multiplyScalar(b)); }); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; g.add(o); tri += L.length * G[i].attributes.position.count / 3; });
    for (const t in k.net) { g.add(loka(k.net[t], mNet[t], 'net', true)); tri += k.net[t].I.length / 3; } if (k.smatt.I.length) { g.add(loka(k.smatt, mSmatt, 'flot')); tri += k.smatt.I.length / 3; } scene.add(g); KLASAR.push({ g, x: k.x, z: k.z }); }
  TOLUR.tri = tri; TOLUR.klasar = KLASAR.length; HOFNIN.TOLUR = TOLUR; HOFNIN.FJOLDI = nytt.length; };

/* Klasar sem eru fyrir aftan myndavélina eða of langt í burtu eru ekki teiknaðir */
let gd = 0; const FJAR = [900, 600, 300, 200], SMATT = [900, 300, 120, 80], v = new THREE.Vector3(); const syna = cam => { cam.getWorldDirection(v); const p = cam.position; for (const k of KLASAR) { const x = k.x - p.x, z = k.z - p.z, d = hypot(x, z); k.g.visible = !HOFNIN.SLOKKT && (d < 62 || d < FJAR[gd] && (abs(v.y) > .7 || x * v.x + z * v.z > -46)); if (k.g.visible) for (const o of k.g.children) if (o.name) { o.visible = d < SMATT[gd] + 42; o.castShadow = d < 90; } } };
const I0 = STIL.init, G0 = STIL.gaedi, R0 = STIL.render; let cam = null; STIL.init = function* (L) { yield* I0(L); yield; smida(L.scene); cam = L.cam; }; STIL.render = t => { if (cam) syna(cam); R0(t); }; STIL.gaedi = n => { G0(n); gd = max(0, min(3, max(n, typeof UTLIT === 'object' ? UTLIT.minnst : 0))); };
return { syna, REITIR, TOLUR, get KLASAR() { return KLASAR; } };
})();
