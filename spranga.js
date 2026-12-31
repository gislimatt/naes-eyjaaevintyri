/* Sprangan: kletturinn, syllurnar, kaðallinn og stökkmyndbandið. game.js segir hver má spranga og sýnir takkana.
   Nöfnin á syllunum og stökkin (snúningur, hringur, kollhnís) byggja á því hvernig sprangað er í Eyjum. */
const SPRANG = {};
{
const { sin, cos, abs, min, max, hypot, atan2, sqrt, PI } = Math, { clamp, lerp, ss, vnoise, terrain, cyl, box, mesh } = W, T3 = THREE, V3 = T3.Vector3;
const ball = (r, n = 12) => new T3.SphereGeometry(r, n, Math.round(n * .7));

/* Staðurinn, mótaður eftir því hvernig Sprangan er í laginu: slétt hella til vinstri, hár tindur til hægri, skúti undir slútandi bergi og stallar neðst.
   Klettaveggurinn snýr í austur. Í reikningunum er x út frá veggnum, y upp frá jörð og z eftir veggnum (mínus er til hægri þegar horft er á hann). */
const OX = -261, OZ = -156, HALF = 30, FOOT = W.SPRANGPAD;
SPRANG.at = { x: OX + 9, z: OZ - 1 };
const hump = (v, c, r) => { const t = clamp(1 - ((v - c) / r) ** 2); return t * t; };
const wall = (y, z) => { const slab = .3 * (z - 3) - .13 * y - 15 * ss(21, HALF, z);
  const tind = 2.4 + 2.3 * (1 - ss(2.6, 6.4, y)) * hump(z, -8, 6.5) + .9 * (1 - ss(0, 4, y)) * hump(z, .5, 3) - 2.1 * hump(y, 8.2, 3.6) * hump(z, -5, 6) + 1.7 * ss(9.5, 17, y) * hump(z, -2, 12) - .5 * max(0, y - 20) - 15 * ss(-13, -HALF, z);
  return lerp(tind, slab, ss(1.9, 3.7, z)) - 1.3 * hump(z, 2.9, 1.3); };
const RIDGE = [[-30, 1], [-27, 8], [-22, 12.5], [-17, 16.5], [-12.8, 19.6], [-9.4, 24.6], [-8.6, 25.6], [-7.2, 23], [-5.6, 26.4], [-4.8, 27.2], [-3.4, 24.2], [-1.6, 22.8], [.6, 21.4], [2.2, 18.6], [3.3, 12.4], [6, 12], [11, 10.6], [17, 8.6], [23, 5.8], [27, 3], [30, 1]];
const roof = z => { let i = 0; while (i < RIDGE.length - 2 && z > RIDGE[i + 1][0]) i++; const [a, h] = RIDGE[i], [b, k] = RIDGE[i + 1]; return lerp(h, k, clamp((z - a) / (b - a))) + vnoise(z * .9, 2) * (z < 2 ? .55 : .25); };

/* [nafn, þolfall, hæð, z, kraftur sem þarf, stökkin í röð] */
SPRANG.SYLLUR = [
  ['Barnasteinn', 'Barnastein', 1.5, -2.8, 1, ['flug'], 'Barnasteini'],
  ['Almenningur', 'Almenning', 3.1, -6.6, 2, ['flug', 'snuningur'], 'Almenningi'],
  ['Stígvél', 'Stígvél', 5.8, -9.6, 3, ['flug', 'snuningur', 'hringur'], 'Stígvéli'],
  ['Gras', 'Gras', 8.8, -11.6, 5, ['flug', 'hringur', 'snuningur', 'kollhnis'], 'Grasi'],
  ['Efsta tó', 'Efstu tó', 12, -9, 8, ['flug', 'hringur', 'kollhnis', 'snuningur', 'tvofaldur']]];
/* Leynisyllan: opnast bara með gyllta sprangbandinu frá Sögu */
const LEYNI = ['Leynisyllan', 'Leynisylluna', 15.4, -14, 0, ['flug', 'snuningur', 'hringur', 'kollhnis', 'tvofaldur'], 'Leynisyllunni'];
const S = SPRANG.ALLAR = [...SPRANG.SYLLUR, LEYNI];
SPRANG.STOKK = { flug: 'Flug!', snuningur: 'Snúningur!', hringur: 'Hringur í loftinu!', kollhnis: 'Kollhnís!', tvofaldur: 'Tvöfaldur kollhnís!' };

/* ---------- Kletturinn ---------- */
const ROCK = []; const buildWall = scene => { const nu = 150, wallRows = 54, nv = wallRows + 10, P = [], K = [], I = [], c = new T3.Color(), a = new T3.Color();
  const tones = ['#857d70', '#948a7a', '#6f685e', '#9f9481', '#7a7267'];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const z = -HALF + i / nu * HALF * 2, h = roof(z); let x, y; const slab = ss(2.4, 3.8, z);
    if (j <= wallRows) { y = -1 + j / wallRows * (h + 1); const f = clamp((h - y) / 1.5, .25) * clamp(y / 1.2, .3, 1);
      const block = vnoise(z * .75 + 11, y * .42), crack = max(0, .16 - abs(vnoise(z * .5 + y * .22, y * .16 + 30))) * 5, bump = vnoise(z * 1.5, y * 1.3);
      x = wall(y, z) + ((block * .7 + (Math.round(block * 3) / 3) * .45 - crack * .75 + bump * .18) * (1 - slab) + (vnoise(z * .3, y * .3) * .3 + bump * .1 - crack * .15) * slab) * f - .15;
      c.set(tones[Math.floor(abs(block * 4 + y * .13 + vnoise(z * .2, y * .2) * 2)) % 5]); if (slab > .5) c.lerp(a.set('#8a8172'), .6); c.multiplyScalar(1 - crack * .5 * (1 - slab * .5));
      const skuti = hump(y, 8.2, 3.4) * hump(z, -5, 5.6); c.lerp(a.set('#54463d'), skuti * .75);
      if (slab > .5 && vnoise(z * 3.1, y * 3.3) > .68) c.lerp(a.set('#cfc9ba'), .5); // ljósir steinar í hellunni
      if (y > 12 && z < 2 && abs(vnoise(z * .35 + 7, y * .14) + (y - 17) * .05) < .09) c.lerp(a.set('#dccfae'), .7); // ljós æð í tindinum
      if (z < -13 && y > 3 && vnoise(z * 1.4, y * 1.9) > .42) c.lerp(a.set('#e9e6dc'), .6); // fuglar sitja hér
      if (hump(z, 2.9, 1.1) > .3 && vnoise(z * 1.5, y * .8) > .12 || h - y < .4 + vnoise(z * .7, 3) * .6 && (z > 2 || z < -12) || y > 6 && z < 2 && vnoise(z * .45 + 20, y * .6) > .62) c.lerp(a.set('#4d6e30'), .85);
      c.offsetHSL(0, 0, bump * .03); }
    else { const t = (j - wallRows) / 10, bx = -17, by = terrain(OX + bx, OZ + z) - FOOT - .6, top = wall(h, z); x = lerp(top, bx, t ** 1.4); y = lerp(h, by, h > by ? 1 - (1 - t) ** 3 : ss(0, 1, t)) + vnoise(z * .5, x * .5) * .4 * sin(t * PI); c.set(h > 14 && t < .55 ? tones[(i + j) % 5] : vnoise(z * .3 + 9, x * .3) > .1 ? '#41602a' : '#4b6b2e'); }
    P.push(OX + x, FOOT + y, OZ + z); K.push(c.r, c.g, c.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, n = nu + 1; I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  const o = new T3.Mesh(g, mesh([[box(1, 1, 1), '#fff']]).material); o.castShadow = o.receiveShadow = true; scene.add(o); ROCK.push(o); };
const buildLedges = scene => { const L = [], put = (g, col, x, y, z, ...r) => L.push([g, col, OX + x, FOOT + y, OZ + z, ...r]), lump = (x, y, z, sx, sy, sz, col, ry = 0, n = 2, flat = .62) => { const g = new T3.IcosahedronGeometry(1, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .2 * vnoise(p.getX(i) * 1.7 + z, p.getY(i) * 1.7 + p.getZ(i) * 2.3 + y); p.setXYZ(i, p.getX(i) * k, min(p.getY(i) * k, flat), p.getZ(i) * k); } g.computeVertexNormals(); put(g, col, x, y, z, 0, ry, 0, sx, sy, sz); };
  const [B, A, St, G, E, Le] = S.map(s => [wall(s[2], s[3]), s[2], s[3]]), g1 = '#8f8677', g2 = '#787064', g3 = '#9b917f';
  lump(B[0] + .3, .3, B[2], 1.9, 1.95, 1.7, g3, .4); lump(B[0] + 1, 0, B[2] + 2.6, .9, .8, 1, g2, 1); lump(B[0] + .6, 0, B[2] + 4, 1.2, 1.3, 1, g1, 2); // Barnasteinn: stóri steinninn við fótinn
  lump(A[0] - .4, A[1] - 1, A[2] - .3, 1.8, 1.6, 3.4, g1); lump(A[0] - .4, A[1] - 2.5, A[2] - .8, 1.9, 1.8, 3.9, g2, 0, 2, 1); // Almenningur: breið klettasylla í um þriggja metra hæð
  lump(St[0] - .3, St[1] - .93, St[2], 1.5, 1.5, 1.9, g3, .2); lump(St[0] - .3, St[1] - 2.2, St[2] - .5, 1.5, 1.9, 1.6, g2, 0, 2, 1);
  for (const [q, w] of [[G, 1.9], [E, 1.6], [Le, 1.7]]) { lump(q[0] - .3, q[1] - .8, q[2], 1.4, 1.15, w, g1); lump(q[0] - .1, q[1] - .3, q[2], 1.2, .5, w * .92, '#41602a'); for (let i = 0; i < 16; i++) { const z = q[2] + (i / 15 - .5) * w * 1.7, x = q[0] + .3 + (i % 4) * .2; put(new T3.ConeGeometry(.06, .42 + (i % 3) * .12, 4), i % 3 ? '#5c7c38' : '#3a5a25', x, q[1] + .1, z, .15 * (i % 3 - 1), 0, -.2); } }
  for (let i = 0; i < 9; i++) { const z = 5 + i * 2.3 + vnoise(i * 3, 1), s = .25 + abs(vnoise(i * 7, 4)) * .4; if (i % 3) lump(wall(0, z) + .7, .02, z, s * 1.2, s, s, i % 2 ? g2 : g3, i, 1); }
  for (const [x, y, z, k] of [[wall(4, 1) + .2, 4.2, 1.2, 1.3], [wall(2, 1) + .4, 2, .8, 1.6], [wall(1, -14) + .2, .5, -14.5, 1.3]]) lump(x, y, z, k, k * .9, k * .9, g1, z, 2, 1); // ávalir steinar í horninu
  /* Sóleyjar og gras við fótinn */
  for (let i = 0; i < 90; i++) { const z = 4 + (i * 7.31) % 22, x = wall(0, z) + .7 + (i * 3.7) % 1.9; put(new T3.ConeGeometry(.07, .7, 4), i % 2 ? '#4d6e30' : '#3a5a25', x, .3, z, .2 * (i % 3 - 1), 0, .15); if (i % 3) put(ball(.1, 6), '#ffd22e', x + .05, .66 + (i % 4) * .05, z + .04); }
  put(cyl(.09, .11, 1.4, 8), '#4b5058', ANCHOR.x - .6, ANCHOR.y + .1, ANCHOR.z, 0, 0, .9); put(new T3.TorusGeometry(.17, .05, 6, 14), '#6b727b', ANCHOR.x - .1, ANCHOR.y - .1, ANCHOR.z);
  { const z = -14, x = wall(12, z) + .7; put(cyl(.04, .04, 6, 5), '#5f8f7a', x, 9, z, 0, 0, .04); } // stutta reipið lengst til hægri
  /* Mölin fyrir framan */
  { const n = 40, V = [0, 0, 0], F = []; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, k = 1 + .16 * vnoise(cos(a) * 1.6 + 5, sin(a) * 1.6); V.push(cos(a) * 6.6 * k, 0, sin(a) * 11 * k); if (i) F.push(0, i + 1, i); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(V, 3)); g.setIndex(F); g.computeVertexNormals(); put(g, '#9a9791', 8.6, .07, -2.5); for (let i = 0; i < 120; i++) { const a = i * 2.4, q = sqrt(i / 120) * .95; put(new T3.IcosahedronGeometry(.07 + (i % 4) * .025, 0), i % 3 ? '#84817b' : '#b5b2aa', 8.6 + cos(a) * 6 * q, .08, -2.5 + sin(a) * 10 * q); } }
  /* Bláa skiltið: okkar eigin teikning */
  for (const s of [-1, 1]) put(cyl(.09, .09, 2.7, 8), '#a9b0b3', 13.4, 1.35, -10.5 + s * 1.62); put(box(.1, 1.75, 3.1), '#7fa9bd', 13.38, 1.75, -10.5);
  { const o = mesh(L); scene.add(o); ROCK.push(o); } const cv = document.createElement('canvas'), q = cv.getContext('2d'); cv.width = 512; cv.height = 290; q.fillStyle = '#8fc0d6'; q.fillRect(0, 0, 512, 290); q.fillStyle = '#1f4e63'; q.font = '800 64px "Grandstander",sans-serif'; q.fillText('Sprangan', 28, 76); q.globalAlpha = .55; for (let i = 0; i < 7; i++) for (const x of [28, 200]) q.fillRect(x, 112 + i * 21, 150 - (i * 37 + x) % 48, 7); q.globalAlpha = 1; q.strokeStyle = '#e2582f'; q.lineWidth = 9; q.strokeRect(392, 104, 92, 120); q.strokeStyle = '#1f4e63'; q.lineCap = 'round'; q.beginPath(); q.moveTo(470, 116); q.lineTo(436, 160); q.lineTo(428, 192); q.lineTo(410, 204); q.moveTo(428, 192); q.lineTo(440, 212); q.stroke(); q.fillStyle = '#1f4e63'; q.beginPath(); q.arc(424, 150, 9, 0, 7); q.fill();
  const tx = new T3.CanvasTexture(cv), b = new T3.Mesh(new T3.PlaneGeometry(3, 1.68), new T3.MeshLambertMaterial({ map: tx })); b.rotation.y = PI / 2; b.position.set(OX + 13.45, FOOT + 1.75, OZ - 10.5); scene.add(b); W.solid(OX + 13.4, OZ - 10.5, .3, 3.4, FOOT + 2.7); };
const ANCHOR = new V3(wall(19, -1) + .7, 19.6, -1);

/* ---------- Kaðallinn ---------- */
let rope, rope2, tail, knot; const UP = new V3(0, 1, 0), tv = new V3(), tq = new T3.Quaternion();
const span = (o, a, b) => { tv.subVectors(b, a); const l = tv.length(); o.position.copy(a).addScaledVector(tv, .5); o.quaternion.setFromUnitVectors(UP, tv.multiplyScalar(1 / max(l, .01))); o.scale.set(1, l, 1); };
const world = (v, o = new V3()) => o.set(OX + v.x, FOOT + v.y, OZ + v.z), aW = world(ANCHOR);
const hang = t => { const e = new V3(ANCHOR.x + .5 + sin(t * .7) * .25, 1.1, ANCHOR.z + sin(t * .9) * .5); world(e, e); span(rope, aW, e); tail.visible = rope2.visible = false; knot.position.copy(e); };
SPRANG.init = scene => { buildWall(scene); buildLedges(scene);
  for (let z = -HALF + 1; z < HALF; z += 2) { const x = max(wall(1, z), wall(3, z)) - .1, back = -17; W.solid(OX + (x + back) / 2, OZ + z, x - back, 2, FOOT + roof(z)); }
  const m = new T3.MeshLambertMaterial({ color: '#e0cfa2' }), g = new T3.CylinderGeometry(.055, .055, 1, 6); rope = new T3.Mesh(g, m); rope2 = new T3.Mesh(g, m); rope2.visible = false; tail = new T3.Mesh(g, m); knot = new T3.Mesh(ball(.13, 10), m); rope.castShadow = true; for (const o of [rope, rope2, tail, knot]) { o.frustumCulled = false; scene.add(o); } hang(0); };

/* ---------- Leiðin: hvar hendurnar eru á hverju augnabliki. Endurtekningin notar sömu tölur. ---------- */
const LEN = { flug: 2.3, snuningur: 2.6, hringur: 3.7, kollhnis: 3, tvofaldur: 3.8 }, LAND = 2.1, HAND = 1.42;
const OUT = [4, 5.5, 6.6, 7.2, 6.4, 7.6], LEFT = [5, 7.4, 8.2, 7.2, 5, 5];
const onWall = (h, z) => new V3(wall(h, z) + .85, h + HAND, z);
const plan = (i, hits, cut) => { const [, , h, z0, , T0] = S[i], T = cut ? T0.slice(0, cut) : T0, segs = []; let t = 0; T.forEach((k, n) => { const kind = hits[n] ? k : 'flug', d = LEN[kind]; segs.push({ kind, hit: !!hits[n], t0: t, d, side: n % 2 ? -1 : 1, last: n === T.length - 1 }); t += d; }); return baka({ mj: true, film: !!st.mj, h, z0, zl: LEFT[i], segs, i, land: t, end: t + LAND }); };
/* Hæðin fylgir kaðlinum: hann er alltaf jafn langur meðan sveiflast er */
const touch = (p, z, arc) => { let x = wall(p.h, z) + .85; for (let i = 0; i < 3; i++) x = lerp(x, wall(arc(x, z) - HAND * .6, z) + .85, .8); return new V3(x, arc(x, z), z); };
const hraAt = (p, t, out) => { const start = onWall(p.h, p.z0), r = ANCHOR.distanceTo(start), arc = (x, z) => ANCHOR.y - sqrt(max(4, r * r - (x - ANCHOR.x) ** 2 - (z - ANCHOR.z) ** 2));
  if (t >= p.land) { const u = clamp((t - p.land) / 1.5), e = p.segs[p.segs.length - 1], z = e.side > 0 ? p.zl : p.z0, s = touch(p, z, arc), g = new V3(9.5, HAND, -1 + z * .1); out.set(lerp(s.x, g.x, sin(u * PI / 2)), 0, lerp(s.z, g.z, ss(0, 1, u))); out.y = lerp(arc(s.x, s.z), HAND, u * u * (2.2 - 1.2 * u)); out.y = max(HAND, min(out.y, lerp(arc(out.x, out.z), HAND, ss(.5, 1, u)))); return out; }
  const s = p.segs.find(q => t < q.t0 + q.d) || p.segs[p.segs.length - 1], u = clamp((t - s.t0) / s.d), laps = s.kind === 'hringur' && !p.mj ? 3 : 1, hr = s.kind === 'hringur' && p.mj ? ss(.16, .84, u) * PI * 2 : 0, a = s.side > 0 ? p.z0 : p.zl, b = s.side > 0 ? p.zl : p.z0, z = (a + b) / 2 + (a - b) / 2 * cos(PI * u * laps) + s.side * 2.6 * sin(hr), e = sin(PI * u);
  const far = OUT[p.i] * (s.kind === 'tvofaldur' ? 1.12 : s.t0 && !s.hit ? .68 : 1), x0 = lerp(touch(p, a, arc).x, touch(p, b, arc).x, (1 - cos(PI * u * laps)) / 2); let x = laps > 1 ? x0 + far * (.62 * (1 - (1 - e) ** 2) + .38 * sin(PI * u * laps) * e) : x0 + far * e ** (p.mj ? 1.9 : 1.15) - 1.3 * (1 - cos(hr)) * .5; const y = arc(x, z); x = max(x, wall(y - HAND * .5, z) + .85); return out.set(x, y, z); };

/* Yfirborð klettsins (steinar og syllur með) í töflu: x lengst út í hverjum reit. Leiðinni er ýtt út þar sem persónan eða bandið færu annars í bergið, og ýtingin er mýkt. */
const RD = .2, RY = 145, RZ = 260, RZ0 = -26; let berg = null;
const bergid = () => { if (berg) return berg; berg = new Float32Array(RY * RZ).fill(-99); const a = new V3(), b = new V3(), c = new V3();
  for (const o of ROCK) { const p = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : p.count; o.updateMatrixWorld(); for (let i = 0; i < n; i += 3) { [a, b, c].forEach((v, q) => v.fromBufferAttribute(p, I ? I.getX(i + q) : i + q).applyMatrix4(o.matrixWorld)); for (const v of [a, b, c]) { v.x -= OX; v.y = (v.y - FOOT) / RD; v.z = (v.z - OZ - RZ0) / RD; } if (max(a.y, b.y, c.y) < 2.2 || min(a.x, b.x, c.x) > 7) continue; // mölin og skiltið telja ekki
      const d = (b.y - c.y) * (a.z - c.z) + (c.z - b.z) * (a.y - c.y), y0 = max(0, Math.floor(min(a.y, b.y, c.y))), y1 = min(RY - 1, Math.ceil(max(a.y, b.y, c.y))), z0 = max(0, Math.floor(min(a.z, b.z, c.z))), z1 = min(RZ - 1, Math.ceil(max(a.z, b.z, c.z)));
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { let u = 0, v = 0; if (abs(d) > 1e-6) { u = ((b.y - c.y) * (z - c.z) + (c.z - b.z) * (y - c.y)) / d; v = ((c.y - a.y) * (z - c.z) + (a.z - c.z) * (y - c.y)) / d; if (u < -.6 || v < -.6 || u + v > 1.6) continue; } const x = clamp(u * a.x + v * b.x + (1 - u - v) * c.x, min(a.x, b.x, c.x), max(a.x, b.x, c.x)), k = y * RZ + z; if (x > berg[k]) berg[k] = x; } } }
  return berg; };
const bx = (y, z) => bergid()[clamp(Math.round(y / RD), 0, RY - 1) * RZ + clamp(Math.round((z - RZ0) / RD), 0, RZ - 1)];
SPRANG.berg = bx;
const thorf = (x, y, z) => { let m = -99; for (let d = -1.5; d <= .15; d += .2) for (const [s, r] of [[-.4, .45], [-.2, .62], [0, .66], [.2, .62], [.4, .45]]) { const q = y + d < .3 ? -99 : bx(y + d, z + s) + r; if (q > m) m = q; } // búkurinn
  for (let f = .45; f < .97; f += .06) { const q = ANCHOR.x + (bx(ANCHOR.y + (y - ANCHOR.y) * f, ANCHOR.z + (z - ANCHOR.z) * f) + .12 - ANCHOR.x) / f; if (q > m) m = q; } return m; }; // bandið
const BT = 60, tp = new V3(), baka = p => { const n = Math.ceil((p.land + 1.6) * BT), X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), r = ANCHOR.distanceTo(onWall(p.h, p.z0)), arc = (x, z) => ANCHOR.y - sqrt(max(4, r * r - (x - ANCHOR.x) ** 2 - (z - ANCHOR.z) ** 2)); let D = new Float32Array(n);
  for (let i = 0; i < n; i++) { hraAt(p, i / BT, tp); X[i] = tp.x; Y[i] = tp.y; Z[i] = tp.z; }
  for (let u = 0; u < 3; u++) { const N = new Float32Array(n), E = new Float32Array(n); for (let i = 0; i < n; i++) { const x = X[i] + D[i], y = max(HAND, Y[i] + arc(x, Z[i]) - arc(X[i], Z[i])); N[i] = max(D[i], thorf(x, y, Z[i]) - X[i], 0); } const R = 12; for (let i = 0; i < n; i++) { let m = 0; for (let q = max(0, i - R); q <= min(n - 1, i + R); q++) if (N[q] > m) m = N[q]; E[i] = m; } let A = E; for (let q = 0; q < 2; q++) { const B = new Float32Array(n), H = R / 2; for (let i = 0; i < n; i++) { let m = 0; for (let w = -H; w <= H; w++) m += A[clamp(i + w, 0, n - 1)]; B[i] = m / (2 * H + 1); } A = B; } D = A; }
  p.D = D; p.dy = (x, x2, z) => arc(x2, z) - arc(x, z); return p; };
