/* Sprangan: kletturinn, syllurnar, kaðallinn og stökkmyndbandið. game.js segir hver má spranga og sýnir takkana.
   Nöfnin á syllunum og stökkin (snúningur, hringur, kollhnís) eru úr lýsingum á Heimaslóð og visitwestmanislands.com. */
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
  ['Barnasteinn', 'Barnastein', 1.5, -2.8, 1, ['flug']],
  ['Almenningur', 'Almenning', 3.1, -6.6, 2, ['flug', 'snuningur']],
  ['Stígvél', 'Stígvél', 5.8, -9.6, 3, ['flug', 'snuningur', 'hringur']],
  ['Gras', 'Gras', 8.8, -11.6, 5, ['flug', 'hringur', 'snuningur', 'kollhnis']],
  ['Efsta tó', 'Efstu tó', 12, -9, 8, ['flug', 'hringur', 'kollhnis', 'snuningur', 'tvofaldur']]];
const S = SPRANG.SYLLUR;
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
  const [B, A, St, G, E] = S.map(s => [wall(s[2], s[3]), s[2], s[3]]), g1 = '#8f8677', g2 = '#787064', g3 = '#9b917f';
  lump(B[0] + .3, .3, B[2], 1.9, 1.95, 1.7, g3, .4); lump(B[0] + 1, 0, B[2] + 2.6, .9, .8, 1, g2, 1); lump(B[0] + .6, 0, B[2] + 4, 1.2, 1.3, 1, g1, 2); // Barnasteinn: stóri steinninn við fótinn
  lump(A[0] - .4, A[1] - 1, A[2] - .3, 1.8, 1.6, 3.4, g1); lump(A[0] - .4, A[1] - 2.5, A[2] - .8, 1.9, 1.8, 3.9, g2, 0, 2, 1); // Almenningur: breið klettasylla í um þriggja metra hæð
  lump(St[0] - .3, St[1] - .93, St[2], 1.5, 1.5, 1.9, g3, .2); lump(St[0] - .3, St[1] - 2.2, St[2] - .5, 1.5, 1.9, 1.6, g2, 0, 2, 1);
  for (const [q, w] of [[G, 1.9], [E, 1.6]]) { lump(q[0] - .3, q[1] - .8, q[2], 1.4, 1.15, w, g1); lump(q[0] - .1, q[1] - .3, q[2], 1.2, .5, w * .92, '#41602a'); for (let i = 0; i < 16; i++) { const z = q[2] + (i / 15 - .5) * w * 1.7, x = q[0] + .3 + (i % 4) * .2; put(new T3.ConeGeometry(.06, .42 + (i % 3) * .12, 4), i % 3 ? '#5c7c38' : '#3a5a25', x, q[1] + .1, z, .15 * (i % 3 - 1), 0, -.2); } }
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
  { const o = mesh(L); scene.add(o); ROCK.push(o); } const cv = document.createElement('canvas'), q = cv.getContext('2d'); cv.width = 512; cv.height = 290; q.fillStyle = '#8fc0d6'; q.fillRect(0, 0, 512, 290); q.fillStyle = '#1f4e63'; q.font = '800 64px "Baloo 2",sans-serif'; q.fillText('Sprangan', 28, 76); q.globalAlpha = .55; for (let i = 0; i < 7; i++) for (const x of [28, 200]) q.fillRect(x, 112 + i * 21, 150 - (i * 37 + x) % 48, 7); q.globalAlpha = 1; q.strokeStyle = '#e2582f'; q.lineWidth = 9; q.strokeRect(392, 104, 92, 120); q.strokeStyle = '#1f4e63'; q.lineCap = 'round'; q.beginPath(); q.moveTo(470, 116); q.lineTo(436, 160); q.lineTo(428, 192); q.lineTo(410, 204); q.moveTo(428, 192); q.lineTo(440, 212); q.stroke(); q.fillStyle = '#1f4e63'; q.beginPath(); q.arc(424, 150, 9, 0, 7); q.fill();
  const tx = new T3.CanvasTexture(cv), b = new T3.Mesh(new T3.PlaneGeometry(3, 1.68), new T3.MeshLambertMaterial({ map: tx })); b.rotation.y = PI / 2; b.position.set(OX + 13.45, FOOT + 1.75, OZ - 10.5); scene.add(b); W.solid(OX + 13.4, OZ - 10.5, .3, 3.4, FOOT + 2.7); };
