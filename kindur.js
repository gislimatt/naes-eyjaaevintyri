/* Kindurnar og hestarnir í sama stíl og Klessa og kisurnar (Gísli 30.12. 00:07): úfinn feldur, stór augu og litir reiknaðir í skjákortinu.
   PERS.sheep(i) og PERS.hestur(i) skila sömu hlutum og áður, svo gangur, rúning og reiðmennska breytast ekki */
{
const T3 = THREE, { sin, cos, PI, min, max, abs, floor, sqrt, hypot } = Math, { mat } = PERS.tools, { net, flotur, buid, V, ss, hex } = PERS.feldur;
let fr = 77; const rnd = () => (fr = fr * 16807 % 2147483647) / 2147483647, rb = (a, b) => a + (b - a) * rnd();
/* Belgur eftir ferli í lóðréttum fleti: hver lykill er [y, z, hálf breidd, hálf þykkt]. Skilar stað og stefnu út fyrir (t, horn); horn 0 er upp */
const belgur = K => { const at = t => { const u = max(0, min(1, t)) * (K.length - 1), i = min(K.length - 2, floor(u)), f = u - i, q = j => K[max(0, min(K.length - 1, j))]; return K[0].map((_, c) => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return b + .5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }); };
  const p = (t, a) => { const [y, z, w, h] = at(t), A = at(t - .02), B = at(t + .02), dy = B[0] - A[0], dz = B[1] - A[1], l = hypot(dy, dz) || 1, s = sin(a) * max(.003, w), c = cos(a) * max(.003, h); return V(s, y + c * dz / l, z - c * dy / l); };
  const n = (t, a) => { const u = p(t + .01, a).sub(p(t - .01, a)), v = p(t, a + .05).sub(p(t, a - .05)); return u.cross(v).normalize().multiplyScalar(-1); }; return { p, n }; };
const ut = (B, t, a) => { const p = B.p(t, a), n = B.n(t, a), m = B.p(t, 0).add(B.p(t, PI)).multiplyScalar(.5); if (p.clone().sub(m).dot(n) < 0) n.multiplyScalar(-1); return [p, n]; };
/* Lokkur eftir boga: P punktar, n út, b breidd. Mjókkar í odd */
const lokk = (o, P, n, b, teg, st = 5, fl = .5, x, hl = 4) => { const C = new T3.CatmullRomCurve3(P), Q = []; for (let i = 0; i <= st; i++) { const p = C.getPoint(i / st), d = C.getTangent(i / st), s = V(0, 0, 0).crossVectors(n, d).normalize(); Q.push([p, s, V(0, 0, 0).crossVectors(d, s).normalize()]); }
  flotur(o, st, hl, (u, v) => { const [p, s, m] = Q[Math.round(u * st)], g = v * PI * 2, r = b * (.62 + 1.5 * u) * (1 - u) ** .75 * 1.25 + .0006; return p.clone().addScaledVector(s, sin(g) * r).addScaledVector(m, cos(g) * r * fl); }, u => [teg, u], x ? () => x : u => Q[0][0]); };
/* Auga: kúpt skífa utan á hausnum. p0 er staðurinn í auganu, -1 til 1 */
const auga = (o, C, N, R, h = 1) => { N.normalize(); const U = V(0, 1, 0).addScaledVector(N, -N.y).normalize(), S = V(0, 0, 0).crossVectors(U, N).normalize(); flotur(o, 5, 20, (u, v) => { const a = v * PI * 2; return C.clone().addScaledVector(S, cos(a) * u * R).addScaledVector(U, sin(a) * u * R * h).addScaledVector(N, R * .42 * (1 - u * u)); }, () => [8, 0], (u, v) => V(u * cos(v * PI * 2), u * sin(v * PI * 2), 0)); };
/* Snúningur um lóðréttan ás: S = [y, geisli x, geisli z] */
const stofn = (o, S, teg, nu = 18, nv = 12, dz = () => 0) => flotur(o, nu, nv, (u, v) => { const q = u * (S.length - 1), i = min(S.length - 2, floor(q)), t = ss(0, 1, q - i), k = j => S[i][j] + (S[i + 1][j] - S[i][j]) * t, y = k(0), a = -v * PI * 2; return V(sin(a) * k(1), y, cos(a) * k(2) + dz(y)); }, () => [teg, 0]);
/* Eyra: laufblað sem opnast fram og niður. R rót, D stefna, l lengd, b breidd, F hvert opið snýr */
const eyra = (o, R, D, l, b, F, fall = 0) => { D.normalize(); const S = V(0, 0, 0).crossVectors(D, F).normalize(), M = V(0, 0, 0).crossVectors(S, D).normalize(); flotur(o, 8, 12, (u, v) => { const a = v * PI * 2, r = b * sin(min(1, .22 + u * .80) * PI) ** .7 * (1 - .25 * u) + .001; return R.clone().addScaledVector(D, l * u).addScaledVector(S, sin(a) * r).addScaledVector(M, cos(a) * r * (cos(a) > 0 ? -.22 : .42) - 0).add(V(0, -fall * u * u, 0)); }, (u, v) => [4, cos(v * PI * 2) > .1 ? u : -1]); };

