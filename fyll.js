/* Fýlarnir í höfninni (Gísli 30.12.2026): synda við bryggjurnar, rífast um æti frá bátunum og elta Arnar þegar hann siglir út og kemur að landi.
   Einn lítill hópur sem heldur sig þar sem maður er við höfnina. Allir fuglarnir eru eitt teikniköll: vængir, háls og litir hreyfast í skjákortinu.
   Sami stíll og kisan, kindurnar og hestarnir: stór augu og litir reiknaðir í skjákortinu. Myndin frá Gísla er bara fyrirmynd. */
const FYLL = {};
{
const T3 = THREE, { sin, cos, PI, min, max, abs, floor, hypot, atan2, random } = Math, { mat } = PERS.tools, { net, flotur, buid, V, ss, hex } = PERS.feldur;
const lerp = (a, b, k) => a + (b - a) * k, snu = d => atan2(sin(d), cos(d)), clamp = (v, a, b) => min(b, max(a, v));
const SJOR = .1, STAERD = .84, LETT = typeof UTLIT === 'object' && UTLIT.minnst > 1, FJOLDI = FYLL.FJOLDI = UTLIT.minnst > 1 ? 8 : UTLIT.minnst ? 10 : 13;

/* ---------- Fuglinn. z fram, y = 0 er vatnslínan ---------- */
/* hl.x: 0 búkur, 1 haus og háls, 2 vængur, 3 goggur, 4 stél, 5 lokkur á haus, 6 lokkur á búk, 8 auga. hl.y: beygja hálsins (0 rót, 1 haus) */
const BUKUR = [[-.50, .150, .008, .010], [-.46, .145, .045, .070], [-.36, .115, .095, .135], [-.22, .085, .140, .190], [-.05, .070, .168, .222], [.12, .075, .178, .224], [.25, .095, .168, .195], [.34, .120, .130, .145], [.40, .140, .075, .085], [.42, .145, .008, .010]];
const snid = z => { let i = 0; while (i < BUKUR.length - 2 && BUKUR[i + 1][0] < z) i++; const a = BUKUR[i], b = BUKUR[i + 1], t = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), p = BUKUR[max(0, i - 1)], q = BUKUR[min(BUKUR.length - 1, i + 2)]; return [1, 2, 3].map(j => max(.004, .5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t ** 3))); };
const HC = V(0, .485, .385), haus = d => { const k = 1 / Math.sqrt((d.x / .134) ** 2 + (d.y / .136) ** 2 + (d.z / .152) ** 2), g = (x, y, z, a, s) => a * Math.exp(-((d.x - x) ** 2 + (d.y - y) ** 2 + (d.z - z) ** 2) / s); return HC.clone().addScaledVector(d, k + g(0, -.15, 1, .020, .12) + g(.75, -.4, .45, .010, .2) + g(-.75, -.4, .45, .010, .2)); };
let fr = 23; const rnd = () => (fr = fr * 16807 % 2147483647) / 2147483647;
const lokkur = (o, p, f, n, l, b, ly, teg, hals) => { f.normalize(); const s = V(0, 0, 0).crossVectors(n, f).normalize(); flotur(o, 2, 3, (u, v) => { const g = v * PI * 2, r = b * (.80 + 1.5 * u) * (1 - u) ** .8 * 1.35 + .0005; return p.clone().addScaledVector(f, l * u).addScaledVector(n, l * ly * (.35 * u + .65 * u * u) - .005 + cos(g) * r * .5).addScaledVector(s, sin(g) * r); }, () => [teg, hals], u => p.clone().addScaledVector(f, l * u * .35)); };
/* Vængur: u frá öxl að broddi, v hringinn í kring (0 til 0.5 efra borð). k = 0 samanbrotinn á bakinu, 1 útbreiddur */
const vaengur = (s, k) => (u, v) => { const efra = v < .5, w = efra ? v * 2 : (1 - v) * 2, th = sin(w * PI) ** .6;
  if (k) { const x = .13 + 1.02 * u, c = .27 * (1 - u ** 2.6) ** .7 * (1 - .28 * u) + .006, fram = .20 + .07 * sin(min(1, u * 1.7) * PI) - .22 * u * u, y = .17 + .085 * sin(u * PI * .62) + (efra ? .026 : -.008) * th * (1 - u * .8); return V(s * x, y, fram - c * w); }
  const z = lerp(.27, -.74, u), q = snid(max(z, -.40)), a0 = lerp(.30, .10, u), a1 = lerp(1.72, 1.05, ss(.25, .95, u)), a = lerp(a0, a1, w), ut = (efra ? 1.10 : 1.0) + (efra ? .10 * th * sin(min(1, u * 1.3) * PI) : 0), aft = ss(-.32, -.74, z), W0 = lerp(q[2], .050, aft), H0 = lerp(q[1], .060, aft), M0 = lerp(q[0], .165 + .05 * aft, aft), opna = sin(min(1, u * 5) * PI / 2) * sin(min(1, (1 - u) * 5 + .05) * PI / 2), am = (a0 + a1) / 2, A = lerp(am, a, opna);
  return V(s * W0 * sin(A) * ut, M0 + H0 * cos(A) * ut + .010, z + .05 * (w - .5) * (1 - u)); };