const ANCHOR = new V3(wall(19, -1) + .7, 19.6, -1);

/* ---------- Kaðallinn ---------- */
let rope, tail, knot; const UP = new V3(0, 1, 0), tv = new V3(), tq = new T3.Quaternion();
const span = (o, a, b) => { tv.subVectors(b, a); const l = tv.length(); o.position.copy(a).addScaledVector(tv, .5); o.quaternion.setFromUnitVectors(UP, tv.multiplyScalar(1 / max(l, .01))); o.scale.set(1, l, 1); };
const world = (v, o = new V3()) => o.set(OX + v.x, FOOT + v.y, OZ + v.z), aW = world(ANCHOR);
const hang = t => { const e = new V3(ANCHOR.x + .5 + sin(t * .7) * .25, 1.1, ANCHOR.z + sin(t * .9) * .5); world(e, e); span(rope, aW, e); tail.visible = false; knot.position.copy(e); };
SPRANG.init = scene => { buildWall(scene); buildLedges(scene);
  for (let z = -HALF + 1; z < HALF; z += 2) { const x = max(wall(1, z), wall(3, z)) - .1, back = -17; W.solid(OX + (x + back) / 2, OZ + z, x - back, 2, FOOT + roof(z)); }
  const m = new T3.MeshLambertMaterial({ color: '#e0cfa2' }), g = new T3.CylinderGeometry(.055, .055, 1, 6); rope = new T3.Mesh(g, m); tail = new T3.Mesh(g, m); knot = new T3.Mesh(ball(.13, 10), m); rope.castShadow = true; for (const o of [rope, tail, knot]) { o.frustumCulled = false; scene.add(o); } hang(0); };

/* ---------- Leiðin: hvar hendurnar eru á hverju augnabliki. Endurtekningin notar sömu tölur. ---------- */
const LEN = { flug: 2.3, snuningur: 2.6, hringur: 3.7, kollhnis: 3, tvofaldur: 3.8 }, LAND = 2.1, HAND = 1.95;
const OUT = [4, 5.5, 6.6, 7.2, 6.4], LEFT = [5, 7.4, 8.2, 7.2, 5];
const onWall = (h, z) => new V3(wall(h, z) + .85, h + HAND, z);
const plan = (i, hits) => { const [, , h, z0, , T] = S[i], segs = []; let t = 0; T.forEach((k, n) => { const kind = hits[n] ? k : 'flug', d = LEN[kind]; segs.push({ kind, hit: !!hits[n], t0: t, d, side: n % 2 ? -1 : 1, last: n === T.length - 1 }); t += d; }); return { h, z0, zl: LEFT[i], segs, i, land: t, end: t + LAND }; };
/* Hæðin fylgir kaðlinum: hann er alltaf jafn langur meðan sveiflast er */
const touch = (p, z, arc) => { let x = wall(p.h, z) + .85; for (let i = 0; i < 3; i++) x = lerp(x, wall(arc(x, z) - HAND * .6, z) + .85, .8); return new V3(x, arc(x, z), z); };
const pathAt = (p, t, out) => { const start = onWall(p.h, p.z0), r = ANCHOR.distanceTo(start), arc = (x, z) => ANCHOR.y - sqrt(max(4, r * r - (x - ANCHOR.x) ** 2 - (z - ANCHOR.z) ** 2));
  if (t >= p.land) { const u = clamp((t - p.land) / 1.5), e = p.segs[p.segs.length - 1], z = e.side > 0 ? p.zl : p.z0, s = touch(p, z, arc), g = new V3(9.5, HAND, -1 + z * .1); out.set(lerp(s.x, g.x, sin(u * PI / 2)), 0, lerp(s.z, g.z, ss(0, 1, u))); out.y = lerp(arc(s.x, s.z), HAND, u * u * (2.2 - 1.2 * u)); out.y = max(HAND, min(out.y, lerp(arc(out.x, out.z), HAND, ss(.5, 1, u)))); return out; }
  const s = p.segs.find(q => t < q.t0 + q.d) || p.segs[p.segs.length - 1], u = clamp((t - s.t0) / s.d), laps = s.kind === 'hringur' ? 3 : 1, a = s.side > 0 ? p.z0 : p.zl, b = s.side > 0 ? p.zl : p.z0, z = (a + b) / 2 + (a - b) / 2 * cos(PI * u * laps), e = sin(PI * u);
  const far = OUT[p.i] * (s.kind === 'tvofaldur' ? 1.12 : 1), x0 = lerp(touch(p, a, arc).x, touch(p, b, arc).x, (1 - cos(PI * u * laps)) / 2); let x = laps > 1 ? x0 + far * (.62 * (1 - (1 - e) ** 2) + .38 * sin(PI * u * laps) * e) : x0 + far * e ** 1.15; const y = arc(x, z); x = max(x, wall(y - HAND * .5, z) + .85); return out.set(x, y, z); };

