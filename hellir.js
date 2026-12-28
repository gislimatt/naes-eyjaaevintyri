/* Hellar: gengið inn um op í hrauninu, svo lýsir maður um veggina með ennisljósinu og leitar. Páskahellir er sá fyrsti. */
const HELLIR = {};
{
const T3 = THREE, { ball, mesh, shade } = PERS.tools, { sin, cos, PI, max, min, abs, sqrt, floor, hypot } = Math, HAED = 420, L0 = 15;
const h1 = (x, y, z) => { const v = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - floor(v); }, sm = t => t * t * (3 - 2 * t);
const suda = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), a = sm(x - i), b = sm(y - j), c = sm(z - k), l = (p, q, t) => p + (q - p) * t, g = (p, q, r) => h1(i + p, j + q, k + r); return l(l(l(g(0, 0, 0), g(1, 0, 0), a), l(g(0, 1, 0), g(1, 1, 0), a), b), l(l(g(0, 0, 1), g(1, 0, 1), a), l(g(0, 1, 1), g(1, 1, 1), a), b), c) * 2 - 1; };
const mjuk = (a, b, v) => sm(min(1, max(0, (v - a) / (b - a))));
/* Miðlína ganganna sveigir aðeins og þau þrengjast innst */
const mid = z => [sin(z * .22) * .9 * mjuk(-2, -9, z), 0], lok = z => sqrt(max(0, 1 - mjuk(-7.6, -11.4, z) ** 2)), breidd = z => (2.7 + .35 * sin(z * .9)) * lok(z), haed = z => (2.75 - .45 * mjuk(-3, -9, z) + .22 * sin(z * 1.3 + 1)) * (.12 + .88 * lok(z));
/* Gatið í þakinu, hægra megin við miðju: þar hrundi þakið og dagsbirtan fellur inn */
const GAT = { x: 1.75, z: -4.35 };
const punktur = (z, a) => { const [mx] = mid(z), w = breidd(z), h = haed(z); let x = sin(a) * w, y = .62 - cos(a) * h * .78; const slett = 1 - .72 * mjuk(-7, -9, z), n = (suda(x * .9, y * .9, z * .8) * .34 + suda(x * 2.3 + 9, y * 2.3, z * 2.1) * .14) * slett; x *= 1 + n * .55; y = .62 + (y - .62) * (1 + n * .5); const g = .05 * sin(z * 5.2 + 2.2 * cos(x * 1.6) + suda(x, 3, z) * 3) + suda(x * 1.3, 7, z * 1.3) * .08; if (y < g) y = g; const s = abs(abs(x) - w * .86); if (y < .5 && s < .42) y += .34 * (1 - s / .42) * mjuk(-1, -3, z); if (y > 1.7) { const q = hypot(x + mx - GAT.x, z - GAT.z) * (1 + .16 * suda(x * 2.2, 5, z * 2.2)); y += 1.5 * mjuk(1.25, .55, q) * mjuk(1.7, 2.2, y); } return [x + mx, y, z]; };
const teikning = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - .5;
  const krit = (P, w = 9) => { for (let k = 0; k < 3; k++) { x.globalAlpha = .55; x.lineWidth = w * (.9 + k * .4); x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a + r() * 5, b + r() * 5)); x.stroke(); } };
  krit([[24, 318], [92, 250], [150, 176], [196, 112], [226, 96], [262, 108], [306, 168], [372, 246], [486, 318]]); krit([[206, 108], [226, 124], [250, 108]], 6);
  for (const [a, b, k] of [[300, 268, 1], [336, 276, .8], [268, 280, .75]]) { const P = []; for (let i = 0; i <= 12; i++) P.push([a + cos(i / 12 * 2 * PI) * 17 * k, b + sin(i / 12 * 2 * PI) * 12 * k]); krit(P, 6); }
  for (const a of [282, 304, 326]) { const P = []; for (let i = 0; i <= 14; i++) P.push([a + sin(i * .8) * 8, 246 - i * 7]); krit(P, 5); }
  krit([[120, 344], [120, 292], [132, 276], [156, 276], [168, 292], [168, 344], [120, 344]], 6); krit([[120, 292], [168, 292]], 5); krit([[184, 318], [246, 296]], 6); krit([[230, 290], [248, 295], [238, 310]], 6);
  x.globalAlpha = 1; const d = x.getImageData(0, 0, 512, 384); for (let i = 3, k = 0; i < d.data.length; i += 4, k++) d.data[i] *= .55 + .45 * h1(k % 512 >> 1, (k / 512 | 0) >> 1, 1); x.putImageData(d, 0, 0); return new T3.CanvasTexture(c); };