const smida = () => { const A = net(), B = net(), N = LETT ? .7 : 1, n = q => max(4, Math.round(q * N)), baedi = (nu, nv, f, h, r) => { flotur(A, nu, nv, f, h, r); flotur(B, nu, nv, f, h, r); };
  baedi(n(20), n(18), (u, v) => { const z = -.50 + .92 * u, [m, h, w] = snid(z), a = -v * PI * 2; return V(w * sin(a), m + h * cos(a), z); }, () => [0, 0]);
  /* Háls og haus */
  { const K = [[.060, .235, .158, .142], [.150, .262, .158, .142], [.250, .305, .146, .134], [.350, .340, .130, .122], [.440, .366, .116, .112], [.500, .380, .020, .020]]; baedi(n(10), n(16), (u, v) => { const q = u * (K.length - 1), i = min(K.length - 2, floor(q)), t = q - i, k = j => lerp(K[i][j], K[i + 1][j], t), a = -v * PI * 2; return V(sin(a) * k(2), k(0), k(1) + cos(a) * k(3)); }, u => [1, ss(.05, .75, u)]); }
  baedi(n(16), n(22), (u, v) => { const t = u * PI, a = v * PI * 2; return haus(V(sin(t) * sin(a), cos(t), sin(t) * cos(a)).normalize()); }, () => [1, 1]);
  /* Goggurinn: gildur með krók fremst og nasapípu ofan á, eins og fýlar hafa */
  { const K = [[.490, .478, .054, .056], [.535, .474, .043, .046], [.585, .468, .034, .037], [.625, .464, .030, .035], [.655, .456, .025, .034], [.672, .440, .016, .026], [.676, .420, .003, .004]]; baedi(n(12), n(12), (u, v) => { const q = u * (K.length - 1), i = min(K.length - 2, floor(q)), t = q - i, k = j => lerp(K[i][j], K[i + 1][j], t), a = v * PI * 2; return V(sin(a) * k(2), k(1) + cos(a) * k(3), k(0)); }, () => [3, 1]);
    baedi(4, 8, (u, v) => { const a = v * PI * 2, r = u > .99 ? .001 : .0185 * (1 - .12 * u); return V(sin(a) * r * 1.15, .520 - .016 * u + cos(a) * r, .515 + .072 * u); }, () => [3, 2]); }
  /* Augun: kúptar skífur, p0 er staðurinn í auganu */
  for (const s of [-1, 1]) { const d = V(s * .80, .16, .62).normalize(), C = haus(d).addScaledVector(d, -.004), U = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), S = V(0, 0, 0).crossVectors(U, d).normalize(), R = .0385; baedi(4, 16, (u, v) => { const a = v * PI * 2; return C.clone().addScaledVector(S, cos(a) * u * R).addScaledVector(U, sin(a) * u * R).addScaledVector(d, R * .40 * (1 - u * u)); }, () => [8, 1], (u, v) => V(u * cos(v * PI * 2), u * sin(v * PI * 2), 0)); }
  /* Stélið: ljósgrár blævængur */
  baedi(4, 14, (u, v) => { const e = v < .5, w = (e ? v * 2 : (1 - v) * 2) * 2 - 1, b = lerp(.065, .125, u); return V(w * b, .150 + .055 * u - .035 * w * w * u + (e ? .012 : 0) * (1 - w * w), -.38 - .27 * u * (1 - .16 * w * w)); }, () => [4, 0]);
  /* Úfnir lokkar: hnakki, bringa og skil við bakið */
  const M = LETT ? .4 : 1; for (let i = 0; i < 20 * M; i++) { const d = V((rnd() - .5) * 1.3, .55 - rnd() * .6, -.7 - rnd() * .5).normalize(); lokkur(A, haus(d), V(0, -1, -.25), d, .045 + rnd() * .03, .013, .16, 5, 1); }
  for (let i = 0; i < 26 * M; i++) { const a = (rnd() - .5) * 2.2, y = .10 + rnd() * .13; lokkur(A, V(sin(a) * .138, y, .245 + cos(a) * .124), V(sin(a) * .3, -1, .1), V(sin(a), .1, cos(a)), .055 + rnd() * .03, .013, .22, 5, .12); }
  for (let i = 0; i < 30 * M; i++) { const z = -.34 + rnd() * .52, a = (rnd() - .5) * 1.0, [m, h, w] = snid(z); lokkur(A, V(w * sin(a), m + h * cos(a), z), V(0, .06, -1), V(sin(a), cos(a), 0), .060 + rnd() * .04, .017, .30, 6, 0); }
  /* sömu lokkar í hinu netinu svo punktarnir passi */
  const eftir = A.P.length / 3 - B.P.length / 3; B.P.push(...A.P.slice(-eftir * 3)); B.R.push(...A.R.slice(-eftir * 3)); B.H.push(...A.H.slice(-eftir * 2)); B.I = A.I.slice(); B.sk = A.sk.slice();
  for (const s of [-1, 1]) for (const [o, k] of [[A, 0], [B, 1]]) flotur(o, n(18), n(14), vaengur(s, k), () => [2, s], (u, v) => V(u, v, s));
  /* Fýlar eru hálsdigrir: hausinn situr lágt á búknum. p0 er óbreytt svo litirnir halda sér */
  for (const o of [A, B]) for (let i = 0; i < o.H.length / 2; i++) { const h = o.H[i * 2]; if ([1, 3, 5, 8].includes(h)) { const w = min(1, o.H[i * 2 + 1]); o.P[i * 3 + 1] -= .085 * w; o.P[i * 3 + 2] += .012 * w; } }
  const a = buid(A), b = buid(B); a.setAttribute('pO', b.attributes.position); a.setAttribute('nO', b.attributes.normal); return a; };