const pathAt = (p, t, out) => { hraAt(p, t, out); const f = t * BT, i = clamp(Math.floor(f), 0, p.D.length - 1), d = lerp(p.D[i], p.D[min(p.D.length - 1, i + 1)], clamp(f - i)); if (d > 0) { const x = out.x; out.x += d; out.y = max(HAND, out.y + p.dy(x, out.x, out.z)); } return out; };

/* ---------- Klifrið: upp hjá Almenningi og þaðan syllu af syllu. Leiðin er mæld á klettinum sjálfum svo persónan fari aldrei inn í hann ---------- */
const ray = new T3.Raycaster(), rd = new V3(-1, 0, 0), BODY = .34, STEP = .74, routes = [];
/* Berginu er raðað í reiti eftir hæð og breidd, svo mælingin skoði bara fáeina þríhyrninga en ekki allan klettinn. Annars frýs leikurinn þegar klifrið byrjar */
let REITIR = null; const RT = .5, flokkaBerg = () => { REITIR = new Map(); const a = new V3(), b = new V3(), c = new V3(); for (const o of ROCK) { o.updateWorldMatrix(true, false); const p = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : p.count, hl = o.material.side === 2 ? 0 : o.material.side === 1 ? -1 : 1; for (let i = 0; i < n; i += 3) { const [q, r, s] = I ? [I.getX(i), I.getX(i + 1), I.getX(i + 2)] : [i, i + 1, i + 2]; a.fromBufferAttribute(p, q).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, r).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, s).applyMatrix4(o.matrixWorld);
  const y0 = min(a.y, b.y, c.y) - FOOT, y1 = max(a.y, b.y, c.y) - FOOT, z0 = min(a.z, b.z, c.z) - OZ, z1 = max(a.z, b.z, c.z) - OZ; if (y1 < -2 || y0 > 60 || z1 < -60 || z0 > 60) continue; const nx = (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y); if (!nx || hl && nx * hl < 0) continue; const T = [a.x - OX, a.y - FOOT, a.z - OZ, b.x - OX, b.y - FOOT, b.z - OZ, c.x - OX, c.y - FOOT, c.z - OZ, 1 / nx];
  for (let j = Math.floor(y0 / RT); j <= Math.floor(y1 / RT); j++) for (let k = Math.floor(z0 / RT); k <= Math.floor(z1 / RT); k++) { const l = j * 4096 + k; const L = REITIR.get(l); L ? L.push(T) : REITIR.set(l, [T]); } } } };
