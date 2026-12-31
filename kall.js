/* Flautan: maður flautar og það sem maður hefur unnið sér inn kemur til manns (ósk Gísla 28.12.).
   Hesturinn hleypur til manns, fjórhjólið flautar á móti og ekur sjálft eftir götunni, og hundurinn kemur í stutta heimsókn (felagi.js).
   Ekkert birtist beint fyrir framan mann: það leggur af stað þaðan sem það sést ekki og fylgir leið sem er fær alla leið. */
const KALL = {}; { let G = null; const { sin, cos, PI, min, max, abs, hypot, atan2, round } = Math, R = 1.5, ferd = [];
const horn = (a, b) => (b - a + PI * 5) % (PI * 2) - PI;
const uti = () => G.me && G.mode === 'play' && !G.inni() && !G.pl.ride && !G.pl.hest && !G.pl.swim && !G.pl.climb;
const fjar = o => hypot(o.x - G.pl.p.x, o.z - G.pl.p.z);
/* Hesturinn sem maður reið síðast, annars sá fyrsti sem er vinur manns */
const hesturinn = () => { const V = G.hestar.filter(G.vinur); return V.find(h => h.i === G.me.hestN) || V[0] || null; };
/* Allt sem maður hefur unnið sér inn er alltaf í valinu, sama hvar það er statt (Gísli 28.12. 23:15) */
KALL.val = () => { if (!uti()) return []; const L = [], h = hesturinn();
  if (h) L.push(['hestur', h.nafn, 'he_' + (h.mynd ?? h.i)]); if (HUNDUR.maKalla && HUNDUR.maKalla()) L.push(['hundur', G.me.hundur.n, 'kh_' + (G.me.hundur.l || 0)]); if (!G.me.k1) L.push(['hjol', 'Fjórhjólið', 'atv']); return L; };

/* Leitar út frá manni eftir færum reitum og skilar þeim með vegalengd og næsta reit í átt til manns */
const leita = (hjol, mest) => { const P = G.pl.p, S = new Map(), k = (i, j) => (i + 500) * 1000 + j + 500, B = Array.from({ length: mest * 3 + 8 }, () => []), H = new Map(), at = (i, j) => { const q = k(i, j); if (!H.has(q)) { const x = P.x + i * R, z = P.z + j * R; H.set(q, (hjol ? G.roomy(x, z) : G.free(x, z)) ? W.terrain(x, z) : null); } return H.get(q); };
  const jx = W.terrain(P.x, P.z); if (jx < .9 || abs(P.y - W.ground(P.x, P.z, P.y + .5)) > 1.5 || P.y - jx > 1.6) return S; S.set(k(0, 0), { x: P.x, z: P.z, d: 0, fra: null, i: 0, j: 0, y: jx }); B[0].push(k(0, 0));
  for (let b = 0; b < B.length; b++) for (const q of B[b]) { const s = S.get(q); if (s.buid) continue; s.buid = 1; for (const [u, v, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]]) { const i = s.i + u, j = s.j + v, y = at(i, j); if (y === null || abs(y - s.y) > (hjol ? .8 : 1)) continue; if (l > 1 && (at(s.i + u, s.j) === null || at(s.i, s.j + v) === null)) continue;
    const x = P.x + i * R, z = P.z + j * R, d = s.d + l * R * (hjol && !G.gata(x, z) ? 2.2 : 1), m = k(i, j), o = S.get(m); if (d > mest || o && o.d <= d) continue; S.set(m, { x, z, d, fra: q, i, j, y }); const n = min(B.length - 1, round(d * 2)); B[max(b, n)].push(m); } } return S; };