/* ia: [vængir opnir 0-1, vængir upp, háls niður, haus til hliðar], ib: [litbrigði, blikk, hægri upp aukalega, 0] */
const HREYF = `attribute vec3 p0,pO,nO;attribute vec2 hl;attribute vec4 ia,ib;varying vec3 Pk;varying vec2 Hk;varying vec2 Ik;
void snu2(inout vec2 q,float a){float c=cos(a),s=sin(a);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
void hreyfa(inout vec3 p,inout vec3 n){float h=hl.x;
 if(h>1.5&&h<2.5){float o=ia.x;p=mix(p,pO,o);n=normalize(mix(n,nO,o)+vec3(0.,.0001,0.));float s=hl.y,a=(ia.y+(s>0.?ib.z:0.))*(.45+.55*smoothstep(0.,.55,p0.x))*s;vec2 A=vec2(s*.12,.17);vec2 q=p.xy-A;snu2(q,a);p.xy=q+A;snu2(n.xy,a);return;}
 bool hs=h>.5&&h<1.5||h>2.5&&h<3.5||h>4.5&&h<5.5||h>7.5;if(!hs)return;float w=h>2.5&&h<3.5?1.:hl.y;
 vec2 A=vec2(.10,.25);float y=ia.w*w*w,d=ia.z*w;vec3 B=vec3(0.,0.,.355);p-=B;snu2(p.zx,y);snu2(n.zx,y);p+=B;
 vec2 q=vec2(p.z-A.y,p.y-A.x);snu2(q,-d);p.z=q.x+A.y;p.y=q.y+A.x;vec2 m=vec2(n.z,n.y);snu2(m,-d);n.z=m.x;n.y=m.y;}
`;
const LITUR = `varying vec3 Pk;varying vec2 Hk;varying vec2 Ik;
float hk(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vk(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hk(i),hk(i+vec2(1,0)),f.x),mix(hk(i+vec2(0,1)),hk(i+vec2(1,1)),f.x),f.y);}
vec3 fyll(){vec3 P=Pk;float h=Hk.x,dk=Ik.x,ax=abs(P.x);vec3 HV=mix(vec3(.985,.975,.95),vec3(.60,.57,.55),dk),BR=mix(vec3(.60,.565,.53),vec3(.47,.445,.44),dk),SK=vec3(.36,.345,.36),SV=vec3(.145,.135,.15),c;
 float wo=vk(P.xy*34.+P.z*27.)-.5,fi=vk(vec2(atan(P.x,P.y-.1)*9.,P.z*38.))-.5;
 if(h>7.5){vec2 q=P.xy;float r=length(q);vec3 y=mix(vec3(.23,.15,.10),vec3(.016,.013,.016),smoothstep(.70,.62,r));y=mix(y,vec3(.02,.016,.018),smoothstep(.82,.88,r));y=mix(y,vec3(1.),smoothstep(.29,.24,length(q-vec2(.24,.36))));y=mix(y,vec3(.75),smoothstep(.14,.10,length(q-vec2(-.30,-.34))));float lo=smoothstep(-.06,.06,q.y-(1.1-Ik.y*2.2));return mix(y,HV*.93,lo*step(.02,Ik.y));}
 if(h>2.5&&h<3.5){if(Hk.y>1.5)return mix(vec3(.27,.27,.27),vec3(.42,.43,.38),smoothstep(.52,.58,P.z));vec3 g=mix(vec3(.66,.69,.60),vec3(.86,.80,.55),smoothstep(.55,.62,P.z));g=mix(g,vec3(.97,.66,.20),smoothstep(.628,.648,P.z+wo*.006));g=mix(g,vec3(.25,.25,.24),smoothstep(.0045,.0020,abs(P.y-(.462-.25*max(0.,P.z-.63)))));g=mix(g,vec3(.22,.22,.21),smoothstep(.006,.003,abs(P.z-.626-.5*(P.y-.46)))*.75);return g;}
 if(h>1.5&&h<2.5){float u=P.x,v=P.y,ef=step(v,.5),w=v<.5?v*2.:(1.-v)*2.;
  /* fjaðrir: raðir af hreistri nær öxlinni og langar flugfjaðrir utar */
  float r=w*4.2,i=floor(r),f=fract(r),x=u*15.+.5*mod(i,2.),g=fract(x)-.5,br=smoothstep(.13,.02,abs(f-1.+g*g*1.7))*smoothstep(.66,.5,u);
  float fl=smoothstep(.10,.02,abs(fract(w*6.5+u*1.4)-.5))*smoothstep(.45,.62,u);
  c=mix(BR,SK,smoothstep(.40,.66,u+.10*w)*.85);c*=.93+.17*hk(vec2(i,floor(x)))*smoothstep(.62,.5,u);c=mix(c,c*1.28+.03,br*.85);c=mix(c,SV,smoothstep(.62,.80,u+.05*w));c=mix(c,vec3(.80,.775,.74),smoothstep(.13,.05,abs(u-.60))*smoothstep(.35,.55,w)*.42);c=mix(c,c*.62,fl*.7);
  vec3 un=mix(HV*.96,SK,smoothstep(.72,.9,u)+smoothstep(.12,.03,w)*.7);return mix(un,c,ef);}
 if(h>3.5&&h<4.5){float fj=smoothstep(.10,.03,abs(fract(P.x*26.)-.5));return mix(mix(vec3(.84,.83,.82),BR*1.12,dk*.7),vec3(.62,.61,.62),fj*.6+.35*smoothstep(-.56,-.65,P.z));}
 if(h>5.5&&h<6.5)return BR*(1.04+.25*wo);
 if(h<.5){float bak=smoothstep(.135,.165,P.y+wo*.035)*smoothstep(.27,.22,P.z+fi*.07);c=mix(HV,BR*(1.+.22*fi),bak);c=mix(c,vec3(.78,.765,.75),smoothstep(-.34,-.42,P.z+wo*.03)*bak);return c*mix(vec3(1.),vec3(.80,.90,.93),smoothstep(.06,-.01,P.y));}
 c=HV*(1.+.035*fi);/* grá skil aftan á hálsinum og dökkur skuggi framan við augað */
 float hn=smoothstep(.245,.155,P.z-(P.y-.1)*.55+wo*.05)*smoothstep(.34,.20,P.y);c=mix(c,BR,hn);
 if(P.y>.40&&P.z>.38){vec2 e=vec2(P.z-.485,P.y-.500);e.y+=e.x*.25;c=mix(c,vec3(.20,.18,.19),smoothstep(1.15,.45,length(e/vec2(.050,.022))+wo*.3)*.80);}
 return c;}
`;
const EFNI = []; const efni = () => { const a = mat(), m = new T3.MeshToonMaterial({ gradientMap: a.gradientMap, side: 2 }); m.onBeforeCompile = (s, r) => { a.onBeforeCompile(s, r);
    s.vertexShader = HREYF + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 fP=position,objectNormal=normal;hreyfa(fP,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=fP;Pk=p0;Hk=hl;Ik=ib.xy;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', LITUR + 'void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb*=fyll();'); }; m.customProgramCacheKey = () => 'fyll'; EFNI.push(m); return m; };
const real0 = PERS.real; PERS.real = v => { real0(v); for (const m of EFNI) { m.gradientMap = mat().gradientMap; m.needsUpdate = true; } };

/* ---------- Vatnið í kringum þá: froðuhringir og dropar ---------- */
let hopur = null, A4, B4, hringir, hS, dropar, biti, scene, cam; const DR = [], HR = [];
const M4 = new T3.Matrix4(), Q4 = new T3.Quaternion(), E3 = new T3.Euler(0, 0, 0, 'YXZ'), P3 = V(0, 0, 0), S3 = V(1, 1, 1);
const NDR = LETT ? 60 : 130, NHR = FJOLDI + 14; let drN = 0, hrN = 0;
const dropi = (x, z, n, afl = 1) => { for (let i = 0; i < n; i++) { const a = random() * 6.28, r = .5 + random() * 1.1; DR[drN++ % NDR] = { x: x + sin(a) * .15, y: SJOR + .03, z: z + cos(a) * .15, u: sin(a) * r * afl, v: (1.4 + random() * 1.9) * afl, w: cos(a) * r * afl, t: 0, r: .010 + random() * random() * .026 }; } };
const hringur = (x, z, st = 1) => { HR[hrN++ % 14] = { x, z, t: 0, st }; };
const vatn = () => { hringir = new T3.InstancedMesh(new T3.PlaneGeometry(2, 2).rotateX(-PI / 2), new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { T: UTLIT.U.T, night: UTLIT.U.night }, vertexShader: 'attribute vec2 hs;varying vec2 q,h;void main(){q=position.xz;h=hs;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 q,h;uniform float T,night;void main(){float r=length(q),a=atan(q.x,q.y),w=.030*sin(a*5.+T*1.7+h.y*9.)+.022*sin(a*9.-T*2.3);float f=smoothstep(.17,.03,abs(r-.74+w));float d=smoothstep(.72,.25,r)*step(h.y,.5);float n=1.-.72*night;vec3 c=mix(vec3(.03,.16,.19)*n,vec3(.93,.98,.98)*n,clamp(f*1.4,0.,1.));float k=max(f*h.x,d*.42);if(k<.01)discard;gl_FragColor=vec4(c,k);}' }), NHR); hringir.frustumCulled = false; hringir.renderOrder = 2; hringir.name = 'fyll-hringir'; hS = new T3.InstancedBufferAttribute(new Float32Array(NHR * 2), 2); hS.setUsage(T3.DynamicDrawUsage); hringir.geometry.setAttribute('hs', hS);
  dropar = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 1), new T3.MeshLambertMaterial({ color: '#f3fafc', emissive: '#6b8794', emissiveIntensity: .45 }), NDR); dropar.frustumCulled = false; dropar.name = 'fyll-dropar'; scene.add(hringir, dropar); };