const SUD = `varying vec3 Pk;varying vec2 Hk;uniform vec3 kA,kB,kF,kE;uniform float blikk,g1,g2;
float hk(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vk(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hk(i),hk(i+vec2(1,0)),f.x),mix(hk(i+vec2(0,1)),hk(i+vec2(1,1)),f.x),f.y);}
vec3 augad(vec3 lok,vec2 pu){vec2 q=Pk.xy;float r=length(q);vec3 i=mix(kE*1.25,kE*.5,smoothstep(-.6,.8,q.y));i*=.82+.36*vk(vec2(atan(q.x,q.y)*9.,r*7.));
 vec3 y=mix(i,vec3(.012,.010,.012),smoothstep(1.05,.95,length((q+vec2(0.,.02))/pu)));y=mix(y,vec3(.018,.013,.014),smoothstep(.82,.86,r+.10*max(0.,q.y)));
 y=mix(y,vec3(1.),smoothstep(.27,.23,length(q-vec2(.27,.36))));y=mix(y,vec3(.8),smoothstep(.13,.10,length(q-vec2(-.30,-.34))));
 float lo=smoothstep(-.05,.05,q.y-(1.1-blikk*2.1));y=mix(y,lok,lo*step(.02,blikk));return mix(y,vec3(.03,.02,.02),smoothstep(.10,.05,abs(r-.84))*step(q.y,-.25)*step(.6,blikk));}
`;
const efnisgerd = (nafn, LITUR, G) => { const E = []; const f = (i, L) => E[i] ||= (() => { const a = mat(), m = new T3.MeshToonMaterial({ gradientMap: a.gradientMap, side: 2 }), fasi = i * 1.37; m.onBeforeCompile = (s, r) => { a.onBeforeCompile(s, r); const C = q => ({ value: hex(L[q]) }); Object.assign(s.uniforms, { kA: C(0), kB: C(1), kF: C(2), kE: C(3), g1: { value: L[4] || 0 }, g2: { value: L[5] || 0 }, blikk: { get value() { const t = (performance.now() / 1000 + fasi) % (4.3 + i * .5); return t < .26 ? sin(t / .26 * PI) : 0; }, set value(v) {} } });
    s.vertexShader = 'attribute vec3 p0;attribute vec2 hl;varying vec3 Pk;varying vec2 Hk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nPk=p0;Hk=hl;'); s.fragmentShader = s.fragmentShader.replace('void main() {', SUD + LITUR + 'void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb*=dyr();'); }; m.customProgramCacheKey = () => nafn; return m; })(); f.E = E; return f; };
const net3 = (o, e) => { const m = new T3.Mesh(o, e); m.castShadow = m.receiveShadow = true; return m; };

/* Tvær gerðir af hverjum hluta: úfin nálægt, léttari úr fjarlægð og alltaf í léttasta útlitinu */
const tveir = (a, b, e, d = 9) => { const L = new T3.LOD(); L.addLevel(net3(a, e), 0); L.addLevel(net3(b, e), d, .1); Object.defineProperty(L.levels[1], 'distance', { get: () => typeof UTLIT !== 'undefined' && UTLIT.lettur_hamur ? .01 : d }); return L; };