const surf1 = (y, z) => { if (!REITIR) flokkaBerg(); let x = -1e9; for (const T of REITIR.get(Math.floor(y / RT) * 4096 + Math.floor(z / RT)) || []) { const u = ((y - T[1]) * (T[8] - T[2]) - (z - T[2]) * (T[7] - T[1])) * T[9], v = ((T[4] - T[1]) * (z - T[2]) - (T[5] - T[2]) * (y - T[1])) * T[9]; if (u < 0 || v < 0 || u + v > 1) continue; const h = T[0] + (T[3] - T[0]) * u + (T[6] - T[0]) * v; if (h <= 26 && h > x) x = h; } return x > -1e9 ? x : wall(y, z); }, surfG = SPRANG.surfG = (y, z) => { ray.set(at3(26, y, z), rd); const h = ray.intersectObjects(ROCK, false); return h.length ? h[0].point.x - OX : wall(y, z); }, at3 = (x, y, z) => new V3(OX + x, FOOT + y, OZ + z);
const surf = (y, z) => [-.22, 0, .22].map(d => surf1(y, z + d)).sort((a, b) => a - b)[1]; // miðgildi, svo grasstrá telji ekki með
const clear = (y, z) => BODY + max(...[.15, .6, 1.05, 1.5].map(d => surf(max(.1, y + d), z)));
const stand = i => { const [, , h, z] = S[i], x = wall(h, z); return new V3(clamp(clear(h, z) - .1, x + .75, x + 1.25), h, z); };
const route = i => { if (routes[i]) return routes[i]; const stops = i ? S.map((_, n) => n).slice(1, i + 1) : [0], N = [], z = S[stops[0]][3], put = (v, o) => N.push({ v, ...o }); put(new V3(clear(0, z) + .25, 0, z), {}); let a = N[0].v;
  for (const n of stops) { const b = stand(n), y1 = b.y - .8, m = max(1, Math.round(hypot(y1 - a.y, b.z - a.z) / STEP)); for (let j = 1; j <= m; j++) { const y = lerp(a.y, y1, j / m), q = lerp(a.z, b.z, j / m); put(new V3(clear(y, q), y, q), { hold: 1 }); }
    put(new V3(max(clear(b.y + .05, b.z), surf(b.y - .15, b.z) + .3), b.y + .05, b.z), { hold: 1, brun: 1 }); put(b, { sylla: n }); a = b; }
  N.forEach((p, k) => { if (p.hold) { const s = k % 2 ? -1 : 1, q = p.v.z + s * .2; let y = p.brun ? N[k + 1].v.y - .04 : p.v.y + 1.42; if (!p.brun) { let bd = 9, by = y; for (let u = y; u > p.v.y + .6; u -= .08) { const d = hypot(p.v.x - surf(u, q) - .06, u - p.v.y - 1.13); if (d < bd) { bd = d; by = u; } if (d < .46) break; } y = by; } /* haldið er alltaf innan seilingar frá öxlinni */ p.grip = at3(surf(y, q) + .06, y, q); } });
  return routes[i] = { N, c: new T3.CatmullRomCurve3(N.map(p => p.v), false, 'centripetal') }; };
