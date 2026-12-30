/* Kisurnar í sama stíl og Klessa (Gísli 29.12. 23:16 „Í stíl klessu“): úfinn feldur, stór augu og litir reiknaðir í skjákortinu.
   PERS.cat(i) skilar g, legs (fjórir fætur um mjöðm) og tail, eins og áður. Þrír litir: appelsínugul, svört og ljós */
{
const T3 = THREE, { sin, cos, PI, min, max, abs, floor, sqrt } = Math, { mat } = PERS.tools;
const V = (x, y, z) => new T3.Vector3(x, y, z), ss = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* [z, miðja y, hálf hæð, hálf breidd] frá rassi að hálsi */
const BUKUR = [[-.480, .45, .012, .012], [-.468, .45, .070, .064], [-.43, .45, .128, .112], [-.35, .445, .176, .158], [-.24, .435, .188, .172], [-.10, .432, .176, .160], [.04, .436, .178, .160], [.15, .455, .188, .166], [.24, .490, .180, .158], [.31, .535, .150, .134], [.37, .58, .100, .095], [.40, .60, .010, .010]];
const snid = z => { let i = 0; while (i < BUKUR.length - 2 && BUKUR[i + 1][0] < z) i++; const a = BUKUR[i], b = BUKUR[i + 1], t = max(0, min(1, (z - a[0]) / (b[0] - a[0]))), p = BUKUR[max(0, i - 1)], q = BUKUR[min(BUKUR.length - 1, i + 2)]; return [1, 2, 3].map(j => max(.004, .5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t ** 3))); };
const net = () => ({ P: [], R: [], H: [], I: [] });
const flotur = (o, nu, nv, f, h, r) => { const b = o.P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); o.P.push(p.x, p.y, p.z); const q = r ? r(i / nu, j / nv) : p; o.R.push(q.x, q.y, q.z); o.H.push(...h(i / nu, j / nv)); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, c = a + nv + 1; o.I.push(a, a + 1, c, a + 1, c + 1, c); } (o.sk = o.sk || []).push([b, nu, nv]); };
const buid = o => { const g = new T3.BufferGeometry(); for (const [n, a, k] of [['position', o.P, 3], ['p0', o.R, 3], ['hl', o.H, 2]]) g.setAttribute(n, new T3.Float32BufferAttribute(a, k)); g.setIndex(o.I); g.computeVertexNormals(); const n = g.attributes.normal; for (const [b, nu, nv] of o.sk) for (let i = 0; i <= nu; i++) { const a = b + i * (nv + 1), e = a + nv, v = V(n.getX(a) + n.getX(e), n.getY(a) + n.getY(e), n.getZ(a) + n.getZ(e)); if (v.lengthSq() > 1e-8) { v.normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(e, v.x, v.y, v.z); } } return g; };
/* Hárlokkur: rót, átt, út frá feldinum, lengd, breidd, lyfta */
const lokkur = (o, p, f, n, l, b, ly, teg = 5) => { f.normalize(); const s = V(0, 0, 0).crossVectors(n, f).normalize(); flotur(o, 2, 3, (u, v) => { const g = v * PI * 2, r = b * (.80 + 1.5 * u) * (1 - u) ** .8 * 1.35 + .0005; return p.clone().addScaledVector(f, l * u).addScaledVector(n, l * ly * (.35 * u + .65 * u * u) - .006 + cos(g) * r * .6).addScaledVector(s, sin(g) * r); }, u => [teg, u], u => p.clone().addScaledVector(f, l * u * .35)); };
let fr = 41; const rnd = () => (fr = fr * 16807 % 2147483647) / 2147483647;
/* Höfuðið: breiðar kinnar, lítið trýni sem stendur fram */
const HC = V(0, .705, .355), haus = d => { const k = 1 / sqrt((d.x / .236) ** 2 + (d.y / .196) ** 2 + (d.z / .196) ** 2), g = (x, y, z, a, s) => a * Math.exp(-((d.x - x) ** 2 + (d.y - y) ** 2 + (d.z - z) ** 2) / s); return HC.clone().addScaledVector(d, k + g(.20, -.34, .92, .034, .05) + g(-.20, -.34, .92, .034, .05) + g(0, -.18, .98, .016, .02) + g(.8, -.42, .4, .020, .16) + g(-.8, -.42, .4, .020, .16) - g(.42, .10, .9, .010, .035) - g(-.42, .10, .9, .010, .035)); };
const smida = () => {
  const bo = net(), ut = (z, a) => { const [m, h, w] = snid(z); return V(w * sin(a), m + h * cos(a), z); };
  flotur(bo, 30, 24, (u, v) => ut(-.48 + .88 * u, -v * PI * 2), () => [0, 0]);
  flotur(bo, 26, 34, (u, v) => { const t = u * PI, a = v * PI * 2; return haus(V(sin(t) * sin(a), cos(t), sin(t) * cos(a)).normalize()); }, () => [1, 0]);
  for (const s of [-1, 1]) { /* Eyru: skel sem opnast fram */ const X = s * .142, e = (u, v, k) => { const a = v * PI * 2, r = .092 * (1 - u) ** .72 * (1 - .10 * sin(u * PI)) * k, z = cos(a) * r * (cos(a) > 0 ? .30 : .52); return V(X + s * .050 * u + sin(a) * r, .835 + .185 * u - abs(sin(a)) * .018 * (1 - u), .345 + z - .02 * u); }; flotur(bo, 7, 14, (u, v) => e(u, v, 1), (u, v) => [4, cos(v * PI * 2) > .25 ? u : -1]);
    for (let i = 0; i < 6; i++) lokkur(bo, V(X - s * (.045 - i * .010), .868 + rnd() * .02, .374), V(s * (.02 + i * .06), .9, .16), V(0, .1, 1), .060 + rnd() * .04, .008, .3, 7);
    for (let i = 0; i < 3; i++) { const y = .632 - i * .012, q = V(s * .078, y, .548); flotur(bo, 5, 4, (u, v) => { const g = v * PI * 2, r = .0032 * (1 - u * .8); return q.clone().add(V(s * .20 * u + cos(g) * 0, (.05 - i * .048) * u - .035 * u * u + sin(g) * r, -.07 * u * u + cos(g) * r)); }, () => [6, 0]); }
    /* Kinnaskegg */ for (let i = 0; i < 24; i++) { const d = V(s * (.72 + rnd() * .25), -.62 + rnd() * .62, .45 - rnd() * .5).normalize(); lokkur(bo, haus(d), V(s * .8, -.55 + rnd() * .3, -.55), d, .055 + rnd() * .050, .011 + rnd() * .006, .25 + rnd() * .3); } }
  /* Úfinn kollur milli eyrnanna */ for (let i = 0; i < 26; i++) { const d = V((rnd() - .5) * .75, 1, .35 - rnd() * .7).normalize(); lokkur(bo, haus(d), V((rnd() - .5) * .9, .55, -.7), d, .045 + rnd() * .055, .008 + rnd() * .004, .6 + rnd() * .5); }
  /* Feldur á búk: liggur aftur, úfnari á baki og rassi */
  for (let i = 0; i < 210; i++) { const z = -.44 + rnd() * .70, a = i * 2.399963, p = ut(z, a), n = V(sin(a), cos(a), z < -.36 ? -.5 : 0).normalize(); lokkur(bo, p, V(sin(a) * .1, -.35 - rnd() * .3, -1), n, .055 + rnd() * .050, .012 + rnd() * .007, .30 + rnd() * .40); }
  /* Bringan: stórir hvítir lokkar */
  for (let i = 0; i < 46; i++) { const a = PI + (rnd() - .5) * 1.9, z = .20 + rnd() * .16, p = ut(z, a), n = V(sin(a) * .7, cos(a) * .4, .8).normalize(); lokkur(bo, p, V(sin(a) * .35, -1, .25), n, .075 + rnd() * .055, .015 + rnd() * .007, .25 + rnd() * .3); }
  const fotur = (aft, s) => { const o = net(), S = [[.075, .02, .02], [.06, .062, .080], [0, aft ? .088 : .072, aft ? .118 : .082], [-.09, aft ? .066 : .058, aft ? .082 : .062], [-.19, .050, .053], [-.265, .051, .056], [-.30, .060, .068], [-.328, .052, .060], [-.334, .01, .01]];
    flotur(o, 24, 16, (u, v) => { const q = u * (S.length - 1), i = min(S.length - 2, floor(q)), t = ss(0, 1, q - i), k = j => S[i][j] + (S[i + 1][j] - S[i][j]) * t, y = k(0), a = -v * PI * 2, f = ss(-.24, -.30, y), hn = aft ? .035 * Math.exp(-(((y + .13) / .06) ** 2)) : 0; return V(sin(a) * k(1), y, cos(a) * k(2) * (1 + .30 * f * max(0, cos(a))) - hn + (aft ? .02 : 0) * ss(-.05, .05, y)); }, () => [2, aft ? 1 : 0]);
    for (let i = 0; i < 9; i++) { const a = PI + (rnd() - .5) * 1.8, y = -.02 - rnd() * .14; lokkur(o, V(sin(a) * .056, y, cos(a) * (aft ? .085 : .060)), V(sin(a) * .3, -1, -.35), V(sin(a), 0, cos(a)), .045 + rnd() * .025, .010, .3); } return buid(o); };
  const ro = net(), K = new T3.CatmullRomCurve3([V(0, -.02, .05), V(0, .06, -.10), V(0, .20, -.22), V(0, .40, -.24), V(0, .56, -.16), V(0, .64, -.06)]), rr = u => .040 + .038 * sin(min(1, u * 1.08) * PI) ** .8 * (.4 + u * .8), TT = 26;
  const N = []; for (let i = 0; i <= TT; i++) { const t = K.getPointAt(i / TT), d = K.getTangentAt(i / TT); N.push([t, d, V(1, 0, 0), V(0, 0, 0).crossVectors(d, V(1, 0, 0)).normalize()]); }
  flotur(ro, TT, 12, (u, v) => { const [p, , s, n] = N[Math.round(u * TT)], a = v * PI * 2, r = rr(u) * sqrt(max(.0004, 1 - ss(.90, 1, u) ** 2)); return p.clone().addScaledVector(s, sin(a) * r).addScaledVector(n, cos(a) * r); }, u => [3, u]);
  for (let i = 0; i < 110; i++) { const u = .04 + .93 * i / 110, [p, d, s, n] = N[floor(u * TT)], a = i * 2.399963, q = s.clone().multiplyScalar(sin(a)).addScaledVector(n, cos(a)), b = ro.P.length / 3; lokkur(ro, p.clone().addScaledVector(q, rr(u) * .92), d.clone().addScaledVector(q, .10), q, .085 + rnd() * .045, .015 + rnd() * .006, .16 + rnd() * .26); for (let k = b; k < ro.P.length / 3; k++) { ro.H[k * 2 + 1] = u + .05 * ro.H[k * 2 + 1]; ro.H[k * 2] = 3; } }
  return { bo: buid(bo), f: [fotur(0, -1), fotur(0, 1), fotur(1, -1), fotur(1, 1)], ro: buid(ro) }; };
