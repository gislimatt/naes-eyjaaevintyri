/* Íslenski hesturinn: líkan og gangtegundir. Hvar hestarnir eru og hvernig er riðið stendur í game.js. */
{
const T3 = THREE, { ball, spun, lock, mesh, shade } = PERS.tools, { sin, cos, PI, max, min, abs, hypot, atan2 } = Math;
const V = (x, y, z) => new T3.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k;

/* Belgur eftir ferli í lóðréttum fleti: hver lykill er [y, z, hálf breidd, hálf þykkt] */
const belgur = (K, n = 18, m = 18) => {
  const at = t => { const u = t * (K.length - 1), i = min(K.length - 2, Math.floor(u)), f = u - i, q = j => K[max(0, min(K.length - 1, j))]; return K[0].map((_, c) => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return b + .5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }); };
  const P = [], I = [];
  for (let j = 0; j <= n; j++) { const [y, z, w, h] = at(j / n), p = at(max(0, j / n - .02)), q = at(min(1, j / n + .02)), dy = q[0] - p[0], dz = q[1] - p[1], l = hypot(dy, dz) || 1;
    for (let i = 0; i < m; i++) { const a = i / m * PI * 2, s = sin(a) * max(.004, w), c = cos(a) * max(.004, h); P.push(s, y + c * dz / l, z - c * dy / l); } }
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const leggur = (a, b, h, mid = (a + b) / 2) => spun([[.001, -h - b * .6], [b * .8, -h - b * .3], [b, -h], [mid, -h * .55], [a, -h * .1], [a * .8, a * .5], [.001, a * .8]], 12);

/* [nafn, búkur, fax og tagl, neðri fætur, blesa, skjóttur] */
const LITIR = PERS.HESTAR = [
  ['Rauður', '#b0673a', '#c98a52', '#94522e', 1, 0],
  ['Móri', '#8b7c70', '#2e2927', '#38302c', 0, 0],
  ['Leira', '#dcbf8c', '#f3e8cf', '#cba672', 0, 0],
  ['Jarpur', '#6e4028', '#26201e', '#2c2320', 0, 0],
  ['Skjóna', '#3b322e', '#efe7d8', '#efe7d8', 1, 1]];

/* Litun eftir á: dekkra ofan á baki, dekkri neðri fætur og hvítar skellur */
const lita = (o, f) => { const p = o.geometry.attributes.position, c = o.geometry.attributes.color, k = new T3.Color(); for (let i = 0; i < p.count; i++) { k.setRGB(c.getX(i), c.getY(i), c.getZ(i)); f(k, p.getX(i), p.getY(i), p.getZ(i)); c.setXYZ(i, k.r, k.g, k.b); } return o; };

PERS.hestur = i => {
  const [, A, F, L, blesa, skjott] = LITIR[i % LITIR.length], g = new T3.Group(), hvitt = new T3.Color('#f1ebde'), dokk = new T3.Color(shade(A, -.35)), ljos = new T3.Color(shade(A, .22)), sokk = new T3.Color(L);
  const hopur = (to, x, y, z) => { const j = new T3.Group(); j.position.set(x, y, z); to.add(j); return j; };
  const skella = (k, x, y, z) => { if (skjott && sin(z * 5.2 + 1.1 + x * 1.5) + sin(y * 6.1 + z * 2.3) * .7 > .55) k.copy(hvitt); };
  g.rotation.order = 'YXZ';
  const bolur = hopur(g, 0, 0, 0);
  bolur.add(lita(mesh([[belgur([[1.14, -.80, .02, .03], [1.14, -.76, .17, .19], [1.12, -.60, .275, .315], [1.08, -.34, .30, .335], [1.045, -.05, .315, .345], [1.06, .24, .30, .355], [1.08, .48, .24, .325], [1.08, .64, .14, .20], [1.08, .69, .02, .03]], 30, 24), A]]),
    (k, x, y, z) => { k.lerp(ljos, max(0, .95 - y) * 1.1); k.lerp(dokk, max(0, y - 1.32) * 2.2); skella(k, x, y, z); }));

  /* Háls, makki, haus */
  const hals = hopur(bolur, 0, 1.16, .44);
  hals.add(lita(mesh([[belgur([[-.16, -.16, .16, .22], [-.02, .02, .19, .29], [.17, .17, .14, .235], [.36, .30, .105, .175], [.50, .38, .088, .14], [.58, .42, .05, .07], [.60, .43, .01, .01]], 20, 18), A]]), (k, x, y, z) => skella(k, x, y + 1.16, z + .44)));
  const haus = hopur(hals, 0, .54, .40); haus.scale.setScalar(1.08);
  haus.add(lita(mesh([[belgur([[.10, -.13, .01, .02], [.095, -.10, .075, .09], [.05, .00, .108, .135], [-.05, .12, .10, .13], [-.165, .235, .078, .098], [-.265, .33, .068, .08], [-.335, .395, .066, .074], [-.375, .435, .04, .045], [-.385, .445, .004, .004]], 26, 16), A],
    ...[-1, 1].flatMap(s => [[new T3.ConeGeometry(.043, .16, 8), A, s * .062, .215, -.045, .12, 0, s * -.16, 1, 1, .6], [new T3.ConeGeometry(.026, .11, 6), shade(A, -.45), s * .062, .205, -.027, .12, 0, s * -.16, 1, 1, .5],
      [ball(.037, 12), '#17130f', s * .096, .033, .085, 0, 0, 0, .62, 1, 1.1], [ball(.011, 6), '#fffaf0', s * .118, .049, .097], [ball(.038, 10), shade(A, -.3), s * .091, .062, .080, .5, 0, 0, .55, .35, 1.15], [ball(.014, 8), '#1b1411', s * .045, -.315, .432, 0, 0, 0, .7, 1.2, .8]])]),
    (k, x, y, z) => { if (z > .30 && y < -.2) k.lerp(new T3.Color(skjott ? '#d9b8a8' : shade(A, -.5)), min(.8, (z - .30) * 5)); if (blesa && z > .02 && abs(x) < .034 + max(0, .25 - z) * .05 && y > -.02 - (z - .02) * .92 && k.r > .02 && y < .11) k.copy(hvitt); }));
  const makki = [], ry = V(0, 0, 0); let sl = 7 + i * 3; const rnd = () => (sl = (sl * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 26; j++) { const t = j / 25, y = .62 - t * .44, z = .27 - t * .40, s = j % 3 === 2 ? -1 : 1, l = .36 + rnd() * .14 + sin(t * PI) * .14, h = shade(F, (rnd() - .5) * .28); makki.push([lock([s * -.015, y, z], [s * (.13 + t * .07), y + .05, z - .02], [s * (.155 + t * .075), y - l, z + .02 + rnd() * .10], .078, 1), h]); }
  hals.add(mesh(makki));
  haus.add(mesh([0, 1, 2, 3, 4].map(j => [lock([0, .15, -.07], [(j - 2) * .028, .25, .07], [(j - 2) * .050, -.05 - (j % 2) * .05, .20 + (j % 2) * .02], .050, 1), shade(F, (j % 3 - 1) * .1)])));

  /* Beislið og gæran, bara þegar einhver situr á baki */
  const reidtygi = hopur(bolur, 0, 0, 0), taumar = hopur(haus, 0, 0, 0);
  reidtygi.add(mesh([[ball(.34, 18), '#f3ecdc', 0, 1.23, .02, 0, 0, 0, 1.0, .60, 1.05], [ball(.22, 16), '#6b3f27', 0, 1.405, .02, 0, 0, 0, .85, .32, 1.15], [new T3.TorusGeometry(.35, .017, 6, 30), '#5a3521', 0, 1.055, .14, 0, 0, 0, .94, 1.04, 1]]));
  taumar.add(mesh([[new T3.TorusGeometry(.096, .010, 6, 22), '#5a3521', 0, -.16, .232, -.74, 0, 0, .90, 1.12, 1], [new T3.TorusGeometry(.125, .010, 6, 22), '#5a3521', 0, .045, .005, .40, 0, 0, .92, 1.2, 1]])); reidtygi.visible = taumar.visible = false;

  /* Taglið */
  const tagl = hopur(bolur, 0, 1.27, -.74); tagl.add(mesh(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * PI * 2, r = j ? .075 : 0; return [lock([0, .02, .04], [sin(a) * r, .02, -.20 + cos(a) * .03], [sin(a) * r * 1.6, -.82 - (j % 3) * .06, -.13 + cos(a) * r], .068, 1), shade(F, (j % 3 - 1) * .12)]; })));

  /* Fætur: [hlið, z, framfótur]. Röð: vinstri fram, hægri fram, vinstri aftur, hægri aftur */
  const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, fr]) => { const o = hopur(bolur, s * (fr ? .145 : .155), fr ? .93 : .97, fr ? .42 : -.54), hop = (k, x, y) => { k.lerp(sokk, min(1, max(0, -.22 - y) * 6)); };
    o.add(lita(mesh([[fr ? leggur(.125, .062, .46, .078) : leggur(.19, .068, .48, .10), A, 0, 0, 0, 0, 0, 0, fr ? .85 : .72, 1, fr ? 1.05 : 1.12]]), hop));
    const n = hopur(o, 0, fr ? -.46 : -.48, 0); n.add(mesh([[ball(fr ? .066 : .070, 10), L, 0, 0, .004, 0, 0, 0, .92, 1, 1.05], [leggur(.060, .046, .33, .045), L], [ball(.053, 10), L, 0, -.335, -.012, 0, 0, 0, 1, 1.15, 1.15], [spun([[.001, 0], [.078, 0], [.060, .09], [.001, .095]], 14), '#35302c', 0, fr ? -.47 : -.49, .012, 0, 0, 0, .95, 1, 1.12], ...[-1, 0, 1].map(q => [lock([q * .02, -.31, -.035], [q * .03, -.36, -.09], [q * .03, -.44, -.075], .024, 1), shade(L, -.12)])]));
    return { o, n, fr, s }; });
  return { g, bolur, hals, haus, tagl, legs, reidtygi, taumar, fasi: 0, bit: 0, bak: 1.42 }; };