SPRANG.route = route; SPRANG.surf = surf; SPRANG.surf1 = surf1;
let mark; const showMark = clock => { const n = st.phase === 'up' && st.walk >= 1 && st.R.N[st.k + 1], on = !!(n && n.hold && !(n.brun && st.m > .3)); if (!mark) { mark = new T3.Mesh(new T3.TorusGeometry(.17, .045, 8, 20), new T3.MeshBasicMaterial({ color: '#ffd23e' })); mark.rotation.y = PI / 2; mark.add(new T3.Mesh(ball(.075, 10), mark.material)); ROCK[0].parent.add(mark); } mark.visible = on; if (on) { mark.position.copy(n.grip); mark.scale.setScalar(1 + sin(clock * 8) * .14); } };

/* ---------- Ástandið ---------- */
const st = SPRANG.st = { phase: '' }, call = SPRANG.call = {}; // game.js fyllir út: hljóð, texti á skjá og lokin
/* k = síðasta hald, m = hversu langt í það næsta (0 til 1). Hver ýting grípur í næsta hald. Ef ekkert er ýtt hangir persónan kyrr. */
SPRANG.start = (i, from, cam) => { bergid(); Object.assign(st, { phase: 'up', i, t: 0, real: 0, hits: S[i][5].map((_, n) => !n), said: -1, shot: -1, tries: {}, vel: 0, datt: false, replay: false, slow: 1, R: route(i), k: 0, m: 0, bid: 0, tap: false, ytt: 0, hangs: 0, walk: from ? 0 : 1, rope: 0, swoop: !!cam, limb: null, yaw: null }); const a = st.R.N[0].v; st.from = from ? new V3(from.x - OX, 0, from.z - OZ) : a.clone(); st.wt = clamp(st.from.distanceTo(a) / 5, .25, 1.8); if (cam) { eye.copy(cam.position); cam.getWorldDirection(look).multiplyScalar(8).add(eye); } };
const climb = dt => { if (st.walk < 1) { st.walk = min(1, st.walk + dt / st.wt); return; } const N = st.R.N, a = N[st.k], b = N[st.k + 1];
  if (!st.m) { st.bid += dt; if (b.hold) st.hangs += dt; if (b.hold && !st.tap || st.bid < (a.sylla !== undefined ? .25 : 0)) return; st.hradi = b.hold ? .3 : .4; if (b.hold) { if (st.tap) st.ytt++; call.grip(st.k, st.tap); } st.tap = false; }
  st.m += dt / st.hradi; if (st.m < 1) return; st.k++; st.m = 0; st.bid = 0; const n = N[st.k].sylla; if (n === undefined) return; st.tap = false; const last = st.k === N.length - 1; call.sylla(n, last && st.hangs < 2.5, at3(N[st.k].v.x, N[st.k].v.y + 1, N[st.k].v.z)); if (last) { st.phase = 'ready'; st.t = 0; } };
SPRANG.holds = () => st.phase === 'up' && st.walk >= 1;
SPRANG.stop = () => { st.phase = ''; };
const fly = replay => { st.phase = 'fly'; st.t = 0; st.replay = replay; st.said = -1; st.done = false; st.shot = -1; st.laus = 0; st.plan = plan(st.i, st.hits, st.datt); call.sound('go'); };
/* Hve lengi má spyrna, í sekúndum: þrengra eftir því sem ofar er farið. Barnasteinn er bara eitt stökk og heppnast alltaf. */
const VIDD = [.6, .5, .42, .35, .3, .3], misst = n => { let m = 0; for (let q = 1; q <= n; q++) if (!st.hits[q]) m++; return m; };
/* Hvenær á að spyrna næst: tíminn þangað til fætur snerta vegginn */
SPRANG.next = () => { if (st.phase !== 'fly' || st.replay) return null; const n = st.plan.segs.findIndex(s => st.t < s.t0 + s.d) + 1; if (!n || n >= st.plan.segs.length || st.tries[n]) return null; return { n, left: st.plan.segs[n].t0 - st.t, win: VIDD[st.i] }; };
SPRANG.press = () => { if (st.phase === 'up') { if (SPRANG.holds() && (!st.m || st.m > .4)) st.tap = true; return; } if (st.phase === 'ready') { if (st.t > .8) fly(false); return; } const q = SPRANG.next(); if (!q || q.left > 1.25) return; st.tries[q.n] = true; const ok = q.left < q.win; if (ok) { st.hits[q.n] = true; if (q.left < max(.2, q.win * .5)) { st.vel++; st.fullkomid = q.n; } const F = st.plan.spor; st.plan = plan(st.i, st.hits); st.plan.fyrri = F; } call.sound(ok ? 'hit' : 'miss'); };
SPRANG.replay = () => { if (st.phase === 'done') fly(true); };
SPRANG.again = () => { const i = st.i; SPRANG.start(i); st.k = st.R.N.length - 1; st.phase = 'ready'; };
/* Þrjár stjörnur: engin spyrna klikkar og að minnsta kosti helmingur er alveg á réttum tíma. Engin stjarna ef hann missir taktinn. */
SPRANG.stars = () => { const n = st.hits.length - 1, m = misst(n); return st.datt ? 0 : !n || !m && st.vel >= n / 2 ? 3 : m < n && m < 2 ? 2 : 1; };
const segAt = t => st.plan.segs.findIndex(s => t < s.t0 + s.d);
SPRANG.upd = dt => { st.real += dt; if (st.phase === 'up') { st.t += dt; climb(dt); return; } if (st.phase === 'ready' || st.phase === 'done') { st.t += dt; return; } if (st.phase !== 'fly') return;
  /* Hægir á í miðju stökki, meira eftir því sem ofar er farið, og aðeins við vegginn svo hægt sé að spyrna */
  const s = st.plan.segs[segAt(st.t)], u = s ? (st.t - s.t0) / s.d : 0, trick = s && s.hit && s.kind !== 'flug', q = SPRANG.next(); const want = trick && u > .22 && u < .7 ? 1 - .15 * min(4, st.i) : q && q.left < .8 ? .72 + max(0, st.i - 2) * .06 : !s && st.i > 1 && st.t - st.plan.land < .9 ? .62 : 1; st.slow = lerp(st.slow, want, min(1, dt * 7)); st.t += dt * st.slow;
  const n = segAt(st.t); if (n >= 0 && n !== st.said) { st.said = n; if (!st.replay && st.i > 1 && n && !st.hits[n] && misst(n) > 1) { st.datt = n; st.plan = plan(st.i, st.hits, n); call.sound('miss'); call.caption('Misstir taktinn!', false); return; } const e = st.plan.segs[n]; if (n) call.sound('kick'); call.caption(e.hit ? SPRANG.STOKK[e.kind] + (n && st.fullkomid === n ? ' ★' : '') : n ? 'Næstum!' : SPRANG.STOKK.flug, e.hit); if (e.hit && n) call.spark(st.pos, st.i); }
  if (!st.done && st.t > st.plan.land + 1.5) { st.done = true; call.sound(st.datt ? 'miss' : 'land'); if (!st.datt) call.land(st.pos, st.i, SPRANG.stars()); } if (st.t > st.plan.end + (st.i > 2 ? .9 : .3)) { st.phase = 'done'; st.t = 0; call.done(st.replay); } };

