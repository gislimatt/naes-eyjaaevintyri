/* Hellar: gengið inn um op í hrauninu, svo lýsir maður um veggina með ennisljósinu og leitar. Páskahellir er sá fyrsti. */
const HELLIR = {};
{
const T3 = THREE, { ball, mesh, shade } = PERS.tools, { sin, cos, PI, max, min, abs, sqrt, floor, hypot } = Math, HAED = 420, L0 = 15;
const h1 = (x, y, z) => { const v = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - floor(v); }, sm = t => t * t * (3 - 2 * t);
const suda = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), a = sm(x - i), b = sm(y - j), c = sm(z - k), l = (p, q, t) => p + (q - p) * t, g = (p, q, r) => h1(i + p, j + q, k + r); return l(l(l(g(0, 0, 0), g(1, 0, 0), a), l(g(0, 1, 0), g(1, 1, 0), a), b), l(l(g(0, 0, 1), g(1, 0, 1), a), l(g(0, 1, 1), g(1, 1, 1), a), b), c) * 2 - 1; };
const mjuk = (a, b, v) => sm(min(1, max(0, (v - a) / (b - a))));
/* ---------- Berg: útlitið á hrauninu að innan. Sér svo það megi stilla við útlit alls leiksins á einum stað ---------- */
HELLIR.BERG = { grunnur: '#3b3531', rod: '#583b2e', okkur: '#6e5c44', kaldur: '#2f2e30', skan: '#a39b86', mosi: '#4d6a22', mosi2: '#86a03a' };
const B = HELLIR.BERG, glv = h => { const c = new T3.Color(h); return `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`; };
/* Miðlína ganganna sveigir aðeins og þau þrengjast innst */
const mid = z => [sin(z * .22) * .9 * mjuk(-2, -9, z), 0], lok = z => sqrt(max(0, 1 - max(0, min(1, (-7.2 - z) / 2.5)) ** 4)), breidd = z => (2.75 + .4 * sin(z * .9) + .25 * sin(z * 2.1 + 1)) * lok(z), haed = z => (2.85 - .45 * mjuk(-3, -9, z) + .25 * sin(z * 1.3 + 1)) * (.12 + .88 * lok(z));
/* Gatið í þakinu, hægra megin við miðju: þar hrundi þakið, grjótið liggur undir og dagsbirtan fellur inn */
const GAT = { x: 1.8, z: -4.5 }, POLL = { x: .15, z: -5.0, r: 1.0, y: .05 };
/* A er á vinstri veggnum og varpað eftir x, B er innst, á bak við lausa steininn */
const TA = { z: -1.7, y: 1.25, w: 2.5, h: 1.5 }, TB = { x: -.62, y: .88, w: 2.0, h: 1.25 }, STEINN = { x: -.55, z: -8.95, fra: 1.6 };
const hryggur = (x, y, z) => 1 - abs(suda(x, y, z)) * 2;
const punktur = (z, a) => { const [mx] = mid(z), w = breidd(z), h = haed(z), s = sin(a), c = cos(a); let x = s * w, y = .62 - c * h * .78; const flot = (1 - .6 * mjuk(-7.6, -9, z)) * (s < -.3 ? 1 - .75 * mjuk(1.9, 1.1, abs(z - TA.z)) : 1);
  const n = (suda(x * .7 + 3, y * .8, z * .6) * .42 + suda(x * 1.6 + 9, y * 1.8, z * 1.5) * .22 + hryggur(x * 1.3, y * 1.5 + 4, z * 1.2) * .10 + suda(x * 4, y * 4, z * 4) * .07 + suda(x * 9, y * 9, z * 9) * .03) * flot; x *= 1 + n * .5; y = .62 + (y - .62) * (1 + n * .5);
  /* Hraunborð: láréttar rendur þar sem hraunáin stóð í stað og storknaði við veggina */
  if (abs(s) > .5 && y > .1 && y < 1.6) { const k = y * 3.1 + suda(x, 1, z * .5) * 1.2, r = k - floor(k); x *= 1 - .055 * mjuk(.45, .75, r) * (1 - mjuk(.9, 1, r)); }
  const gx = x + mx, dp = hypot(gx - POLL.x, (z - POLL.z) * 1.25); let g = .10 + .045 * sin(z * 5.6 + 2.6 * cos(x * 1.5) + suda(x, 3, z) * 3.4) + suda(x * 1.1, 7, z * 1.1) * .13 + suda(x * 3, 2, z * 3) * .05 + .16 * mjuk(1.5, .2, hypot(gx - GAT.x, z - GAT.z)); g -= .3 * mjuk(1.35, .6, dp + suda(gx * 2, 8, z * 2) * .25); g = max(g, POLL.y - .045); if (y < g) y = g;
  const sk = abs(abs(x) - w * .88); if (y < .6 && sk < .5) y += .38 * (1 - sk / .5) * (.6 + .6 * suda(x * 2, 1, z * 2)) * mjuk(-1, -3, z);
  if (y > 1.6) { const q = hypot(gx - GAT.x, z - GAT.z) * (1 + .3 * suda(gx * 1.7, 5, z * 1.7) + .12 * suda(gx * 5, 5, z * 5)); y += 1.7 * mjuk(1.2, .6, q) * mjuk(1.6, 2.1, y) + .28 * mjuk(2.4, 1.2, q); } return [gx, y, z]; };