/* ---------- Hvar þeir mega synda ---------- */
const HOFN = BAER.hofn, inni = (x, z) => { let k = false; for (let i = 0, j = HOFN.length - 1; i < HOFN.length; j = i++) if ((HOFN[i][1] > z) !== (HOFN[j][1] > z) && x < (HOFN[j][0] - HOFN[i][0]) * (z - HOFN[i][1]) / (HOFN[j][1] - HOFN[i][1]) + HOFN[i][0]) k = !k; return k; };
const REIT = new Map(), fast = (x, z) => W.near(x, z).some(s => s.top > 0 && W.inside(s, x, z, .5));
const sjor = FYLL.sjor = (x, z) => { const i = floor(x * 2), j = floor(z * 2), k = i * 4096 + j; let v = REIT.get(k); if (v === undefined) { const X = (i + .5) / 2, Z = (j + .5) / 2; v = W.terrain(X, Z) < -.6 && !fast(X, Z) && (inni(X, Z) || X > 230 || Z < -310); REIT.set(k, v); } if (!v) return false; if (TUR.st.on) { const u = x - TUR.st.x, w = z - TUR.st.z, a = TUR.st.a, X = u * cos(a) - w * sin(a), Z = u * sin(a) + w * cos(a); if (abs(X) < 2.1 && abs(Z) < 6) return false; } return true; };
/* Hafnarstaðir: sjórinn við hvern bát og við Arnar */
let STADIR = []; const finnaStadi = () => { const L = [[W.BOAT.x, W.BOAT.z, 1], ...(W.BATAR || []).map(b => [b[0], b[1], 0]), [-33.4, -174.8, 0]]; STADIR = [];
  for (const [x, z, arnar] of L) { let b = null; for (let r = 5; r < 26 && !b; r += 1.5) for (let k = 0, bs = 0; k < 16; k++) { const X = x + sin(k * PI / 8) * r, Z = z + cos(k * PI / 8) * r; let n = 0; for (let q = 0; q < 12; q++) for (const e of [1.8, 4, 6]) if (sjor(X + sin(q * PI / 6) * e, Z + cos(q * PI / 6) * e)) n++; if (sjor(X, Z) && n > 26 && n > bs) { bs = n; b = [X, Z]; } } if (b && (arnar || !STADIR.some(s => hypot(s.x - b[0], s.z - b[1]) < 24))) STADIR.push({ x: b[0], z: b[1], bx: x, bz: z, arnar }); } FYLL.STADIR = STADIR; };

