/* Litla kringlótta kortið á leikskjánum. Sömu máluðu eyjarnar og merkin og á stóra kortinu (eyjakort.js), en miklu færra:
   sjór, land, götur og hús í skýrum litum, stór ör fyrir hetjuna og bara það sem skiptir máli núna.
   Bakgrunnurinn er teiknaður á stærri reit sem er endurnýttur þangað til hetjan nálgast brún hans, svo síminn finnur ekki fyrir því.
   teikna(c, h): c = canvas, h = { x, z, a, R (sýn í einingum), nott 0..1, tist: {x, z}, leid: [[x, z], …], merki: [{ t, x, z, brun }] } raðað eftir mikilvægi */
const LITLAKORT = {};
{
const { hypot, min, max, PI, cos, sin, round, ceil, abs } = Math;
let reitur = document.createElement('canvas'), auka = document.createElement('canvas'), smidi = null; let rx = 0, rz = 0, rh = 0, rk = 0, R = 0, hus = null;
const NET = 60; /* húsin í hólf svo ekki þurfi að fara yfir þau öll */
const flokka = () => { hus = new Map(); for (let i = 0, h = BAER.hus; i < h.length; i += 6) { const l = `${round(h[i] / 10 / NET)},${round(h[i + 1] / 10 / NET)}`; hus.has(l) ? hus.get(l).push(i) : hus.set(l, [i]); } };
/* Reiturinn: hálf hlið rh, rk = punktar á einingu. Hann er málaður í litlum skrefum á aukablað og blöðunum svo skipt, svo leikurinn hiksti ekki á hlaupum */
function* mala(px, pz, k, h) { EYJAKORT.byggja(); if (!hus) flokka(); const n = ceil(h * 2 * k), x = auka.getContext('2d', { willReadFrequently: true }); if (auka.width !== n) auka.width = auka.height = n; const x0 = px - h, z0 = pz - h, d = k; x.setTransform(k, 0, 0, k, -x0 * k, -z0 * k);
  x.fillStyle = '#62b4cf'; x.fillRect(x0, z0, h * 2, h * 2); x.lineJoin = x.lineCap = 'round'; x.imageSmoothingQuality = 'high';
  for (const e of EYJAKORT.eyjar()) { if (e.x > px + h + 40 || e.x + e.w < px - h - 40 || e.z > pz + h + 40 || e.z + e.h < pz - h - 40) continue;
    x.strokeStyle = '#a3dbe0'; x.lineWidth = 26; x.stroke(e.leid); x.save(); x.clip(e.leid); x.drawImage(e.c, e.x, e.z, e.w, e.h); x.restore(); x.strokeStyle = '#fffaf0'; x.lineWidth = 3.4; x.stroke(e.leid); }
  x.getImageData(0, 0, 1, 1); yield;
  /* Göturnar: ljósar með dökkri brún. Stígar bara þar sem lítið annað er, og mjórri */
  const G = W.ROADS.filter(g => g.some(([a, b]) => abs(a - px) < h + 60 && abs(b - pz) < h + 60)), lina = g => { x.beginPath(); for (const [a, b] of g) x.lineTo(a, b); x.stroke(); };
  for (const f of [0, 1]) for (const g of G) { if (g.w < 2) { if (f) { x.strokeStyle = '#e9d6a8'; x.lineWidth = 1.7; lina(g); } continue; } const l = g.w > 3 ? 7 : 5; x.strokeStyle = f ? '#fffdf5' : '#6f8a63'; x.lineWidth = f ? l : l + 2; lina(g); }
  x.getImageData(0, 0, 1, 1); yield;
  x.fillStyle = '#e8bd98'; x.strokeStyle = '#a3765a'; x.lineWidth = .8; const H = ceil(h / NET) + 1, u = round(px / NET), v = round(pz / NET);
  for (let i = u - H; i <= u + H; i++) { x.beginPath(); for (let j = v - H; j <= v + H; j++) for (const q of hus.get(`${i},${j}`) || []) { const b = BAER.hus, a = b[q + 4] * PI / 180, w = b[q + 2] / 20, l = b[q + 3] / 20, c = cos(a), s = sin(a), p = (m, n) => [b[q] / 10 + m * c - n * s, b[q + 1] / 10 + m * s + n * c]; x.moveTo(...p(-w, -l)); x.lineTo(...p(w, -l)); x.lineTo(...p(w, l)); x.lineTo(...p(-w, l)); x.closePath(); }
    x.fill(); x.stroke(); x.getImageData(0, 0, 1, 1); yield; }
  [reitur, auka] = [auka, reitur]; rx = px; rz = pz; rk = k; rh = h; }
const grunnur = (...q) => { smidi = null; for (const _ of mala(...q)); };
/* Lítil merki sem stóra kortið á ekki: dýr og fólk eru doppur, jurtir smáar doppur */
const doppa = (x, a, b, r, l) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = l; x.fill(); x.lineWidth = r * .34; x.strokeStyle = '#1d3b45'; x.stroke(); };
const STAERD = { verk: 11.5, tina: 8.5, land: 11.5, sleppa: 11.5, sjuk: 10, naes: 11, doppa: 5, jurt: 3.6 };
LITLAKORT.teikna = (c, h) => { const b = c.clientWidth, dp = min(3, window.devicePixelRatio || 1); if (!b) return; const n = round(b * dp); if (c.width !== n) c.width = c.height = n; const x = c.getContext('2d'), m = n / 2, e = n / 140; /* e = einn punktur á 140 punkta korti */
  R = R && abs(h.R - R) > .5 ? R + (h.R - R) * .22 : h.R; const k = m / R, vill = m / h.R, D = h.R * 1.75;
  if (!rh || abs(rk - vill) > .01 * vill && abs(R - h.R) < 1 || max(abs(h.x - rx), abs(h.z - rz)) + R > rh) grunnur(h.x, h.z, vill, max(D, R * 1.3));
  else if (smidi) { if (smidi.next().done) smidi = null; } else if (abs(R - h.R) < 1 && max(abs(h.x - rx), abs(h.z - rz)) + R > rh - R * .3) smidi = mala(h.x, h.z, vill, D);
  x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(reitur, (rx - rh - h.x) * k + m, (rz - rh - h.z) * k + m, rh * 2 * k, rh * 2 * k);
  if (h.nott > .02) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = h.nott; x.fillStyle = '#a9b8e0'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
  /* Leiðin að markinu: gul punktalína með dökkri brún */
  if (h.leid && h.leid.length > 1) { x.beginPath(); let inni = false; for (const [a, b] of h.leid) { const p = (a - h.x) * k + m, q = (b - h.z) * k + m, sest = hypot(p - m, q - m) < m * 1.5; if (sest) inni ? x.lineTo(p, q) : x.moveTo(p, q); inni = sest; } x.lineCap = 'round'; x.setLineDash([.1, 8.5 * e]); x.lineWidth = 6.4 * e; x.strokeStyle = '#1d3b45'; x.stroke(); x.lineWidth = 4.2 * e; x.strokeStyle = '#ffc62e'; x.stroke(); x.setLineDash([]); }
  if (h.tist) { let a = (h.tist.x - h.x) * k, q = (h.tist.z - h.z) * k; const d = hypot(a, q), y = m - 15 * e; if (d > y) { a *= y / d; q *= y / d; } x.beginPath(); x.arc(m + a, m + q, 17 * e, 0, 7); x.fillStyle = '#ffffff80'; x.fill(); x.lineWidth = 1.6 * e; x.strokeStyle = '#ffffff'; x.setLineDash([4 * e, 3.4 * e]); x.stroke(); x.setLineDash([]); }
  /* Áttavitinn (Gísli 29.12.): norður er alltaf upp. N er rautt og aðeins stærra */
  { const en = ENSKA.on, y = m - 9.5 * e; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const [t, a, q] of [['N', 0, -1], [en ? 'E' : 'A', 1, 0], ['S', 0, 1], [en ? 'W' : 'V', -1, 0]]) { const nor = q < 0; x.font = `800 ${(nor ? 15 : 12.5) * e}px "Grandstander", Inter, system-ui, sans-serif`; x.lineWidth = 3.6 * e; x.strokeStyle = '#fffaf0'; x.strokeText(t, m + a * y, m + q * y + .8 * e); x.fillStyle = nor ? '#d23c2a' : '#1d3b45'; x.fillText(t, m + a * y, m + q * y + .8 * e); } }
  /* Mest tvö merki á brúninni í einu, og ekkert merki ofan á öðru eða á hetjunni. Það mikilvægasta fær plássið */
  const L = []; let brunir = 0; for (const q of h.merki) { const T = q.t === 'doppa' || q.t === 'jurt' ? q.t : q.t in STAERD ? q.t : 'annad', r = (STAERD[T] || 10) * e, smatt = T === 'doppa' || T === 'jurt'; let a = (q.x - h.x) * k, w = (q.z - h.z) * k, ut = 0; const d = hypot(a, w), y = m - r * (q.t === 'naes' ? 1.6 : smatt ? 2 : 1.62) - e; if (d > y) { if (!q.brun) { if (d > m - r * .4) continue; } else { if (brunir > 1) continue; ut = 1; a *= y / d; w *= y / d; } }
    if (!smatt && !ut && q.t !== 'verk' && q.t !== 'tina' && d < r * .9) continue; /* maður stendur á staðnum */ if (L.some(o => hypot((o.a - a) * (q.t === 'naes' || o.q.t === 'naes' ? .75 : 1), o.w - w) < (o.r + r) * (smatt ? .8 : .95))) continue; brunir += ut; L.push({ q, a, w, r, smatt, ut }); }
  for (const { q, a, w, r, smatt, ut } of L.reverse()) { if (ut) { const v = Math.atan2(w, a); x.save(); x.translate(m + a, m + w); x.rotate(v); x.beginPath(); const o = smatt ? 1.9 : 1.52; x.moveTo(r * o, 0); x.lineTo(r * .82, -r * .56); x.lineTo(r * .82, r * .56); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 2.6 * e; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#1d3b45'; x.fill(); x.restore(); }
    smatt ? doppa(x, m + a, m + w, r, q.l) : EYJAKORT.merki(x, q.t === 'sleppa' ? 'pysja' : q.t, m + a, m + w, r); }
  EYJAKORT.merki(x, 'thu', m, m, 12.5 * e); };
}