/* Krítarteikningarnar: A er Eldfell með vörðu og klofnum steini, B er fernan á milli þeirra */
const krita = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - .5; const krit = (P, v = 8) => { for (let k = 0; k < 3; k++) { x.globalAlpha = .5; x.lineWidth = v * (.75 + k * .4); x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + r() * 5, b + r() * 5)); x.stroke(); } }; f(krit); x.globalAlpha = 1; const d = x.getImageData(0, 0, w, h); for (let i = 3, k = 0; i < d.data.length; i += 4, k++) d.data[i] *= .45 + .55 * h1(k % w >> 1, (k / w | 0) >> 1, 1); x.putImageData(d, 0, 0); return c; };
const hring = (a, b, u, v, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a + cos(i / n * 2 * PI) * u, b + sin(i / n * 2 * PI) * v]);
const varda = (k, a, b, s) => { k(hring(a, b - 7 * s, 22 * s, 9 * s), 5); k(hring(a + 2 * s, b - 23 * s, 17 * s, 8 * s), 5); k(hring(a - 2 * s, b - 38 * s, 13 * s, 7 * s), 5); k(hring(a + s, b - 51 * s, 8 * s, 6 * s), 5); };
const klofinn = (k, a, b, s) => { k([[a - 34 * s, b], [a - 38 * s, b - 24 * s], [a - 24 * s, b - 48 * s], [a - 9 * s, b - 52 * s], [a - 4 * s, b - 24 * s], [a - 10 * s, b], [a - 34 * s, b]], 6); k([[a + 10 * s, b], [a + 5 * s, b - 26 * s], [a + 12 * s, b - 50 * s], [a + 28 * s, b - 42 * s], [a + 38 * s, b - 20 * s], [a + 32 * s, b], [a + 10 * s, b]], 6); };
const MYND_A = () => krita(512, 320, k => { k([[14, 286], [80, 232], [140, 160], [196, 86], [228, 66], [262, 82], [316, 146], [392, 222], [500, 288]], 9); k([[204, 80], [228, 98], [252, 78]], 6); varda(k, 132, 262, .95); klofinn(k, 352, 266, .85); });
const MYND_B = () => krita(512, 320, k => { varda(k, 76, 262, 1.25); klofinn(k, 436, 262, 1.2); k([[222, 270], [222, 204], [238, 182], [272, 182], [288, 204], [288, 270], [222, 270]], 7); k([[222, 204], [288, 204]], 5); for (const a of [236, 256, 276]) k(Array.from({ length: 15 }, (_, i) => [a + sin(i * .8) * 9, 166 - i * 8]), 5); for (const a of [128, 160, 192, 318, 350, 382]) k([[a, 262], [a + 11, 262]], 6); });
HELLIR.teikning = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#3b3531'; x.fillRect(0, 0, 512, 320); for (let i = 0; i < 1500; i++) { x.fillStyle = h1(i, 1, 1) > .5 ? '#46403b' : '#312c29'; x.fillRect(h1(i, 2, 1) * 512, h1(i, 3, 1) * 320, 3 + h1(i, 4, 1) * 9, 2 + h1(i, 5, 1) * 5); } x.drawImage(MYND_B(), 0, 0); return c; };

let rum = null, efni = null, geisli = null, ryk = null, hella = null, rykA = 0; const st = HELLIR.st = { x: 0, y: .1, a: 0, b: 0, leitA: 0, leitB: 0, syn: '', nal: 0, steinn: 0, tog: 0, grip: null, hrist: 0, t: 0, yaw: 0, hal: 0 };
/* Náttúrulegur steinn: kúla sem er hoggin með sléttum brotum og svo gerð hrjúf */
const steinn = (d, s) => { const g = new T3.IcosahedronGeometry(1, d), p = g.attributes.position, N = [], v = new T3.Vector3(), H = new Map(), key = i => `${Math.round(p.getX(i) * 900)},${Math.round(p.getY(i) * 900)},${Math.round(p.getZ(i) * 900)}`; const K = Array.from({ length: p.count }, (_, i) => key(i)), F = Array.from({ length: 9 }, (_, i) => [new T3.Vector3(h1(s, i, 1) - .5, h1(s, i, 2) - .5, h1(s, i, 3) - .5).normalize(), .55 + h1(s, i, 4) * .3]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, l] of F) { const o = v.dot(n) - l; if (o > 0) v.addScaledVector(n, -o * .92); } const u = 1 + suda(v.x * 2 + s, v.y * 2, v.z * 2) * .13 + suda(v.x * 5 + s, v.y * 5, v.z * 5) * .06; p.setXYZ(i, v.x * u, v.y * u, v.z * u); }
  g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const o = H.get(K[i]) || [0, 0, 0]; o[0] += n.getX(i); o[1] += n.getY(i); o[2] += n.getZ(i); H.set(K[i], o); } for (let i = 0; i < p.count; i++) { const o = H.get(K[i]), l = hypot(...o) || 1; N.push(o[0] / l, o[1] / l, o[2] / l); } g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); return g; };
HELLIR.steinn = steinn;
/* Raðirnar þéttast innst svo endaveggurinn verði jafn hrjúfur og hinir */
const rod = u => u < .72 ? 3.2 - u / .72 * 10.4 : -7.2 - 2.5 * sqrt(sin((u - .72) / .28 * PI / 2));
const golf = (x, z) => { const [mx] = mid(z), s = (x - mx) / breidd(z), a = Math.asin(max(-.95, min(.95, s))); return punktur(z, a * .98)[1]; };