/* ---------- Kindin ---------- hl.x: 0 ull, 1 haus, 2 fótur, 4 eyra, 5 ullarlokkur, 6 horn, 7 toppur, 8 auga */
const kindaefni = efnisgerd('kind', `
vec3 ull(vec3 P,float o){vec3 c=mix(kB*.80,kA,smoothstep(.45,1.05,P.y+.10*vk(P.xz*9.)));if(g1>.5){float d=vk(P.xz*2.6+vec2(3.1,P.y*1.7))+.55*smoothstep(.10,.55,P.z)-.25;c=mix(c,vec3(.17,.15,.145),smoothstep(.50,.56,d));}return mix(c*.80,c*1.05,o);}
vec3 dyr(){vec3 P=Pk;float h=Hk.x,nr=smoothstep(18.,5.,length(vViewPosition)),ax=abs(P.x);
 if(h>7.5)return augad(kF*.95,vec2(.62,.50));
 if(h>6.5)return mix(kB*.85,kA*1.03,smoothstep(0.,.7,Hk.y));
 if(h>5.5){float r=abs(fract(Hk.y*15.)-.5);return mix(vec3(.86,.78,.60),vec3(.62,.52,.36),smoothstep(.20,.40,r)*.7+.25*Hk.y);}
 if(h>4.5)return ull(P,smoothstep(.0,.75,Hk.y)*.9+.1);
 if(h>3.5)return Hk.y>-.5?mix(vec3(.90,.62,.57),kF,smoothstep(.55,.95,Hk.y)+.35*step(kF.r,.4)):kF;
 float fd=vk(vec2(P.x*60.,P.y*60.+P.z*24.))-.5;
 if(h>1.5){vec3 c=kF*(1.-.10*fd*nr);c=mix(c,kB*.88,smoothstep(-.13,-.10,P.y+fd*.03));c=mix(c,vec3(.13,.11,.105),smoothstep(-.515,-.525,P.y));return c*(1.-.5*nr*smoothstep(.007,.003,ax)*step(P.y,-.525)*step(.0,P.z));}
 if(h<.5)return ull(P,.35+Hk.y);
 vec3 c=kF*(1.-.16*fd*nr);if(g1>.5)c=mix(c,vec3(.95,.92,.86),smoothstep(.052,.040,ax+fd*.012));
 /* Snoppan: ljósari, bleikt nef og bros */
 vec3 lj=mix(kF,vec3(.97,.92,.86),kF.r<.4?.16:.55);c=mix(c,lj,smoothstep(.34,.43,P.z+fd*.02));
 float z=(P.z-.485)*.55+(P.y+.118);float ne=max(z-.022,ax-.030-z*.75);c=mix(c,vec3(.89,.50,.50),smoothstep(.004,-.003,ne)*smoothstep(-.027,-.022,z)*step(.40,P.z));
 float mu=min(ax+step(z,-.052)+step(-.022,z),abs(length(vec2(ax-.034,z+.050))-.034)+step(-.050,z));c=mix(c,vec3(.16,.08,.07),smoothstep(.0060,.0032,mu)*step(.36,P.z));
 return c;}
`);
const HAUSK = belgur([[.075, -.14, .01, .01], [.075, -.115, .112, .115], [.065, .00, .172, .172], [.035, .11, .180, .170], [-.020, .22, .155, .145], [-.075, .33, .125, .115], [-.115, .41, .112, .100], [-.140, .465, .085, .075], [-.150, .492, .01, .01]]);
const KINDNET = {}; const kindnet = (horn, LE = 0) => KINDNET[horn + 2 * LE] ||= (() => { fr = 77;
  const bo = net(), B = d => { const k = 1 + .030 * sin(d.x * 9 + 1) * cos(d.y * 8) + .030 * sin(d.z * 10 + d.y * 5); return V(d.x * .470 * k, .985 + d.y * .430 * k, -.05 + d.z * .660 * k); };
  flotur(bo, 14, 20, (u, v) => { const t = u * PI, a = v * PI * 2; return B(V(sin(t) * sin(a), cos(t), sin(t) * cos(a))); }, () => [0, LE ? .3 : 0]);
  const un = net(); flotur(un, 12, 18, (u, v) => { const t = u * PI, a = v * PI * 2, k = x => Math.sign(x) * abs(x) ** .66; return V(k(sin(t) * sin(a)) * .365, .915 + k(cos(t)) * .355, -.05 + k(sin(t) * cos(a)) * .59); }, () => [0, .4]);
  /* Togið: síðir bylgjaðir lokkar sem falla frá hryggnum í röðum */
  const N = LE ? 150 : 250; for (let i = 0; i < N; i++) { const y = 1 - 1.86 * (i + .5) / N, r = sqrt(max(0, 1 - y * y)), a = i * 2.399963, d = V(sin(a) * r, y, cos(a) * r), n = V(d.x / .47, d.y / .43, d.z / .66).normalize(), p = B(d); const f = V(d.x * .5 + rb(-.35, .35), -1, d.z * .25 - .30 + rb(-.3, .3)); f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() < .02) f.set(rb(-1, 1), 0, -1); f.normalize(); const le = rb(.15, .23) * (y < -.35 ? .85 : 1), s = V(0, 0, 0).crossVectors(n, f), b = rb(-.035, .035);
    lokk(bo, [p.clone().addScaledVector(n, -.02), p.clone().addScaledVector(f, le * .4).addScaledVector(n, .050).addScaledVector(s, b), p.clone().addScaledVector(f, le * .75).addScaledVector(n, .048 - .04 * max(0, -y)).addScaledVector(s, -b), p.clone().addScaledVector(f, le).addScaledVector(n, .070)], n, rb(.042, .060) * (LE ? 1.6 : 1), 5, LE ? 3 : 4, .55, 0, LE ? 3 : 4); }
  /* Dindill og kragi */ for (let i = 0; i < 12; i++) { const a = rb(-.6, .6); lokk(bo, [V(a * .08, 1.10, -.68), V(a * .15, 1.08, -.79), V(a * .18, .96 - rnd() * .06, -.83)], V(a, .1, -1).normalize(), .042, 5, 4, .6); }
  const M = LE ? 9 : 34; for (let i = 0; i < M; i++) { const a = i / M * PI * 2 + rb(-.1, .1), q = V(sin(a), cos(a), .25).normalize(), p = V(sin(a) * .20, 1.10 + cos(a) * .19, .50); lokk(bo, [p, p.clone().add(V(q.x * .08, q.y * .07 - .01, .055)), p.clone().add(V(q.x * .13, q.y * .09 - .07, .045 + rnd() * .03))], q, rb(.045, .06), 5, 4, .6); }
  const ha = net(); flotur(ha, 22, 20, (u, v) => HAUSK.p(u, -v * PI * 2), () => [1, 0]);
  for (const s of [-1, 1]) { const [p] = ut(HAUSK, .395, s * .96); auga(ha, p.addScaledVector(V(s * .8, .25, .55).normalize(), -.012), V(s * .72, .20, .72), .074, 1.04);
    eyra(ha, V(s * .135, .105, .010), V(s * 1, -.10, -.16), .245, .074, V(0, -.30, 1), .05);
    if (horn) { const C = new T3.CatmullRomCurve3([V(s * .075, .19, .02), V(s * .16, .285, -.05), V(s * .285, .27, -.14), V(s * .355, .13, -.13), V(s * .335, .00, -.03), V(s * .300, -.02, .07)]); flotur(ha, 26, 9, (u, v) => { const t = C.getPoint(u), d = C.getTangent(u), n = V(0, 0, 0).crossVectors(d, V(s, 0, .3)).normalize(), m = V(0, 0, 0).crossVectors(d, n), a = v * PI * 2, r = .056 * (1 - u) ** .6 * (1 + .07 * sin(u * 94)) + .002; return t.clone().addScaledVector(n, cos(a) * r).addScaledVector(m, sin(a) * r); }, u => [6, u]); } }
  /* Úfinn toppur á enninu */ for (let i = 0; i < 30; i++) { const t = rb(.10, .33), a = rb(-1, 1) * .95, [p, n] = ut(HAUSK, t, a); const f = V(sin(a) * .7 + rb(-.3, .3), .25, rb(.1, .9)).normalize(), l = rb(.09, .15); lokk(ha, [p.clone().addScaledVector(n, -.01), p.clone().addScaledVector(n, .055).addScaledVector(f, l * .5), p.clone().addScaledVector(n, .035).addScaledVector(f, l)], n, rb(.030, .044), 7, 4, .6); }
  const fo = net(); stofn(fo, [[.10, .01, .01], [.08, .085, .10], [-.05, .105, .125], [-.16, .078, .090], [-.24, .052, .056], [-.36, .044, .046], [-.44, .050, .052], [-.50, .054, .058], [-.525, .058, .066], [-.60, .068, .080], [-.605, .01, .01]], 2, LE ? 14 : 26, LE ? 8 : 12);
  for (let i = 0; i < (LE ? 8 : 16); i++) { const a = i * 2.4, n = V(sin(a), 0, cos(a)), y = rb(-.07, .04); const p = V(n.x * .092, y, n.z * .11); lokk(fo, [p, p.clone().addScaledVector(n, .03).add(V(0, -.05, 0)), p.clone().addScaledVector(n, .005).add(V(0, -.11, 0))], n, .040, 7, 3, .6); }
  return { bo: buid(bo), un: buid(un), ha: buid(ha), fo: buid(fo) }; })();
