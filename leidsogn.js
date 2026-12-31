/* Leiðsögnin (ósk Gísla 31.12. kl. 11:04): örin fylgir götunum í stað þess að benda beint yfir höfnina, og sama leið er punktalína á litla kortinu.
   Eyjan er reitanet, einn reitur 5 einingar: gata kostar minnst, gras meira, hús, sjór og hamrar eru lokuð. Fjarlægðin að markinu er reiknuð út frá markinu sjálfu,
   svo leiðin er rétt hvaðan sem maður kemur. Allt er unnið í smáskömmtum svo síminn hiksti ekki. Finnist engin leið bendir örin beint eins og áður */
const LEIDSOGN = {};
{
const { min, max, round, floor, abs, hypot, ceil, PI } = Math, C = 5, X0 = -1060, Z0 = -820, N = 420, M = 602, ALLT = N * M, LOK = 0;
let G = null, kostn = null, haed = null, verk = null, tilb = false, mark = null, D = null, leid = [], punktur = null, hvilt = 0, reikn = null, reiknT = null;
const ix = x => floor((x - X0) / C), iz = z => floor((z - Z0) / C), mx = i => X0 + (i % N + .5) * C, mz = i => Z0 + (floor(i / N) + .5) * C, reitur = (x, z) => { const a = ix(x), b = iz(z); return a < 1 || b < 1 || a > N - 2 || b > M - 2 ? -1 : b * N + a; };
/* Það sem stendur í vegi: hús, bílar, kör. Lágir pallar eru ekki fyrirstaða */
const fyrir = (x, z, y, m) => W.near(x, z).some(s => s.top > y + .7 && W.inside(s, x, z, m)), HORN = [[1.7, 1.7], [-1.7, 1.7], [1.7, -1.7], [-1.7, -1.7]];
/* Netið: einu sinni, í bútum */
function* smida() { kostn = new Uint8Array(ALLT); haed = new Float32Array(ALLT);
  for (let i = 0; i < ALLT; i++) { const x = mx(i), z = mz(i), y = haed[i] = W.terrain(x, z); if (y > 1 && !fyrir(x, z, y, .9)) kostn[i] = 26 + 12 * HORN.reduce((a, [u, v]) => a + (fyrir(x + u, z + v, y, .6) ? 1 : 0), 0); if (i % 60 === 0) yield; }
  /* Göturnar eru alltaf færar, líka á milli húsa. Stígar kosta aðeins meira */
  for (const g of W.ROADS) { const k = g.w < 2 ? 13 : 10; for (let q = 0; q < g.length - 1; q++) { const [a, b] = g[q], [c, d] = g[q + 1], l = hypot(c - a, d - b), n = ceil(l / 2) || 1; for (let t = 0; t <= n; t++) { const i = reitur(a + (c - a) * t / n, b + (d - b) * t / n); if (i >= 0 && haed[i] > .4) { const f = fyrir(mx(i), mz(i), haed[i], .5) ? 50 : k; kostn[i] = kostn[i] ? min(kostn[i], f) : f; } } } yield; }
  tilb = true; }
const GRANNAR = [[1, 10], [-1, 10], [N, 10], [-N, 10], [N + 1, 14], [N - 1, 14], [-N + 1, 14], [-N - 1, 14]];
/* Kostnaður á milli tveggja reita, 0 = ekki fært */
const skref = (a, d, l) => { const b = a + d; if (!kostn[b]) return LOK; const ut = d % N, h = abs(haed[a] - haed[b]) / (C * l / 10); if (l === 14) { const r = ((d + N * 3 + 1) % N) - 1; if (!kostn[a + r] && !kostn[b - r]) return LOK; } if (kostn[b] > 13 || kostn[a] > 13) { if (h > 1.05) return LOK; } return round((kostn[a] + kostn[b]) / 2 * l / 10 * (1 + (h > .35 ? (h - .35) * 6 : 0))); };
/* Fjarlægð allra reita frá markinu: fötur í stað raðaðs lista, svo það tekur örskot */
function* fylla(m) { const F = new Int32Array(ALLT).fill(-1), S = Array.from({ length: 256 }, () => []); const s = naest(m.x, m.z); if (s < 0) { D = F; reiknT = m; return; } F[s] = 0; S[0].push(s); let k = 0, tomt = 0, n = 0; const buid = new Uint8Array(ALLT);
  while (tomt < 256) { const f = S[k & 255]; if (!f.length) { k++; tomt++; continue; } tomt = 0; const a = f.pop(); if (buid[a] || F[a] !== k) continue; buid[a] = 1; for (const [d, l] of GRANNAR) { const c = skref(a, d, l); if (!c) continue; const v = k + min(250, c), b = a + d; if (F[b] < 0 || v < F[b]) { F[b] = v; S[v & 255].push(b); } } if (++n % 60 === 0) yield; }
  D = F; reiknT = m; }
/* Næsti færi reitur, því maður getur staðið á bryggju, í dyrum eða á syndi */
const naest = (x, z, sia) => { const a = ix(x), b = iz(z); let best = -1, bd = 1e9; for (let r = 0; r < 14 && best < 0; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (max(abs(i), abs(j)) !== r) continue; const u = a + i, v = b + j; if (u < 1 || v < 1 || u > N - 2 || v > M - 2) continue; const q = v * N + u; if (!kostn[q] || sia && sia[q] < 0) continue; const d = hypot(mx(q) - x, mz(q) - z); if (d < bd) { bd = d; best = q; } } return best; };
/* Er bein lína fær? */
const greid = (x0, z0, x1, z1) => { const l = hypot(x1 - x0, z1 - z0), n = ceil(l / 1.6); let y = W.terrain(x0, z0); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, h = W.terrain(x, z); if (h <= .9 || abs(h - y) > 1.05 * l / n + .25 || fyrir(x, z, h, .85)) return false; y = h; } return true; };
const leggja = P => { leid = []; punktur = null; const s = naest(P.x, P.z, D); if (s < 0) return; const Q = [[P.x, P.z]]; let a = s; for (let i = 0; i < 1600 && D[a] > 0; i++) { Q.push([mx(a), mz(a)]); let b = -1, v = D[a]; for (const [d, l] of GRANNAR) { const c = D[a + d]; if (c >= 0 && c < v && skref(a, d, l)) { v = c; b = a + d; } } if (b < 0) break; a = b; } Q.push([mark.x, mark.z]);
  /* Mýkja: hver punktur færist að meðaltali nágranna sinna */
  for (let u = 0; u < 3; u++) for (let i = 1; i < Q.length - 1; i++) Q[i] = [(Q[i - 1][0] + Q[i][0] * 2 + Q[i + 1][0]) / 4, (Q[i - 1][1] + Q[i][1] * 2 + Q[i + 1][1]) / 4];
  leid = Q; let j = 0, l = 0; for (let i = 1; i < Q.length; i++) { l += hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (l > 26) break; if (greid(P.x, P.z, Q[i][0], Q[i][1])) j = i; }
  /* Eitthvað fyrir: krækja fyrir það þeim megin sem styttra er */
  if (!j) { let bd = 1e9; for (let i = 0; i < 16; i++) for (const r of [4, 7, 10]) { const x = P.x + Math.sin(i * PI / 8) * r, z = P.z + Math.cos(i * PI / 8) * r, q = reitur(x, z); if (q < 0 || D[q] < 0) continue; const d = D[q] + r * 3; if (d < bd && greid(P.x, P.z, x, z)) { bd = d; punktur = { x, z }; } } if (punktur) return; j = min(2, Q.length - 1); } punktur = { x: Q[j][0], z: Q[j][1] }; };