let R3 = null; HELLIR.init = (scene, renderer) => { if (rum) return; R3 = renderer || null; rum = new T3.Group(); rum.position.y = HAED; scene.add(rum); const N = 210, M = 190, P = [], C = [], I = [], hv = new T3.Color('#fff');
  for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { P.push(...punktur(rod(j / N), (i / M * 2 - 1) * PI)); C.push(1, 1, 1); }
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, d = a + M + 1; I.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const L = [], ST = [steinn(3, 1), steinn(3, 2), steinn(3, 7), steinn(2, 4), steinn(2, 5), steinn(1, 6)], set = (g0, r, x, z, q, u = .45) => L.push([g0, ['#ffffff', '#d8cfc8', '#e8d8cc', '#c9c9cf'][q % 4], x, golf(x, z) + r * u, z, h1(q, 5, 5) * 6, h1(q, 6, 6) * 6, h1(q, 7, 7) * 6, r, r * (.6 + h1(q, 8, 8) * .35), r * (.8 + h1(q, 9, 9) * .3)]);
  /* Hrunið undir gatinu: stórir steinar neðst, minni ofan á */
  for (let q = 0; q < 24; q++) { const a = q * 2.4, r = .28 * sqrt(q) * (.8 + h1(q, 1, 1) * .4); set(ST[q % 3], .44 - q * .011 + h1(q, 2, 2) * .1, GAT.x + sin(a) * r, GAT.z + cos(a) * r * .9, q, q < 7 ? .75 : .4); }
  for (let q = 0; q < 60; q++) { const z = 1.2 - h1(q, 11, 2) * 10, e = h1(q, 6, 6) > .5 ? 1 : -1; if (z < -6.8) continue; set(ST[3 + q % 2], .08 + h1(q, 4, 4) ** 2 * .3, mid(z)[0] + e * breidd(z) * (.62 + h1(q, 2, 9) * .22), z, q + 40); }
  for (let q = 0; q < 190; q++) { const z = 1.4 - h1(q, 21, 2) * 10, x = mid(z)[0] + (h1(q, 22, 1) * 2 - 1) * breidd(z) * .8; if (hypot(x - POLL.x, z - POLL.z) < 1 || z < -6.6 && x > -1.6) continue; set(ST[5], .02 + h1(q, 23, 4) ** 3 * .08, x, z, q + 110, .3); }
  /* Hraundropar: fáir, stuttir og í þyrpingum */
  for (let q = 0; q < 260; q++) { const kl = floor(q / 13), z = 1.2 - h1(kl, 1, 2) * 9.6 + (h1(q, 1, 9) - .5) * 1.1, a = PI - (h1(kl, 5, 1) - .5) * 1.7 + (h1(q, 2, 9) - .5) * .35, p = punktur(z, a), l = .05 + h1(q, 3, 3) ** 3 * .30; if (hypot(p[0] - GAT.x, z - GAT.z) < 1.35) continue; const kg = new T3.CylinderGeometry(.018 + l * .10, .006, l, 7, 3); L.push([kg, '#cfc2ba', p[0], p[1] - l * .40, p[2], (h1(q, 4, 9) - .5) * .25, 0, (h1(q, 6, 9) - .5) * .25]); }
  /* Rætur og strá hanga niður um gatið */
  const V = []; for (let q = 0; q < 90; q++) { const a = h1(q, 31, 1) * 2 * PI, l = .15 + h1(q, 31, 2) ** 2 * .6; V.push([new T3.ConeGeometry(.006 + h1(q, 31, 5) * .012, l, 4).rotateX(PI), h1(q, 31, 3) > .35 ? '#5f7d2c' : '#6b5238', GAT.x + sin(a) * (.72 + h1(q, 31, 4) * .25), 3.05 - l / 2 + h1(q, 31, 6) * .35, GAT.z + cos(a) * (.72 + h1(q, 31, 7) * .25), cos(a) * .25, 0, -sin(a) * .25]); }
  /* Suðið í litunum er lesið úr lítilli þrívíddarmynd, annars yrði bergið of þungt fyrir síma. Eldri tæki reikna það */
  const hratt = !!R3 && R3.capabilities.isWebGL2; let sud = null; if (hratt) { const D = new Uint8Array(64 ** 3); let k = 7; for (let i = 0; i < D.length; i++) D[i] = (k = k * 16807 % 2147483647) >> 8 & 255; sud = new T3.Data3DTexture(D, 64, 64, 64); sud.format = T3.RedFormat; sud.unpackAlignment = 1; sud.minFilter = sud.magFilter = T3.LinearFilter; sud.wrapS = sud.wrapT = sud.wrapR = T3.RepeatWrapping; sud.needsUpdate = true; }
  const u = { sud: { value: sud }, ljos: { value: new T3.Vector3(0, 1.3, 1) }, att: { value: new T3.Vector3(0, 0, -1) }, afl: { value: 1 }, t: { value: 0 }, mA: { value: new T3.CanvasTexture(MYND_A()) }, mB: { value: new T3.CanvasTexture(MYND_B()) }, gl: { value: new T3.Vector2() }, dagur: { value: 1 }, slod: { value: 0 }, auga: { value: new T3.Vector3() } };
  efni = new T3.ShaderMaterial({ vertexColors: true, side: T3.DoubleSide, extensions: { derivatives: true }, uniforms: u,
    vertexShader: `varying vec3 p,n,c,o;void main(){o=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz-vec3(0.,${HAED}.,0.);n=mat3(modelMatrix)*normal;c=color;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${hratt ? 'precision mediump sampler3D;uniform sampler3D sud;' : ''}varying vec3 p,n,c,o;uniform vec3 ljos,att,auga;uniform float afl,t,dagur;uniform vec2 gl;uniform sampler2D mA,mB;
    float h(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
    float s(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    ${hratt ? 'float s2(vec3 q){vec3 i=floor(q),f=fract(q);return texture(sud,(i+f*f*(3.-2.*f)+.5)/64.).r;}' : 'float s2(vec3 q){return s(q);}'}
    void main(){vec3 N=normalize(n);vec3 E=normalize(auga-p);if(!gl_FrontFacing)N=-N;vec3 q=o+20.;
    float a=s2(q*1.7),b=s(q*4.3+7.),d1=s(q*11.),d2=s2(q*27.),d3=s2(q*63.);
    float spr=(1.-smoothstep(.0,.055,abs(s2(q*vec3(2.6,3.4,2.6)+vec3(d1,d1,d2)*.55+3.)-.5)))*smoothstep(.46,.62,s2(q*2.1+13.));                         /* sprungur */
    float hol=smoothstep(.68,.84,s2(q*31.+9.))*smoothstep(.42,.65,b);                                       /* gasholur */
    float nd=smoothstep(10.,3.5,length(auga-p));float H=b*.10+d1*.050+(d2*.024+d3*.010-hol*.018)*nd-spr*.018;
    vec3 px=dFdx(p),py=dFdy(p),R1=cross(py,N),R2=cross(N,px);float det=dot(px,R1);vec3 gr=sign(det)*(dFdx(H)*R1+dFdy(H)*R2);gr*=min(1.,abs(det)*.95/(length(gr)+1e-9));vec3 Nb=normalize(abs(det)*N-gr*.85),Ns=normalize(mix(N,Nb,.45));
    float fl=smoothstep(.75,.95,N.y)*step(p.y,.6);
    vec3 al=mix(${glv(B.grunnur)},${glv(B.kaldur)},smoothstep(.3,.7,a));al=mix(al,${glv(B.rod)},smoothstep(.45,.75,s2(q*.9+11.)+.25*(b-.5))*.85);al=mix(al,${glv(B.okkur)},smoothstep(.62,.8,s2(q*2.3+31.))*.55);
    al=mix(al,${glv(B.skan)},smoothstep(.60,.78,s2(q*vec3(3.1,.8,3.1)+51.))*smoothstep(.35,.7,d1)*.38*(1.-fl));
    al*=c*(.62+.40*d1+.34*mix(.5,d2,nd)+.22*mix(.5,d3,nd))*(1.-.22*spr)*(1.-.45*hol*nd);al=mix(al,vec3(dot(al,vec3(.35)))*vec3(1.05,.98,.9),fl*.35);
    /* Dekkra berg undir krítinni, svo hún lesist */
    {vec2 sa=(vec2(p.z-(${TA.z.toFixed(2)}),p.y-${TA.y.toFixed(2)}))/vec2(${TA.w.toFixed(2)},${TA.h.toFixed(2)})*2.,sb=(vec2(p.x-(${TB.x.toFixed(2)}),p.y-${TB.y.toFixed(2)}))/vec2(${TB.w.toFixed(2)},${TB.h.toFixed(2)})*2.;float dk=max(step(p.x,-.9)*smoothstep(1.35,.7,length(sa)),step(p.z,-8.6)*smoothstep(1.45,.8,length(sb)))*step(.99,c.g);al*=1.-.62*dk;}
    /* Rispur í gólfinu eftir steininn sem hefur verið dreginn */
    if(fl>0.&&p.z<-6.6){float rz=p.z-(${(STEINN.z + .52).toFixed(2)}+.10*(p.x-.4)*(p.x-.4));float rs=smoothstep(.40,.30,abs(rz))*smoothstep(${(STEINN.x - .7).toFixed(2)},${(STEINN.x - .3).toFixed(2)},p.x)*smoothstep(${(STEINN.x + STEINN.fra + .5).toFixed(2)},${(STEINN.x + STEINN.fra).toFixed(2)},p.x);float ln=smoothstep(.45,.75,s2(vec3(p.x*1.3,rz*26.,2.)));al=mix(al,vec3(.46,.42,.37),rs*ln*.8);}
    float vt=smoothstep(.50,.72,s2(q*vec3(1.6,.35,1.6)+71.)+.18*(b-.5));vt=max(vt,fl*smoothstep(.4,.7,a)*.8);
    /* Pollur */
    vec2 pq=p.xz-vec2(${POLL.x.toFixed(2)},${POLL.z.toFixed(2)});float vatn=0.;if(p.y<${POLL.y.toFixed(2)}&&length(pq)<1.7&&fl>-1.&&n.y*n.y>.1){vatn=smoothstep(${POLL.y.toFixed(2)},${(POLL.y - .035).toFixed(3)},p.y);vt=1.;float tf=fract(t*.31),rr=length(pq-vec2(-.18,.1));float ri=sin((rr-tf*1.5)*42.)*smoothstep(.16,.0,abs(rr-tf*1.5))*(1.-tf);Nb=normalize(mix(Nb,vec3(ri*.16*pq.x/max(rr,.05)+.012*sin(p.x*9.+t),1.,ri*.16*pq.y/max(rr,.05)+.012*cos(p.z*11.+t*.8)),vatn));al=mix(al,vec3(.025,.032,.03),vatn*.8);}
    al*=1.-.42*vt*(1.-vatn);
    vec2 G=vec2(${GAT.x.toFixed(2)},${GAT.z.toFixed(2)});float sk=length(p.xz-G-vec2(.10,.05)*(p.y-2.6));vec3 himinn=mix(vec3(.26,.38,.72),vec3(.90,.98,1.03),dagur);float birta=.10+.90*dagur;
    /* Mosi þar sem birtan nær: ofan á grjótinu og við gatið */
    float mo=smoothstep(1.9,.7,sk+.9*(b-.5))*smoothstep(.15,.6,Nb.y*.8+.35*step(2.3,p.y)*smoothstep(2.3,2.8,p.y)+.3*(a-.3))*smoothstep(.30,.55,d1*.6+b*.5)*(1.-vatn);vec3 mos=mix(${glv(B.mosi)},${glv(B.mosi2)},d2)*(.45+.8*d3);al=mix(al,mos*.8,mo);vt*=1.-mo;
    vec3 e=al*vec3(.115,.116,.125)*(1.+.7*Nb.y)*(.35+.65*dagur);
    float ut=smoothstep(-4.5,3.,p.z);e+=al*vec3(.62,.72,.85)*ut*(.12+.75*max(0.,dot(Nb,normalize(vec3(.1,.35,1.)))))*(.25+.75*dagur);
    /* Bein birta niður um gatið og endurkast frá grjótinu */
    e+=al*himinn*birta*smoothstep(1.35,.55,sk)*(2.3*max(0.,Nb.y)+.55*smoothstep(2.3,3.2,p.y));
    vec3 lb=vec3(G.x-.1,.95,G.y)-p;float rb=dot(lb,lb);lb/=sqrt(rb);e+=al*himinn*birta*1.55*max(0.,dot(Nb,lb)*.8+.2)/(1.+.42*rb);
    vec3 lh=normalize(vec3(G.x,3.4,G.y)-p);float sh=pow(max(0.,dot(reflect(-lh,mix(Ns,Nb,vatn)),E)),mix(24.,180.,vatn));e+=himinn*birta*sh*(.07+.42*vt+.5*vatn)*smoothstep(7.,1.,sk)*mix(.55,1.4,vatn);
    if(vatn>0.){vec3 rf=reflect(-E,Nb);vec3 hp=p+rf*((3.1-p.y)/max(rf.y,.05));float op=smoothstep(1.15,.55,length(hp.xz-G));vec3 vg=p+rf*((-8.2-p.z)/min(rf.z,-.05))-vec3(1.5,1.5,0.);vg.z=0.;e=mix(e,himinn*birta*.95*op+vec3(.035,.032,.03)+(vec3(.72,.60,.47)*birta*exp(-dot(vg.xy,vg.xy)*vec3(.9)))*.55+vec3(.075,.075,.075)*(.5+.5*Nb.x*8.),vatn*(.35+.65*pow(1.-max(0.,dot(E,Nb)),2.)));}
    /* Ennisljósið */
    vec3 d=p-ljos;float r=length(d);d/=r;float k=dot(d,att),kl=smoothstep(.905,.985,k),hal=smoothstep(.45,.95,k)*.10,f=1./(1.+.030*r*r);
    float D=max(0.,dot(Nb,-d));vec3 heitt=vec3(1.,.90,.74);e+=al*heitt*(kl*3.3+hal*2.6)*(.05+1.05*D)*f*afl;
    float sp=pow(max(0.,dot(reflect(d,mix(Ns,Nb,vatn)),E)),mix(10.,34.,vt));e+=heitt*sp*(.04+.42*vt)*(kl+hal*.5)*f*afl;
    /* Krítin sest bara á það sem stendur upp úr */
    float km=0.;if(p.z<-6.5){vec2 v=vec2((p.x-(${TB.x.toFixed(2)}))/${TB.w.toFixed(2)}+.5,(p.y-${TB.y.toFixed(2)})/${TB.h.toFixed(2)}+.5);if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.&&c.g>.99)km=texture2D(mB,v).a*clamp(kl*1.3+gl.y,0.,1.);}
    if(p.x<-.9&&n.x*n.x>.08){vec2 v=vec2((${TA.z.toFixed(2)}-p.z)/${TA.w.toFixed(2)}+.5,(p.y-${TA.y.toFixed(2)})/${TA.h.toFixed(2)}+.5);if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.&&c.g>.99)km=texture2D(mA,v).a*clamp(kl*1.3+gl.x,0.,1.);}
    km*=smoothstep(.16,.40,d1*.35+d2*.4+d3*.3+.10)*(1.-.7*hol);e=mix(e,vec3(.94,.90,.80)*(.55+.75*f)*(.65+.45*D),km*.95);
    float opi=smoothstep(3.25,3.5,p.y+.3*(b-.5))*step(sk,1.6);e=mix(e,himinn*(.25+1.15*dagur),opi);
    gl_FragColor=vec4(pow(max(e,0.),vec3(.88)),1.);}` });
  const merge = PERS.tools.merge; rum.add(new T3.Mesh(g, efni), new T3.Mesh(merge(L), efni), new T3.Mesh(merge(V), new T3.MeshLambertMaterial({ vertexColors: true })));
  /* Lausi steinninn sem hylur innri teikninguna */
  hella = new T3.Mesh(merge([[steinn(4, 12), '#eee6e0', 0, 0, 0, 0, 0, 0, .95, .98, .40]]), efni); rum.add(hella);
  /* Ljósgeislinn sjálfur, mjúkur til jaðranna */
  geisli = new T3.Mesh(new T3.CylinderGeometry(.60, .98, 3.3, 40, 1, true), new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, uniforms: { k: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,v,p;uniform float k,t;void main(){float f=abs(dot(normalize(n),normalize(v)));float a=atan(p.x,p.z);f=pow(f,2.4)*smoothstep(-1.7,1.,p.y+.2*sin(a*3.+t*.2))*(.70+.18*sin(a*7.+t*.23)+.12*sin(a*17.-t*.31));gl_FragColor=vec4(vec3(.74,.86,.94)*f*k,1.);}' })); geisli.position.set(GAT.x - .12, 1.75, GAT.z - .06); geisli.rotation.z = -.09; rum.add(geisli);
  /* Ryk sem svífur í geislanum og í ennisljósinu */
  const R = [], S = []; for (let q = 0; q < 330; q++) { const i = q < 210, a = h1(q, 41, 1) * 6.3, r = sqrt(h1(q, 41, 2)) * .8; R.push(i ? GAT.x - .1 + sin(a) * r : -2 + h1(q, 41, 3) * 4, .2 + h1(q, 41, 4) * 2.8, i ? GAT.z + cos(a) * r : .4 - h1(q, 41, 5) * 7); S.push(i ? 1 : 0, h1(q, 41, 6), h1(q, 41, 7)); } const rg = new T3.BufferGeometry(); rg.setAttribute('position', new T3.Float32BufferAttribute(R, 3)); rg.setAttribute('s', new T3.Float32BufferAttribute(S, 3));
  ryk = new T3.Points(rg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.AdditiveBlending, uniforms: { t: u.t, ljos: u.ljos, att: u.att, dagur: u.dagur, px: { value: 1 } }, vertexShader: `attribute vec3 s;uniform float t,dagur,px;uniform vec3 ljos,att;varying float a;void main(){vec3 p=position;p.y=.15+mod(p.y-t*(.02+.03*s.y),2.9);p.x+=sin(t*.3*(.5+s.z)+s.y*30.)*.12;p.z+=cos(t*.26*(.5+s.y)+s.z*30.)*.12;vec3 d=normalize(p-ljos);a=max(s.x*(.05+.55*dagur),smoothstep(.93,.99,dot(d,att))*.55)*(.35+.65*s.z);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.010+.014*s.y)/-m.z;gl_Position=projectionMatrix*m;}`, fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.96,.88)*a*smoothstep(.5,.1,r),1.);}' })); rum.add(ryk);
  rum.traverse(o => { o.frustumCulled = false; }); rum.visible = false; };