/* Fótaröðin í gangtegundunum: hvenær hver fótur lendir. Fet og tölt eru fjórtakta, stökkið þrítakta */
const TAKT = { tolt: [.25, .75, 0, .5], stokk: [.62, .40, .10, 0] };
/* m = 0 kyrr, 1 fet, 2 tölt, 3 stökk; brot á milli blandar */
PERS.hestaganga = (h, { dt, sp, t, bit = 0, stokk = 0 }) => {
  const k = min(1, sp / 1.2), hr = sp > 10.5 ? min(1, (sp - 10.5) / 2.5) : 0, T = min(1, max(0, (sp - 3) / 4)), skref = lerp(lerp(1.5, 2.5, T), 5.2, hr);
  h.fasi = (h.fasi + dt * sp / skref) % 1; h.bit += (bit - h.bit) * min(1, dt * 3); h.lofta = (h.lofta || 0) + (stokk - (h.lofta || 0)) * min(1, dt * 9);
  const A = lerp(lerp(.30, .46, T), .68, hr) * k, B = lerp(lerp(.55, 1.15, T), 1.25, hr) * k, f = h.fasi * PI * 2;
  h.legs.forEach(({ o, n, fr }, i) => { let u = f - TAKT.tolt[i] * PI * 2, v = f - TAKT.stokk[i] * PI * 2, a = lerp(cos(u), cos(v), hr) * A, b = max(0, lerp(sin(u), sin(v), hr)) * B;
    const lyft = fr ? T * (1 - hr) * .20 * k * max(0, sin(u)) : 0; a -= lyft; if (!fr) b *= .75; a = lerp(a, fr ? -.75 : .75, h.lofta); b = lerp(b, fr ? 1.35 : .35, h.lofta);
    o.rotation.x += ((fr ? 0 : -.10) + a - (fr ? h.bit * (i ? .18 : -.12) : 0) - o.rotation.x) * min(1, dt * 26); n.rotation.x += ((fr ? 0 : .13) + b - n.rotation.x) * min(1, dt * 26); });
  const v = sin(f * 2), w = sin(f); h.hopp = (T * (1 - hr) * .018 * v + hr * .10 * (w * .5 + .5)) * k + (1 - T) * k * .012 * v; h.bolur.position.y = h.hopp; h.bolur.rotation.x = hr * .075 * cos(f) - h.lofta * .22;
  const ro = 1 - k; h.hals.rotation.x = lerp(.06 - T * .20 * (1 - hr) + hr * (.22 + cos(f) * .10) + (1 - T) * k * .05 * v + ro * sin(t * .9 + h.fasi) * .03, 1.72, h.bit); h.haus.rotation.x = lerp(.05 + T * (1 - hr) * .16 - hr * .22, -.62, h.bit) + h.bit * sin(t * 5.5) * .035; h.haus.rotation.y = ro * (1 - h.bit) * sin(t * .43 + 2) * .22;
  h.tagl.rotation.x = .10 + T * .28 + hr * .55 + (1 - k) * .02; h.tagl.rotation.z = sin(t * (1.6 + k * 4)) * (.10 + ro * .06); };
}