/* ---------- Klifrið: upp hjá Almenningi og þaðan syllu af syllu. Leiðin er mæld á klettinum sjálfum svo persónan fari aldrei inn í hann ---------- */
const ray = new T3.Raycaster(), rd = new V3(-1, 0, 0), BODY = .5, STEP = .95, routes = [];
const surf1 = (y, z) => { ray.set(at3(26, y, z), rd); const h = ray.intersectObjects(ROCK, false); return h.length ? h[0].point.x - OX : wall(y, z); }, at3 = (x, y, z) => new V3(OX + x, FOOT + y, OZ + z);
const surf = (y, z) => [-.22, 0, .22].map(d => surf1(y, z + d)).sort((a, b) => a - b)[1]; // miðgildi, svo grasstrá telji ekki með
const clear = (y, z) => BODY + max(...[.15, .6, 1.05, 1.5].map(d => surf(max(.1, y + d), z)));
const stand = i => { const [, , h, z] = S[i], x = wall(h, z); return new V3(clamp(clear(h, z) - .1, x + .75, x + 1.25), h, z); };
const route = i => { if (routes[i]) return routes[i]; const stops = i ? S.map((_, n) => n).slice(1, i + 1) : [0], N = [], z = S[stops[0]][3], put = (v, o) => N.push({ v, ...o }); put(new V3(clear(0, z) + .25, 0, z), {}); let a = N[0].v;
  for (const n of stops) { const b = stand(n), y1 = b.y - .8, m = max(1, Math.round(hypot(y1 - a.y, b.z - a.z) / STEP)); for (let j = 1; j <= m; j++) { const y = lerp(a.y, y1, j / m), q = lerp(a.z, b.z, j / m); put(new V3(clear(y, q), y, q), { hold: 1 }); }
    put(new V3(max(clear(b.y + .05, b.z), surf(b.y - .15, b.z) + .3), b.y + .05, b.z), { hold: 1, brun: 1 }); put(b, { sylla: n }); a = b; }
  N.forEach((p, k) => { if (p.hold) { const s = k % 2 ? -1 : 1, y = p.brun ? N[k + 1].v.y + .1 : p.v.y + 1.45, q = p.v.z + s * .3; p.grip = at3(surf(y, q) + .06, y, q); } });
  return routes[i] = { N, c: new T3.CatmullRomCurve3(N.map(p => p.v), false, 'centripetal') }; };
SPRANG.route = route; SPRANG.surf = surf;
let mark; const showMark = clock => { const n = st.phase === 'up' && st.walk >= 1 && st.R.N[st.k + 1], on = !!(n && n.hold); if (!mark) { mark = new T3.Mesh(new T3.TorusGeometry(.17, .045, 8, 20), new T3.MeshBasicMaterial({ color: '#ffd23e' })); mark.rotation.y = PI / 2; mark.add(new T3.Mesh(ball(.075, 10), mark.material)); ROCK[0].parent.add(mark); } mark.visible = on; if (on) { mark.position.copy(n.grip); mark.scale.setScalar(1 + sin(clock * 8) * .14); } };