/* Hetjan gengur um hellinn (px, pz). st.x og st.y er bendillinn á skjánum, frá -1 til 1, og ennisljósið lýsir þangað. Þegar enginn bendill er í gangi lýsir það fram á við */
HELLIR.HAED = HAED; const HER = { x: -.55, z: -1.4 }, midid = new T3.Vector3(), geis = new T3.Vector3(), tmp = new T3.Vector3();
/* klar: teikningin er þegar fundin, þá er steinninn þegar frá */
HELLIR.inn = (scene, klar, renderer) => { HELLIR.init(scene, renderer); rum.visible = true; STIL.berg(1); Object.assign(st, { x: 0, y: .35, a: klar ? 1 : 0, b: 0, leitA: 0, leitB: 0, syn: '', nal: 0, hvad: '', px: HER.x, pz: HER.z, stefna: PI, hradi: 0, bend: 0, yta: 0, steinn: klar ? 1 : 0, tog: klar ? 1 : 0, grip: null, hrist: 0, t: 0, yaw: 0, hal: 0 }); hella.position.set(STEINN.x + STEINN.fra * st.steinn, .9, STEINN.z); };
HELLIR.ut = () => { if (rum) rum.visible = false; STIL.berg(0); };
const lenda = cam => { let o = cam.position; if (st.bend > 0) geis.set(st.x, st.y, .5).unproject(cam).sub(o).normalize(); else { o = tmp.set(st.px, HAED + 1.2, st.pz); geis.set(sin(st.stefna), .02, cos(st.stefna)); } let l = .5; for (; l < 16; l += .1) { const x = o.x + geis.x * l, y = o.y - HAED + geis.y * l, z = o.z + geis.z * l; if (z > 2.9) continue; if (y < .08 || z < -9.4) break; const w = breidd(z) * .9, h = haed(z) * .74; if (((x - mid(z)[0]) / w) ** 2 + ((y - .62) / (y > .62 ? h : 2)) ** 2 > 1) break; } midid.set(o.x + geis.x * l, o.y - HAED + geis.y * l, o.z + geis.z * l); };
/* Taka í lausa steininn: gripið heldur meðan fingurinn er niðri, og steinninn mjakast með honum til hægri */
HELLIR.aSteini = (x, y, cam) => { if (st.syn) return false; tmp.copy(hella.position); tmp.y += HAED; tmp.project(cam); const s = 1.05 / (cam.position.z - hella.position.z) / Math.tan(cam.fov * PI / 360); return abs(x - tmp.x) * cam.aspect < s * 1.25 && abs(y - tmp.y) < s * 1.25; };
HELLIR.gripa = (x, y, cam) => { st.grip = HELLIR.byStein() && HELLIR.aSteini(x, y, cam) ? { x, s: st.steinn, k: 1.75 / (cam.position.z - STEINN.z) / Math.tan(cam.fov * PI / 360) / cam.aspect } : null; if (st.grip) st.hrist = 1; };
HELLIR.draga = x => { if (st.grip) st.tog = max(0, min(1, st.grip.s + (x - st.grip.x) / st.grip.k)); };
HELLIR.sleppa = () => { st.grip = null; if (st.steinn < 1) st.tog = st.steinn; };
/* Hvar má standa: ekki í veggnum, hruninu undir gatinu eða lausa steininum */
const autt = (x, z) => z < 2.6 && z > -9.05 && abs(x - mid(z)[0]) < breidd(z) * .64 && hypot(x - GAT.x, z - GAT.z) > 1.3 && hypot(x - hella.position.x, (z - hella.position.z) * 1.3) > .95;
/* Ganga: gx og gy eru stýrið (hægri, fram) miðað við myndavélina. Skilar true þegar gengið er út um opið */
HELLIR.ganga = (gx, gy, dt) => { const l = hypot(gx, gy); if (l >= .15) st.bend -= dt; if (st.syn || st.yta || l < .15) { st.hradi += ((st.yta ? 1.1 : 0) - st.hradi) * min(1, dt * 10); return false; } const c = cos(st.yaw), n = sin(st.yaw), vx = gx * c - gy * n, vz = -gx * n - gy * c, v = 2.5 * min(1, l), dx = vx / l * v * dt, dz = vz / l * v * dt; st.hradi = v; const m = Math.atan2(vx, vz) - st.stefna; st.stefna += Math.atan2(sin(m), cos(m)) * min(1, dt * 10); /* Rekist á: rennt til hliðar í stað þess að festast */
  let k = 0; for (const h of [0, .5, -.5, 1, -1, 1.4, -1.4]) { const x = st.px + (dx * cos(h) - dz * sin(h)) * cos(h * .6), z = st.pz + (dx * sin(h) + dz * cos(h)) * cos(h * .6); if (autt(x, z)) { st.px = x; st.pz = z; k = 1; break; } } if (!k && !autt(st.px, st.pz)) { st.px += (mid(st.pz)[0] - st.px) * dt * 2; st.pz += (-3 - st.pz) * dt * .3; } return st.pz > .7; };