/* ---------- Hegðunin ---------- */
const F = FYLL.F = []; let G = { tone: () => {} }, stadur = null, clock = 0, sidast = null, naesta = 6, aeti = null, veisla = 0, garg = 0, turVar = false;
const nyr = i => ({ i, x: 0, z: 0, y: 0, a: random() * 6.28, v: 0, gx: 0, gz: 0, t: random() * 4, f: random() * 9, lit: i === 4 ? 1 : random() * .16, st: 'syndir', op: 0, up: 0, hals: 0, haus: 0, h: 0, halli: 0, velta: 0, st0: .92 + random() * .16, hrista: 0, blikk: random() * 4 });
const laus = (cx, cz, r) => { for (let k = 0; k < 30; k++) { const a = random() * 6.28, d = Math.sqrt(random()) * r, x = cx + sin(a) * d, z = cz + cos(a) * d; if (sjor(x, z)) return [x, z]; } return [cx, cz]; };
const kvak = (d, n = 5) => { if (d > 38 || clock < garg) return; garg = clock + 1.6 + random() * 2; const v = .030 * (1 - d / 42), f = 300 + random() * 110; for (let i = 0; i < n; i++) G.tone(f * (1 + .05 * i), f * .74, .085, v, 'sawtooth', i * .115); G.tone(f * 1.15, f * .55, .30, v * .8, 'sawtooth', n * .115); };
const kasta = (x, z, fx, fz) => { aeti = { x, z, fx: fx ?? x, fz: fz ?? z, t: 0, a: null, buid: 0 }; };
FYLL.kasta = kasta; FYLL.veisla = s => { veisla = s; naesta = .5; };
const flytja = s => { stadur = s; aeti = null; for (const o of F) { [o.x, o.z] = laus(s.x, s.z, 7); o.gx = o.x; o.gz = o.z; o.st = 'syndir'; o.y = 0; o.v = 0; } };