/* ---------- Ástandið ---------- */
const st = SPRANG.st = { phase: '' }, call = SPRANG.call = {}; // game.js fyllir út: hljóð, texti á skjá og lokin
/* k = síðasta hald, m = hversu langt í það næsta (0 til 1). Hver ýting grípur í næsta hald; annars klifrar persónan sjálf, bara hægar. */
SPRANG.start = (i, from, cam) => { Object.assign(st, { phase: 'up', i, t: 0, real: 0, hits: S[i][5].map((_, n) => !n), said: -1, shot: -1, tries: {}, replay: false, slow: 1, R: route(i), k: 0, m: 0, bid: 0, tap: false, ytt: 0, walk: from ? 0 : 1, rope: 0, swoop: !!cam, limb: null, yaw: null }); const a = st.R.N[0].v; st.from = from ? new V3(from.x - OX, 0, from.z - OZ) : a.clone(); st.wt = clamp(st.from.distanceTo(a) / 5, .25, 1.8); if (cam) { eye.copy(cam.position); cam.getWorldDirection(look).multiplyScalar(8).add(eye); } };
const climb = dt => { if (st.walk < 1) { st.walk = min(1, st.walk + dt / st.wt); return; } const N = st.R.N, a = N[st.k], b = N[st.k + 1];
  if (!st.m) { st.bid += dt; const rest = a.sylla !== undefined ? .4 : 0; if (b.hold && !st.tap && st.bid < rest + .35 || st.bid < rest) return; st.hradi = b.hold ? st.tap ? .27 : .45 : .4; if (b.hold) { if (st.tap) st.ytt++; call.grip(st.k, st.tap); } st.tap = false; }
  st.m += dt / st.hradi; if (st.m < 1) return; st.k++; st.m = 0; st.bid = 0; const n = N[st.k].sylla; if (n === undefined) return; st.tap = false; const last = st.k === N.length - 1; call.sylla(n, last && st.ytt >= N.filter(p => p.hold).length - 1, at3(N[st.k].v.x, N[st.k].v.y + 1, N[st.k].v.z)); if (last) { st.phase = 'ready'; st.t = 0; } };