HELLIR.byStein = () => !st.syn && !st.yta && st.steinn < .72 && hypot(st.px - hella.position.x, st.pz - hella.position.z) < 1.75;
/* Hetjan leggst á steininn og ýtir honum til hægri */
HELLIR.yta = () => { if (HELLIR.byStein()) st.yta = 1; };
/* Skilar 'a' eða 'b' þegar teikning finnst og 'hreyfist' meðan steinninn færist */
HELLIR.upd = dt => { st.t += dt; st.hrist = max(0, st.hrist - dt * 2.5); if (st.syn) { st.nal = min(1, st.nal + dt / 1.4); const a = st.syn === 'a', k = min(1, dt * 3); st.px += ((a ? HER.x : 1.0) - st.px) * k; st.pz += ((a ? HER.z : -7.3) - st.pz) * k; return ''; } st.nal = max(0, st.nal - dt / 1.1); if (st.yta) { const X = hella.position.x - 1.0, Z = hella.position.z + .42, k = min(1, dt * 6), d = hypot(X - st.px, Z - st.pz); st.px += (X - st.px) * k; st.pz += (Z - st.pz) * k; const m = PI / 2 - st.stefna; st.stefna += Math.atan2(sin(m), cos(m)) * k; if (d < .25 || st.tog > st.steinn) st.tog = 1; if (st.steinn >= 1) st.yta = 0; } const f = st.steinn, v = dt * .42; st.steinn += max(-v, min(v, max(f, st.tog) - f)); const hr = st.steinn - f > 1e-4; if (hr) st.hrist = 1;
  if (!st.a) { const d = hypot((midid.z - TA.z) * .62, (midid.y - TA.y) * 1.2) + max(0, midid.x + 1.1) * 3; st.leitA = d < .95 ? st.leitA + dt : max(0, st.leitA - dt * 2); if (st.leitA > .9) { st.a = 1; return 'a'; } }
  if (!st.b && st.steinn > .72) { const d = hypot(midid.x - TB.x, midid.y - TB.y) + max(0, midid.z + 7) * 3; st.leitB = d < .85 ? st.leitB + dt : max(0, st.leitB - dt * 2); if (st.leitB > .7) { st.b = 1; return 'b'; } } return hr ? 'hreyfist' : ''; };