/* ---------- Persónan á kaðlinum ---------- */
const P = new V3(), Q = new V3(), up = new V3(), fwd = new V3(), side = new V3(), M = new T3.Matrix4(), qa = new T3.Quaternion(), hand = new V3(), foot = new V3(); st.pos = new V3(OX + 8, FOOT + 1, OZ); st.face = new V3(0, 0, 1);
const frame = (u, f) => { side.crossVectors(u, f).normalize(); f.crossVectors(side, u).normalize(); M.makeBasis(side, u, f); return qa.setFromRotationMatrix(M); };
const limbs = (k, a, b, la, lb, spread = .1) => { k.aL.rotation.set(a, 0, -spread); k.aR.rotation.set(b, 0, spread); k.lL.rotation.set(la, 0, 0); k.lR.rotation.set(lb, 0, 0); };
SPRANG.pose = (k, clock) => { if (!st.phase) { if (mark) mark.visible = false; hang(clock); return; } k.box.visible = false; const g = k.g, sz = k.size; k.head.rotation.y = 0; let spin = 0, flip = 0;
  const dt = clamp(clock - (st.clock ?? clock), 0, .1); st.clock = clock; showMark(clock); let reach = 1;
  if (st.phase === 'up' || st.phase === 'ready') { const N = st.R.N, L = N.length - 1, m = ss(0, 1, st.m), c = st.k + m, here = N[st.k], next = N[min(L, st.k + 1)], ready = st.phase === 'ready'; let want, yaw, lean = 0;
    if (st.walk < 1) { const w = ss(0, 1, st.walk), a = N[0].v; P.lerpVectors(st.from, a, w); P.x += sin(w * PI) * .8; yaw = atan2(a.x - st.from.x, a.z - st.from.z); if (w > .6 || st.from.distanceTo(a) < .5) yaw = -PI / 2; const q = sin(st.t * 11) * .7; want = [-q, q, q, -q, .1]; }
    else { st.R.c.getPoint(min(1, c / L), P); if (P.y < .02) P.y = 0;
      if (ready) { yaw = atan2(ANCHOR.x + 2 - P.x, ANCHOR.z - P.z); want = [-2.7, -2.5, .15 + sin(clock * 3) * .06, -.25, .1]; }
      else if (here.sylla !== undefined && !st.m) { yaw = -PI / 2; want = [-.5, -.5, 0, 0, .15]; } // andar aðeins á syllunni
      else if (next.sylla !== undefined) { yaw = -PI / 2; lean = .5 * sin(m * PI); want = [-1.5 + m, -1.5 + m, -1.3 * (1 - m), -.2, .15]; } // ýtir sér upp á brúnina
      else { const w = cos(PI * c); yaw = -PI / 2; want = [-2.45 + w * .5, -2.45 - w * .5, -.75 - w * .5, -.75 + w * .5, .16]; lean = .06; } }
    const f = 1 - Math.exp(-dt * 13); st.yaw = st.yaw === null ? yaw : st.yaw + atan2(sin(yaw - st.yaw), cos(yaw - st.yaw)) * (1 - Math.exp(-dt * 9)); st.limb = st.limb ? st.limb.map((v, n) => lerp(v, want[n], f)) : want; st.lean = lerp(st.lean || 0, lean, f);
    world(P, g.position); g.rotation.order = 'YXZ'; g.rotation.set(st.lean, st.yaw, 0); limbs(k, ...st.limb); st.pos.copy(g.position); st.pos.y += 1; if (!ready) { hang(clock); if (st.walk >= 1) gripa(k, N, m, clock); return; } (st.rp ||= new V3()).copy(g.position); (st.rq ||= new T3.Quaternion()).copy(g.quaternion); st.rope = min(1, st.rope + dt / .45); reach = ss(0, 1, st.rope); }
  else if (st.plan && (st.phase === 'fly' || st.phase === 'done' && !st.plan.film)) { sveifla(k, clock, dt); return; }
  else if (st.phase === 'fly' || st.phase === 'done') { const t = st.phase === 'done' ? st.plan.end + 1 : st.t; pathAt(st.plan, t, P); pathAt(st.plan, t + .05, Q); pathAt(st.plan, max(0, t - .05), foot); fwd.subVectors(Q, foot); const landed = clamp((t - st.plan.land - 1.1) / .4), s = st.plan.segs[segAt(t)], u = s ? clamp((t - s.t0) / s.d) : 1;
    up.subVectors(ANCHOR, P).normalize().lerp(UP, landed).normalize(); if (fwd.lengthSq() < 1e-4) fwd.set(1, 0, .2); const vid = s ? max(0, 1 - min(u, 1 - u) * 7) : max(0, 1 - (t - st.plan.land) * 3), hv = landed ? PI / 2 : vid > 0 ? -PI / 2 : atan2(fwd.x, fwd.z), sn = atan2(sin(hv - st.yaw), cos(hv - st.yaw)); st.yaw += clamp(sn * (1 - Math.exp(-dt * 8)), -dt * 9, dt * 9); st.face.set(sin(st.yaw), 0, cos(st.yaw)); up.lerp(UP, vid * .7).normalize(); fwd.copy(st.face); frame(up, fwd);
    const e = s ? ss(.16, .8, u) : 0; if (s && s.kind === 'snuningur') spin = e * PI * 4; if (s && s.kind === 'hringur') spin = e * PI * 2; if (s && s.kind === 'kollhnis') flip = -ss(.2, .74, u) * PI * 2; if (s && s.kind === 'tvofaldur') flip = -ss(.14, .8, u) * PI * 4;
    const tuck = flip ? ss(0, 1, 2.2 * sin(clamp((u - .12) / .72) * PI)) : 0, near = vid, einhent = s && s.kind === 'hringur' && near <= 0;
    g.quaternion.copy(qa); if (spin) g.quaternion.multiply(tq.setFromAxisAngle(UP, spin)); if (flip) g.quaternion.multiply(tq.setFromAxisAngle(tv.set(1, 0, 0), flip));
    world(P, grip); if (st.phase === 'fly' && !st.replay && t < .5 && st.rq) { const w = 1 - ss(0, .5, t); grip.lerp(st.rg, w); g.quaternion.slerp(st.rq, w); } // mjúkt af syllunni
    /* Persónan hangir í takinu: búkurinn snýst um hendurnar og hendurnar eru alltaf á bandinu. Í kollhnís er bandið til hliðar við hana. */
    taka.lerpVectors(TAK, TAKK, tuck); g.position.copy(grip).sub(tv.copy(taka).multiplyScalar(g.scale.y).applyQuaternion(g.quaternion));
    if (landed > 0) { const h = landed >= 1 ? max(0, sin((t - st.plan.land - 1.5) * 7)) * (st.phase === 'done' ? abs(sin(clock * 5)) * .3 : .1) : 0; g.position.y = max(FOOT + h, lerp(g.position.y, FOOT, landed)); }
    st.pos.copy(g.position).addScaledVector(up.set(0, 1, 0).applyQuaternion(g.quaternion), .95 * g.scale.y);
    if (landed > .08 && st.datt) limbs(k, -.35, -.3, landed < 1 ? -.7 : 0, landed < 1 ? -.7 : 0, .2); else if (landed > .08) limbs(k, -2.7 + sin(clock * 9) * .2, -2.7 - sin(clock * 9) * .2, landed < 1 ? -.7 : 0, landed < 1 ? -.7 : 0, .55); else if (tuck > .05) limbs(k, -2.9, -2.9, -1.9 * tuck, -1.9 * tuck); else if (near > 0) limbs(k, -2.7, -2.9, -1.2 * near, -.75 * near); else if (einhent) limbs(k, -2.95, -1.5, .5, .75, .9); else if (s && s.kind === 'snuningur') limbs(k, -2.95, -2.95, .1, -.9); else limbs(k, -2.95, -2.8, .55 * sin(u * PI), .15 - .7 * sin(u * PI));
    if (landed > .08) { st.laus = min(1, (st.laus || 0) + dt / 1.1); hang(clock); hand.copy(knot.position).lerp(st.sidast, (1 - st.laus) ** 2 * cos(st.laus * 7)); span(rope, aW, hand); knot.position.copy(hand); return; } // bandið sveiflast til baka
    st.laus = 0; st.sidast.copy(grip); halda(k, grip, einhent); bandid(grip); return; }
  /* Á syllunni: hann teygir sig í bandið og heldur svo í það */
  g.updateMatrixWorld(true); grip.copy(TAK).multiplyScalar(g.scale.y).applyQuaternion(g.quaternion).add(g.position); (st.rg ||= new V3()).copy(grip); hang(clock); hand.lerpVectors(knot.position, grip, reach); if (reach > .8) halda(k, hand, false); bandid(hand); };
/* Takið í hnitum persónunnar: venjulegt og í kollhnís */
const TAK = new V3(0, 1.75, .2), TAKK = new V3(.3, 1.4, .17), taka = new V3(), grip = new V3(), h2 = new V3(), rd2 = new V3(); st.sidast = new V3();
/* Setur báðar hendur á bandið, aðra rétt ofan við hina */
const halda = (k, p, ein) => { if (!k.elb) return; k.bolur.rotation.set(0, 0, 0); [k.lL, k.lR].forEach((l, i) => { const r = l.rotation.x; k.knees[i].rotation.x = r < -.05 ? min(1.7, .12 - r * 1.05) : .1 + r * .35; }); const merkja = () => { k.merki = [k.aL, k.aR, k.lL, k.lR].map(j => j.rotation.x); }; merkja(); k.g.updateMatrixWorld(true); if (!p) return; rd2.subVectors(brun(p) || aW, p).normalize();
  for (const i of ein ? [0] : [0, 1]) { h2.copy(p).addScaledVector(rd2, i ? .1 * k.g.scale.y : 0); k.aL.parent.worldToLocal(h2); PERS.hond(k, i, h2.x, h2.y, h2.z, .5); } if (ein) k.elb[1].rotation.set(-.38, 0, 0); merkja(); k.g.updateMatrixWorld(true); };
/* ---------- Mjúka sveiflan: ein samfelld hreyfing frá spyrnu til spyrnu ----------
   Hver lykill er líkamsstaða á tíma í fluginu og á milli þeirra liggur mjúkur ferill, svo ekkert stöðvast eða rykkist.
   yaw, halli, velta, tak y z, bolur x y z, vinstri fótur x z hné, hægri fótur x z hné, höfuð x y, laus hönd, hvar hún er x y z */
const VEGG = -PI / 2, SPYRNA = [VEGG, -.62, 0, 1.42, .36, .16, 0, 0, -1.35, .08, 1.5, -1.35, .08, 1.5, -.05, 0, 0, .40, .62, .30], FRA = [-1.40, -.34, 0, 1.64, .26, -.06, 0, 0, -.55, .05, .12, -.55, .05, .12, -.12, .05, 0, .42, .62, .25];
const DANS = [
  /* Stjarnan: sleppir annarri hendi, opnar sig alla og svífur */
  [[.10, FRA], [.25, [-.35, .10, -.05, 1.77, .17, -.20, .10, 0, .28, .06, .45, -.30, .10, .40, -.18, .25, .55, .52, .62, .10]], [.47, [.80, .30, -.20, 1.78, .15, -.26, .18, -.10, .62, .16, .30, -.62, .26, .12, -.22, .30, 1, .70, .60, -.08]], [.67, [.30, .02, -.08, 1.76, .18, -.10, .05, 0, .10, .10, .75, -.75, .14, .85, -.08, .10, .9, .62, .28, .18]], [.86, [-1.10, -.36, 0, 1.60, .28, .06, 0, 0, -1.05, .08, .80, -1.05, .08, .80, 0, 0, .1, .44, .52, .30]]],
  /* Snúningurinn: dregur annað hnéð upp, snýst einn hring og opnar sig út úr honum */
  [[.10, FRA], [.22, [-.30, -.05, 0, 1.78, .14, -.08, .15, 0, -.70, .06, 1.10, .06, .04, .20, -.08, .35, 0, .34, .80, .16]], [.36, [1.60, .04, .05, 1.82, .10, -.04, .10, 0, -1.20, .05, 1.95, .10, .02, .10, -.06, .40, 0, .30, .85, .12]], [.50, [3.55, .06, .06, 1.81, .11, -.10, .05, 0, -.95, .12, 1.50, .16, .05, .15, -.12, .25, .35, .45, .70, .12]], [.65, [4.55, .12, -.12, 1.78, .15, -.22, 0, -.08, -.20, .26, .35, .40, .26, .35, -.20, .10, 1, .70, .56, .05]], [.86, [4.80, -.34, 0, 1.60, .28, .06, 0, 0, -1.02, .08, .80, -1.02, .08, .80, 0, 0, .1, .44, .52, .30]]],
  /* Hallar sér langt aftur með fæturna á undan og höndina á eftir sér */
  [[.10, FRA], [.27, [-.75, -.80, .05, 1.58, .36, -.10, 0, 0, -.42, .05, .12, -.62, .07, .22, -.22, .10, .4, .50, .75, .05]], [.48, [.42, -1.16, .14, 1.52, .40, -.28, .10, .05, -.12, .10, .10, -.86, .12, .08, -.42, .15, 1, .66, .80, -.22]], [.68, [.05, -.62, .04, 1.64, .30, -.12, 0, 0, -.45, .10, .50, -.90, .12, .75, -.15, .10, .8, .60, .45, .10]], [.86, [-1.15, -.40, 0, 1.58, .29, .06, 0, 0, -1.05, .08, .80, -1.05, .08, .80, 0, 0, .1, .44, .52, .30]]]];