SPRANG.holds = () => st.phase === 'up' && st.walk >= 1;
SPRANG.stop = () => { st.phase = ''; };
const fly = replay => { st.phase = 'fly'; st.t = 0; st.replay = replay; st.said = -1; st.done = false; st.shot = -1; st.plan = plan(st.i, st.hits); call.sound('go'); };
/* Hvenær á að spyrna næst: tíminn þangað til fætur snerta vegginn */
SPRANG.next = () => { if (st.phase !== 'fly' || st.replay) return null; const n = st.plan.segs.findIndex(s => st.t < s.t0 + s.d) + 1; if (!n || n >= S[st.i][5].length || st.tries[n]) return null; return { n, left: st.plan.segs[n].t0 - st.t, win: .62 - st.i * .05 }; };
SPRANG.press = () => { if (st.phase === 'up') { if (SPRANG.holds() && (!st.m || st.m > .4)) st.tap = true; return; } if (st.phase === 'ready') { if (st.t > .8) fly(false); return; } const q = SPRANG.next(); if (!q || q.left > 1.25) return; st.tries[q.n] = true; const ok = q.left < q.win; if (ok) { st.hits[q.n] = true; st.plan = plan(st.i, st.hits); } call.sound(ok ? 'hit' : 'miss'); };
SPRANG.replay = () => { if (st.phase === 'done') fly(true); };
SPRANG.again = () => { const i = st.i; SPRANG.start(i); st.k = st.R.N.length - 1; st.phase = 'ready'; };
SPRANG.stars = () => { const n = st.hits.length - 1, k = st.hits.filter(Boolean).length - 1; return n ? 1 + Math.floor(2 * k / n) : 3; };
const segAt = t => st.plan.segs.findIndex(s => t < s.t0 + s.d);
SPRANG.upd = dt => { st.real += dt; if (st.phase === 'up') { st.t += dt; climb(dt); return; } if (st.phase === 'ready' || st.phase === 'done') { st.t += dt; return; } if (st.phase !== 'fly') return;
  /* Hægir á í miðju stökki, meira eftir því sem ofar er farið, og aðeins við vegginn svo hægt sé að spyrna */
  const s = st.plan.segs[segAt(st.t)], u = s ? (st.t - s.t0) / s.d : 0, trick = s && s.hit && s.kind !== 'flug', q = SPRANG.next(); const want = trick && u > .22 && u < .7 ? 1 - .15 * st.i : q && q.left < .8 ? .72 : !s && st.i > 1 && st.t - st.plan.land < .9 ? .62 : 1; st.slow = lerp(st.slow, want, min(1, dt * 7)); st.t += dt * st.slow;
  const n = segAt(st.t); if (n >= 0 && n !== st.said) { st.said = n; const e = st.plan.segs[n]; if (n) call.sound('kick'); call.caption(e.hit ? SPRANG.STOKK[e.kind] : n ? 'Næstum!' : SPRANG.STOKK.flug, e.hit); if (e.hit && n) call.spark(st.pos, st.i); }
  if (!st.done && st.t > st.plan.land + 1.5) { st.done = true; call.sound('land'); call.land(st.pos, st.i, SPRANG.stars()); } if (st.t > st.plan.end + (st.i > 2 ? .9 : .3)) { st.phase = 'done'; st.t = 0; call.done(st.replay); } };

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
    world(P, g.position); g.rotation.order = 'YXZ'; g.rotation.set(st.lean, st.yaw, 0); limbs(k, ...st.limb); st.pos.copy(g.position); st.pos.y += 1; if (!ready) { hang(clock); return; } (st.rp ||= new V3()).copy(g.position); (st.rq ||= new T3.Quaternion()).copy(g.quaternion); st.rope = min(1, st.rope + dt / .45); reach = ss(0, 1, st.rope); }
  else if (st.phase === 'fly' || st.phase === 'done') { const t = st.phase === 'done' ? st.plan.end + 1 : st.t; pathAt(st.plan, t, P); pathAt(st.plan, t + .05, Q); pathAt(st.plan, max(0, t - .05), foot); fwd.subVectors(Q, foot); const landed = clamp((t - st.plan.land - 1.1) / .4), s = st.plan.segs[segAt(t)], u = s ? clamp((t - s.t0) / s.d) : 1;
    up.subVectors(ANCHOR, P).normalize().lerp(UP, landed).normalize(); if (fwd.lengthSq() < 1e-4) fwd.set(1, 0, .2); fwd.normalize(); fwd.lerp(tv.set(1, 0, 0), landed); st.face.lerp(fwd, .25).normalize(); fwd.copy(st.face); frame(up, fwd);
    const e = s ? ss(.16, .8, u) : 0; if (s && s.kind === 'snuningur') spin = e * PI * 4; if (s && s.kind === 'hringur') spin = e * PI * 2; if (s && s.kind === 'kollhnis') flip = -ss(.2, .74, u) * PI * 2; if (s && s.kind === 'tvofaldur') flip = -ss(.14, .8, u) * PI * 4;
    const tuck = flip ? sin(clamp((u - .14) / .66) * PI) : 0, near = s ? max(0, 1 - min(u, 1 - u) * 7) : 0;
    g.quaternion.copy(qa); if (spin) g.quaternion.multiply(tq.setFromAxisAngle(UP, spin)); if (flip) g.quaternion.multiply(tq.setFromAxisAngle(tv.set(1, 0, 0), flip));
    if (near > 0 && s) { tq.setFromRotationMatrix(M.makeBasis(side.set(0, 0, 1), UP, fwd.set(-1, 0, 0))); g.quaternion.slerp(tq, near * .75); }
    world(P, st.pos); st.pos.addScaledVector(up, -1); up.set(0, 1, 0).applyQuaternion(g.quaternion); g.position.copy(st.pos).addScaledVector(up, -.95 * sz);
    if (st.phase === 'fly' && !st.replay && t < .5 && st.rp) { const w = 1 - ss(0, .5, t); g.position.lerp(st.rp, w); g.quaternion.slerp(st.rq, w); } // mjúkt af syllunni
    if (landed > 0) { const h = landed >= 1 ? max(0, sin((t - st.plan.land - 1.5) * 7)) * (st.phase === 'done' ? abs(sin(clock * 5)) * .3 : .1) : 0; g.position.y = max(FOOT + h, lerp(g.position.y, FOOT, landed)); }
    if (landed > .6) limbs(k, -2.7 + sin(clock * 9) * .2, -2.7 - sin(clock * 9) * .2, landed < 1 ? -.7 : 0, landed < 1 ? -.7 : 0, .55); else if (tuck > .05) limbs(k, -2.9 + tuck, -2.9 + tuck, -1.9 * tuck, -1.9 * tuck); else if (near > 0) limbs(k, -2.7, -2.9, -1.2 * near, -.75 * near); else if (s && s.kind === 'hringur') { limbs(k, -2.95, -1.5, .5, .75, .9); k.aL.rotation.z = -.1; } else if (s && s.kind === 'snuningur') limbs(k, -2.95, -2.95, .1, -.9); else limbs(k, -2.95, -2.8, .55 * sin(u * PI), .15 - .7 * sin(u * PI));
    if (landed > .6) { hang(clock); return; } }
  g.updateMatrixWorld(true); hand.set(0, -.43, 0); k.aL.localToWorld(hand); foot.set(0, -.43, 0); k.aR.localToWorld(foot); if (st.phase === 'fly' && st.plan.segs[segAt(st.t)]?.kind !== 'hringur') hand.lerp(foot, .5); if (reach < 1) { hang(clock); hand.lerpVectors(knot.position, hand, reach); } span(rope, aW, hand); tail.visible = true; const low = max(.15, min(hand.y - FOOT - .1, 3.2)); foot.copy(hand).add(tv.subVectors(hand, aW).normalize().multiplyScalar(low * .5)); foot.y = max(FOOT + .1, hand.y - low); span(tail, hand, foot); knot.position.copy(foot); };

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
const CUTS = [['vitt'], ['vitt', 'eltir'], ['vitt', 'undir', 'hring'], ['undir', 'eltir', 'haegri', 'hring'], ['ofan', 'undir', 'hring', 'eltir', 'hring']], AGAIN = [['undir'], ['undir', 'hring'], ['ofan', 'haegri', 'hring'], ['ofan', 'undir', 'hring', 'haegri'], ['haegri', 'ofan', 'undir', 'hring', 'undir']];
SPRANG.shoot = (cam, dt) => { const h = S[st.i][2], p = st.pos; let name = 'vitt', id = 'v'; if (st.phase === 'ready') { name = 'haegri'; id = 'r'; }
  if (st.phase === 'done' || st.phase === 'fly' && st.t > st.plan.land + .55) { name = 'lending'; id = 'l'; } else if (st.phase === 'fly') { const n = max(0, segAt(st.t)), L = (st.replay ? AGAIN : CUTS)[st.i]; name = segAt(st.t) < 0 ? L[L.length - 1] : L[n]; id = 'f' + n + name + st.replay; }
  const upp = st.phase === 'up' || st.phase === 'ready'; if (upp) { const y = p.y - FOOT - 1; wantEye.copy(p).add(tv.set(5.2 + y * .14, 1 - y * .06, 3.9)); wantLook.copy(p); wantLook.y += .7; id = 'v'; if (st.phase === 'ready') { wantEye.copy(p).add(tv.set(4.6, .9, 4.4)); wantLook.copy(p).add(tv.set(.8, .3, .4)); } } let fov = upp ? 55 : SHOT[name](p, st.real, h);
  if (cam.aspect < 1) { fov += 14; wantEye.x += 3; } const cut = st.shot !== id && !(upp && st.swoop), k = cut ? 1 : upp ? 1 - Math.exp(-dt * 3.2) : min(1, dt * (name === 'hring' || name === 'eltir' ? 6 : 9)); st.shot = id; st.shotName = name; eye.lerp(wantEye, k); look.lerp(wantLook, k); if (st.phase === 'fly' && st.i > 1 && st.slow > .9) { eye.y += sin(st.real * 31) * .012 * st.i; }
  eye.y = max(eye.y, FOOT + .6); cam.position.copy(eye); cam.lookAt(look); fov -= (1 - st.slow) * 9; if (abs(cam.fov - fov) > .05) { cam.fov = cut ? fov : lerp(cam.fov, fov, min(1, dt * 8)); cam.updateProjectionMatrix(); } };
SPRANG.wall = wall; SPRANG.foot = FOOT; SPRANG.path = (i, hits, t, o) => { const p = plan(i, hits); pathAt(p, t, o); return p; };
}