HELLIR.draw = (kid, t) => { const u = efni.uniforms, y = golf(st.px, st.pz); kid.g.position.set(st.px, HAED + y + .01, st.pz); if (st.syn) tmp.set(st.syn === 'a' ? -2.3 : TB.x, 0, st.syn === 'a' ? TA.z : -9.6); else tmp.copy(midid); const vill = Math.atan2(tmp.x - st.px, tmp.z - st.pz); if (st.hradi < .3 && (st.bend > 0 || st.syn)) { const m = vill - st.stefna; st.stefna += Math.atan2(sin(m), cos(m)) * .15; } kid.g.rotation.y = st.stefna; u.ljos.value.set(st.px, y + 1.1, st.pz); u.att.value.copy(midid).sub(u.ljos.value).normalize(); u.t.value = t; if (st.syn) { tmp.set(st.syn === 'a' ? -2.3 : TB.x, st.syn === 'a' ? TA.y : TB.y, st.syn === 'a' ? TA.z : -9.6).sub(u.ljos.value).normalize(); u.att.value.lerp(tmp, sm(st.nal)).normalize(); } u.gl.value.set(st.syn === 'a' ? sm(st.nal) * .8 : 0, st.syn === 'b' ? sm(st.nal) * .8 : 0); geisli.material.uniforms.t.value = t;
  const s = st.steinn, h = st.hrist * sin(t * 47) * .012; hella.position.set(STEINN.x + STEINN.fra * s + h, .90 - .08 * s, STEINN.z + .34 * s * s); hella.rotation.set(-.14, .10 + s * .25, .05 - s * .16 + h); };