/* Sést þessi staður núna? Fyrir aftan myndavélina eða í hvarfi við hús telst ekki sjást */
const sest = (x, z) => { const c = G.cam.position, dx = x - c.x, dz = z - c.z, l = hypot(dx, dz), a = abs(horn(atan2(-sin(G.view.yaw), -cos(G.view.yaw)), atan2(dx, dz))); if (a > 1.15) return false; for (let t = 3; t < l - 1; t += 1.2) { const u = c.x + dx * t / l, v = c.z + dz * t / l; if (W.near(u, v).some(s => W.inside(s, u, v, 0)) || W.terrain(u, v) > c.y + (W.terrain(x, z) + 1 - c.y) * t / l) return false; } return true; };
const leid = (S, q) => { const L = []; for (let s = q; s; s = s.fra === null ? null : S.get(s.fra)) L.push([s.x, s.z]); return L; };
const senda = (o, hjol) => { const S = leita(hjol, 62), A = [...S.values()]; let b = null, bd = 1e9;
  if (fjar(o) < 34 && G.free(o.x, o.z)) for (const s of A) { const d = hypot(s.x - o.x, s.z - o.z); if (d < 2.4 && d < bd) { bd = d; b = s; } } // hann er nálægt: kemur þaðan sem hann stendur
  let flytja = !b; if (!b) for (const s of A) { const r = hypot(s.x - G.pl.p.x, s.z - G.pl.p.z); if (s.d < 20 || r < 15) continue; const e = abs(s.d - 32) + (hjol && !G.gata(s.x, s.z) ? 40 : 0); if (e < bd && !sest(s.x, s.z)) { bd = e; b = s; } }
  if (!b) return false; const L = leid(S, b); if (flytja) { o.x = b.x; o.z = b.z; o.a = L[1] ? atan2(L[1][0] - b.x, L[1][1] - b.z) : 0; o.v = 0; } o.y = W.ground(o.x, o.z, W.terrain(o.x, o.z) + .5); ferd.push({ o, hjol, L, n: 1, t: 0, aftur: 0, fast: 0 }); return true; };
/* Komist hjólið ekki alla leið bíður það á næstu götu */
const leggja = () => { const P = G.pl.p; let b = null; for (let r = 6; r < 420 && !b; r += 3) for (let a = 0; a < 6.28; a += 4 / r) { const x = P.x + sin(a) * r, z = P.z + cos(a) * r; if (G.gata(x, z) && G.roomy(x, z) && !sest(x, z)) { b = [x, z, a]; break; } } if (!b) return false; G.parkAt(b[0], b[1], b[2] + PI); return true; };
const flaut = () => { G.tone(1150, 1900, .16, .07); setTimeout(() => G.tone(1900, 1450, .24, .07), 190); };
KALL.kalla = k => { if (!KALL.val().some(v => v[0] === k)) return; if (k === 'hundur') { HUNDUR.kalla(); return; } flaut(); const o = k === 'hestur' ? hesturinn() : G.atv; for (let i = ferd.length; i--;) if (ferd[i].o === o) ferd.splice(i, 1); if (fjar(o) < 4 && abs(o.y - G.pl.p.y) < 1.5 && G.free(o.x, o.z)) { setTimeout(k === 'hestur' ? () => G.hnegg(.045) : G.bilflauta, 600); return; }
  if (k === 'hestur') { const h = hesturinn(); if (senda(h, false)) { setTimeout(() => G.hnegg(.045), 700); G.me.hestN = h.i; } else G.toast(`${h.nafn} kemst ekki hingað.`); }
  if (k === 'hjol') { setTimeout(G.bilflauta, 800); if (!senda(G.atv, true)) G.toast(leggja() ? 'Fjórhjólið bíður á næstu götu.' : (G.saekja(), 'Fjórhjólið er komið.')); } };