const upp = dt => { clock += dt; const nott = UTLIT.U.night.value > .55, C = cam.position, tur = TUR.st.on, B = TUR.st, eltir = tur && B.phase === 'ut' && B.x < 235;
  /* Hópurinn heldur sig við næsta bát; flyst þegar hann sést ekki, annars syndir hann */
  let ny = null, nd = 1e9; for (const s of STADIR) { const d = hypot(s.x - C.x, s.z - C.z); if (d < nd) { nd = d; ny = s; } } if (!stadur) { if (ny) flytja(ny); else return false; }
  if (ny !== stadur && !tur && !veisla && hypot(stadur.x - C.x, stadur.z - C.z) > nd + 14) { const P = V(0, 0, 0), sest = F.some(o => { P.set(o.x, .3, o.z).project(cam); return P.z < 1 && abs(P.x) < 1.1 && abs(P.y) < 1.1 && hypot(o.x - C.x, o.z - C.z) < 70; }); if (!sest) flytja(ny); }
  /* Arnar kominn að landi með afla: Auðunn gerir að og fuglinn veit af því */
  if (turVar && !tur && FYLL.afli) { const s = STADIR.find(q => q.arnar); if (s) { flytja(s); FYLL.veisla(70); F.forEach((o, i) => { if (i % 2) { const [x, z] = laus(s.x, s.z - 10, 9); o.x = x; o.z = z; } }); } FYLL.afli = 0; } turVar = tur;
  veisla = max(0, veisla - dt); const mid = F.reduce((a, o) => [a[0] + o.x / F.length, a[1] + o.z / F.length], [0, 0]), dm = hypot(mid[0] - C.x, mid[1] - C.z); if (tur && !eltir && dm > 95) flytja(stadur); if (dm > 190) return false;
  /* Æti dettur í sjóinn: úr bátnum, eða í kjölfarið á siglingu */
  if (!aeti && !nott && (naesta -= dt) < 0) { naesta = veisla ? 1.2 + random() * 1.6 : 9 + random() * 10; if (!eltir && !(tur && !eltir)) { const ur = [stadur.bx, stadur.bz], [x, z] = laus((stadur.x * 2 + ur[0]) / 3, (stadur.z * 2 + ur[1]) / 3, 3.2); if (sjor(x, z)) kasta(x, z, ur[0], ur[1]); } }
  if (aeti) { const e = aeti; e.t += dt; if (e.t > .7 && !e.buid) { e.buid = 1; dropi(e.x, e.z, 14, .9); hringur(e.x, e.z, .7); kvak(dm, 6); }
    if (!e.a) { if (e.t > 2.6) { let b = null, bd = .75; for (const o of F) { const d = hypot(o.x + sin(o.a) * .4 - e.x, o.z + cos(o.a) * .4 - e.z); if (d < bd) { bd = d; b = o; } } if (b) { e.a = b; e.t2 = 0; b.st = 'fengur'; b.t = 0; dropi(e.x, e.z, 18, 1.1); hringur(e.x, e.z); } else if (e.t > 12) aeti = null; } }
    else if ((e.t2 += dt) > 3.4) { e.a.st = 'syndir'; e.a.t = 1; e.a.hrista = 1.1; aeti = null; } }
  F.forEach((o, i) => { o.t -= dt; const e = aeti && aeti.buid ? aeti : null; let gx = o.gx, gz = o.gz, hr = .38, op = 0, uo = 0, hals = 0, haus = 0, flug = 0; const dC = hypot(o.x - C.x, o.z - C.z);
    if (eltir) { /* Elta Arnar út höfnina: fljúga lágt á eftir og setjast í kjölfarið */ const r = 1.5 + (i * 5 % FJOLDI) * .85, h = (i % 2 ? 1 : -1) * (3.1 + (i % 3) * 1.1 - min(1.6, r * .16)), s = sin(clock * .5 + o.f) * .7, sa = sin(B.a), ca = cos(B.a), X = B.x - sa * r + ca * (h + s), Z = B.z - ca * r - sa * (h + s), fram = (X - o.x) * sa + (Z - o.z) * ca, d = hypot(X - o.x, Z - o.z); gx = X + sa * B.v * .55; gz = Z + ca * B.v * .55; flug = B.v > 3.2 && (d > 2 || o.h > .1) ? 1 : 0; hr = flug ? clamp(B.v + fram * .9, 4.5, 27) : clamp(d * .6, .4, 1.6); }
    else if (e && !e.a && hypot(e.x - o.x, e.z - o.z) < 16) { /* Allir á sama bitann */ gx = e.x; gz = e.z; const d = hypot(gx - o.x, gz - o.z); hr = d > 1.2 ? 2.3 : .7; op = .44 + .12 * sin(clock * 9 + o.f); uo = .42 + .30 * sin(clock * 11 + o.f * 3); if (d < 1.5) { hals = max(0, sin(clock * 5.2 + o.f * 2)) * 1.25; if (random() < dt * 4) dropi(o.x + sin(o.a) * .4, o.z + cos(o.a) * .4, 6, .75); } else if (random() < dt * 5) dropi(o.x, o.z, 1, .6); }
    else if (e && e.a === o) { /* Sá heppni forðar sér með bitann */ if (o.t < 0) { o.t = 1.1; const [x, z] = laus(stadur.x + (random() - .5) * 8, stadur.z + (random() - .5) * 8, 6); o.gx = x; o.gz = z; } gx = o.gx; gz = o.gz; hr = 2.1; op = .3; uo = .30 + .2 * sin(clock * 10); hals = e.t2 > 2.7 ? -.35 : .05; if (random() < dt * 5) dropi(o.x, o.z, 1, .6); }
    else if (e && e.a && (i * 7 + e.a.i) % 4 === 0) { gx = e.a.x; gz = e.a.z; hr = 1.9; op = .38; uo = .35 + .25 * sin(clock * 11 + o.f); hals = .3; }
    else { if (o.t < 0) { o.t = 3 + random() * 6; [o.gx, o.gz] = laus(stadur.x, stadur.z, veisla ? 5 : 8); if (random() < .3) o.hrista = 1.3; } if (hypot(gx - o.x, gz - o.z) < .8) hr = .05; if (nott) hr *= .35; haus = nott ? 0 : sin(clock * .37 + o.f * 3) * .8 * ss(.1, .7, abs(sin(clock * .21 + o.f)));
      if (nott && i % 3) { haus = i % 2 ? 2.7 : -2.7; hals = -.10; } /* sefur með gogginn undir vængnum */ else if (sin(clock * .33 + o.f * 5) > .93) hals = .9 * ss(.93, .97, sin(clock * .33 + o.f * 5)); }
    o.hrista = max(0, o.hrista - dt); if (o.hrista > 0 && !op) { op = .75; uo = .38 + .38 * sin(clock * 21); }
    /* Halda bili hver frá öðrum, líka í hasarnum */
    let ux = gx - o.x, uz = gz - o.z; const l = hypot(ux, uz) || 1, bil = e ? .98 : 1.25; ux /= l; uz /= l; for (const q of F) if (q !== o) { const dx = o.x - q.x, dz = o.z - q.z, d = hypot(dx, dz) || .01; if (d < bil && abs(o.h - q.h) < .6) { const k = (bil - d) / bil * 2.6; ux += dx / d * k; uz += dz / d * k; if (d < .80) { const X = o.x + dx / d * dt * .9, Z = o.z + dz / d * dt * .9; if (sjor(X, Z)) { o.x = X; o.z = Z; } } if (hr < .3) hr = .3; } }
    const s = G.pl ? G.pl() : null; if (s && !tur) { const dx = o.x - s.x, dz = o.z - s.z, d = hypot(dx, dz); if (d < 2.6 && s.y < 1.4) { ux = dx / d; uz = dz / d; hr = 2.3; op = .5; uo = .4 + .3 * sin(clock * 12 + o.f); hals = 0; } }
    if (o.h < .1 && !sjor(o.x, o.z)) { let b = 9, q = null; for (let k = 0; k < 16; k++) for (const e of [.6, 1.4, 2.8, 5]) if (e < b && sjor(o.x + sin(k * PI / 8) * e, o.z + cos(k * PI / 8) * e)) { b = e; q = k; } if (q !== null) { ux = sin(q * PI / 8); uz = cos(q * PI / 8); o.x += ux * dt * 1.5; o.z += uz * dt * 1.5; } }
    const w = atan2(ux, uz), da = snu(w - o.a), sn = o.h > .2 ? 3 : hr > 1 ? 4.5 : 1.5; const sny = clamp(da, -1, 1) * min(1, dt * sn) * min(1, .15 + hr * 1.4); o.a += sny; o.v = lerp(o.v, hr * (abs(da) > 1.4 ? .35 : 1), min(1, dt * (o.h > .1 ? 2.6 : 2.4)));
    { const X = o.x + sin(o.a) * o.v * dt, Z = o.z + cos(o.a) * o.v * dt; if (o.h > .5 || sjor(X, Z) || !sjor(o.x, o.z)) { o.x = X; o.z = Z; } else { o.v *= .3; o.a += dt * 3 * (i % 2 ? 1 : -1); if (o.t > .4 && o.st !== 'fengur') o.t = .4; } }
    /* Flug: stífir vængir, nokkur slög og svo svif rétt yfir sjónum */
    const vh = flug ? .75 + (i % 4) * .33 + sin(clock * .9 + o.f) * .22 : 0, h0 = o.h; o.h = lerp(o.h, vh, min(1, dt * (flug ? 1.5 : 1.7))); if (o.h < .02) o.h = 0; if (h0 > .12 && o.h <= .12 && !flug) { dropi(o.x, o.z, 9, 1); hringur(o.x, o.z); } if (o.h > .12) { op = 1; hals = .95 * ss(.1, .5, o.h) ; haus = 0; const sl = sin(clock * .8 + o.f * 2) > .1 || o.h < .5 ? 1 : .08; uo = .05 + sin(clock * 15 + o.f) * .42 * sl; if (o.h < .35 && random() < dt * 12) dropi(o.x, o.z, 1, .6); }
    const K = (a, b, r) => lerp(a, b, min(1, dt * r)); o.op = K(o.op, op, 7); o.up = op ? K(o.up, uo, 24) : K(o.up, 0, 8); o.hals = K(o.hals, hals, 9); o.haus = K(o.haus, haus, nott ? 1.5 : 4); o.halli = K(o.halli, o.h > .2 ? clamp(-da, -.6, .6) * .8 : 0, 3); o.velta = sin(clock * 1.5 + o.f) * .045 * (o.h ? 0 : 1); o.dC = dC; });
  return true; };