/* Undirbúningur fyrir næstu spyrnu, sá sami hvaða bragð sem er á undan */
const SOFN = [-1.10, -.36, 0, 1.60, .28, .06, 0, 0, -1.05, .08, .80, -1.05, .08, .80, 0, 0, .1, .44, .52, .30], KULA = [.05, -1.9, 0, 1.47, .30, .32, 0, 0, -1.95, .09, 2.0, -1.95, .09, 2.0, .35, 0, 0, .30, .80, .20, .17], RETTA = [.15, -6.45, 0, 1.76, .18, -.20, .08, 0, .30, .10, .30, -.35, .12, .30, -.20, .15, .8, .62, .60, .02, .02];
const m1 = (q, o) => { const v = q.slice(); for (const j in o) v[j] = o[j]; return v; };
const BRAGD = {
  /* Stóri hringurinn: snýst rólega einn hring á meðan sveiflan fer fram og til baka */
  hringur: [[.08, FRA], [.19, DANS[0][1][1]], [.33, m1(DANS[2][2][1], { 0: 1.35, 1: -.75 })], [.49, m1(DANS[0][2][1], { 0: 2.75, 2: .12 })], [.65, m1(DANS[2][2][1], { 0: 4.15, 1: -.70, 2: -.10 })], [.78, m1(DANS[0][3][1], { 0: 4.85 })], [.90, m1(SOFN, { 0: 2 * PI - 1.10 })]],
  kollhnis: [[.10, FRA], [.23, [-.30, -.20, 0, 1.72, .20, -.18, 0, 0, .25, .08, .60, .10, .08, .70, -.20, 0, 0, .34, .80, .16, .08]], [.36, KULA], [.50, m1(KULA, { 1: -4.3 })], [.62, m1(KULA, { 1: -6.0, 3: 1.62, 4: .24, 5: .05, 8: -.85, 10: 1.0, 11: -1.05, 13: 1.1, 14: 0, 20: .10 })], [.74, RETTA], [.88, m1(SOFN, { 1: -.36 - 2 * PI })]],
  tvofaldur: [[.08, FRA], [.18, [-.30, -.20, 0, 1.72, .20, -.18, 0, 0, .25, .08, .60, .10, .08, .70, -.20, 0, 0, .34, .80, .16, .08]], [.28, KULA], [.40, m1(KULA, { 1: -5.0 })], [.52, m1(KULA, { 1: -8.5 })], [.63, m1(KULA, { 1: -11.5 })], [.70, m1(KULA, { 1: -12.45, 3: 1.62, 4: .24, 5: .05, 8: -.85, 10: 1.0, 11: -1.05, 13: 1.1, 14: 0, 20: .10 })], [.78, m1(RETTA, { 1: -.17 - 4 * PI })], [.89, m1(SOFN, { 1: -.36 - 4 * PI })]],
  /* Missti af spyrnunni: heldur fast með báðum höndum og sparkar til að ná jafnvægi */
  misst: [[.10, FRA], [.28, [-.80, -.05, .16, 1.76, .16, .02, .10, 0, .30, .10, .55, -.75, .12, .95, .10, .2, 0, .34, .80, .16]], [.46, [-.45, -.12, -.20, 1.77, .15, .05, -.12, 0, -.80, .14, 1.0, .34, .10, .50, .12, -.2, 0, .34, .80, .16]], [.66, [-.85, -.10, .12, 1.74, .18, .04, .08, 0, .10, .10, .60, -.60, .12, .90, .05, .1, 0, .34, .80, .16]], [.88, SOFN]] };
/* Í lokaatriðinu eru sveiflurnar hægar og því pláss fyrir stærri brögð: stór hringur, kollhnís aftur á bak og svo á hvolfi með útréttan arm. snu og velt eru heilir hringir */
const FILM = [
  Object.assign([[.09, FRA], [.21, m1(DANS[0][1][1], { 0: -.10, 9: .16, 12: .20 })], [.35, [1.30, .34, -.16, 1.79, .14, -.28, .16, -.08, .70, .24, .22, -.70, .34, .10, -.24, .30, 1, .74, .58, -.10]], [.50, [2.85, .10, .10, 1.79, .14, -.24, .05, .06, .20, .40, .12, -.20, .42, .12, -.22, .15, 1, .72, .66, .02]], [.65, [4.15, -.55, -.06, 1.66, .28, -.16, 0, 0, -.45, .14, .30, -.90, .16, .60, -.16, .10, .9, .62, .50, .10]], [.78, m1(DANS[2][3][1], { 0: 4.85, 1: -.50 })], [.90, m1(SOFN, { 0: 2 * PI - 1.10 })]], { snu: 1 }),
  Object.assign([[.09, FRA], [.21, [-.30, .12, 0, 1.76, .18, -.24, .06, 0, .45, .10, .45, .10, .10, .70, -.24, .10, .5, .52, .70, .05, .04]], [.33, KULA], [.46, m1(KULA, { 1: -4.1 })], [.57, m1(KULA, { 1: -5.75, 3: 1.60, 4: .25, 5: .08, 8: -1.0, 10: 1.15, 11: -1.2, 13: 1.3, 14: .05, 20: .11 })], [.70, m1(RETTA, { 1: -6.20, 9: .28, 12: .30, 16: 1, 17: .74, 18: .62 })], [.88, m1(SOFN, { 1: -.36 - 2 * PI })]], { velt: 1 }),
  Object.assign([[.09, FRA], [.23, m1(DANS[2][1][1], { 1: -1.05 })], [.38, [.25, -2.15, .06, 1.24, .40, -.20, .08, 0, -.30, .10, .15, -1.10, .14, 1.15, -.35, .10, 1, .46, 1.02, .06]], [.53, [1.10, -2.62, 0, 1.12, .42, -.28, .05, 0, -.10, .36, .06, -.50, .38, .10, -.45, 0, 1, .48, 1.18, -.04]], [.68, [2.90, -1.75, 0, 1.36, .40, -.10, 0, 0, -.60, .20, .60, -.95, .16, .95, -.20, 0, 1, .60, .90, .05]], [.79, [4.55, -.62, 0, 1.60, .30, -.10, 0, 0, -.55, .12, .50, -.90, .12, .75, -.12, .05, .7, .60, .50, .12]], [.90, m1(SOFN, { 0: 2 * PI - 1.10 })]], { snu: 1 })];
/* Stökkið af syllunni: ýtir sér frá, réttir úr sér og svífur af stað */
const STOKK1 = y => [[0, [y, 0, 0, 1.75, .20, 0, 0, 0, .15, .02, .15, -.25, .02, .38, 0, 0, 0, .34, .80, .16]], [.09, [lerp(y, .4, .5), .16, 0, 1.76, .19, .06, 0, 0, .42, .05, .35, -.80, .06, 1.10, -.10, 0, 0, .40, .75, .16]], [.25, [.30, .06, -.05, 1.77, .17, -.18, .06, 0, .40, .08, .55, -.35, .10, .45, -.18, .10, .6, .56, .64, .06]], ...DANS[0].slice(2)];
/* Lendingin, í sekúndum frá síðustu spyrnu */
const NIDUR = [[.20, FRA], [.55, [-.10, .02, .04, 1.74, .20, -.10, .10, 0, -.25, .10, .50, -.70, .12, .60, -.05, .20, .5, .55, .60, .15]], [1.05, [1.15, -.10, 0, 1.72, .22, .10, 0, 0, -.62, .12, .70, -.72, .12, .80, .12, 0, .9, .58, .40, .22]], [1.50, [1.45, 0, 0, 1.62, .28, .34, 0, 0, -.95, .13, 1.45, -.95, .13, 1.45, -.10, 0, 1, .52, .22, .22]], [2.25, [1.50, 0, 0, 1.60, .30, .03, 0, 0, -.05, .11, .10, -.05, .11, .10, -.03, 0, 1, .30, .02, .10]], [2.8, [1.50, 0, 0, 1.60, .30, .02, 0, 0, -.04, .10, .08, -.04, .10, .08, -.03, 0, 1, .28, .0, .10]]];
/* Spegluð staða þegar sveiflan liggur í hina áttina. Lausa höndin er alltaf sú hægri. */
const spegla = q => [2 * VEGG - q[0], q[1], -q[2], q[3], q[4], q[5], -q[6], -q[7], q[11], q[12], q[13], q[8], q[9], q[10], q[14], -q[15], q[16], q[17], q[18], q[19], -(q[20] || 0)];
const lyklar = p => { const L = []; let snu = 0, velt = 0; const put = (t, q, m) => { const v = m ? spegla(q) : q.slice(); v[0] += snu; v[1] += velt; v[20] = v[20] || 0; L.push([t, v]); };
  p.segs.forEach((s, n) => { const m = s.side < 0, a = p.film ? 0 : p.i >= 0 && route(p.i).N.slice(-1)[0].v, D = p.film ? FILM[n % 3] : !n ? STOKK1(atan2(ANCHOR.x + 2 - a.x, ANCHOR.z - a.z)) : !s.hit ? BRAGD.misst : s.kind === 'snuningur' ? DANS[1] : BRAGD[s.kind] || DANS[n % 2 * 2]; if (p.film || n) put(s.t0, SPYRNA); for (const [u, q] of D) put(s.t0 + u * s.d, q, m); if (D === DANS[1] || D === BRAGD.hringur || D.snu) snu += m ? -PI * 2 : PI * 2; if (D.velt) velt -= PI * 2; if (D === BRAGD.kollhnis) velt -= PI * 2; if (D === BRAGD.tvofaldur) velt -= PI * 4; }); put(p.land, SPYRNA); for (const [u, q] of NIDUR) put(p.land + u, q); return L; };