const KINDUR = [['#f7f1e4', '#e9dfc9', '#dcc6aa', '#d99a3a'], ['#f7f1e4', '#e9dfc9', '#3a3431', '#e0a63c'], ['#8d6349', '#6a4632', '#5a3d2c', '#d99a3a'], ['#5a5654', '#403c3b', '#34302f', '#e0a63c'], ['#f4eee0', '#e2d9c5', '#35302e', '#e0a63c', 1]];
PERS.sheep = i => { const h = i % 3 ? 0 : 1, n = kindnet(h), n1 = kindnet(h, 1), e = kindaefni(i % 5, KINDUR[i % 5]), g = new T3.Group(), ull = tveir(n.bo, n1.bo, e); g.add(ull); /* Búkurinn undir ullinni, sést þegar búið er að rýja */ g.add(net3(n.un, e)); const head = new T3.Group(); head.position.set(0, 1.18, .60); head.add(net3(n.ha, e)); g.add(head);
  const legs = [[-.2, .36], [.2, .36], [-.2, -.43], [.2, -.43]].map(([x, z]) => { const o = tveir(n.fo, n1.fo, e); o.position.set(x, .605, z); g.add(o); return o; }); return { g, head, legs }; };

/* ---------- Hesturinn ---------- hl.x: 0 búkur, 1 haus, 2 fótur ofan við hné, 3 neðri fótur, 4 eyra, 5 lokkur á feldi, 7 fax og tagl, 8 auga, 9 lokkur við hófa, 10 háls */
const hestaefni = efnisgerd('hest', `
vec3 skj(vec3 c,vec3 P){return g2>.5?mix(c,vec3(.94,.91,.85),smoothstep(.50,.60,sin(P.z*5.2+1.1+P.x*1.5)+sin(P.y*6.1+P.z*2.3)*.7)):c;}
vec3 bur(vec3 P,float o){vec3 c=mix(kA*1.16,kA,smoothstep(.72,1.02,P.y));c=mix(c,kA*.74,smoothstep(1.26,1.42,P.y));return skj(c,P)*mix(.86,1.06,o);}
vec3 dyr(){vec3 P=Pk;float h=Hk.x,nr=smoothstep(20.,5.,length(vViewPosition)),ax=abs(P.x),fd=vk(vec2(P.x*52.+P.y*16.,P.y*52.+P.z*20.))-.5;
 if(h>9.5)return bur(P+vec3(0.,1.16,.44),.55)*(1.-.16*fd*nr);
 if(h>8.5)return kB*mix(.92,1.10,smoothstep(.1,.9,Hk.y));
 if(h>7.5)return augad(kA*.92,vec2(.66,.56));
 if(h>6.5){float s=vk(vec2(P.z*7.+P.x*5.,1.))-.5;return kF*(1.+.30*s)*mix(.80,1.14,smoothstep(.0,.65,Hk.y));}
 if(h>4.5)return bur(P,.56+.34*smoothstep(.1,.9,Hk.y));
 if(h>3.5)return Hk.y>-.5?mix(vec3(.80,.60,.54)*mix(1.,.7,step(kA.r,.4)),kA*.8,smoothstep(.45,.9,Hk.y)):kA;
 if(h>2.5){vec3 c=kB*(1.-.12*fd*nr);c=mix(c,vec3(.24,.21,.19),smoothstep(-.405,-.415,P.y));return mix(c,c*1.25,smoothstep(-.44,-.49,P.y));}
 if(h>1.5)return mix(skj(kA,P*.6),kB,smoothstep(-.18,-.40,P.y+fd*.04))*(1.-.12*fd*nr);
 if(h<.5)return bur(P,.6)*(1.-.16*fd*nr);
 vec3 c=kA*(1.-.16*fd*nr);if(g1>.5)c=mix(c,vec3(.95,.92,.86),smoothstep(.040,.028,ax-.02*smoothstep(.10,.0,P.z)-.10*smoothstep(-.22,-.31,P.y)+fd*.012)*step(.0,P.z));
 vec3 mu=g2>.5?vec3(.86,.70,.64):mix(kA*.52,vec3(.42,.33,.31),.35);c=mix(c,mu,smoothstep(-.225,-.315,P.y+fd*.02)*.92);
 float na=length(vec2((ax-.050)*1.25,(P.y+.325)*.95));c=mix(c,vec3(.07,.05,.05),smoothstep(.019,.014,na)*step(.40,P.z));c=mix(c,mu*1.25,smoothstep(.006,.0,abs(na-.024))*step(.40,P.z)*.6);
 float m=abs(P.y+.392-.9*max(0.,ax-.03)*.6);c=mix(c,vec3(.09,.06,.06),smoothstep(.0055,.003,m)*step(.30,P.z)*step(ax,.085));
 return c;}
`);
const BOLK = belgur([[1.14, -.80, .02, .03], [1.14, -.76, .18, .20], [1.12, -.60, .285, .325], [1.075, -.34, .315, .350], [1.03, -.05, .335, .368], [1.05, .24, .315, .370], [1.08, .48, .25, .335], [1.08, .64, .15, .21], [1.08, .69, .02, .03]]);
const HALSK = belgur([[-.16, -.16, .16, .22], [-.02, .02, .20, .30], [.17, .17, .152, .25], [.36, .30, .118, .19], [.50, .38, .100, .15], [.58, .42, .06, .08], [.60, .43, .01, .01]]);
const HEHK = belgur([[.10, -.15, .01, .02], [.10, -.115, .092, .100], [.065, .00, .134, .150], [-.03, .115, .130, .148], [-.150, .225, .100, .118], [-.255, .320, .086, .098], [-.335, .392, .088, .094], [-.385, .440, .066, .070], [-.400, .458, .01, .01]]);
const HNET = []; const hestnet = (LE = 0) => HNET[LE] ||= (() => { fr = 191;
  const bo = net(), ha = net(), he = net(); flotur(bo, 30, 24, (u, v) => BOLK.p(u, -v * PI * 2), () => [0, 0]);
  /* Vetrarfeldur: stuttir lokkar undir kviði */
  for (let i = 0; i < (LE ? 0 : 70); i++) { const t = rb(.16, .74), s = rnd() < .5 ? -1 : 1, a = s * rb(2.6, PI), [p, n] = ut(BOLK, t, a), f = V(n.x * .2, -1, -.55); f.addScaledVector(n, -f.dot(n)).normalize(); const l = rb(.10, .17) * (abs(a) > 2.5 ? 1.15 : 1); lokk(bo, [p.clone().addScaledVector(n, -.01), p.clone().addScaledVector(f, l * .55).addScaledVector(n, .012), p.clone().addScaledVector(f, l).addScaledVector(n, .016)], n, rb(.020, .030), 5, 3, .30, 0, 3); }
  flotur(ha, 20, 20, (u, v) => HALSK.p(u, -v * PI * 2), () => [10, 0]);
  /* Faxið: þykkt, fellur mest öðrum megin */
  const MF = LE ? 26 : 58; for (let i = 0; i < MF; i++) { const t = i / (MF - 1), s = i % 4 === 3 ? -1 : 1, y = .66 - t * .46, z = .275 - t * .43, l = rb(.34, .50) + sin(t * PI) * .16, w = rb(.13, .18) + t * .075, R = V(s * -.02 + rb(-.02, .02), y, z), b = rb(-.05, .05); lokk(ha, [R, V(s * w * .55, y + rb(.055, .085), z + .02), V(s * (w + .02), y - l * .30, z + .02 + b), V(s * (w + rb(-.005, .035)), y - l * .68, z + .05 - b), V(s * (w + rb(.0, .05)), y - l, z + rb(.02, .12))], V(s, .35, 0).normalize(), rb(.042, .060) * (LE ? 1.6 : 1), 7, LE ? 4 : 6, .38, V(i * .37, y, i * .21)); }
  flotur(he, 26, 22, (u, v) => HEHK.p(u, -v * PI * 2), () => [1, 0]);
  for (const s of [-1, 1]) { const [p] = ut(HEHK, .37, s * 1.04); auga(he, p.addScaledVector(V(s * .80, .25, .52).normalize(), -.012), V(s * .74, .20, .66), .064, 1.06);
    eyra(he, V(s * .068, .165, -.045), V(s * .22, 1, .10), .205, .050, V(s * .25, 0, 1)); }
  /* Ennistoppur, úfinn og hálfur ofan í augu */
  for (let i = 0; i < 19; i++) { const q = (i - 9) / 9, m = abs(q), l = 1.08 - .62 * m + rb(-.16, .12), sk = q * .9 + .10; lokk(he, [V(q * .035, .17, -.09), V(q * .070, .265 - m * .02, .02), V(sk * .085, .185 + m * .025, .135 - m * .05), V(sk * .100, .19 - .20 * l, .262 - m * .12), V(sk * .075 + .012, .19 - .42 * l, .345 - m * .19)], V(q * .7, .45, 1).normalize(), rb(.020, .030), 7, 6, .42, V(i * .37, 0, i * .3)); }
  /* Skegg undir kjálka */ for (let i = 0; i < 12; i++) { const [p, n] = ut(HEHK, rb(.25, .55), PI + rb(-.5, .5)); lokk(he, [p, p.clone().add(V(0, -.03, -.01)), p.clone().add(V(0, -.075, -.01))], n, .020, 5, 3, .5, V(0, 1.0, .9)); }
  const ta = net(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .02 + .075 * sqrt(i / 26), l = rb(.80, 1.02), x = sin(a) * r, z = cos(a) * r, w = rb(-.05, .05); lokk(ta, [V(x * .4, .03 + z * .3, .06), V(x, .03 + z * .5, -.12), V(x * 1.6 + w, -.18 * l, -.24 + z), V(x * 1.9 - w, -.60 * l, -.17 + z * 1.2), V(x * 1.4 + w, -.98 * l, -.10 + z)], V(x, .1, z - .05).normalize(), rb(.048, .066), 7, 7, .5, V(i * .37, 0, i * .21)); }
  const upp = f => { const o = net(); stofn(o, f ? [[.14, .01, .01], [.10, .105, .125], [-.05, .115, .145], [-.20, .088, .105], [-.34, .068, .076], [-.43, .072, .080], [-.49, .064, .070], [-.52, .01, .01]] : [[.20, .01, .01], [.14, .135, .20], [-.04, .145, .225], [-.20, .108, .155], [-.34, .074, .096], [-.45, .072, .090], [-.52, .066, .074], [-.55, .01, .01]], 2, 20, 14, y => f ? 0 : -.05 * ss(-.15, -.40, y) + .05 * ss(-.42, -.52, y)); return buid(o); };
  const ned = f => { const o = net(); stofn(o, [[.05, .01, .01], [.03, .062, .068], [-.03, .066, .074], [-.12, .046, .050], [-.24, .046, .052], [-.32, .062, .072], [-.38, .064, .074], [-.405, .072, .082], [-.41, .080, .092], [-.49, .098, .114], [-.495, .01, .01]], 3, 30, 14, y => .02 * ss(-.36, -.48, y));
    const M = LE ? 9 : 34; for (let i = 0; i < M; i++) { const a = i / M * PI * 2 + rb(-.1, .1), n = V(sin(a), 0, cos(a)), y = rb(-.30, -.24), k = cos(a) < 0 ? 1.25 : .9; const p = V(n.x * .048, y, n.z * .055); lokk(o, [p, p.clone().addScaledVector(n, .040 * k).add(V(0, -.07, 0)), p.clone().addScaledVector(n, .046 * k).add(V(0, -.15 - rnd() * .06, 0))], n, rb(.020, .028) * (LE ? 2 : 1), 9, 3, .4, 0, 3); } return buid(o); };
  return { bo: buid(bo), ha: buid(ha), he: buid(he), ta: buid(ta), u: [upp(0), upp(1)], n: [ned(0), ned(1)] }; })();