/* hl.x: 0 búkur, 1 haus, 2 fótur, 3 rófa, 4 eyra, 5 lokkur, 6 veiðihár, 7 hár í eyra */
const LITUR = `varying vec3 Pk;varying vec2 Hk;uniform vec3 kA,kD,kE;uniform float blikk;
float hk(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vk(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hk(i),hk(i+vec2(1,0)),f.x),mix(hk(i+vec2(0,1)),hk(i+vec2(1,1)),f.x),f.y);}
vec3 kisa(){vec3 P=Pk;float ax=abs(P.x),nr=smoothstep(16.,4.,length(vViewPosition)),h=Hk.x;vec3 W=vec3(.985,.96,.90),B=kA,D=kD,E=kE,c;
 float fd=vk(vec2(atan(P.x,P.y-.45)*11.,P.z*46.))*.6+vk(P.xy*70.+P.z*31.)*.4,wo=(fd-.5);
 bool lk=h>4.5&&h<5.5;bool hf=h>.5&&h<1.5||lk&&P.z>.16&&P.y>.60;
 if(h>5.5&&h<6.5)return vec3(.95);if(h>6.5)return mix(B,W,.75);
 if(h>3.5&&h<4.5)return Hk.y>-.5?mix(vec3(.93,.62,.58),B,smoothstep(.55,.95,Hk.y)):mix(B,D,.25*smoothstep(.93,1.,P.y));
 if(h>2.5&&h<3.5){float r=abs(fract(Hk.y*5.5+wo*.10)-.5);c=mix(D,B,smoothstep(.16,.22,r));c=mix(c,D,smoothstep(.86,.90,Hk.y+wo*.06));return c*(1.-.22*wo*nr);}
 if(h>1.5&&h<2.5){c=B;float r=abs(fract(P.y*9.+.25+wo*.2)-.5);c=mix(c,D,smoothstep(.17,.11,r)*smoothstep(-.22,-.14,P.y)*.9);c=mix(c,W,smoothstep(-.205,-.225,P.y+wo*.035));c*=1.-.45*nr*smoothstep(.0045,.0015,min(abs(ax-.017),1.))*step(P.y,-.283)*step(.05,P.z);return c*(1.-.18*wo*nr);}
 if(!hf){/* Rendur sem mjókka niður síðurnar og dökk lína eftir hryggnum */
  float s=(P.y-.44)/.18,f=P.z*7.6+.45*sin(P.y*9.)+wo*.16,r=abs(fract(f)-.5),br=.17*smoothstep(-.75,.75,s);c=mix(B,D,smoothstep(br+.035,br-.035,r)*smoothstep(-.70,-.35,s)*smoothstep(.29,.24,P.z));c=mix(c,D,smoothstep(.034,.018,ax+wo*.012)*step(.5,s));
  float bu=smoothstep(-.62,-.80,s+wo*.25),bri=smoothstep(.115,.085,ax+wo*.03)*smoothstep(.17,.215,P.z+wo*.04)*smoothstep(.66,.62,P.y);c=mix(c,W,max(bu*.9,bri));}
 else{c=B;/* Enni: þrjár rendur og kinnarendur */
  float en=smoothstep(.79,.815,P.y+wo*.012)*step(.30,P.z+0.*P.x);float m=min(ax,abs(ax-.052-.12*(P.y-.80)));c=mix(c,D,en*smoothstep(.017,.009,m+wo*.006)*smoothstep(.10,.16,P.z));
  float ki=abs(fract((P.y-.30*ax)*13.5+.1)-.5);c=mix(c,D,smoothstep(.15,.10,ki+wo*.05)*smoothstep(.165,.195,ax)*smoothstep(.80,.76,P.y)*smoothstep(.60,.64,P.y)*(lk?.6:1.));
  /* Hvítt trýni, haka og blesa upp milli augnanna */
  float tr=min(length(vec2((ax-.045)/.083,(P.y-.625)/.056)),length(vec2(ax/.075,(P.y-.585)/.05)));float hv=smoothstep(1.06,.94,tr+wo*.10)*step(.40,P.z);hv=max(hv,smoothstep(.022,.012,ax+(P.y-.64)*.10+wo*.006)*smoothstep(.79,.74,P.y)*step(.65,P.y)*step(.44,P.z));c=mix(c,W,hv);c=mix(c,W,smoothstep(.585,.565,P.y+wo*.02)*step(.25,P.z));
  if(P.z>.42&&!lk){vec2 a=vec2(ax-.103,P.y-.716);a=vec2(a.x+.18*a.y,a.y-.12*a.x);float R=.050,au=length(a*vec2(1.,1.06));
   c=mix(c,mix(B,W,.72),smoothstep(R+.020,R+.012,au)*.85);c=mix(c,vec3(.018,.013,.014),smoothstep(R+.0075,R+.0055,length((a-vec2(.0015,.0015))*vec2(.96,1.06))));
   vec3 i=mix(E*1.25,E*.50,smoothstep(-.03,.045,a.y));i*=.82+.36*vk(vec2(atan(a.x,a.y)*9.,au*20.));vec3 y=mix(i,vec3(.012,.010,.012),smoothstep(1.06,.94,length((a+vec2(.004,0.))/vec2(.031,.037))));
   y=mix(y,vec3(1.),smoothstep(.0125,.0105,length(vec2(P.x-sign(P.x)*.103-.013,P.y-.735))));y=mix(y,vec3(.8),smoothstep(.0062,.0045,length(vec2(P.x-sign(P.x)*.103+.015,P.y-.700))));
   c=mix(c,y,smoothstep(R+.001,R-.001,au));
   float lo=smoothstep(-.003,.003,P.y-(.716+R*1.2-blikk*R*2.5))*step(.02,blikk);c=mix(c,B*.97,lo*smoothstep(R+.026,R+.020,au));c=mix(c,vec3(.03,.02,.02),smoothstep(.0045,.0020,abs(au-R*.98))*smoothstep(-.012,-.018,a.y)*step(.6,blikk));
   /* Nef og munnur */vec2 n=vec2(ax,P.y-.652);float ne=max(n.y-.013,(ax*.72-n.y)*.0+ax-.024-n.y*.75);c=mix(c,vec3(.90,.45,.45),smoothstep(.002,-.002,ne)*smoothstep(-.0185,-.0155,n.y));
   float mu=min(ax+step(P.y,.618)+step(.637,P.y),abs(length(vec2(ax-.026,P.y-.619))-.026)+step(.619,P.y));c=mix(c,vec3(.10,.045,.04),smoothstep(.0042,.0022,mu));
   vec2 pr=vec2(ax-.070,P.y-.628);c=mix(c,c*.45,smoothstep(.0032,.0018,min(length(pr),min(length(pr-vec2(.016,.010)),length(pr-vec2(.014,-.010)))))*nr);}}
 if(lk)c=mix(c*.93,c*1.18+.012,smoothstep(.1,.9,Hk.y));
 return c*(1.-.24*wo*nr);}
`;
const LITIR = [['#ea8a36', '#a94a1a', '#8fdc5c'], ['#3f4350', '#1c1d25', '#f5c53a'], ['#f0e6d2', '#bd8d5b', '#6cc6ee']], EFNI = [], SEFUR = PERS.kisaSefur = [];
const blikk = f => { if (SEFUR[f]) return 1; const t = (performance.now() / 1000 + f * 1.7) % (3.9 + f * .6); return t < .24 ? sin(t / .24 * PI) : 0; };
const efni = i => EFNI[i] ||= (() => { const a = mat(), m = new T3.MeshToonMaterial({ gradientMap: a.gradientMap, side: 2 }); m.onBeforeCompile = (s, r) => { a.onBeforeCompile(s, r); const C = q => ({ value: ((c, n = parseInt(c.slice(1), 16)) => new T3.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255))(LITIR[i % 3][q]) }); Object.assign(s.uniforms, { kA: C(0), kD: C(1), kE: C(2), blikk: { get value() { return blikk(i); }, set value(v) {} } }); s.vertexShader = 'attribute vec3 p0;attribute vec2 hl;varying vec3 Pk;varying vec2 Hk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nPk=p0;Hk=hl;'); s.fragmentShader = s.fragmentShader.replace('void main() {', LITUR + 'void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb*=kisa();'); }; m.customProgramCacheKey = () => 'kisa'; return m; })();
const real0 = PERS.real; PERS.real = v => { real0(v); for (const m of EFNI) if (m) { m.gradientMap = mat().gradientMap; m.needsUpdate = true; } };
PERS.feldur = { net, flotur, buid, V, ss, hex: c => { const n = parseInt(c.slice(1), 16); return new T3.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); } };
let NET = null;
PERS.cat = i => { const n = NET ||= smida(), e = efni(i % 6), q = o => { const m = new T3.Mesh(o, e); m.castShadow = m.receiveShadow = true; return m; }, g = new T3.Group(); g.add(q(n.bo));
  const legs = [[-.098, .19], [.098, .19], [-.105, -.33], [.105, -.33]].map(([x, z], k) => { const o = q(n.f[k]); o.position.set(x, .34, z); g.add(o); return o; }), tail = q(n.ro); tail.position.set(0, .50, -.44); g.add(tail); g.scale.setScalar(1.15); return { g, legs, tail }; };
}