/* Kallað í hverjum ramma. m = markið {x, z} eða null. Skilar punktinum sem örin á að benda á */
LEIDSOGN.upd = (m, P, dt, ms = 2.2) => { const t = performance.now(); if (!tilb) { verk ||= smida(); while (performance.now() - t < ms) if (verk.next().done) break; return m; }
  if (!m) { mark = null; reikn = null; leid = []; punktur = null; return null; }
  if (!mark || hypot(mark.x - m.x, mark.z - m.z) > 4) { mark = { x: m.x, z: m.z }; reikn = fylla(mark); leid = []; punktur = null; hvilt = 0; }
  if (reikn) { while (performance.now() - t < ms) if (reikn.next().done) { reikn = null; break; } }
  if (reiknT !== mark) return reikn && hypot(m.x - P.x, m.z - P.z) > 40 ? null : m; if ((hvilt -= dt) <= 0) { hvilt = .3; if (hypot(m.x - P.x, m.z - P.z) < 60 && greid(P.x, P.z, m.x, m.z)) { leid = [[P.x, P.z], [m.x, m.z]]; punktur = m; } else leggja(P); } return punktur || m; };
LEIDSOGN.leid = () => leid; LEIDSOGN.tilbuid = () => tilb; LEIDSOGN.lengd = () => { let l = 0; for (let i = 1; i < leid.length; i++) l += hypot(leid[i][0] - leid[i - 1][0], leid[i][1] - leid[i - 1][1]); return l; };
LEIDSOGN.greid = greid;
}