let rum = null, efni = null, geisli = null; const st = HELLIR.st = { x: 0, y: .1, fundid: 0, leit: 0, nal: 0, t: 0 };
/* Teikningin er innst, hægra megin */
const TEIKN = HELLIR.TEIKN = { x: .72, y: 1.22, w: 2.9, h: 2.1 };
HELLIR.init = scene => { if (rum) return; rum = new T3.Group(); rum.position.y = HAED; scene.add(rum); const N = 150, M = 132, P = [], C = [], I = [], c = new T3.Color(), b = new T3.Color();
  for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { const z = 3.2 - j / N * L0, a = (i / M * 2 - 1) * PI, p = punktur(z, a); P.push(...p); const n = suda(p[0] * 1.7, p[1] * 1.7, z * 1.5), m = suda(p[0] * 5, p[1] * 5, z * 5); c.set('#4b4541').lerp(b.set('#6b4436'), .75 * mjuk(.0, .75, n + (p[1] - 1.2) * .28)).lerp(b.set('#8c7a5c'), .3 * mjuk(.52, .8, suda(p[0] * 2.6 + 4, p[1] * 2.6, z * 2.2 + 8))).lerp(b.set('#3b3a3c'), .45 * mjuk(.15, .7, -n)); c.multiplyScalar(.86 + m * .24); C.push(c.r, c.g, c.b); }
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, d = a + M + 1; I.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  /* Hraunstrá: dropar sem storknuðu þegar hraunið rann út */
  const dr = []; let k = 0; for (let q = 0; q < 340; q++) { const z = 1.5 - h1(q, 1, 2) * 10, a = PI - (h1(q, 5, 1) - .5) * 1.7, p = punktur(z, a), l = (.12 + h1(q, 3, 3) ** 3 * .62) * (abs(z + 3) < 1.7 ? .28 : .55); const kg = new T3.ConeGeometry(.022 + l * .05, l, 7); kg.rotateX(PI); dr.push([kg, h1(q, 8, 8) > .6 ? '#5e4238' : '#4c4348', p[0], p[1] - l * .42, p[2]]); k++; }
  for (let q = 0; q < 46; q++) { const z = 1 - h1(q, 11, 2) * 9.6, e = h1(q, 6, 6) > .5 ? 1 : -1, x = mid(z)[0] + e * breidd(z) * (.55 + h1(q, 2, 9) * .22), r = .07 + h1(q, 4, 4) ** 2 * .24; dr.push([new T3.DodecahedronGeometry(r, 1), h1(q, 9, 1) > .7 ? '#55463e' : '#4a4246', x, .08 + r * .4, z, h1(q, 1, 1) * 6, h1(q, 1, 3) * 6, 0, 1.2, .75, 1]); }
  efni = new T3.ShaderMaterial({ vertexColors: true, side: T3.DoubleSide, uniforms: { ljos: { value: new T3.Vector3(0, 1.3, 1) }, att: { value: new T3.Vector3(0, 0, -1) }, afl: { value: 1 }, t: { value: 0 }, mynd: { value: teikning() }, T: { value: new T3.Vector4(TEIKN.x, TEIKN.y, TEIKN.w, TEIKN.h) }, glod: { value: 0 }, dagur: { value: 1 } },
    vertexShader: 'varying vec3 p,n,c;void main(){p=position;n=normal;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p,n,c;uniform vec3 ljos,att;uniform float afl,t,glod,dagur;uniform vec4 T;uniform sampler2D mynd;
    float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
    float s(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float a=s(p*7.),b=s(p*19.);N=normalize(N+.55*vec3(s(p*7.+3.)-.5,a-.5,s(p*7.+9.)-.5)+.35*vec3(b-.5,s(p*19.+5.)-.5,s(p*19.+2.)-.5));
    vec3 d=p-ljos;float r=length(d);d/=r;float k=dot(d,att),kl=smoothstep(.90,.985,k),hal=smoothstep(.45,.95,k)*.13,f=1./(1.+.035*r*r);
    float D=max(0.,dot(N,-d));vec3 al=c*(.78+.44*a);vec3 e=al*vec3(.17,.165,.17)*(1.1+.6*N.y);
    float ut=smoothstep(-4.5,3.,p.z);e+=al*vec3(.55,.68,.85)*ut*(.25+.75*max(0.,N.z*.8+N.y*.35))*.95;
    vec3 heitt=vec3(1.,.90,.74);e+=al*heitt*(kl*1.9+hal*2.2)*(.18+.9*D)*f*afl;
    float sp=pow(max(0.,dot(reflect(d,N),normalize(cameraPosition-vec3(0.,${HAED}.,0.)-p))),18.);e+=heitt*sp*.30*kl*f*afl;
    vec2 u=vec2((p.x-T.x)/T.z+.5,(p.y-T.y)/T.w+.5);if(p.z<-6.5&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float m=texture2D(mynd,u).a*(.95+.35*b);float sj=clamp(kl*1.6+hal*2.+glod,0.,1.);e=mix(e,vec3(1.,.93,.80)*(.25+1.0*f)*sj+e*(1.-sj),min(1.,m*1.15)*sj);}
    e+=vec3(.55,.16,.06)*smoothstep(-6.,-10.,p.z)*.05*(.4+.6*a);
    /* Dagsbirta um gat í þakinu: bjart op, veggirnir í kringum það og bletturinn á gólfinu */
    vec2 G=vec2(${GAT.x.toFixed(2)},${GAT.z.toFixed(2)});float sk=length(p.xz-G-vec2(.10,.05)*(p.y-2.6));vec3 himinn=mix(vec3(.30,.42,.75),vec3(.86,.97,1.05),dagur);
    e+=al*himinn*smoothstep(1.7,.25,sk)*(.25+1.5*max(0.,N.y)+.9*smoothstep(2.2,3.2,p.y))*(.35+1.25*dagur);
    float op=smoothstep(3.15,3.5,p.y+.35*(a-.5))*step(sk,1.6);e=mix(e,vec3(.20,.30,.10)*(.5+b)*(.3+dagur),smoothstep(2.55,3.,p.y+.5*(b-.5))*smoothstep(1.75,.9,sk+.5*(a-.5))*.75);e=mix(e,himinn*(.28+.9*dagur),op);
    gl_FragColor=vec4(pow(e,vec3(.92)),1.);}` });
  /* Ljósgeislinn sjálfur, mjúkur til jaðranna */
  geisli = new T3.Mesh(new T3.CylinderGeometry(.62, 1.05, 3.5, 36, 1, true), new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, uniforms: { k: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,v,p;uniform float k,t;void main(){float f=abs(dot(normalize(n),normalize(v)));f=pow(f,2.2)*smoothstep(-1.75,.6,p.y+.25*sin(p.x*4.+t*.3))*(.85+.15*sin(p.x*9.+p.z*5.+t*.5));gl_FragColor=vec4(vec3(.72,.86,.95)*f*k,1.);}' })); geisli.position.set(GAT.x - .12, 1.75, GAT.z - .06); geisli.rotation.z = -.09;
  rum.add(geisli);
  rum.add(new T3.Mesh(g, efni), new T3.Mesh(PERS.tools.merge(dr), efni)); rum.traverse(o => { o.frustumCulled = false; }); rum.visible = false; };
/* Krakkinn stendur við opið. st.x og st.y er bendillinn á skjánum, frá -1 til 1, og ennisljósið lýsir þangað */
HELLIR.HAED = HAED; const HER = { x: -.55, y: HAED, z: -1.4 }, midid = new T3.Vector3(), geis = new T3.Vector3();
HELLIR.inn = scene => { HELLIR.init(scene); rum.visible = true; Object.assign(st, { x: -.7, y: innerWidth < innerHeight ? .55 : .1, fundid: 0, leit: 0, nal: 0, t: 0 }); };
HELLIR.ut = () => { if (rum) rum.visible = false; };
/* Hvar geislinn úr augum myndavélarinnar lendir á veggnum */
const lenda = cam => { geis.set(st.x, st.y, .5).unproject(cam).sub(cam.position).normalize(); const o = cam.position; let l = .5; for (; l < 16; l += .12) { const x = o.x + geis.x * l, y = o.y - HAED + geis.y * l, z = o.z + geis.z * l; if (z > 2.9) continue; if (y < .05 || z < -9.1) break; const w = breidd(z) * .9, h = haed(z) * .74; if (((x - mid(z)[0]) / w) ** 2 + ((y - .62) / (y > .62 ? h : 2)) ** 2 > 1) break; } midid.set(o.x + geis.x * l, o.y - HAED + geis.y * l, o.z + geis.z * l); };
/* Skilar true þegar teikningin finnst */
HELLIR.upd = dt => { st.t += dt; if (st.fundid) { st.nal = min(1, st.nal + dt / 1.6); return false; } const d = hypot(midid.x - TEIKN.x, midid.y - TEIKN.y) + max(0, midid.z + 7) * 3; st.leit = d < 1.05 ? st.leit + dt : max(0, st.leit - dt * 2); if (st.leit < .8) return false; st.fundid = 1; return true; };
HELLIR.draw = (kid, t) => { const mjo = HELLIR.mjo; kid.g.position.set(mjo ? -.28 : HER.x, HAED + .06, HER.z); kid.g.rotation.y = Math.atan2(midid.x - HER.x, midid.z - HER.z) * .85 + PI * .15 * (midid.x > HER.x ? 1 : -1); const u = efni.uniforms; u.ljos.value.set(kid.g.position.x, 1.2, HER.z - .2); u.att.value.copy(midid).sub(u.ljos.value).normalize(); u.t.value = t; u.glod.value = st.fundid * sm(st.nal) * .55; geisli.material.uniforms.t.value = t; };
HELLIR.shoot = (cam, w, h) => { HELLIR.mjo = w < h; const q = sm(st.nal), mjo = HELLIR.mjo; cam.position.set(.35, HAED + 1.55 - .1 * q, (mjo ? 2.6 : 2) + (mjo ? -3.2 : -4.6) * q); cam.lookAt(.35 + .2 * q, HAED + 1.25 - (mjo ? .5 : .1) * q, -6 - 3 * q); cam.updateMatrixWorld(); lenda(cam); };
HELLIR.light = dagur => { const { dir, hemi } = W; efni.uniforms.dagur.value = dagur; geisli.material.uniforms.k.value = .10 + .24 * dagur; hemi.intensity = .42; hemi.color.set('#8ea6c8'); hemi.groundColor.set('#503a34'); dir.intensity = .35; dir.color.set('#a9c4e6'); dir.position.set(3, HAED + 6, 1); dir.target.position.set(0, HAED, -2); dir.target.updateMatrixWorld(); };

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
}