const HALL = (L, i, j) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)]; return i && i < L.length - 1 ? (b[1][j] - a[1][j]) / (b[0] - a[0]) : 0; };
const stada = new Float32Array(21), stodu = (L, t) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u; for (let j = 0; j < 21; j++) stada[j] = a[1][j] * (2 * u3 - 3 * u2 + 1) + HALL(L, i, j) * h * (u3 - 2 * u2 + u) + b[1][j] * (3 * u2 - 2 * u3) + HALL(L, i + 1, j) * h * (u3 - u2); return stada; };
/* Segir hetja.js að stellingin sé viljandi, annars réttir hún úr hnjám og bol */
const merkt = k => { k.merki = [k.aL, k.aR, k.lL, k.lR].map(j => j.rotation.x); };
/* Fótur settur á punkt: hnéð beygist fram */
const fq = new T3.Quaternion(), f0 = new V3(), fd = new V3(), fotur = (k, i, w, vog) => { if (vog <= 0) return; merkt(k); const l = i ? k.lR : k.lL, q = k.knees[i], l1 = abs(q.position.y), l2 = .49; k.g.updateMatrixWorld(true); l.parent.worldToLocal(fd.copy(w)).sub(l.position); const d = clamp(fd.length(), .2, l1 + l2 - .004), th = PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1)); f0.set(0, -l1 - l2 * cos(th), -l2 * sin(th)).normalize(); fq.setFromUnitVectors(f0, fd.normalize()); l.quaternion.slerp(fq, vog); q.rotation.x = lerp(q.rotation.x, th, vog); };
const FT = [new V3(), new V3()], hipp = new V3(), hR = new V3(), pv = new V3(), pw = new V3(), eul = new T3.Euler(0, 0, 0, 'YXZ');
/* Hvar iljarnar lenda á berginu í hverri spyrnu: sami staður allan tímann sem þær snerta það */
const bxm = (y, z) => { const a = y / RD, b = (z - RZ0) / RD, i = Math.floor(a), j = Math.floor(b), v = (m, n) => bx((i + m) * RD, RZ0 + (j + n) * RD); return lerp(lerp(v(0, 0), v(0, 1), b - j), lerp(v(1, 0), v(1, 1), b - j), a - i); };
const mestur = (y0, y1, z, w) => { let m = -99; for (let y = y0; y <= y1; y += .1) for (let d = -w; d <= w + .01; d += w / 2) m = max(m, bx(max(.4, y), z + d)); return m; };
const spor = p => { p.L = lyklar(p); p.spor = [...p.segs.map(s => s.t0), p.land].map((t, n) => { const G = p.fyrri && p.fyrri[n]; if (G && G.t === t && t < st.t + .1) return G; pathAt(p, t, pv); let b = null; const tak = mestur(pv.y - .25, pv.y + .35, pv.z, .2) + .14, kvid = mestur(pv.y - .75, pv.y - .3, pv.z, .2) + .24;
  for (let h = .68; h < (p.film ? 1.0 : 1.3); h += .06) { const y = max(.3, pv.y - h), A = atan2(ANCHOR.z - pv.z, ANCHOR.y - pv.y) * .75, zy = [-.12, .12].map(d => [pv.z + sin(A) * h + d * cos(A), y - d * sin(A)]), f = zy.map(([c, d]) => p.film ? surf1(max(.2, d), c) : bxm(max(.3, d), c)), x = max(...f), v = x - abs(f[0] - f[1]) * 1.5 - abs(h - .82) * .3 - (p.film ? 0 : 3 * max(0, kvid - x - .55)); if (!b || v > b.v) b = { v, t, x, y, zy, f }; }
  b.tak = p.film ? -99 : tak; b.kvid = p.film ? -99 : kvid; return b; }); };
const sveifla = (k, clock, dt) => { const p = st.plan, buid = st.phase === 'done', t = buid ? p.end + 1 : st.t, g = k.g, sk = g.scale.y; if (!p.L) spor(p); const q = stodu(p.L, t), nidri = ss(1.02, 1.42, t - p.land);
  pathAt(p, t, P); world(P, grip); up.subVectors(ANCHOR, P).normalize().lerp(UP, max(nidri, .25)).normalize(); fwd.set(sin(q[0]), 0, cos(q[0])); frame(up, fwd); g.quaternion.copy(qa).multiply(tq.setFromEuler(eul.set(q[1], 0, q[2], 'YXZ')));
  const byrjun = !p.film && !st.replay && t < .5 && st.rq ? 1 - ss(0, .5, t) : 0; if (byrjun) { grip.lerp(st.rg, byrjun); g.quaternion.slerp(st.rq, byrjun); }
  if (!p.film) { const s = p.segs[segAt(t)], f = s ? s.side * .8 : 1; st.face.z += (f - st.face.z) * (1 - Math.exp(-dt * 2.5)); }
  const setja = () => { g.position.copy(grip).sub(tv.set(q[20], q[3], q[4]).multiply(g.scale).applyQuaternion(g.quaternion)); }; setja();
  let S = p.spor[0]; for (const o of p.spor) if (abs(o.t - t) < abs(S.t - t)) S = o; const fj = abs(t - S.t), ekki = !p.film && S === p.spor[0], sidast = S.t === p.land && t > S.t, vb = ekki ? 0 : !p.film && sidast ? 1 - ss(.02, .26, fj) : 1 - ss(.10, .46, fj), vf = ekki ? 0 : 1 - (sidast ? ss(.05, .17, fj) : ss(.15, .27, fj));
  merkt(k); hipp.set(0, .93, 0).multiply(g.scale).applyQuaternion(g.quaternion).add(g.position); if (vb > 0) { const d = .46 + .28 * ss(0, .20, fj); const hx = max(S.x + d, S.kvid), dx = max(OX + hx - hipp.x, OX + S.tak - grip.x); grip.x += dx * vb; setja(); }
  if (nidri > 0) { const c = .20 * Math.exp(-(((t - p.land - 1.52) / .26) ** 2)); g.position.y = lerp(g.position.y, FOOT - c * g.scale.y, nidri); g.position.y = max(g.position.y, FOOT - c * g.scale.y); }
  k.bolur.rotation.set(q[5], q[6], q[7]); k.head.rotation.set(q[14], q[15], -q[2] * .5); k.lL.rotation.set(q[8], 0, -q[9]); k.lR.rotation.set(q[11], 0, q[12]); k.knees[0].rotation.x = max(.02, q[10]); k.knees[1].rotation.x = max(.02, q[13]);
  if (vf > 0) for (const i of [0, 1]) fotur(k, i, FT[i].set(OX + S.f[i] + .08, FOOT + S.zy[i][1], OZ + S.zy[i][0]), vf);
  if (nidri > 0) for (const i of [0, 1]) { const s = i ? .13 : -.13; FT[i].set(s, 0, .03).applyAxisAngle(UP, q[0]).multiplyScalar(g.scale.x).add(g.position); FT[i].y = FOOT + .02; fotur(k, i, FT[i], nidri * .999); }
  /* Hendurnar: vinstri heldur alltaf, hægri fer af bandinu og aftur á það í mjúkum boga */
  merkt(k); g.updateMatrixWorld(true); const los = ss(.98, 1.45, t - p.land), fagn = p.film ? 0 : ss(1.55, 2.0, t - p.land); rd2.subVectors(brun(grip) || aW, grip).normalize(); const fr = clamp(q[16]), sp = k.aL.parent;
  sp.worldToLocal(h2.copy(grip)); if (los > 0) h2.lerp(hR.set(-.26, .02, .12), los); if (fagn && !st.datt) h2.lerp(hR.set(-.42, .82 + sin(clock * 7) * .05, .08), fagn); PERS.hond(k, 0, h2.x, h2.y, h2.z, .5); h2.copy(grip).addScaledVector(rd2, .1 * g.scale.y); sp.worldToLocal(h2); hR.set(q[17], q[18], q[19]); h2.lerp(hR, fr); if (fagn) h2.lerp(st.datt ? hR.set(.21 + sin(clock * 9) * .025, .66, -.04) : hR.set(.42, .82 - sin(clock * 7) * .05, .08), fagn); const bogi = sin(fr * PI) * .07; PERS.hond(k, 1, h2.x + bogi, h2.y, h2.z + bogi, lerp(.5, .15, fr));
  k.merki = [k.aL, k.aR, k.lL, k.lR].map(j => j.rotation.x); if (k.vindur) { pathAt(p, max(0, t - .06), pv); pathAt(p, t + .06, pw).sub(pv).multiplyScalar(-1 / .12); pw.applyQuaternion(fq.copy(g.quaternion).invert()).multiplyScalar(.09); pw.y -= .12; if (pw.length() > 1) pw.normalize(); if (pw.z > -.05) pw.z = -.05; k.vindur.lerp(pw, .12); if (k.pils) k.pils.rotation.x = clamp(-pw.z * .5, 0, .45); }
  g.updateMatrixWorld(true); st.pos.set(0, .95, 0).multiply(g.scale).applyQuaternion(g.quaternion).add(g.position); st.yaw = q[0];
  if (los > 0) { hand.copy(grip); st.sidast.lengthSq() || st.sidast.copy(grip); hang(clock); hand.copy(knot.position).lerp(st.sidast, (1 - los) ** 2); span(rope, aW, hand); knot.position.copy(hand); } else { st.sidast.copy(grip); bandid(grip); } };