const teikna = dt => { let n = 0, m = 0; const nott = UTLIT.U.night.value;
  for (const o of F) { const y = SJOR + sin(clock * 1.7 + o.f) * .022 + o.h * 1.0, b = (clock + o.blikk) % 4.4, bl = nott > .55 && o.i % 3 ? 1 : b < .22 ? sin(b / .22 * PI) : 0; E3.set(o.velta + (o.h > .1 ? -.06 : 0), o.a, o.halli + sin(clock * 1.2 + o.f * 2) * .035); M4.compose(P3.set(o.x, y, o.z), Q4.setFromEuler(E3), S3.setScalar(o.st0 * STAERD)); hopur.setMatrixAt(n, M4); A4.setXYZW(n, o.op, o.up, o.hals, o.haus); B4.setXYZW(n, o.lit, bl, 0, 0); n++;
    const k = o.h > .15 ? .0001 : 1; Q4.identity(); E3.set(0, o.a, 0); M4.compose(P3.set(o.x, SJOR + .012, o.z), Q4.setFromEuler(E3), S3.set(.40 * k, 1, .66 * k)); hringir.setMatrixAt(m, M4); hS.setXY(m, .26 + min(.20, o.v * .10) + o.op * .10, (o.i % 5) * .08); m++; }
  Q4.identity(); for (let i = 0; i < 14; i++) { const r = HR[i]; if (!r || (r.t += dt) > 1.5) continue; const u = r.t / 1.5; M4.compose(P3.set(r.x, SJOR + .016, r.z), Q4, S3.setScalar((.3 + u * 1.25) * r.st)); hringir.setMatrixAt(m, M4); hS.setXY(m, (1 - u) * .8, 1 + i * .07); m++; }
  let d = 0; for (const p of DR) { if (!p || p.t < 0) continue; p.t += dt; p.v -= 8.5 * dt; p.x += p.u * dt; p.y += p.v * dt; p.z += p.w * dt; if (p.y < SJOR - .02) { p.t = -1; continue; } M4.makeScale(p.r, p.r * (1 + min(.8, abs(p.v) * .22)), p.r); M4.setPosition(p.x, p.y, p.z); dropar.setMatrixAt(d++, M4); }
  hopur.count = n; hringir.count = m; dropar.count = d; dropar.visible = d > 0; hopur.instanceMatrix.needsUpdate = hringir.instanceMatrix.needsUpdate = dropar.instanceMatrix.needsUpdate = A4.needsUpdate = B4.needsUpdate = hS.needsUpdate = true;
  biti.visible = !!aeti; if (aeti) { const e = aeti; if (e.a) { const o = e.a, h = o.hals, c = .52 * cos(h) + .42 * sin(h); biti.visible = e.t2 < 3.0; biti.position.set(o.x + sin(o.a) * (.36 + c * .62), SJOR + .30 - h * .35, o.z + cos(o.a) * (.36 + c * .62)); biti.rotation.set(.3, o.a + PI / 2, .2); } else if (e.t < .7) { const u = e.t / .7; biti.position.set(lerp(e.fx, e.x, u), lerp(1.8, SJOR, u) + sin(u * PI) * 1.1, lerp(e.fz, e.z, u)); biti.rotation.set(u * 5, 0, u * 4); } else { biti.position.set(e.x, SJOR + .02 + sin(clock * 5) * .02, e.z); biti.rotation.set(0, clock * .7, .1); } } };