KALL.fer = o => ferd.some(f => f.o === o); KALL.haetta = () => { ferd.length = 0; };
/* Hver ferð: fylgir leiðinni, hægir á sér við endann og stoppar hjá manni. Færi maður sig er leitað aftur, mest þrisvar */
KALL.upd = dt => { if (!G || !G.me) return; for (let i = ferd.length; i--;) { const f = ferd[i], o = f.o, P = G.pl.p; f.t += dt; if (G.pl.hest === o || G.pl.ride && f.hjol) { ferd.splice(i, 1); continue; }
  const d = hypot(P.x - o.x, P.z - o.z), stopp = f.hjol ? 3 : 2.3, buinn = d < stopp && abs(P.y - o.y) < 2 || f.n >= f.L.length || f.fast > 2.5 || f.t > 40;
  if (buinn) { o.v = max(0, o.v - 26 * dt); if (o.v > .05 && d > 1.6) stiga(o, dt, f); else { o.v = 0; ferd.splice(i, 1); if (d > 7 && f.aftur < 3 && uti() && f.t < 40) { const n = ferd.length; if (senda(o, f.hjol) && ferd.length > n) { ferd[n].aftur = f.aftur + 1; ferd[n].t = f.t; } } else if (!f.hjol) { o.t = 30; o.go = null; o.eta = false; } } continue; }
  while (f.n < f.L.length - 1 && hypot(f.L[f.n][0] - o.x, f.L[f.n][1] - o.z) < 1.9) f.n++; if (f.n === f.L.length - 1 && hypot(f.L[f.n][0] - o.x, f.L[f.n][1] - o.z) < 1.4) f.n++; const q = f.L[min(f.n, f.L.length - 1)], da = horn(o.a, atan2(q[0] - o.x, q[1] - o.z)); o.a += max(-1, min(1, da * 3)) * dt * (f.hjol ? 3.4 : 4); if (f.hjol) o.steer = max(-1, min(1, da * 2));
  const mal = (f.hjol ? 8.5 : 10) * max(.12, cos(min(1.45, abs(da)))) * min(1, .3 + d / 11); o.v += max(-22 * dt, min(9 * dt, mal - o.v)); const x = o.x, z = o.z; stiga(o, dt, f); f.fast = hypot(o.x - x, o.z - z) < o.v * dt * .2 ? f.fast + dt : 0;
  if (!f.hjol) { const n = Math.floor(o.fasi * 4); if (n !== o.takt) { o.takt = n; if (d < 30) G.tone(150 + n % 2 * 40, 70, .045, .03 * (1 - d / 34), 'triangle'); } } } };
const stiga = (o, dt, f) => { const x = o.x + sin(o.a) * o.v * dt, z = o.z + cos(o.a) * o.v * dt; if (G.free(x, z)) { o.x = x; o.z = z; } else { const q = f.L[min(f.n, f.L.length - 1)], l = hypot(q[0] - o.x, q[1] - o.z) || 1; o.x += (q[0] - o.x) / l * min(l, 3 * dt); o.z += (q[1] - o.z) / l * min(l, 3 * dt); } o.y = W.ground(o.x, o.z, o.y + .8); if (f.hjol) o.spin += o.v * dt / .47; else o.near = true; };

/* Takkinn: eitt val kemur strax, annars opnast lítil röð með myndum */
let rod = null; const loka = () => { if (rod) { rod.remove(); rod = null; } }; KALL.loka = loka;
KALL.takki = () => { const V = KALL.val(); if (rod) { loka(); return; } if (!V.length) return; if (V.length === 1) { KALL.kalla(V[0][0]); return; }
  rod = G.el('div'); rod.id = 's_kall'; for (const [k, n, m] of V) { const b = G.el('button'), i = G.el('img'); i.src = G.ICON[m]; i.alt = ''; b.append(i, G.el('span', '', n)); b.onclick = () => { loka(); KALL.kalla(k); }; rod.append(b); } document.querySelector('#s_safn').after(rod); };
addEventListener('pointerdown', e => { if (rod && !rod.contains(e.target) && !e.target.closest('#s_flauta')) loka(); }, true);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.repeat) return; if (e.code === 'KeyQ' && G) KALL.takki(); else if (rod && /^Digit[1-3]$/.test(e.code)) { const b = rod.children[+e.code[5] - 1]; if (b) b.click(); } });
KALL.init = g => { G = g; }; KALL.sest = sest; KALL.profa = { ferd, leita, sest, senda, uti }; }