/* Þar sem bergið skagar fram leggst bandið yfir brúnina í stað þess að fara í gegnum hana */
const bv = new V3(), brun = p => { let m = .02, hit = null; const x = p.x - OX, y = p.y - FOOT, z = p.z - OZ; for (let f = .04; f < .94; f += .03) { const a = lerp(ANCHOR.y, y, f), b = lerp(ANCHOR.z, z, f), e = bx(a, b) + .06, d = (e - lerp(ANCHOR.x, x, f)) / max(.12, min(f, 1 - f) * 2); if (d > m) { m = d; hit = bv.set(OX + e, FOOT + a, OZ + b); } } return hit; };
/* Í klifrinu: önnur höndin heldur í sitt hald á meðan hin færist í það næsta */
const hn = new V3(), gripa = (k, N, m, clock) => { if (!k.elb) return; halda(k, null); const c = st.k; for (const i of [0, 1]) { k.elb[i].localToWorld(h2.set(0, -.285, 0)); hn.copy(h2); const jofn = i === 1; let a = c - ((c % 2 === 0) === jofn ? 0 : 1), b = a + 2, w = a === c ? 0 : m; const A = N[a] && N[a].grip, B = N[b] && N[b].grip, T = B && w > 0 ? A ? hn.lerpVectors(A, B, w) : hn.lerp(B, w) : A ? hn.copy(A) : null; if (!T) continue; if (w > 0 && w < 1) T.x += sin(w * PI) * .16; // höndin losnar frá berginu á leiðinni
    k.aL.parent.worldToLocal(tv.copy(T)); const l = hypot(tv.x - (i ? .178 : -.178), tv.y - .435, tv.z); T.lerp(h2, ss(1, 1.35, l)); k.aL.parent.worldToLocal(T); PERS.hond(k, i, T.x, T.y, T.z, .7); } k.merki = [k.aL, k.aR, k.lL, k.lR].map(j => j.rotation.x); k.g.updateMatrixWorld(true); };
const bandid = p => { const v = brun(p); if (v) { span(rope2, aW, v); span(rope, v, p); } else span(rope, aW, p); rope2.visible = !!v; tail.visible = true; const low = max(.15, min(p.y - FOOT - .1, 3.2)); foot.copy(p).add(tv.subVectors(p, aW).normalize().multiplyScalar(low * .5)); foot.y = max(FOOT + .1, p.y - low); span(tail, p, foot); knot.position.copy(foot); };

/* ---------- Myndatakan: fleiri og djarfari skot eftir því sem ofar er farið ---------- */
const eye = new V3(), look = new V3(), wantEye = new V3(), wantLook = new V3(), at = (x, y, z, o) => o.set(OX + x, FOOT + y, OZ + z);
const SHOT = {
  vitt: (p, t, h) => { at(18 + h * .5, 3.5 + h * .55, 6, wantEye); wantLook.copy(p).lerp(at(2, h * .7 + 2, 0, tv), .45); return 50; },
  undir: (p, t, h) => { at(13, .7, -3.5, wantEye); wantLook.copy(p); return 56; },
  eltir: (p, t, h) => { wantEye.copy(p).add(tv.set(5.2, 1.6, -st.face.z * 4.6)); wantLook.copy(p); return 60; },
  hring: (p, t, h) => { const a = t * 1.15 + .4; wantEye.set(p.x + 4.6 + cos(a) * 1.4, p.y + .3 + sin(a) * 1.1, p.z + sin(a) * 5); wantLook.copy(p); return 54; },
  ofan: (p, t, h) => { at(ANCHOR.x + 4.4, ANCHOR.y + 2.6, 1.5, wantEye); wantLook.copy(p); return 62; },
  haegri: (p, t, h) => { at(10 + h * .4, 2 + h * .7, 15, wantEye); wantLook.copy(p); return 40; },
  lending: (p, t, h) => { const a = sin(t * .45) * .7; at(9.5 + cos(a) * 6.2, 1.5, sin(a) * 6.2, wantEye); wantLook.copy(p); wantLook.y += st.phase === 'done' ? -1 : .9; return 52; } };
const CUTS = [['vitt'], ['vitt', 'eltir'], ['vitt', 'undir', 'hring'], ['undir', 'eltir', 'haegri', 'hring'], ['ofan', 'undir', 'hring', 'eltir', 'hring'], ['ofan', 'eltir', 'hring', 'undir', 'hring']], AGAIN = [['undir'], ['undir', 'hring'], ['ofan', 'haegri', 'hring'], ['ofan', 'undir', 'hring', 'haegri'], ['haegri', 'ofan', 'undir', 'hring', 'undir'], ['undir', 'hring', 'ofan', 'haegri', 'hring']];
SPRANG.shoot = (cam, dt) => { const h = S[st.i][2], p = st.pos; let name = 'vitt', id = 'v'; if (st.phase === 'ready') { name = 'haegri'; id = 'r'; }
  if (st.phase === 'done' || st.phase === 'fly' && st.t > st.plan.land + .55) { name = 'lending'; id = 'l'; } else if (st.phase === 'fly') { const n = max(0, segAt(st.t)), L = (st.replay ? AGAIN : CUTS)[st.i]; name = segAt(st.t) < 0 ? L[L.length - 1] : L[n]; id = 'f' + n + name + st.replay; }
  const upp = st.phase === 'up' || st.phase === 'ready'; if (upp) { const y = p.y - FOOT - 1; wantEye.copy(p).add(tv.set(5.2 + y * .14, 1 - y * .06, 3.9)); wantLook.copy(p); wantLook.y += .7; id = 'v'; if (st.phase === 'ready') { wantEye.copy(p).add(tv.set(4.6, .9, 4.4)); wantLook.copy(p).add(tv.set(.8, .3, .4)); } } let fov = upp ? 55 : SHOT[name](p, st.real, h); if (!upp && name !== 'lending') { const l = tv.subVectors(wantEye, p).length(), m = name === 'vitt' || name === 'haegri' ? 10 : 7.6; if (l > m) wantEye.copy(p).addScaledVector(tv, m / l); wantEye.x = max(wantEye.x, OX + 1.2 + max(bx(wantEye.y - FOOT, wantEye.z - OZ), bx(wantEye.y - FOOT, wantEye.z - OZ + .8), bx(wantEye.y - FOOT, wantEye.z - OZ - .8))); } // aldrei of langt frá og aldrei inni í berginu
  if (cam.aspect < 1) { fov += 8; if (!upp && name !== 'lending') wantLook.lerp(p, .7); wantEye.x += upp || name === 'lending' ? 3 : 1.4; } const cut = st.shot !== id && !(upp && st.swoop), k = cut ? 1 : upp ? 1 - Math.exp(-dt * 3.2) : min(1, dt * (name === 'hring' || name === 'eltir' ? 6 : 9)); st.shot = id; st.shotName = name; eye.lerp(wantEye, k); look.lerp(wantLook, upp ? k : min(1, k * 1.6));
  eye.y = max(eye.y, FOOT + .6); cam.position.copy(eye); cam.lookAt(look); fov -= (1 - st.slow) * 9; if (abs(cam.fov - fov) > .05) { cam.fov = cut ? fov : lerp(cam.fov, fov, min(1, dt * 8)); cam.updateProjectionMatrix(); } };
SPRANG.wall = wall; SPRANG.foot = FOOT; SPRANG.stadur = (t, o) => world(pathAt(st.plan, t, o), o); SPRANG.path = (i, hits, t, o) => { const p = plan(i, hits); pathAt(p, t, o); return p; };
/* Skóflan og merkið á leynisyllunni, gyllta bandið og lundarnir sem snúa aftur í klettinn */
let dot, lundar; SPRANG.saga = (scene, { band, skofla }) => { rope.material.color.set(band ? '#f2b62c' : '#e0cfa2');
  if (!dot) { const [, , h, z] = LEYNI; dot = new T3.Group(); const m = PERS.merkid(1.45, '#fbf4e0'), y = h + 1.95, zz = z + 1.35, a = surf(y - .3, zz), b = surf(y + .3, zz); m.rotation.set(0, PI / 2, 0); m.position.set(OX + max(a, b) + .16, FOOT + y, OZ + zz); dot.add(m); dot.sk = PERS.skofla(); dot.sk.scale.setScalar(1.05); dot.sk.rotation.set(.12, PI / 2, .22, 'YXZ'); dot.sk.position.set(OX + wall(h, z) + .85, FOOT + h + .28, OZ + z + 1.05); dot.add(dot.sk); scene.add(dot); }
  dot.sk.visible = !skofla;
  if (skofla && !lundar) { lundar = []; const dn = new V3(0, -1, 0); for (const [z, x, a] of [[-24, -.9, .3], [-20.5, -.8, -.4], [-17.6, -.9, .2], [6.4, -.9, .5], [7.5, -1.0, -.3], [10.8, -.9, .1], [14.4, -.9, -.5], [15.3, -.8, .6], [19.2, -.9, .2]]) { const h = roof(z); ray.set(at3(wall(h, z) + x, h + 6, z), dn); const q = ray.intersectObjects(ROCK, false)[0]; if (!q) continue; const l = PERS.lundi(); l.position.copy(q.point); l.position.y -= .04; l.rotation.y = PI / 2 + a; l.scale.setScalar(1.2); l.a = l.rotation.y; scene.add(l); lundar.push(l); } } if (lundar) for (const l of lundar) l.visible = !!skofla; };
SPRANG.lifa = clock => { if (lundar) lundar.forEach((l, i) => { l.rotation.y = l.a + sin(clock * .5 + i * 2) * .5; l.rotation.z = sin(clock * 2 + i * 1.7) * .03; }); };
}