HELLIR.shoot = (cam, w, h) => { const mjo = HELLIR.mjo = w < h, q = sm(st.nal); if (st.syn) st.hvad = st.syn; const vy = -(st.bend > 0 ? st.x : 0) * (mjo ? .62 : .42) * (1 - q); st.yaw += (vy - st.yaw) * .06; const y0 = 1.5, z0 = mjo ? 2.5 : 2; const a = st.hvad === 'a'; /* Vélin eltir hetjuna en fer ekki inn í vegg eða grjótið */
  let bz = min(z0, st.pz + z0 - HER.z), bx = st.px * .8 + (mjo ? .52 : .79); { const m = mid(bz)[0], w = breidd(bz) * .5; bx = max(m - w, min(m + w, bx)); if (bz < -2.6) bx = min(bx, .35); } st.cx = st.cx === undefined || !st.t ? bx : st.cx + (bx - st.cx) * .12; st.cz = st.cz === undefined || !st.t ? bz : st.cz + (bz - st.cz) * .12;
  const cx = st.cx + ((a ? 1.1 : -.10) - st.cx) * q, cy = y0 + (a ? -.15 : -.45) * q, cz = st.cz + ((a ? -3.3 : mjo ? -5.4 : -6.5) - st.cz) * q; const lx = st.cx - sin(st.yaw) * 8, ly = 1.25 - (mjo ? .35 : 0), lz = st.cz - cos(st.yaw) * 8; tmp.set(lx + ((a ? -2.5 : TB.x) - lx) * q, ly + ((a ? 1.2 : .80) - (mjo ? .25 : .1) - ly) * q, lz + ((a ? TA.z : -9) - lz) * q); cam.position.set(cx, HAED + cy, cz); cam.lookAt(tmp.x, HAED + tmp.y, tmp.z); cam.updateMatrixWorld(); efni.uniforms.auga.value.set(cx, cy, cz); ryk.material.uniforms.px.value = h * (window.devicePixelRatio || 1); if (!st.syn) lenda(cam); };
HELLIR.light = dagur => { const { dir, hemi } = W; efni.uniforms.dagur.value = dagur; geisli.material.uniforms.k.value = .06 + .26 * dagur; hemi.intensity = .36; hemi.color.set('#a8b4c4'); hemi.groundColor.set('#40342e'); dir.intensity = .45; dir.color.set('#cfe0ea'); dir.position.set(5, HAED + 5, -5); dir.target.position.set(0, HAED, -1.4); dir.target.updateMatrixWorld(); };