const synileg = v => { for (const o of [hopur, hringir, dropar, biti]) o.visible = v; };
/* game.js má láta vita af hljóði og hetjunni; fuglarnir virka líka án þess */
FYLL.init = g => { Object.assign(G, g); };
FYLL.byrja = function* () { const g = smida(); yield; const q = new T3.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); A4 = new T3.InstancedBufferAttribute(new Float32Array(FJOLDI * 4), 4); B4 = new T3.InstancedBufferAttribute(new Float32Array(FJOLDI * 4), 4); A4.setUsage(T3.DynamicDrawUsage); B4.setUsage(T3.DynamicDrawUsage); q.setAttribute('ia', A4); q.setAttribute('ib', B4);
  hopur = new T3.InstancedMesh(q, efni(), FJOLDI); hopur.frustumCulled = false; hopur.receiveShadow = true; hopur.name = 'fylar'; scene.add(hopur); vatn(); biti = new T3.Mesh(new T3.SphereGeometry(.055, 10, 8).scale(1.6, .5, .75), new T3.MeshLambertMaterial({ color: '#f0cdbf' })); biti.name = 'fyll-biti'; scene.add(biti); for (let i = 0; i < FJOLDI; i++) F.push(nyr(i)); yield; finnaStadi(); FYLL.thri = g.index.count / 3; synileg(false); };
FYLL.profa = dt => { if (upp(dt)) teikna(dt); }; // fyrir prófanir
{ const I = STIL.init, R = STIL.render, H = TUR.haetta; STIL.init = function* (L) { yield* I(L); yield; scene = L.scene; cam = L.cam; yield* FYLL.byrja(); };
  TUR.haetta = () => { FYLL.afli = TUR.st.afli.length; H(); };
  STIL.render = t => { if (hopur) { const dt = sidast === null ? 0 : clamp(t - sidast, 0, .05); sidast = t; const uti = !document.body.classList.contains('inni') && cam.position.y < 90 && upp(dt); synileg(!!uti); if (uti) teikna(dt); } R(t); }; }
}