/* [búkur, neðri fætur, fax, augu, blesa, skjóttur]; röðin er sú sama og í PERS.HESTAR */
const HESTAR = [['#b0673a', '#94522e', '#d6a064', '#8a5226', 1, 0], ['#8f7f72', '#453a36', '#3a3330', '#9a6a34', 0, 0], ['#dcbc86', '#c9a26c', '#e9d9b4', '#8a5a2c', 0, 0], ['#744429', '#33282a', '#2f2726', '#9a5a2a', 0, 0], ['#40362f', '#efe7d8', '#f1e9da', '#6a9ac0', 1, 1]];
PERS.hestur = (i, litur) => { const N = hestnet(), N1 = hestnet(1), k = litur ? i : i % HESTAR.length, L = litur || HESTAR[k], e = hestaefni(k, L), g = new T3.Group(), hopur = (to, x, y, z) => { const j = new T3.Group(); j.position.set(x, y, z); to.add(j); return j; }; g.rotation.order = 'YXZ';
  const bolur = hopur(g, 0, 0, 0); bolur.add(tveir(N.bo, N1.bo, e, 11)); const hals = hopur(bolur, 0, 1.16, .44); hals.add(tveir(N.ha, N1.ha, e, 11)); const haus = hopur(hals, 0, .54, .40); haus.scale.setScalar(1.12); haus.add(net3(N.he, e));
  const { ball, mesh } = PERS.tools, reidtygi = hopur(bolur, 0, 0, 0), taumar = hopur(haus, 0, 0, 0);
  reidtygi.add(mesh([[ball(.34, 18), '#f3ecdc', 0, 1.24, .02, 0, 0, 0, 1.05, .62, 1.05], [ball(.22, 16), '#6b3f27', 0, 1.42, .02, 0, 0, 0, .85, .32, 1.15], [new T3.TorusGeometry(.37, .017, 6, 30), '#5a3521', 0, 1.045, .14, 0, 0, 0, .94, 1.04, 1]]));
  taumar.add(mesh([[new T3.TorusGeometry(.112, .010, 6, 22), '#5a3521', 0, -.155, .235, -.74, 0, 0, .94, 1.10, 1], [new T3.TorusGeometry(.150, .010, 6, 22), '#5a3521', 0, .045, .005, .40, 0, 0, .95, 1.1, 1]])); reidtygi.visible = taumar.visible = false;
  const tagl = hopur(bolur, 0, 1.27, -.74); tagl.add(net3(N.ta, e));
  const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const o = hopur(bolur, s * (f ? .150 : .160), f ? .93 : .97, f ? .42 : -.54); o.add(net3(N.u[f], e)); const n = hopur(o, 0, f ? -.46 : -.48, 0); n.add(tveir(N.n[f], N1.n[f], e, 11)); return { o, n, fr: f, s }; });
  return { g, bolur, hals, haus, tagl, legs, reidtygi, taumar, fasi: 0, bit: 0, bak: 1.42 }; };

const real0 = PERS.real; PERS.real = v => { real0(v); for (const m of [...kindaefni.E, ...hestaefni.E]) if (m) { m.gradientMap = mat().gradientMap; m.needsUpdate = true; } };
}