/* Opið úti: lág hraunbunga með sléttum hraunhellum, mosa og dimmu opi */
HELLIR.STADUR = { x: 632, z: 266 };
HELLIR.op = (x, z, a) => { const g = new T3.Group(), P = [], C = [], I = [], c = new T3.Color(), b = new T3.Color(), U = 72, S = 46;
  for (let j = 0; j <= S; j++) for (let i = 0; i <= U; i++) { const u = i / U * PI, s = j / S, inn = s < .28; let X, Y, Z;
    if (inn) { const k = 1 - s / .28; X = cos(u) * (1.55 - k * .25); Y = sin(u) * (1.95 - k * .35); Z = -k * 3.4 + .25; } else { const k = (s - .28) / .72, h = sin(min(1, k * 2.2) * PI / 2) * .75; X = cos(u) * (1.55 + 4.6 * k ** .8); Y = sin(u) * (1.95 + h) * (1 - k ** 3.2) - .35 * k ** 4; Z = .25 + .35 * sin(min(1, k * 5) * PI) - 5.6 * k ** 1.25 * (.25 + .75 * sin(u)); }
    const n = suda(X * .8 + 5, Y * 1.1, Z * .8), m = suda(X * 2.4, Y * 3.4 + 2, Z * 2.4), rif = abs(suda(X * 1.1 + 20, Y * .9, Z * 1.1)), f = inn ? .5 : 1; const ut = (n * .42 + m * .16 - (rif < .09 ? .16 : 0)) * f; X += cos(u) * ut; Y += sin(u) * ut * .9; Z += m * .16 * f; P.push(X, Y, Z);
    c.set('#4c4543').lerp(b.set('#6a4a3f'), mjuk(-.1, .6, n) * .7).lerp(b.set('#38332f'), rif < .1 ? .75 : 0); if (!inn) c.lerp(b.set(m > 0 ? '#76874a' : '#61743c'), mjuk(.05, .55, suda(X * .7 + 40, 2, Z * .7) + (Y - 1.4) * .22) * .85); c.multiplyScalar(1.45 + m * .4); if (inn) c.multiplyScalar(max(.05, (s / .28) ** 1.6)); C.push(c.r, c.g, c.b); }
  for (let j = 0; j < S; j++) for (let i = 0; i < U; i++) { const p = j * (U + 1) + i, d = p + U + 1; I.push(p, p + 1, d, p + 1, d + 1, d); }
  const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); const o = new T3.Mesh(G, new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide })); o.castShadow = o.receiveShadow = true; g.add(o);
  const m = new T3.Mesh(new T3.CircleGeometry(1.75, 26), new T3.MeshBasicMaterial({ color: '#070608', fog: false })); m.position.set(0, 0, -2.9); g.add(m);
  /* Hraunhellur og grjót sem ganga út í landið */
  const L = []; for (let q = 0; q < 64; q++) { const u = -.35 + h1(q, 12, 1) * (PI + .7), R = 4.2 + h1(q, 12, 2) * 4.2, r = .16 + h1(q, 12, 3) ** 2 * .62; const X = cos(u) * R * 1.15, Z = -sin(u) * R * .95 + 1; if (abs(X) < 2 && Z > -1) continue; L.push([new T3.DodecahedronGeometry(r, 1), ['#4a4341', '#524844', '#604a41'][q % 3], X, r * .05 + W.ground(x + X * cos(a) + Z * sin(a), z - X * sin(a) + Z * cos(a)) - W.ground(x, z), Z, 0, q, 0, 1.7, .5, 1.3]); }
  g.add(W.mesh(L)); g.position.set(x, W.ground(x, z) - .02, z); g.rotation.y = a; return g; };

/* Kennileitin á Eldfelli sem teikningin sýnir: varða og klofinn steinn. Mitt á milli er jörðin alltaf mátulega heit */
HELLIR.HEITT = { x: 460, z: 395 }; const VARDA = { x: 448.5, z: 395 }, KLOF = { x: 471.5, z: 395 };
HELLIR.kennileiti = () => { const L = [], y = (x, z) => W.terrain(x, z), li = ['#6f655e', '#5b524d', '#7b6e62', '#665047']; for (let q = 0; q < 26; q++) { const lag = floor(q / 4.4), a = q * 2.1, R = .62 - lag * .10, s = .46 - lag * .045; L.push([steinn(2, q + 60), li[q % 4], VARDA.x + sin(a) * R * .75, y(VARDA.x, VARDA.z) + .12 + lag * .36, VARDA.z + cos(a) * R * .75, 0, a, 0, s * 1.15, s * .55, s]); } L.push([steinn(2, 99), li[0], VARDA.x, y(VARDA.x, VARDA.z) + 2.35, VARDA.z, 0, 0, .1, .26, .34, .24]);
  for (const e of [-1, 1]) L.push([steinn(3, 81 + e), li[e + 1], KLOF.x + e * 1.08, y(KLOF.x, KLOF.z) + .75, KLOF.z, 0, .15, -e * .15, .88, 1.7, 1.5]); for (let q = 0; q < 9; q++) { const a = q * 2.4, R = 2 + h1(q, 51, 1) * 1.2, x = KLOF.x + sin(a) * R, z = KLOF.z + cos(a) * R; L.push([steinn(1, q + 90), li[q % 4], x, y(x, z) + .05, z, q, a, 0, .24, .18, .22]); }
  W.solid(VARDA.x, VARDA.z, 1.5, 1.5, y(VARDA.x, VARDA.z) + 2.4); W.solid(KLOF.x, KLOF.z, 4, 2.8, y(KLOF.x, KLOF.z) + 2.3); return W.mesh(L); };
}
