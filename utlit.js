/* Nýja útlitið: málað landslag með lifandi grasi, vindi, skýjaskuggum, mistri og sjó.
   Kemur á eftir stil.js og á undan game.js. Sé þessi skrá tekin út er leikurinn eins og áður.
   UTLIT.gaedi: 0 öflug tæki, 1 spjaldtölvur, 2 símar, 3 hægustu tækin (fylgir þrepunum í game.js) */
const UTLIT = {};
{
const { sin, cos, min, max, hypot, floor, PI } = Math, V = (a, b, c) => new THREE.Vector3(a, b, c), C = h => new THREE.Color(h);
/* Teiknuð birta: ljósið fellur í tveimur skýrum tónum í stað þess að dofna jafnt, og hetjan fær ljósrönd frá sólinni */
{ const K = THREE.ShaderChunk; K.lights_lambert_pars_fragment = K.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );', 'float nl0 = dot( geometry.normal, directLight.direction ); float dotNL = .80*smoothstep(-.12,.62,nl0)+.20*saturate(nl0);');
  K.lights_toon_pars_fragment = K.lights_toon_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\tfloat rimS = smoothstep(.55,.92,1.-abs(dot(geometry.normal,geometry.viewDir)))*smoothstep(-.35,.25,dot(geometry.normal,directLight.direction)); reflectedLight.directDiffuse += directLight.color*(material.diffuseColor*.55+.16)*rimS*.62+material.diffuseColor*directLight.color*.10;'); }
/* Björtustu fletirnir (hvítir veggir og tankar í sól) dofna mjúkt í stað þess að brenna út, svo bárujárnið sjáist */
{ const L = THREE.ShaderLib.lambert; L.fragmentShader = L.fragmentShader.replace('#include <output_fragment>', '{ float hb = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ); if ( hb > .70 ) outgoingLight *= ( .70 + .26 * ( 1. - exp( ( .70 - hb ) / .42 ) ) ) / hb; }\n\t#include <output_fragment>'); }
/* Hvert þrep: gras (strá á fermetra næst, hversu langt), skuggakort, brúnamýking, skuggar í krókum */
const GAEDI = [
  { stra: 44, toppur: 3, langt: 84, skuggi: 2048, msaa: 4, ao: 8 },
  { stra: 24, toppur: 2, langt: 58, skuggi: 1024, msaa: 4, ao: 0 },
  { stra: 15, toppur: 2, langt: 42, skuggi: 1024, msaa: 4, ao: 0 },
  { stra: 9, toppur: 2, langt: 30, skuggi: 1024, msaa: 2, ao: 0 },
];
/* Allra hægustu tækin (t.d. ódýrar spjaldtölvur): einfölduð jörð, sjór og birta, engir varpaðir skuggar. Sett með UTLIT.lett úr game.js */
const LETT_G = { stra: 7, toppur: 2, langt: 24, msaa: 0, ao: 0 }, LETT_HIM = [1024, 256, 16]; let LETT = false; UTLIT.GAEDI = GAEDI; UTLIT.LETT_G = LETT_G; const NY = () => UTLIT.ny; /* málverkið (malverk.js) tekur við jörð, sjó, himni og lokamynd ef það er með */ const GQ = () => LETT ? LETT_G : GAEDI[gd];
/* iPhone: skjákortið ræður við mjúkar brúnir nánast frítt, svo þær fara aldrei af, líka í léttasta útlitinu (Gísli 31.12.: grófar brúnir á húsum og hetju) */
UTLIT.epli = /iPhone|iPad/.test(navigator.userAgent); if (UTLIT.epli) { LETT_G.msaa = 4; GAEDI[3].msaa = 4; }
let gd = 0, scene, cam, R, U, sky, sea, gomul, blom, size = new THREE.Vector2(), rt, rtA, rtB, quad, qcam, M = {};
const VINDUR = V(.86, 0, .51); // vindáttin, úr vestri og aðeins að norðan
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
// steinflögur: x er fjarlægð að sprungu, y er litur flögunnar
vec2 flogur(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(float(x),float(y));float h=h21(i+g);vec2 r=g+vec2(h,h21(i+g+19.7))*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h;}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
// froðublúnda: mjúkar holur í misþéttri froðu, m er hve þétt hún er
uniform float letta; // 1 á símum og hægum tækjum: einfaldari froða
float bluna(vec2 p,float m){if(letta>.5){float h1=vn(p*.5+13.),k1=vn(p*9.),b1=1.-smoothstep(.05,.42,flogur(p*3.6).x);return clamp(.20*m+.22*k1+b1*.66*smoothstep(.12,.62,h1+m*.25)*(.55+.6*k1),0.,1.);}vec2 q=p+vec2(vn(p*.7)-.5,vn(p.yx*.7+6.)-.5)*1.3;float th=vn(p*.5+13.)*.6+vn(p*1.5+31.)*.4,g=mix(.22,.50,m)*(.4+1.2*th);float a=1.-smoothstep(g*.2,g,flogur(q*2.1).x),b=1.-smoothstep(g*.1,g,flogur(q*5.3+3.).x),k=vn(p*9.)*.6+vn(p*19.)*.4;return clamp(.20*m+.22*k+(a*.34+b*.50)*smoothstep(.12,.62,th+m*.25)*(.55+.60*k),0.,1.);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.1;a*=.5;}return s;}
`;
/* Vindurinn: breiðar öldur sem ganga yfir túnin. Sama fallið í stráunum og jörðinni, svo öldurnar halda áfram út í fjarskann */
const LAND = `
float vindalda(vec2 p,float T){vec2 q=vec2(dot(p,vec2(.86,.51)),dot(p,vec2(-.51,.86)));q.x+=(vn(p*.021)-.5)*26.;
 float a=vn(vec2(q.x*.062-T*.62,q.y*.017+T*.02)),b=vn(vec2(q.x*.17-T*1.35,q.y*.05));return smoothstep(.42,.86,a*.74+b*.26);}
vec3 graslitur(vec2 p){float a=vn(p*.011+3.),b=vn(p*.034+vec2(vn(p*.09),0.)*.7),c=vn(p*.16);
 vec3 k=mix(vec3(.270,.415,.165),vec3(.455,.560,.200),smoothstep(.18,.82,b*.75+c*.25));k=mix(k,vec3(.640,.630,.250),smoothstep(.46,.80,a*.55+b*.45)*.72);k=mix(k,vec3(.165,.330,.185),smoothstep(.50,.16,a*.7+c*.3)*.72);k=mix(k,vec3(.480,.475,.205),smoothstep(.66,.88,vn(p*.052+21.))*.38);return k;}
`;
UTLIT.LAND = LAND; UTLIT.NOISE = NOISE;

/* ---------- Birta og litir eftir tíma (0 kvöldsól, 1 dögun, 1,3 til 2 dagur). Næturnar eru óbreyttar ---------- */
const DAGUR0 = [
  [0, { top: '#4a86b8', mid: '#a3c6c8', low: '#ffdfa8', cloud: '#fff0d2', dark: '#a7a9c0', deep: '#2a6280', shal: '#5aa6a0', fog: '#c4cfc6', sol: '#ffc987', solI: .78, hemi: '#a4b6dc', jord: '#85805f', hemiI: .86 }],
  [.2, { top: '#4a62a4', mid: '#d99a94', low: '#ffbd72', cloud: '#ffd0a4', dark: '#8a6f98', deep: '#1f4568', shal: '#5f8590', fog: '#c6a7a6', sol: '#ff9f5e', solI: .88, hemi: '#c0b2cc', jord: '#8d7a62', hemiI: .88 }],
  [1, { top: '#5583c4', mid: '#e0b0a8', low: '#ffd292', cloud: '#ffe2c8', dark: '#9a8cac', deep: '#23506e', shal: '#66969a', fog: '#cdbab8', sol: '#ffb786', solI: .74, hemi: '#bdb8d6', jord: '#7f7262', hemiI: .74 }],
  [1.3, { top: '#4389c0', mid: '#97cbd4', low: '#f6ecca', cloud: '#fff8e6', dark: '#a9bfd0', deep: '#2a6e8c', shal: '#62b5ab', fog: '#bcd6d2', sol: '#ffd9a6', solI: .70, hemi: '#aac2e6', jord: '#828a62', hemiI: .90 }],
  [1.6, { top: '#3d87c4', mid: '#8bc8da', low: '#e6f0dc', cloud: '#fffdf2', dark: '#abc6d8', deep: '#28708f', shal: '#62bcb2', fog: '#b9dad8', sol: '#ffe9c2', solI: .66, hemi: '#abc6ea', jord: '#869064', hemiI: .92 }],
  [2, { top: '#3f82bc', mid: '#92c4d2', low: '#f6e8c6', cloud: '#fff8e6', dark: '#a8bcd0', deep: '#2a6a88', shal: '#60b4a8', fog: '#bcd6d2', sol: '#ffdfb0', solI: .70, hemi: '#a8c0e6', jord: '#838a62', hemiI: .90 }],
];
const ca = C(0), cb = C(0), litir = t => { const DAGUR = NY() ? NY().DAGUR : DAGUR0; let i = 0; while (i < DAGUR.length - 2 && t > DAGUR[i + 1][0]) i++; const [a, A] = DAGUR[i], [b, B] = DAGUR[i + 1]; let k = max(0, min(1, (t - a) / (b - a))); k = k * k * (3 - 2 * k); const o = {}; for (const n in A) o[n] = typeof A[n] === 'number' ? A[n] + (B[n] - A[n]) * k : ca.set(A[n]).lerp(cb.set(B[n]), k).clone(); return o; };

/* ---------- Jörðin ---------- */
UTLIT.kofi = { value: new THREE.Vector4(0, 0, 0, 999) };
const jordEfni = () => { if (NY()) return NY().jord(true); const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { T: U.T, gmap: U.gmap, camP: U.camP, langt: UTLIT.langt, hlo: U.low, hmi: U.mid, fjv: U.fjv, letta: U.letta, kofi: UTLIT.kofi });
  s.vertexShader = 'attribute vec2 hk;varying vec2 vHk;varying vec3 vW,vN2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vN2=normal;vHk=hk;');
  s.fragmentShader = 'float hkT=0.;varying vec2 vHk;varying vec3 vW,vN2;uniform vec4 kofi;uniform float T,langt;uniform vec3 camP,hlo,hmi;uniform float fjv;float flodl(vec2 p){return fjv*1.25*smoothstep(215.,125.,length(p-vec2(0.,1535.)));}uniform sampler2D gmap;\n' + NOISE + LAND + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 {vec2 kq=vW.xz-kofi.xy;vec2 kr=abs(vec2(kq.x*cos(kofi.z)-kq.y*sin(kofi.z),kq.x*sin(kofi.z)+kq.y*cos(kofi.z)));if(kr.x<3.78&&kr.y<2.38&&vW.y>kofi.w)discard;kr=vec2(kq.x*cos(kofi.z)-kq.y*sin(kofi.z),kq.x*sin(kofi.z)+kq.y*cos(kofi.z));if(kr.x>-3.8&&kr.x<3.73&&kr.y>2.3&&kr.y<4.46&&vW.y>kofi.w-.60)discard;} // brekkan gengur ekki inn í lundakofann
 {vec3 c=diffuseColor.rgb;vec3 N=normalize(vN2);float up=N.y,dn=length(camP-vW);float nk=1.-smoothstep(30.,140.,dn),mk=1.-smoothstep(160.,900.,dn);
 float green=smoothstep(.02,.12,c.g-c.r),redd=smoothstep(.14,.30,c.r-c.g);
 float mid=vn(vW.xz*.33),fine=vn(vW.xz*2.7)*.6+vn(vW.xz*7.1)*.4;
 // klettar: mjúk lóðrétt pensilför, þunn berglög og ljósari brúnir
 vec2 w=abs(N.xz)+.001;float sw=step(.5,w.x/(w.x+w.y)+(vn(vec2((vW.x+vW.z)*.11,vW.y*.05))-.5)*.3);float hx=mix(vW.x,vW.z+31.7,sw);float sk=vn(vec2(hx*.05,vW.y*.04))*3.;
 float st1=vn(vec2(hx*.16+sk,vW.y*.020)),st2=vn(vec2(hx*.52+sk*2.,vW.y*.055+hx*.23+4.)),st3=vn(vec2(hx*1.5+vW.y*.12,vW.y*.13-hx*.55+9.));
 float lag=vn(vec2(hx*.03,vW.y*.10+st1*1.4+hx*.05)),lag2=.5;
 float b=st1*.52+st2*.30+st3*.18*mk+(lag-.5)*.16;
 vec3 rk=vec3(.45,.40,.36);if(vHk.y<.99){rk=mix(vec3(.345,.315,.325),vec3(.500,.440,.385),smoothstep(.24,.52,b));rk=mix(rk,vec3(.630,.565,.480),smoothstep(.44,.72,b));rk=mix(rk,vec3(.720,.665,.570),smoothstep(.60,.84,b)*.7);
 rk=mix(rk,vec3(.285,.265,.300),smoothstep(.36,.16,st2)*mk*.45);rk*=1.-.10*smoothstep(.60,.80,lag2)*mk*smoothstep(.45,.7,st1);rk*=.92+.16*fine*nk+.08*(1.-nk);
 {float l1=vn(vec2(hx*.035+3.+vW.y*.008,vW.y*.030-hx*.017)),l2=vn(vec2(hx*.11+17.,vW.y*.018+hx*.05));rk=mix(rk,rk*vec3(1.17,.97,.77),smoothstep(.45,.78,l1)*.80);rk=mix(rk,rk*vec3(.74,.72,.94),smoothstep(.48,.20,l1)*.70);rk=mix(rk,vec3(.480,.285,.190),smoothstep(.62,.84,l2)*.55);}
 if(vW.z>1900.)rk=mix(rk,rk*vec3(.50,.50,.54),smoothstep(-1010.,-985.,vW.x)*smoothstep(-745.,-770.,vW.x)); // Suðurey: nær svart berg
 if(vW.x>1250.)rk=mix(rk,vec3(.80,.78,.72),smoothstep(.50,.72,st1*.6+st2*.4)*smoothstep(6.,14.,vW.y)*smoothstep(1420.,1360.,vW.x)*smoothstep(-900.,-860.,vW.z)*smoothstep(-640.,-690.,vW.z)*.7); // Elliðaey: fugladrit
 rk=mix(rk,rk*vec3(.80,.86,1.06),smoothstep(26.,4.,vW.y)*.5);
 rk=mix(rk,vec3(.72,.70,.64),smoothstep(.66,.86,st3*.5+st1*.5)*smoothstep(8.,22.,vW.y)*.32);
 rk=mix(rk,vec3(.27,.34,.16),smoothstep(.40,.62,up+(st2-.5)*.4)*.55*green);}
 // gras: sami litur og í stráunum, málað í breiðum dráttum
 vec3 gr=graslitur(vW.xz);float al=vindalda(vW.xz,T);float dr=vn(vec2(dot(vW.xz,vec2(.86,.51))*.55,dot(vW.xz,vec2(-.51,.86))*2.1));
 {float d2=vn(vec2(dot(vW.xz,vec2(.86,.51))*.10+vW.y*.05,dot(vW.xz,vec2(-.51,.86))*.34)),d3=fbm(vW.xz*.018+4.);gr*=.88+.13*smoothstep(.1,.9,d2)+.11*smoothstep(.15,.85,d3);gr=mix(gr,gr*vec3(1.12,1.05,.90),smoothstep(.35,.85,d3)*.6);}gr*=.90+.20*dr*mk+.10*(1.-mk);gr*=1.-.07*smoothstep(.75,.15,mid)*mk;gr+=vec3(.125,.120,.060)*smoothstep(.10,.95,al)*.62*smoothstep(1500.,500.,dn);
 {vec2 g1=vec2(hx*3.1,vW.y*1.0+(vW.x+vW.z)*.35),g2=vec2(hx*6.7+3.,vW.y*2.1+(vW.x-vW.z)*.6);float sg=mix(vn(vW.xz*vec2(1.7,2.6))*.55+vn(vW.zx*vec2(4.1,5.3))*.45,vn(g1)*.55+vn(g2)*.45,smoothstep(.97,.88,up));float nn=1.-smoothstep(6.,34.,dn);gr*=1.+nn*.16*(sg-.5);}
 gr=mix(gr,vec3(.330,.450,.170),(1.-smoothstep(4.,22.,dn))*.65);gr*=mix(.86,1.08,smoothstep(langt*.35,langt*.95,dn));{float hv=vn(vec2(hx*.13+sk*.6,vW.y*.05+2.));float br=smoothstep(.93,.70,up);gr=mix(gr,mix(vec3(.130,.275,.150),vec3(.420,.500,.170),smoothstep(.28,.72,hv)),br*.62);gr=mix(gr,vec3(.360,.225,.150),br*smoothstep(.62,.80,vn(vec2(hx*.21+9.,vW.y*.09)))*.50);}
 float e=up+(st2-.5)*.20*smoothstep(.64,.48,up)+(mid-.5)*.16;float rock=1.-smoothstep(.61,.70,e);
 if(rock>.01&&mk>.01&&vHk.y<.99){vec2 kp=vec2(hx,vW.y)+vec2(vn(vW.xy*.7)-.5,vn(vW.zy*.7+5.)-.5)*.9;vec2 f1=flogur(kp*vec2(.42,.17)),f2=flogur(kp*vec2(1.5,.75)+3.);float n2=1.-smoothstep(25.,90.,dn);
  rk*=1.+(f1.y-.5)*.07*n2*smoothstep(0.,.35,f1.x);rk*=1.-.05*smoothstep(.30,.0,f1.x)*n2;rk*=1.+(f2.y-.5)*.07*n2*smoothstep(0.,.3,f2.x);
  float sk2=smoothstep(.66,.90,vn(vW.xz*1.9+vW.y*1.3)*.5+vn(vW.xz*.4+vW.y*.6)*.5);rk=mix(rk,vec3(.74,.62,.30),sk2*.5*n2);}
 // hraun, vikur og rauða fjallið: mjúk litbrigði og mosi
 vec3 ld=c;if(vHk.y<.99||vW.y<4.){float lq=fbm(vW.xz*.075);ld=c*mix(.66,1.22,smoothstep(.28,.66,lq))*(.88+.24*fine*nk+.12*(1.-nk));
 float hraun=(1.-smoothstep(.27,.33,max(c.r,c.g)))*smoothstep(3.6,5.,vW.y);
 float mosi=smoothstep(mix(.50,.36,hraun),mix(.66,.60,hraun),fbm(vW.xz*mix(.045,.11,hraun)+9.)+(up-.9)*.5)*(1.-redd)*(1.-green)*smoothstep(3.,5.,vW.y);{float mt=vn(vW.xz*2.4)*.55+vn(vW.xz*5.7)*.45;float mm=smoothstep(.05,.85,mosi+(mt-.5)*.45*nk);ld=mix(ld,mix(vec3(.375,.395,.235),vec3(.480,.495,.300),smoothstep(.2,.8,mt*.5+mid*.5)),mm*.85*(1.-hraun));
 if(hraun>.01){float fjk=smoothstep(170.,50.,dn);float g1=vn(vW.xz*.55+vn(vW.zx*.8)*.9),g2=vn(vW.xz*1.6+4.),g3=vn(vW.xz*4.6)*.55+vn(vW.xz*11.+g2*2.)*.45;float hol=smoothstep(.56,.32,g1*.55+mix(.5,g2,fjk)*.30+mix(.5,g3,nk)*.15);vec3 ba=mix(vec3(.325,.285,.275),vec3(.150,.135,.150),hol);ba=mix(ba,vec3(.395,.270,.215),smoothstep(.58,.80,vn(vW.xz*.13+30.))*.55);ba*=.84+.32*g3*nk+.16*(1.-nk);float gm=smoothstep(.22,.50,mosi*.72+(1.-hol)*.42+(g3-.5)*.55*nk-.40);vec3 mo=mix(vec3(.405,.425,.285),vec3(.600,.605,.440),smoothstep(.25,.80,mix(.5,g2,fjk)*.6+mix(.5,g3,nk)*.4));mo*=.80+.40*mix(.5,g3,nk);mo=mix(mo,vec3(.500,.520,.185)*(.80+.40*mix(.5,g3,nk)),smoothstep(.60,.82,vn(vW.xz*.31+50.))*.75);ld=mix(ld,mix(ba,mo,gm*.90),hraun);}}
 if(green<.9){float a1=vn(vW.xz*.42+vn(vW.zx*.9)*.6),a2=vn(vW.xz*1.55+3.);ld*=mix(1.06,.84,smoothstep(.70,.20,a1*.65+a2*.35)*mk);}ld=mix(ld,mix(vec3(.300,.155,.130),vec3(.500,.265,.190),smoothstep(.25,.7,lq))*(.9+.2*fine),redd*.88);}
 ${ELDF.LITIR} vec3 o=mix(ld,gr,green);o=mix(o,rk,rock*(1.-redd*.85));
 ${HEIMAKL.LITIR}
 // Ræningjatangi: hár bakki úr grábrúnum lögum, dökkar rendur og ljósar skriður, dekkstur efst undir grasinu
 {float bk=smoothstep(92.,70.,length((vW.xz-vec2(2.,1462.))*vec2(1.,1.15)))*smoothstep(1.7,2.7,vW.y)*smoothstep(31.,22.,vW.y+mid*4.)*smoothstep(.988,.965,up+(mid-.5)*.02);if(bk>.01){float hz=vW.y+vW.x*.035+vn(vW.xz*.06)*1.6,l1=vn(vec2(hz*2.3,vW.x*.03)),l2=vn(vec2(hz*6.5,vW.x*.08+9.)),l3=vn(vec2(hz*15.,vW.x*.22+3.)),sk4=vn(vec2(vW.x*.9+vW.y*.8,vW.y*.22));vec3 b1=mix(vec3(.245,.225,.215),vec3(.560,.525,.475),smoothstep(.25,.75,l1*.55+l2*.30+sk4*.25));b1=mix(b1,vec3(.165,.150,.150),smoothstep(.60,.78,l2)*.65*mk);b1*=.90+.20*l3*nk+.10*(1.-nk);b1=mix(b1,vec3(.62,.585,.53),smoothstep(.60,.85,sk4)*smoothstep(8.,2.5,vW.y)*.55);b1*=mix(1.,.55,smoothstep(.955,.985,up+(st2-.5)*.02));o=mix(o,b1,bk);}}
 // Blátindur og Há: dökkbrúnt móberg með ryðblettum, grastoppar á syllunum, gráar skriður og rauðamöl
 {float bt=smoothstep(-870.,-846.,vW.x)*smoothstep(-590.,-612.,vW.x)*smoothstep(-252.,-215.,vW.z)*smoothstep(420.,340.,vW.z),ha=smoothstep(-440.,-420.,vW.x)*smoothstep(-196.,-214.,vW.x)*smoothstep(-150.,-110.,vW.z)*smoothstep(34.,18.,vW.z),fja=max(bt,ha)*smoothstep(1.4,2.6,vW.y);if(fja>.01&&up<.96){
  float h1=vn(vec2(hx*.09+4.,vW.y*.06)),h2=vn(vec2(hx*.31,vW.y*.15+7.)),h3=vn(vec2(hx*.95+2.,vW.y*.55)),h4=nk>.02?mix(.5,vn(vec2(hx*2.9,vW.y*1.9)),nk):.5,fb=hx*.085+vW.y*.030+h1*2.2,fs=fract(sin(floor(fb)*91.7)*437.6),lg=vW.y*(1.-.35*ha*fs)+hx*(.10+ha*(.12+.55*fs))+h1*(7.-4.5*ha)+h2*(2.-ha)+ha*fs*23.,l1=vn(vec2(hx*.05,lg*.34)),l2=vn(vec2(hx*.13+9.,lg*1.15)),rf=vn(vec2(hx*.46+3.,vW.y*.075));
  float bm=mix(1.,smoothstep(.36,.66,vn(vec2(hx*.075+21.,vW.y*.085))),ha),sp=ha*smoothstep(.10,.0,min(fract(fb),1.-fract(fb)))*smoothstep(.35,.6,h2+.12);l2=mix(.5+(h3-.5)*.7,l2,bm);float tn=l1*.34*(1.-.3*ha)+l2*.26+rf*(.28+.10*ha)+h4*.12-.03*ha-sp*.22;vec3 hb=mix(vec3(.150,.128,.120),vec3(.430,.365,.300),smoothstep(.28,.72,tn));hb=mix(hb,vec3(.455,.345,.200),smoothstep(.58,.80,h2*.5+vn(vec2(hx*.17+30.,vW.y*.12))*.5)*.32);hb=mix(hb,vec3(.095,.085,.090),smoothstep(.36,.20,l2)*.60+smoothstep(.30,.14,rf)*.35);
  float bf=bt*smoothstep(-6.,14.,vW.z)*smoothstep(25.,13.,vW.y+(h1-.5)*14.);if(bf>.01){float cu=vn(vec2(hx*.06+l1*.4,(vW.y-hx*.35+h1*9.)*.75));vec3 gb2=mix(vec3(.135,.140,.155),vec3(.390,.395,.405),smoothstep(.25,.80,cu*.55+rf*.30+h4*.15));gb2=mix(gb2,vec3(.640,.640,.620),smoothstep(.74,.86,vn(vec2(hx*.55,vW.y*.9))*.6+h1*.4)*.45);hb=mix(hb,gb2,bf);}
  float kl2=smoothstep(.80,.68,up-.09*ha+(st2-.5)*.10+(h3-.5)*.06);float tf=smoothstep(.50,.68,up+(h2-.5)*.34+(h1-.5)*.12)*(1.-bf*.8);hb=mix(hb,gr*vec3(.82,.84,.80),tf*.9);o=mix(o,hb,kl2*fja);
  float sk5=bt*smoothstep(-690.,-668.,vW.x+vW.y*.35)*smoothstep(-598.,-622.,vW.x)*smoothstep(-140.,-112.,vW.z)*smoothstep(-8.,-34.,vW.z)*smoothstep(8.,14.,vW.y)*smoothstep(52.,38.,vW.y+(h1-.5)*16.);if(sk5>.01){float ra=vn(vec2(vW.z*.42+vW.x*.03,vW.x*.03))*.6+vn(vec2(vW.z*1.5,vW.x*.07+5.))*.4;o=mix(o,mix(vec3(.215,.205,.215),vec3(.375,.360,.355),ra)*(.9+.2*fine),sk5*smoothstep(.30,.52,ra+.14*sk5));}
  o*=1.-.80*bt*max(smoothstep(11.,6.,length(vW.xz-vec2(-726.,50.)))*smoothstep(17.,11.,vW.y),smoothstep(17.,10.,length((vW.xz-vec2(-761.,54.))*vec2(1.,1.3)))*smoothstep(12.,8.,vW.y));
  float gb=ha*smoothstep(1.,.8,length((vW.xz-vec2(-322.,-24.))/vec2(20.,17.))+(h2-.5)*.7+(h1-.5)*.5)*smoothstep(.95,.86,up)*smoothstep(33.,24.,vW.y+(h2-.5)*10.);o=mix(o,mix(vec3(.190,.180,.175),vec3(.520,.500,.470),smoothstep(.30,.62,h3*.55+h2*.30+h4*.15)),gb*.9);
  float sk=ha*(1.-gb)*smoothstep(1.15,.70,length((vW.xz-vec2(-292.,-28.))/vec2(46.,36.))+(h1-.5)*.4)*smoothstep(9.,14.,vW.y)*smoothstep(.94,.85,up);if(sk>.01){float rs=vn(vec2(hx*.10+vW.y*.09,vW.y*.10-hx*.05+12.));vec3 dk=mix(vec3(.085,.070,.068),vec3(.235,.185,.160),smoothstep(.25,.75,tn));vec3 rd=mix(vec3(.135,.055,.048),vec3(.330,.135,.098),smoothstep(.25,.75,tn));o=mix(o,mix(dk,rd,smoothstep(-300.,-278.,vW.x+(h1-.5)*26.)*smoothstep(.34,.58,rs+.08)),sk*.92*(1.-tf*.6));}
 }}
 // svartur sandur og blautt grjót við sjóinn
 float fj=smoothstep(2.9,1.7,vW.y+(mid-.5)*1.1);o=mix(o,mix(vec3(.105,.100,.112),vec3(.185,.172,.172),fine),fj);
 if(vW.y<3.4&&dn<420.&&up>.45){float t1=vn(vW.xz*.06+3.),t2=vn(vW.xz*.21+8.),t3=vn(vW.xz*3.7)*.6+vn(vW.xz*8.3)*.4,nn=smoothstep(110.,45.,dn);
  // þurr sandur: fínn, með ljósum og dökkum kornum og mjúkum bylgjum
  float korn=vn(mat2(.8,.6,-.6,.8)*vW.xz*11.)*.5+vn(mat2(.6,-.8,.8,.6)*vW.xz*19.+4.)*.5;o=mix(o,o*(.80+.42*vn(vec2(vW.x*.9+t2*5.,vW.z*.9-t2*4.)))+vec3(.055,.052,.050)*smoothstep(.55,.85,korn)*smoothstep(15.,5.,dn),fj);
  // rek í flæðarmálinu: slitrur af rauðum og gulbrúnum þara
  float rk1=smoothstep(.42,.0,abs(vW.y-1.05-.55*(t2-.5)))*smoothstep(.46,.70,vn(vW.xz*.55+20.)),rk2=smoothstep(.56,.68,vn(vW.xz*6.1+3.)*.55+vn(vW.xz*13.+9.)*.45);o=mix(o,mix(vec3(.33,.095,.100),vec3(.52,.36,.16),smoothstep(.5,.72,vn(vW.xz*2.3+40.)))*(.75+.5*t3),rk1*rk2*nn*fj*.85);
  // Klauf: ljósar, harðar hellur ofan á dökkum bogadregnum lögum, grænir pollar í skálunum
  {float kl=smoothstep(-92.,-101.,vW.x)*smoothstep(1518.,1506.,vW.z)*smoothstep(1428.,1442.,vW.z)*smoothstep(4.6,3.4,vW.y);if(kl>.01){float a1=vn(vW.xz*1.3),a2=vn(vW.xz*4.7+3.),lg=vn(vec2(vW.y*13.+a1*1.5,vn(vW.xz*.2)*3.));vec3 he=mix(vec3(.43,.40,.345),vec3(.60,.565,.49),smoothstep(.25,.8,a1*.6+a2*.4));he=mix(he,vec3(.47,.36,.13),smoothstep(.72,.84,vn(vW.xz*1.9+40.))*.5);he=mix(he,vec3(.33,.42,.13),smoothstep(.60,.80,vn(vW.xz*.55+70.))*smoothstep(1.5,.5,vW.y)*.75);vec3 lo=mix(vec3(.125,.115,.110),vec3(.30,.27,.235),smoothstep(.35,.75,lg));o=mix(o,mix(lo,he,smoothstep(.86,.955,up)),kl*smoothstep(-.5,.1,vW.y));}}
  // öldurnar renna upp sandinn hver á eftir annarri, brúnin skær og blúndan leysist upp á útsoginu
  float hy=vW.y+flodl(vW.xz),hv=0.,mest=.95+.35*(t1-.5);for(int k=0;k<2;k++){float ph=fract(T*.085+t1*1.6+float(k)*.5),u=ph<.32?smoothstep(0.,.32,ph):1.-smoothstep(.32,1.,ph);float brun=-.25+1.15*u*(.55+.75*t2)+.10*(vn(vW.xz*.9+float(k)*7.)-.5);float a=brun-hy;if(a>0.){float el=smoothstep(.25,1.,ph);
   float bl=.55;if(nn>.01&&el<.96){bl=mix(bl,bluna(vW.xz+float(k)*5.,1.-el),nn);}
   float r1=smoothstep(0.,.02,a)*smoothstep(.11,.03,a)*(1.-el*.75);hv=max(hv,max(r1*.95,(.16+.74*bl)*smoothstep(0.,.05,a)*(1.-el*.80)));}}
  float blaut=max(smoothstep(mest+.12,mest-.25,hy+.2*(t2-.5)),smoothstep(.35,-.05,vW.y));o=mix(o,vec3(.062,.066,.080),blaut*.82*fj);{float fw=pow(1.-max(dot(normalize(camP-vW),N),0.),3.);o=mix(o,mix(hlo,hmi,.65),blaut*fw*.55*fj*smoothstep(1.4,.2,hy));}
  // þarabreiðan sem kemur upp á lágfjöru: dökkir, blautir strengir og kyrrir pollar sem spegla himininn
  float tb=smoothstep(.22,-.12,vW.y+(t2-.5)*.3)*smoothstep(112.,80.,length(vW.xz-vec2(-16.,1524.)));if(tb>.01){vec2 tq=vW.xz+vec2(vn(vW.xz*.9),vn(vW.zx*.9+5.))*.7;float s1=vn(tq*vec2(1.5,2.9)),s2=vn(tq.yx*vec2(3.1,5.3)+4.),hl=vn(vW.xz*.26+17.);vec3 th=mix(vec3(.060,.045,.032),vec3(.235,.200,.085),smoothstep(.30,.85,s1*.6+s2*.4));th=mix(th,vec3(.30,.165,.065),smoothstep(.62,.86,vn(tq*.9+30.))*.6);th=mix(th,vec3(.27,.075,.095),smoothstep(.66,.84,vn(tq*.7+60.))*.65);th+=vec3(.20,.23,.25)*smoothstep(.76,.92,s1*.5+s2*.5)*nn;float po=smoothstep(.40,.34,hl+(t3-.5)*.06);vec3 sp=mix(hmi,hlo,.45)*.72;float fp=pow(1.-max(dot(normalize(camP-vW),vec3(0.,1.,0.)),0.),2.);th=mix(th,mix(th*.7+vec3(.02,.04,.05),sp,.35+.6*fp),po);o=mix(o,th,tb*.95);}
  o=mix(o,vec3(.90,.95,.94),clamp(hv*(vW.z<0.?.62:1.)*(1.-.92*fjv*smoothstep(112.,80.,length(vW.xz-vec2(-16.,1524.)))),0.,.94)*smoothstep(.60,.85,up));}
 {vec2 gu=(vW.xz-vec2(-640.,-390.))/vec2(940.,880.);if(gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.&&up>.8){vec4 gm=texture2D(gmap,gu);float ed=(vn(vW.xz*1.7)-.5)*.35+(fine-.5)*.25;float a1=smoothstep(.42,.58,gm.r+ed*gm.r*1.6),a2=smoothstep(.4,.6,gm.g+ed*gm.g*1.6);vec3 mb=vec3(.30,.305,.32)*(.82+.2*fine+.16*mid),ml=mix(vec3(.42,.385,.33),vec3(.52,.475,.41),mid)*(.76+.3*fine);o=mix(o,ml,a2);o=mix(o,mb,a1);}}
 diffuseColor.rgb=o;}`).replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
{vec3 wn=vec3(vn(vW.xz*.21+vW.y*.17)-.5,0.,vn(vW.zx*.21+vW.y*.13+7.)-.5)+.45*vec3(vn(vW.xz*.9+vW.y*.5)-.5,0.,vn(vW.zx*.9+vW.y*.4+3.)-.5);normal=normalize(normal+(viewMatrix*vec4(wn,0.)).xyz*mix(.20,.50,smoothstep(.10,.02,vColor.g-vColor.r)*smoothstep(220.,40.,length(camP-vW)))*(1.-.6*smoothstep(600.,2500.,length(camP-vW))));}${HEIMAKL.BUNGA}`); }; m.customProgramCacheKey = () => 'nyjord'; return m; };

/* Létt jörð: sömu litir í breiðum dráttum, um 8 suðföll á punkt í stað nokkurra hundraða. gat: brekkan klippt burt inni í lundakofanum */
const jordLett = gat => { if (NY()) return NY().jord(gat, 1); const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { gmap: U.gmap, camP: U.camP, langt: UTLIT.langt, kofi: UTLIT.kofi });
  s.vertexShader = 'attribute vec2 hk;varying vec2 vHk;varying vec3 vW,vN2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vN2=normal;vHk=hk;');
  s.fragmentShader = 'varying vec2 vHk;varying vec3 vW,vN2;uniform vec4 kofi;uniform float langt;uniform vec3 camP;uniform sampler2D gmap;\nfloat h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 ${gat ? '{vec2 kq=vW.xz-kofi.xy;vec2 kr=abs(vec2(kq.x*cos(kofi.z)-kq.y*sin(kofi.z),kq.x*sin(kofi.z)+kq.y*cos(kofi.z)));if(kr.x<3.78&&kr.y<2.38&&vW.y>kofi.w)discard;kr=vec2(kq.x*cos(kofi.z)-kq.y*sin(kofi.z),kq.x*sin(kofi.z)+kq.y*cos(kofi.z));if(kr.x>-3.8&&kr.x<3.73&&kr.y>2.3&&kr.y<4.46&&vW.y>kofi.w-.60)discard;}' : ''}
 {vec3 c=diffuseColor.rgb;vec3 N=normalize(vN2);float up=N.y,dn=length(camP-vW),nk=1.-smoothstep(30.,140.,dn);
 float green=smoothstep(.02,.12,c.g-c.r),redd=smoothstep(.14,.30,c.r-c.g);
 float a=vn(vW.xz*.013+3.),b=vn(vW.xz*.036),k=vn(vW.xz*.17),fine=vn(vW.xz*2.9);
 vec3 gr=mix(vec3(.270,.415,.165),vec3(.455,.560,.200),smoothstep(.18,.82,b*.75+k*.25));gr=mix(gr,vec3(.640,.630,.250),smoothstep(.46,.80,a*.55+b*.45)*.72);gr=mix(gr,vec3(.200,.350,.175),smoothstep(.46,.14,a*.7+k*.3)*.45);gr=mix(gr,vec3(.445,.520,.205),.22);
 gr*=.94+.16*mix(.5,fine,nk);gr=mix(gr,vec3(.330,.450,.170),(1.-smoothstep(4.,22.,dn))*.5);gr*=mix(.93,1.08,smoothstep(langt*.35,langt*.95,dn));gr=mix(gr,vec3(.255,.370,.160),smoothstep(.93,.70,up)*.55);
 vec3 o;float rock=1.-smoothstep(.61,.70,up+(k-.5)*.14);vec3 ld=c*mix(.70,1.18,smoothstep(.25,.70,k*.6+b*.4))*(.88+.24*mix(.5,fine,nk));
 ld=mix(ld,vec3(.430,.445,.268),smoothstep(.46,.66,a*.5+k*.5+(up-.9)*.4)*.6*(1.-redd)*(1.-green)*smoothstep(3.,5.,vW.y));ld=mix(ld,vec3(.400,.210,.160)*(.85+.3*k),redd*.88);
 ${ELDF.LITIR} o=mix(ld,gr,green);
 if(rock>.01){float hx=mix(vW.x,vW.z+31.7,step(abs(N.z),abs(N.x))),s1=vn(vec2(hx*.16+a*3.,vW.y*.022)),s2=vn(vec2(hx*.55,vW.y*.06+hx*.23+4.)),q=s1*.62+s2*.38;
  vec3 rk=mix(vec3(.345,.315,.325),vec3(.500,.440,.385),smoothstep(.24,.52,q));rk=mix(rk,vec3(.630,.565,.480),smoothstep(.44,.72,q));rk=mix(rk,rk*vec3(1.12,.97,.82),smoothstep(.45,.78,a)*.7);
  if(vW.z>1900.)rk=mix(rk,rk*vec3(.50,.50,.54),smoothstep(-1010.,-985.,vW.x)*smoothstep(-745.,-770.,vW.x));
  rk=mix(rk,vec3(.27,.34,.16),smoothstep(.40,.62,up+(s2-.5)*.4)*.5*green);o=mix(o,rk,rock*(1.-redd*.85));}
 ${HEIMAKL.LETTIR}
 float fj=smoothstep(2.9,1.7,vW.y+(k-.5)*1.1);o=mix(o,mix(vec3(.105,.100,.112),vec3(.185,.172,.172),fine),fj);o*=1.-.45*fj*smoothstep(1.2,.5,vW.y);
 {vec2 gu=(vW.xz-vec2(-640.,-390.))/vec2(940.,880.);if(gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.&&up>.8){vec4 gm=texture2D(gmap,gu);float ed=(fine-.5)*.4;float a1=smoothstep(.42,.58,gm.r+ed*gm.r*1.6),a2=smoothstep(.4,.6,gm.g+ed*gm.g*1.6);o=mix(o,vec3(.47,.43,.37)*(.76+.3*fine),a2);o=mix(o,vec3(.30,.305,.32)*(.90+.2*fine),a1);}}
 diffuseColor.rgb=o;}`); }; m.customProgramCacheKey = () => 'jordlett' + (gat ? 1 : 0); return m; };

/* ---------- Grasið: reitir með stráum sem eru til í minni og teiknaðir eftir fjarlægð ---------- */
const REITUR = 8, reitir = new Map(), slod = Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, 0)); UTLIT.langt = { value: 84 };
const hsh = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
let straN, straF, grasEfni; const hopur = new THREE.Group();
/* Strá: breitt neðst, mjótt efst. n: hversu margir liðir, m: hversu mörg strá saman í toppi */
const stra = (n, m = 1) => { const P = [], I = []; for (let k = 0; k < m; k++) { const o = P.length / 3; for (let i = 0; i < n; i++) { const h = i / n, w = (1 - h * h * .85) * .5; P.push(-w, h, k, w, h, k); } P.push(0, 1, k); for (let i = 0; i < n - 1; i++) { const a = o + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } I.push(o + n * 2 - 2, o + n * 2 - 1, o + n * 2); } return [new THREE.Float32BufferAttribute(P, 3), I]; };
const smidaStra = () => { straN = stra(LETT ? 2 : 3, GQ().toppur); straF = stra(1); };
const smidaEfni = () => { if (NY()) return NY().gras({ slod, langt: UTLIT.langt }); const m = new THREE.MeshLambertMaterial({ side: 2 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { T: U.T, camP: U.camP, sunDir: U.sunDir, sunCol: U.sunCol, slod: { value: slod }, langt: UTLIT.langt, night: U.night });
  s.vertexShader = 'attribute vec4 rot;attribute vec4 gerd;uniform float T,langt;uniform vec3 camP,sunDir;uniform vec4 slod[6];varying vec3 gC;varying float gB;\n' + NOISE + LAND + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normalize(vec3(gerd.x,1.,gerd.y))+(vec3(vn(rot.xz*.21+rot.y*.17)-.5,0.,vn(rot.zx*.21+rot.y*.13+7.)-.5))*.20);').replace('#include <begin_vertex>', `
 float r=fract(gerd.z+position.z*.381);vec2 hl=position.z*.115*vec2(cos(gerd.z*40.+position.z*2.4),sin(gerd.z*40.+position.z*2.4));vec2 q=rot.xz+hl;float h=position.y,D=length(camP-rot.xyz);float ut=1.-smoothstep(langt*.62,langt,D+r*langt*.16);
 float hd=smoothstep(.1,1.3,D)*(.22+.24*gerd.w)*(.66+.68*vn(q*.11))*mix(.35,1.,ut)*abs(rot.w);float wd=(.013+.009*r)*(1.+max(0.,60.-langt)*.016)*(1.+D*.062)*smoothstep(.3,1.6,D);
 float an=r*6.283;vec2 d=vec2(cos(an),sin(an)),sd=vec2(-d.y,d.x);vec2 tc=normalize(camP.xz-q+1e-4);sd=normalize(mix(sd,vec2(-tc.y,tc.x)*sign(dot(sd,vec2(-tc.y,tc.x))+1e-4),.55));
 float al=vindalda(q,T);vec2 wind=vec2(.86,.51);float tit=sin(T*(2.6+r*1.7)+r*40.+dot(q,wind)*.9);
 vec2 b=d*(.26+.34*r)+wind*(.10+.95*al+tit*(.05+.11*al));
 float nid=0.;for(int i=0;i<6;i++){vec2 v=q-slod[i].xz;float l=length(v);float f=(1.-smoothstep(.25,1.05,l))*slod[i].w*step(abs(rot.y-slod[i].y),1.6);b+=v/(l+.12)*f*1.5;nid=max(nid,f);}
 float bl=length(b);b*=min(1.,1.25/max(bl,.001));bl=min(bl,1.25);float hh=hd*(1.-.30*bl*bl*.64)*(1.-nid*.45);
 vec3 transformed=vec3(q.x,rot.y-.05-dot(hl,gerd.xy),q.y)+vec3(b.x*h*h*hd*.85,hh*h,b.y*h*h*hd*.85)+vec3(sd.x,0.,sd.y)*position.x*wd;
 vec3 g0=rot.w<0.?mix(vec3(.355,.385,.215),vec3(.445,.470,.275),vn(q*.55)*.6+vn(q*1.9)*.4):graslitur(q);gC=g0*mix(.86,1.17,h*.6+.4*h*h);gC*=.965+.07*fract(r*7.3);gC=mix(gC,vec3(.50,.49,.22),h*h*step(.90,fract(r*13.7))*.25);gC+=vec3(.150,.145,.075)*smoothstep(.10,.95,al)*.62*h;
 vec3 e0=normalize(transformed-camP);gB=pow(max(dot(e0,sunDir),0.),3.)*h*h;`);
  s.fragmentShader = 'varying vec3 gC;varying float gB;uniform vec3 sunCol;uniform float night;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=gC;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;').replace('#include <output_fragment>', 'outgoingLight+=gC*sunCol*gB*.55*(1.-night);\n#include <output_fragment>'); }; m.customProgramCacheKey = () => 'nygras'; return m; };
/* Hvað vex hér: 1 gras, lægra við vegi og hús, og neikvæð tala fyrir mjúkan mosa í hrauninu */
const vex = (x, z) => { const h = (a, b) => STIL.grasOK(a, b); if (h(x, z)) return 1; const y = W.terrain(x, z); if (y < 3 || STIL.malbik(x, z) || W.near(x, z).some(s => W.inside(s, x, z, .35))) return 0; const s = Math.abs(W.terrain(x + 1.5, z) - y) + Math.abs(W.terrain(x, z + 1.5) - y); if (s > 2.4) return 0;
  if (typeof SPRANG !== 'undefined') { const u = (x - SPRANG.at.x + .4) / 6.6, v = (z - SPRANG.at.z + 1.5) / 11, l = hypot(u, v); if (l < 1.3 && l < 1.03 + .16 * W.vnoise(u / l * 1.6 + 5, v / l * 1.6)) return 0; if (l < 1.9) return .62; }
  if (W.lavaMask(x, z) > .6) return 0;
  for (const [a, b] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) if (h(x + a, z + b)) return .62; return 0; };
/* Gisnara gras á stóru túnunum kringum flugvöllinn, með mjúkum skilum, svo þau kosti minna í teikningu */
const gisid = (x, z) => { const d = min(x + 340, 180 - x, z - 430, 890 - z) / 45; return d <= 0 ? 1 : 1 - .5 * min(1, d); };
const smidaReit = (I, J) => { const n = GQ().stra * REITUR * REITUR, rot = [], ge = []; let lo = 1e9, hi = -1e9; const ok = new Map(), leyft = (x, z) => { const k = floor(x * 2) * 99733 + floor(z * 2); let v = ok.get(k); if (v === undefined) ok.set(k, v = vex(floor(x * 2) / 2 + .25, floor(z * 2) / 2 + .25)); return v; };
  for (let i = 0; i < n; i++) { const a = hsh(I * 71 + i * 1.37, J * 13 + i * .71), b = hsh(J * 53 + i * 2.11, I * 29 + i * .37), x = (I + a) * REITUR, z = (J + b) * REITUR; const vx = leyft(x, z); if (!vx || (vx < 0 && i % 5 > 1) || (i * 7 % 10) / 10 >= gisid(x, z)) continue; const y = W.terrain(x, z); if (y < lo) lo = y; if (y > hi) hi = y; rot.push(x, y, z, vx); const e = 1.2; ge.push((W.terrain(x - e, z) - W.terrain(x + e, z)) / (2 * e), (W.terrain(x, z - e) - W.terrain(x, z + e)) / (2 * e), hsh(i, I + J * 3.3), hsh(i + 5.5, J - I * 1.7)); }
  if (!rot.length) return { n: 0 }; const mk = ([p, ix]) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', p); g.setIndex(ix); g.setAttribute('rot', ra); g.setAttribute('gerd', ga); g.boundingSphere = bs; return g; };
  const ra = new THREE.InstancedBufferAttribute(new Float32Array(rot), 4), ga = new THREE.InstancedBufferAttribute(new Float32Array(ge), 4), bs = new THREE.Sphere(V((I + .5) * REITUR, (lo + hi) / 2, (J + .5) * REITUR), hypot(REITUR * .72, (hi - lo) / 2) + 1.2);
  const o = { n: rot.length / 4, N: new THREE.Mesh(mk(straN), grasEfni), F: new THREE.Mesh(mk(straF), grasEfni) }; for (const m of [o.N, o.F]) { m.matrixAutoUpdate = false; m.visible = false; m.receiveShadow = true; hopur.add(m); } return o; };
const henda = o => { if (o.n) { hopur.remove(o.N, o.F); o.N.geometry.dispose(); o.F.geometry.dispose(); } };
let bid = []; const hreinsa = () => { for (const o of reitir.values()) henda(o); reitir.clear(); };
UTLIT.gras = (cx, cz, allt) => { const q = GQ(), r = q.langt, k = Math.ceil(r / REITUR), I0 = floor(cx / REITUR), J0 = floor(cz / REITUR); bid.length = 0;
  for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) { const I = I0 + i, J = J0 + j, d = max(0, hypot((I + .5) * REITUR - cx, (J + .5) * REITUR - cz) - REITUR * .7); if (d > r) continue; const key = I * 65536 + J, o = reitir.get(key); if (!o) { bid.push([d, I, J, key]); continue; } if (!o.n) continue; const nr = d < 11; o.N.visible = nr; o.F.visible = !nr; o.sed = rammi; const hl = 1 / (1 + max(0, d - 6) * .075); (nr ? o.N : o.F).geometry.instanceCount = Math.ceil(o.n * hl); }
  for (const [key, o] of reitir) if (o.n && o.sed !== rammi) { o.N.visible = o.F.visible = false; if (rammi - o.sed > 900) { henda(o); reitir.delete(key); } }
  if (bid.length) { bid.sort((a, b) => a[0] - b[0]); const t = performance.now(); for (const [, I, J, key] of bid) { const o = smidaReit(I, J); o.sed = rammi; reitir.set(key, o); if (!allt && performance.now() - t > 3) break; } if (allt) UTLIT.gras(cx, cz); } };

/* ---------- Blóm: lúpína úr mörgum litlum krónublöðum og fíngerðari baldursbrá ---------- */
const smidaBlom = () => { const [lup, bal] = scene.children.filter(o => o.isInstancedMesh && o.instanceMatrix.count === 900); const gera = f => { const P = [], K = []; const t = (hex, ...q) => { const c = C(hex); P.push(...q); for (let i = 0; i < q.length / 3; i++) K.push(c.r, c.g, c.b); }; f(t); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); return g; };
  const blad = (t, hex, x, y, z, a, l, w, u) => { const c = cos(a), s = sin(a), ex = x + c * l, ez = z + s * l, mx = x + c * l * .55, mz = z + s * l * .55, my = y + u * .7; t(hex, x, y, z, mx - s * w, my, mz + c * w, mx + s * w, my, mz - c * w, mx - s * w, my, mz + c * w, ex, y + u, ez, mx + s * w, my, mz - c * w); };
  lup.geometry = gera(t => { t('#5f8f45', -.012, 0, 0, .012, 0, 0, 0, .66, 0); for (let i = 0; i < 9; i++) { const y = .24 + i * .046, k = 1 - i / 11, hex = ['#4b3aa6', '#5747b6', '#6352c2', '#7061cc', '#7d70d4', '#8d80dc', '#9587e0', '#a294e6', '#b0a3ea'][i]; for (let j = 0; j < 6; j++) blad(t, j % 3 ? hex : i < 7 ? '#8f86e0' : hex, 0, y, 0, j * 1.047 + i * .5, .068 * k + .012, .020 * k + .006, .030); } for (let j = 0; j < 7; j++) blad(t, j % 2 ? '#6d9c4c' : '#5b8c45', 0, .10, 0, j * .9, .17, .024, .05); });
  bal.geometry = gera(t => { for (const [x, z, h] of [[0, 0, .30], [.16, .08, .22], [-.09, .15, .26]]) { t('#5f8f45', x - .007, 0, z, x + .007, 0, z, x, h, z); for (let j = 0; j < 9; j++) blad(t, '#fbf7ea', x, h, z, j * .698, .052, .013, .006); for (let j = 0; j < 5; j++) blad(t, '#efb62c', x, h + .008, z, j * 1.257, .019, .010, .003); } }); };
/* Húsin: mýkri flekkir á þökum og veggjum */
const mykjaHus = () => scene.traverse(o => { const m = o.material; if (!m || !m.customProgramCacheKey || m.userData.mykt) return; const k = m.customProgramCacheKey(); if (k !== 'roof' && k !== 'wall') return; m.userData.mykt = 1; const f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('mix(.86,1.06,smoothstep(.40,.56,n))', 'mix(.90,1.05,smoothstep(.20,.80,n))').replace('mix(.88,1.02,smoothstep(.42,.52,d))', 'mix(.93,1.02,smoothstep(.20,.75,d))'); }; m.customProgramCacheKey = () => k + 'mykt'; m.needsUpdate = true; });

/* ---------- Himinn ---------- */
/* Skýin eru dýr í teikningu, svo þau eru máluð í sérstaka mynd í litlum sneiðum, ein sneið á ramma. Himinninn sjálfur les bara myndina */
let himRT, himM, himS = 0, himL = 0; const HIM = [[4096, 1024, 16], [3072, 768, 16], [2048, 512, 16], [1536, 384, 16]];
const smidaHimin = () => { himM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform vec3 top,mid,low,cloud,cloudDark,sunDir,sunCol;uniform float stars,disc,T,night;${NOISE}
 float bol(vec2 p){vec2 i=floor(p),f=fract(p);float m=1.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 g=vec2(float(a),float(b));vec2 r=g+vec2(h21(i+g),h21(i+g+17.))*.75+.12-f;m=min(m,dot(r,r));}return sqrt(m);}
 // bólstraský: flatur botn, hnoðrar ofan á
 float bols(vec2 q,float by,float fl){float env=vn(vec2(q.x*.50+fl*5.,fl*7.))*.72+vn(vec2(q.x*1.7,fl+3.))*.28;float hi=max(0.,env-.45)*(.52+fl*.14);float y=q.y-by;if(hi<=0.||y>hi+.09)return -1.;vec2 u=vec2(q.x*2.4,y*13.);float b=bol(u)*.60+bol(u*2.2+4.)*.27+bol(u*4.9+9.)*.13;return hi-y+(.50-b)*(.095+.02*fl)*smoothstep(.0,.05,hi);}
 void main(){float A=0.;float hh=u.y*u.y,aa=(u.x-.5)*6.28318;vec3 n=vec3(sin(aa)*sqrt(1.-hh*hh),hh,-cos(aa)*sqrt(1.-hh*hh));float h=max(n.y,0.);float s=max(dot(n,sunDir),0.);
 vec3 c=mix(low,mid,smoothstep(0.,.17,h));c=mix(c,top,smoothstep(.10,.66,h));c+=sunCol*(pow(s,6.)*.14+pow(s,64.)*.30);
 // blikur hátt á lofti, dregnar með breiðum pensli
 {vec2 p=n.xz/(h+.22);p=vec2(dot(p,vec2(.86,.51)),dot(p,vec2(-.51,.86)))+vec2(-T*.004,0.);float a=fbm(vec2(p.x*.9+vn(p*1.3)*1.2,p.y*3.4));float k=smoothstep(.46,.78,a)*smoothstep(.10,.34,h);c=mix(c,mix(cloudDark,cloud,.78),k*.50);A=max(A,k*.5);}
 float az0=atan(n.x,-n.z);float saum=smoothstep(.0,.35,3.14159-abs(az0));
 for(int L=0;L<3;L++){float fl=float(L);vec2 p=vec2(az0*(5.4-fl*1.2)+fl*9.3-T*(.004+fl*.002),h);float by=.030+fl*.085+.012*vn(vec2(p.x*.4,fl));float t0=bols(p,by,fl)-(1.-saum)*.4;if(t0>0.){vec2 s2=normalize(vec2(sunDir.x*-n.z+sunDir.z*n.x,sunDir.y*1.2+.3));float l1=bols(p+s2*vec2(.30,.055),by,fl),l2=bols(p+s2*vec2(.07,.012),by,fl);
  float li=smoothstep(.22,-.03,l1)*.60+smoothstep(.06,-.02,l2)*.40;li=mix(li,smoothstep(.20,.32,li)*.40+smoothstep(.45,.57,li)*.32+smoothstep(.72,.84,li)*.28,.75);float bo=smoothstep(by-.005,by+.075,h);vec3 cc=mix(mix(cloudDark,mid,.28),cloud*1.03,li*mix(.30,1.,bo));cc=mix(mix(low,mid,.5),cc,.55+.20*fl);c=mix(c,cc,smoothstep(0.,.030,t0)*smoothstep(by-.014,by+.020,h)*.96);A=max(A,smoothstep(0.,.030,t0)*smoothstep(by-.014,by+.020,h));}}
 {float dg=1.-smoothstep(.15,.6,night);vec2 p=vec2(az0*1.5,h*3.4);p.x+=T*.0022;vec2 v=vec2(fbm(p*1.1+3.),fbm(p*1.1+vec2(8.,T*.003)))-.5;float a=fbm(p*vec2(1.1,1.7)+v*1.5),a2=fbm((p+vec2(sunDir.x*-n.z+sunDir.z*n.x,.55)*.16)*vec2(1.1,1.7)+v*1.5);
  float k=smoothstep(.36,.66,a+.10*smoothstep(.55,.12,h))*smoothstep(.98,.45,h);float li=smoothstep(-.10,.14,a-a2);float sm=smoothstep(.0,.30,3.14159-abs(az0));k*=sm;
  vec3 cc=mix(mix(cloudDark,mid,.10)*vec3(1.0,.97,.98),cloud*.97,li*.78+.08);cc=mix(cc,cc+sunCol*.16,pow(s,4.));c=mix(c,cc,k*mix(.30,.80,dg));A=max(A,k*mix(.30,.80,dg));
  float mb=h-.10*(fbm(vec2(az0*2.6+T*.003,h*7.+T*.002))-.12);float mi=smoothstep(.15,-.02,mb);vec3 mc=mix(mix(mix(low,mid,.45),cloudDark,.22),cloud,.10+.28*fbm(vec2(az0*4.-T*.004,h*16.)));mc+=sunCol*.10*pow(s,5.);c=mix(c,mc,mi*mix(.35,.95,dg));}
 {float mx=max(c.r,max(c.g,c.b));c*=mx>.80?(.80+.20*(1.-exp(-(mx-.80)/.20)))/mx:1.;}
 gl_FragColor=vec4(c,A);}` });
 if (NY()) NY().himinn(himM); himinnStaerd(); sky.material = new THREE.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: Object.assign({}, U, { him: UTLIT.him }), vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 sunDir,sunCol;uniform float stars,disc,T;uniform sampler2D him;${NOISE}
 void main(){vec3 n=normalize(d);float h=max(n.y,0.);float s=max(dot(n,sunDir),0.);vec4 H=texture2D(him,vec2(atan(n.x,-n.z)/6.28318+.5,sqrt(h)));vec3 c=vec3(0.);
 if(stars>0.){vec2 q=vec2(atan(n.z,n.x)*70.,n.y*120.);vec2 i=floor(q);float r=h21(i);vec2 f=fract(q)-.5-(vec2(h21(i+3.),h21(i+9.))-.5)*.6;c+=step(.955,r)*smoothstep(.13,.0,length(f))*(.5+.5*sin(T*2.+r*90.))*smoothstep(.05,.3,h);}
 /* norðurljósin: græn með fjólubláum jaðri; D er dansinn, rólegt lengst af en lifnar við í nokkrar sekúndur í senn */
 vec3 na=vec3(0.);if(stars>.3){float D=smoothstep(.55,.95,sin(T*.115)*.6+sin(T*.047+1.)*.5);float az=abs(atan(n.x,-n.z))+n.x*1.3;az+=D*(.045*sin(h*8.-T*1.5)+.030*sin(az*7.-T*1.1));for(int i=0;i<3;i++){float f=float(i);float base=.20+f*.13+.07*sin(az*(2.1+f*.7)+T*.05+f*2.)+.05*vn(vec2(az*3.+T*.04,f*7.))+D*.030*sin(az*5.-T*1.3+f*1.7);float up=(h-base)/(.30+f*.05);float ray=.45+.55*vn(vec2(az*26.+sin(h*9.+T*.2)*1.5+f*31.,T*.25));float mj=.30+.22*vn(vec2(az*2.3+f*9.,T*.02+4.));float br=smoothstep(-mj*.75,mj*.55,up)*exp(-max(up,0.)*3.4)*1.12*ray*smoothstep(.15,.75,vn(vec2(az*1.4+f*5.+T*.03,3.)));br*=1.+D*(.45*sin(az*11.-T*2.6+f*2.)+.20);na+=mix(vec3(.20,.98,.30),vec3(.42,.34,.86),smoothstep(.30,.95,up))*br*(stars-.3)*1.05;}}
 float nk=min(.78,(na.r+na.g+na.b)*.62)*(1.-H.a);c=H.rgb*(1.-nk)+(c+na)*(1.-H.a);if(disc>0.)c=mix(c,sunCol*.92+.08,smoothstep(.99885,.9991,s)*(1.-H.a*.75));
 gl_FragColor=vec4(c,1.);}` }); };
UTLIT.him = { value: null };
const himinnStaerd = () => { const [w, h] = (LETT ? LETT_HIM : HIM[gd]); if (himRT) himRT.dispose(); himRT = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); himRT.texture.wrapS = THREE.RepeatWrapping; himRT.texture.generateMipmaps = false; UTLIT.him.value = himRT.texture; himS = -1; };
/* Hoppi birtan til (nýr dagur, svefn) er allt málað í einu */
const malaHiminn = () => { const [w, h, n] = (LETT ? LETT_HIM : HIM[gd]), b = U.sunDir.value, l = b.x * 3 + b.y * 5 + U.top.value.r * 2 + U.low.value.g * 2 + U.night.value * 3; const allt = himS < 0 || Math.abs(l - himL) > .06; himL = l; quad.material = himM; const ac = R.autoClear; R.autoClear = false; himRT.scissorTest = true; if (allt) { himRT.scissor.set(0, 0, w, h); himS = 0; } else { himS = (himS + 1) % n; himRT.scissor.set(himS * w / n, 0, w / n, h); } R.setRenderTarget(himRT); R.render(quad, qcam); R.autoClear = ac; };

/* ---------- Sjórinn ---------- */
const smidaSjo = () => { if (NY()) { sea.material = NY().sjor(); return; } sea.material = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;uniform float fjv;float flodl(vec2 p){return fjv*1.25*smoothstep(215.,125.,length(p-vec2(0.,1535.)));}void main(){vec4 p=modelMatrix*vec4(position,1.);p.y-=flodl(p.xz);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float fjv,kyrrt;float flodl(vec2 p){return fjv*1.25*smoothstep(215.,125.,length(p-vec2(0.,1535.)));}uniform vec3 seaDeep,seaShal,foam,sunDir,sunCol,low,mid,top;uniform float T,glint,night;uniform sampler2D hmap;${NOISE}
 float alda(vec2 p){vec2 q=vec2(dot(p,vec2(.86,.51)),dot(p,vec2(-.51,.86)));float a=vn(vec2(q.x*.105-T*.34,q.y*.034))*1.5;a+=vn(vec2(q.x*.30-T*.6,q.y*.13+T*.05))*.62;a+=vn(p*.85+vec2(-T*.55,T*.2))*.22+vn(p*2.3-vec2(T*.8,T*.5))*.08;return a;}
 float dyp(vec2 p){vec2 uv=(p-vec2(-1240.,-660.))/2800.;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return -7.;return texture2D(hmap,uv).r*9.-7.+flodl(p);}
 void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;float e=.22+d*.006,fl=1./(1.+d*.010+d*d*.00006);float a=alda(w.xz);vec3 n=normalize(vec3((a-alda(w.xz+vec2(e,0.)))/e*.50*fl,1.,(a-alda(w.xz+vec2(0.,e)))/e*.50*fl));
 float y=dyp(w.xz);y=y*.4+.15*(dyp(w.xz+vec2(7.,0.))+dyp(w.xz-vec2(7.,0.))+dyp(w.xz+vec2(0.,7.))+dyp(w.xz-vec2(0.,7.)));float vz=smoothstep(112.,80.,length(w.xz-vec2(-16.,1524.)));y*=1.+3.2*vz*(1.-fjv);float sh=smoothstep(-6.6,-.3,y);
 float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);float ry=max(r.y,0.);vec3 sk=mix(mix(low,mid,.55),mid,smoothstep(0.,.18,ry));sk=mix(sk,top,smoothstep(.10,.6,ry));
 vec3 c=mix(seaDeep,seaShal,sh*.92);float stor=vn(w.xz*.006+vec2(-T*.01,0.));c*=.84+.34*stor;c=mix(c,seaShal*1.06,clamp((a-1.02)*.62,0.,.50));c*=1.-.22*smoothstep(1.0,.55,a)*(1.-smoothstep(300.,1600.,d));c=mix(c,sk,clamp(fr*.72,0.,.62));
 float g=max(dot(r,sunDir),0.);c+=sunCol*(pow(g,240.)*.9+pow(g,24.)*.10)*glint;float gl=vn(w.xz*3.1+vec2(T*.9,-T*.7))*vn(w.xz*2.3-vec2(T*.8,-T*.6));c+=sunCol*smoothstep(.50,.62,gl)*pow(g,6.)*.55*glint*(1.-kyrrt*smoothstep(60.,14.,d))*(1.-smoothstep(80.,600.,d));
 // hvítir öldutoppar úti á sjó
 vec2 q=vec2(dot(w.xz,vec2(.86,.51)),dot(w.xz,vec2(-.51,.86)));float kr=vn(vec2(q.x*.105-T*.34,q.y*.034));float br=vn(vec2(q.x*.55-T*.7,q.y*.16));float topp=smoothstep(.78,.98,kr*.72+br*.36)*smoothstep(.40,.75,vn(vec2(q.x*1.1,q.y*.45)+T*.2))*(1.-sh*.8)*(1.-smoothstep(500.,2400.,d));c=mix(c,foam,topp*.8*(1.-kyrrt*smoothstep(110.,35.,d)));
 // froðan: öldur ganga að landi, brotna og dragast út aftur
 float oro=(vn(w.xz*.11)-.5)*1.6+(vn(w.xz*.42+T*.12)-.5)*.55;float fas=sh*7.5+oro-T*.42;float lina=fract(fas);float brot=smoothstep(.62,.96,lina)*smoothstep(1.,.975,lina);float net=vn(w.xz*1.35+vec2(T*.16,-T*.1))*.6+vn(w.xz*3.3-T*.22)*.4;
 float fst=smoothstep(.30,.62,sh);float f=brot*fst*smoothstep(.30,.56,net+.18*sh);float sl0=sh+.05*sin(T*.9+oro*2.)+(net-.5)*.16;float slef=smoothstep(.80,.93,sl0);float blund=slef>.01&&d<mix(170.,60.,letta)?bluna(w.xz+vec2(T*.05,-T*.04),.55):.4;c=mix(c,mix(seaShal,vec3(.80,.90,.86),.55),slef*.55);f=max(f*.85,slef*max(blund*.85,smoothstep(.52,.62,net)*.75));f=max(f,smoothstep(.955,.985,sl0)*.30);f=max(f,fst*smoothstep(.60,.70,net)*lina*.38);f*=1.-.9*vz*fjv;
 f*=1.-.45*smoothstep(900.,2600.,d);c=mix(c,foam*mix(1.,.55,night),clamp(f,0.,.94));gl_FragColor=vec4(c,1.);}` }); };

/* Léttur sjór: sömu litir, tvær öldur og einföld froða við land */
const sjorLett = () => NY() ? sea.material : new THREE.ShaderMaterial({ uniforms: U, vertexShader: sea.material.vertexShader, fragmentShader: `varying vec3 w;uniform float fjv;uniform vec3 seaDeep,seaShal,foam,sunDir,sunCol,low,mid,top;uniform float T,glint,night;uniform sampler2D hmap;
 float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
 float flodl(vec2 p){return fjv*1.25*smoothstep(215.,125.,length(p-vec2(0.,1535.)));}
 void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;vec2 q=vec2(dot(w.xz,vec2(.86,.51)),dot(w.xz,vec2(-.51,.86)));float a1=vn(vec2(q.x*.105-T*.34,q.y*.034)),a2=vn(vec2(q.x*.34-T*.6,q.y*.15)),a=a1*1.5+a2*.8,fl=1./(1.+d*.010+d*d*.00006);
 vec3 n=normalize(vec3((a1-.5)*.30*fl+(a2-.5)*.34*fl,1.,(a2-a1)*.24*fl));vec2 uv=(w.xz-vec2(-1240.,-660.))/2800.;float y=uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.?-7.:texture2D(hmap,uv).r*9.-7.+flodl(w.xz);float sh=smoothstep(-6.6,-.3,y);
 float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);float ry=max(r.y,0.);vec3 sk=mix(mix(mix(low,mid,.55),mid,smoothstep(0.,.18,ry)),top,smoothstep(.10,.6,ry));
 vec3 c=mix(seaDeep,seaShal,sh*.92)*(.92+.16*a1);c=mix(c,seaShal*1.06,clamp((a-1.05)*.55,0.,.45));c*=1.-.20*smoothstep(1.0,.55,a)*(1.-smoothstep(300.,1600.,d));c=mix(c,sk,clamp(fr*.72,0.,.62));float g=max(dot(r,sunDir),0.);c+=sunCol*pow(g,24.)*.12*glint;
 float f=0.;if(sh>.3){float net=vn(w.xz*1.35+vec2(T*.16,-T*.1)),li=fract(sh*7.5+(a2-.5)*1.4-T*.42);f=smoothstep(.62,.96,li)*smoothstep(1.,.975,li)*smoothstep(.30,.62,sh)*smoothstep(.25,.55,net+.18*sh)*.85;float sl=smoothstep(.90,.99,sh+.03*sin(T*.9)+(net-.5)*.10);c=mix(c,mix(seaShal,vec3(.80,.90,.86)*mix(1.,.45,night),.5),sl*.5);f=max(f,sl*(.25+.55*smoothstep(.45,.65,net)));}
 c=mix(c,foam*mix(1.,.55,night),clamp(f,0.,.9));gl_FragColor=vec4(c,1.);}` });

/* ---------- Myndin sett saman: mistur, skýjaskuggar, bjarmi og litir ---------- */
const smidaEftir = () => { qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, un, de) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: f, uniforms: un, defines: de || {}, depthTest: false, depthWrite: false });
  M.bright = mk('varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*2.;s+=texture2D(t,u+o*px).rgb;}s*=.25;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(th,1.1,l),1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: .8 } });
  M.blur = mk('varying vec2 u;uniform sampler2D t;uniform vec2 dir;void main(){vec3 s=texture2D(t,u).rgb*.20;for(int i=1;i<6;i++){float f=float(i);float w=exp(-f*f/12.)*.185;s+=(texture2D(t,u+dir*f).rgb+texture2D(t,u-dir*f).rgb)*w;}gl_FragColor=vec4(s,1.);}', { t: { value: null }, dir: { value: new THREE.Vector2() } });
  M.loka = NY() ? NY().loka(mk, V, GAEDI[gd]) : mk(`varying vec2 u;uniform sampler2D t,b,dep;uniform vec2 px;uniform float night,near,far,T,uti,berg,taer;uniform vec3 hus[4];uniform mat4 ivp;uniform vec3 cp,fogC,sunDir,sunCol,low,mid;${NOISE}
 float Z(vec2 q){float z=texture2D(dep,q).r*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
 #if MALA>0
 vec3 mala(vec2 q,vec3 c0){
  #if MALA>1
  {float st=max(1.,1./(px.y*1000.));vec2 g=q/px/st;q+=(vec2(vn(g*.085),vn(g*.085+31.))-.5)*px*st*1.5;vec3 bs=c0;float mv=1e9;for(int k=0;k<4;k++){vec2 s=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.);vec3 m=vec3(0.),v=vec3(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec3 c=texture2D(t,q+s*vec2(float(i),float(j))*1.35*st*px).rgb;m+=c;v+=c*c;}m/=9.;v=abs(v/9.-m*m);float e=v.r+v.g+v.b;if(e<mv){mv=e;bs=m;}}return bs;}
  #endif
vec3 best=c0;float mv=1e9;for(int k=0;k<4;k++){vec2 s=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.);vec3 m=vec3(0.),v=vec3(0.);for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec3 c=texture2D(t,q+s*(vec2(float(i),float(j))*1.7+.35)*px).rgb;m+=c;v+=c*c;}m*=.25;v=abs(v*.25-m*m);float e=v.r+v.g+v.b;if(e<mv){mv=e;best=m;}}return best;}
 #endif
 void main(){vec3 c=texture2D(t,u).rgb;float dz=texture2D(dep,u).r;vec4 wp=ivp*vec4(u*2.-1.,dz*2.-1.,1.);vec3 P=wp.xyz/wp.w,r=P-cp;float D=length(r);r/=D;float sg=max(dot(r,sunDir),0.);
 #if MALA>0
 c=mix(c,mala(u,c),mix(.15,.70,smoothstep(8.,40.,D))*(1.-berg*.8));
 #endif
 if(dz<.99999){
  #if AO>0
  float z=Z(u);if(z<120.){float ao=0.,ra=clamp(34./z,2.,20.),sn=h21(floor(u/px))*6.283;for(int i=0;i<AO;i++){float f=(float(i)+.5)/float(AO);float an=f*15.7+sn;float q=z-Z(u+vec2(cos(an),sin(an))*sqrt(f)*ra*px*1.5);float vd=.10+z*.014;ao+=smoothstep(vd,vd*7.,q)*(1.-smoothstep(1.6+z*.01,5.+z*.02,q));}c*=1.-vec3(.22,.20,.14)*ao/float(AO)*(1.-smoothstep(50.,120.,z));}
  #endif
  #ifdef LETT
  if(uti>.5){D*=taer;float hy=max(0.,cp.y*.5+P.y*.5);float m=1.-exp(-max(0.,D-45.)/760.*exp(-hy*.0050));vec3 fc=mix(fogC,mix(low,mid,.42),smoothstep(700.,3800.,D));fc=mix(fc,sunCol,pow(sg,5.)*.34*(1.-night));c=mix(c,fc,m*mix(.88,1.,smoothstep(1500.,4500.,D)));vec3 sk=mix(mix(mix(low,mid,.45),fogC,.30),vec3(1.),.12);c=mix(c,sk,smoothstep(700.,2600.,D)*.93*(1.-night));}
  #else
  if(uti>.5){
   // skuggar skýjanna líða yfir land og sjó
   vec2 k=(P.xz-sunDir.xz/max(sunDir.y,.25)*P.y)*.0042-vec2(.86,.51)*T*.020;float sky=smoothstep(.40,.78,fbm(k+vn(k*2.1)*.2));c*=mix(vec3(1.),vec3(.70,.79,.86),sky*.70*(1.-night)*smoothstep(.10,.22,sunDir.y));
   // mistur: blátt næst, bjartara og hlýrra við sjóndeildarhring, þykkara niðri við sjó
   // veiðihúsin í úteyjunum: mistrið deyfir þau minna, svo þau sjáist frá Heimaey
   float hs=0.;if(D>200.)for(int i=0;i<4;i++){vec3 q=P-hus[i];hs=max(hs,smoothstep(190.,70.,dot(q,q)));}hs=1.-hs*.80*smoothstep(.12,.02,(c.g-max(c.r,c.b))/(c.g+.02));
   D*=taer; /* tært loft: víðu skotin yfir eyjuna (UTLIT.taer) sjá lengra en leikurinn sjálfur */
   float hy=max(0.,cp.y*.5+P.y*.5);float m=1.-exp(-max(0.,D-45.)/760.*exp(-hy*.0050));vec3 fc=mix(fogC,mix(low,mid,.42),smoothstep(700.,3800.,D));fc=mix(fc,sunCol,pow(sg,5.)*.34*(1.-night));
   c=mix(c,fc,hs*m*mix(.88,1.,smoothstep(1500.,4500.,D)));
   vec3 sk=mix(mix(mix(low,mid,.45),fogC,.30),vec3(1.),.12);sk=mix(sk,sunCol,pow(sg,4.)*.18);sk=mix(sk,vec3(.30,.36,.52),night);
   if(D>110.&&P.y<130.){vec2 pv=P.xz*.0060-vec2(.86,.51)*T*.010;float n1=fbm(pv+vec2(0.,P.y*.010)),n2=fbm(pv*2.3+vec2(P.y*.030,T*.008)+5.);float nn=n1*.62+n2*.38;float fj=smoothstep(110.,430.,D);float lag=smoothstep(30.,3.,P.y+(n2-.45)*34.)*smoothstep(.30,.60,nn);float bel=exp(-pow((P.y-46.-(n1-.45)*90.)/17.,2.))*smoothstep(.30,.56,n2);c=mix(c,sk,clamp(lag*.85+bel*.86,0.,.92)*fj*hs);}
   c=mix(c,sk,smoothstep(700.,2600.,D)*.93*hs*(1.-night));
  }
  #endif
  }
 #ifndef LETT
 {vec3 bj=texture2D(b,u).rgb;c+=bj*mix(.26,.70,night);}
 #endif
 // mjúk filmukúrfa, hlý ljós og bláir skuggar
 c=max(c,0.);c=(c*(1.+c*.16))/(1.+c*.24)*1.13;float l=dot(c,vec3(.3,.59,.11));c+=(vec3(-.006,.002,.022)*(1.-smoothstep(0.,.42,l))+vec3(.018,.009,-.014)*smoothstep(.42,.95,l))*(1.-night);{float gg=smoothstep(.02,.22,c.g-max(c.b,c.r*.92));c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.03,1.04,.86),gg*.42*smoothstep(.40,.85,l)*(1.-night));}c=mix(c,c*.90+vec3(.092,.090,.078),(1.-night)*.75*(uti>.5?1.:.35));
 // inni: jafn bjart og áður, svo stofan, salurinn og hellirinn haldi birtunni sinni
 if(uti<.5){c=clamp(c,0.,1.);float li=dot(c,vec3(.3,.59,.11));c=mix(c,1.-pow(1.-c,vec3(1.55)),smoothstep(.06,.26,li));}
 vec2 w=u-.5;c*=1.-dot(w,w)*mix(.16,.7,night);
 #ifndef LETT
 vec2 g=u/px;c*=.985+.03*(vn(g*.55)*.5+vn(g*.17)*.5);c+=(h21(g)-.5)*.008;
 #endif
 gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, dep: { value: null }, px: { value: new THREE.Vector2() }, night: U.night, T: U.T, uti: { value: 1 }, berg: { value: 0 }, taer: { value: 1 }, hus: { value: UTHUS.stadir }, fogC: U.fogC, sunDir: U.sunDir, sunCol: U.sunCol, low: U.low, mid: U.mid, ivp: { value: new THREE.Matrix4() }, cp: { value: V() }, near: { value: .3 }, far: { value: 9000 } }, { AO: GAEDI[gd].ao, MALA: gd < 2 ? 2 - gd : 0 }); };
const fletir = () => { R.getDrawingBufferSize(size); if (rt && rt.width === size.x && rt.height === size.y) return; for (const r of [rt, rtA, rtB]) r && r.dispose(); rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: GQ().msaa, depthTexture: new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType) }); const a = floor(size.x / 4), b = floor(size.y / 4); rtA = new THREE.WebGLRenderTarget(a, b); rtB = new THREE.WebGLRenderTarget(a, b); };
const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(quad, qcam); };

/* ---------- Tengt við leikinn ---------- */
let rammi = 0, hetja = V(0, 0, 0), sT = 0, fyrst = true; const G = { init: STIL.init, light: STIL.light, plant: STIL.plant, gaedi: STIL.gaedi, nygras: STIL.nygras, berg: STIL.berg };
STIL.init = function* (L) { ({ scene, cam, renderer: R } = L); yield* G.init(L); yield;
  if (NY()) { NY().baka(R, L.scene); yield; }
  for (const o of scene.children) { if (o.material && o.material.uniforms && o.material.uniforms.seaDeep) { if (o.material.side === 1) sky = o; else sea = o; } } UTLIT.U = U = sky.material.uniforms; U.fjv = { value: 0 }; U.letta = { value: 0 }; U.kyrrt = { value: 0 };
  jord = jordEfni(); scene.traverse(o => { if (o.userData.land) o.material = jord; });
  gomul = scene.children.find(o => o.isInstancedMesh && o.instanceMatrix.count === 19000); gomul.visible = false;
  yield; smidaStra(); grasEfni = smidaEfni(); scene.add(hopur); yield; smidaHimin(); smidaSjo(); yield; smidaEftir(); smidaBlom(); yield; mykjaHus(); yield; if (NY()) { NY().smida(scene); yield; } sky.renderOrder = 5; sea.renderOrder = 4; scene.traverse(o => { if (o.userData.land) o.renderOrder = 3; }); };
STIL.gaedi = n => { G.gaedi(n); gd = max(0, min(3, n)); UTLIT.langt.value = GQ().langt; if (UTLIT.U && UTLIT.U.letta) UTLIT.U.letta.value = gd > 1 ? 1 : 0; hreinsa(); smidaStra(); fyrst = true; if (himRT) himinnStaerd(); if (rt) { rt.dispose(); rt = null; } if (M.loka) { M.loka.defines.AO = GQ().ao; M.loka.defines.MALA = gd < 2 ? 2 - gd : 0; M.loka.needsUpdate = true; } };
STIL.nygras = () => { G.nygras(); hreinsa(); };
/* Gamla fallið sér áfram um blómin, en stráin koma héðan */
STIL.plant = (x, z) => { G.plant(x, z); const langt = hypot(x - hetja.x, z - hetja.z) > 30; hetja.set(x, 0, z); UTLIT.gras(x, z, (fyrst || langt) && !(typeof KAFLI !== 'undefined' && KAFLI.flugGras)); /* í fluginu vex grasið í smáskömmtum á undan skotinu */ fyrst = false; };
/* Sjórinn er net sem er þéttast næst hetjunni, svo hann geti sigið á lágfjöru við Ræningjatanga */
UTLIT.sjonet = () => { const A = []; for (let i = -30; i <= 30; i++) A.push(i * 10); for (const v of [420, 700, 1400, 5500]) { A.push(v); A.unshift(-v); } const n = A.length, P = [], I = []; for (const z of A) for (const x of A) P.push(x, 0, z); for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); sea.geometry.dispose(); sea.geometry = g; sea.frustumCulled = false; };
STIL.light = (p, a, t, power) => { G.light(p, a, t, power); const n = U.night.value; { const l = 1 - max(0, min(1, (U.sunDir.value.y - .12) / .38)); W.dir.shadow.normalBias = NY() ? .20 + .30 * l : .07 + .40 * l; W.dir.shadow.bias = -.0012 - .0022 * l; } if (n < .84) { const q = litir(t), k = 1 - max(0, (n - .1) / .74) ** 1.5; for (const [u, v] of [['top', 'top'], ['mid', 'mid'], ['low', 'low'], ['cloud', 'cloud'], ['cloudDark', 'dark'], ['seaDeep', 'deep'], ['seaShal', 'shal'], ['fogC', 'fog'], ['sunCol', 'sol']]) U[u].value.lerp(q[v], k); W.dir.color.lerp(q.sol, k); W.dir.intensity += (q.solI - W.dir.intensity) * k; W.hemi.color.lerp(q.hemi, k); W.hemi.groundColor.lerp(q.jord, k); W.hemi.intensity += (q.hemiI - W.hemi.intensity) * k; if (q.sol3 && k > 0) { const v = U.sunDir.value.lerp(NY().att(t), k).normalize(); W.dir.position.copy(p).addScaledVector(v, 110); } }
  if (NY()) U.stars.value *= max(0, min(1, (n - .55) / .35));
  { const q = typeof KAFLI !== 'undefined' && KAFLI.solNu && KAFLI.solNu(); if (q) { const v = U.sunDir.value.set(...q.att).normalize(); W.dir.position.copy(p).addScaledVector(v, 110); W.dir.color.set(q.litur); W.dir.intensity = q.I; U.sunCol.value.set(q.litur); W.hemi.color.set(q.himinn); W.hemi.groundColor.set(q.jord); W.hemi.intensity = q.H; W.dir.shadow.normalBias = .03; W.dir.shadow.bias = -.0014; } }
  /* slóðin í grasinu: þar sem hetjan stendur og þar sem hún var rétt áðan */
  slod[0].set(p.x, p.y, p.z, 1); const T = U.T.value; if (T - sT > .16 || T < sT) { sT = T; if (hypot(p.x - slod[1].x, p.z - slod[1].z) > .35) for (let i = 5; i > 1; i--) slod[i].copy(slod[i - 1]), slod[i].w *= .8; if (hypot(p.x - slod[1].x, p.z - slod[1].z) > .35) slod[1].set(p.x, p.y, p.z, .85); else for (let i = 1; i < 6; i++) slod[i].w *= .93; } };
/* Skiptir á milli venjulegs útlits og þess léttasta. Annað breytist ekki hjá þeim tækjum sem ráða við leikinn */
let jord, jordir = null, jordL, sjorV, sjorL, faer = null, faerN = 0; let SKUGGI = null;
UTLIT.lett = v => { v = !!v; if (v === LETT || !scene) return; LETTIR.allt(); synaAllt(); faer = null; /* allt sem var falið vegna fjarlægðar kemur aftur, annars týndist það (netin og hjólið, 30.12.) */ LETT = v; if (!jordir) { jordir = []; scene.traverse(o => { if (o.isMesh && o.material === jord) jordir.push(o); }); jordL = [jordLett(false), jordLett(true)]; sjorV = sea.material; sjorL = sjorLett(); SKUGGI = new THREE.Mesh(new THREE.CircleGeometry(.42, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b1a16, transparent: true, opacity: .30, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); SKUGGI.visible = false; SKUGGI.name = 'hetjuskuggi'; scene.add(SKUGGI); }
  const e = v ? jordL[0] : jord; for (const o of jordir) o.material = e; sea.material = v ? sjorL : sjorV; W.dir.castShadow = !v; if (v) M.loka.defines.LETT = 1; else { delete M.loka.defines.LETT; synaAllt(); SKUGGI.visible = false; } };
Object.defineProperty(UTLIT, 'lettur_hamur', { get: () => LETT });
/* Það sem er langt í burtu er ekki teiknað í léttasta hamnum. Aldrei í víðum skotum eða af fjöllum, þar á allt að sjást */
const synaAllt = () => { if (faer) for (const o of faer) o[0].layers.enable(0); };
const falaFjar = () => { if (rammi % 12) return; if (!faer || (faerN += 1) > 60) { synaAllt(); faerN = 0; faer = []; scene.updateMatrixWorld(); scene.traverse(o => { if (!o.isMesh || o === sky || o === sea || o === SKUGGI || o.userData.land || !o.frustumCulled || !(o.layers.mask & 1) || jordir.includes(o) || o.parent === hopur) return; const g = o.geometry; if (o.isInstancedMesh && !(o.parent && o.parent.isInstancedMesh)) return; if (!g.boundingSphere) g.computeBoundingSphere(); faer.push([o, g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis()]); }); }
  const c = cam.position, haer = c.y - (W.ground ? max(0, W.terrain(c.x, c.z)) : 0), allt = UTLIT.taer < 1 || c.y > 70 || haer > 40; for (const [o, r] of faer) { const g = o.geometry.boundingSphere; if (!g) continue; midja.copy(g.center).applyMatrix4(o.matrixWorld); if (allt || midja.distanceTo(c) - r < (r < 4 ? 110 : r < 14 ? 190 : 330)) o.layers.enable(0); else o.layers.disable(0); } };
const midja = V(); let gatN = false;
const lettRammi = () => { falaFjar(); const h = hetja, y = W.ground(h.x, h.z), gat = UTLIT.kofi.value.w < 900 && hypot(cam.position.x - UTLIT.kofi.value.x, cam.position.z - UTLIT.kofi.value.y) < 90; if (gat !== gatN || jordir[0].material !== jordL[gat ? 1 : 0]) { gatN = gat; for (const o of jordir) o.material = jordL[gat ? 1 : 0]; } SKUGGI.visible = !inni() && !!UTLIT.hetjuP && Math.abs(UTLIT.hetjuP.y - y) < 3 && UTLIT.syndHetja !== false; if (SKUGGI.visible) SKUGGI.position.set(UTLIT.hetjuP.x, W.ground(UTLIT.hetjuP.x, UTLIT.hetjuP.z) + .03, UTLIT.hetjuP.z); };
/* Símar og spjaldtölvur byrja aldrei í þyngstu stillingu; svo léttir leikurinn sjálfur eftir hraða eins og áður (THREP í game.js) */
const SNERTI = matchMedia('(pointer: coarse)').matches; UTLIT.minnst = !SNERTI ? 0 : min(screen.width, screen.height) < 600 ? 2 : 1;
/* Inni í húsum og hellum: engir skýjaskuggar eða mistur (herbergin eru hátt yfir eyjunni) */
const inni = () => cam.position.y > 300 && UTLIT.taer === 1 || document.body.classList.contains('inni');
STIL.berg = v => { G.berg(v); M.loka.uniforms.berg.value = v; };
UTLIT.taer = 1;
/* Skuggarnir eru teiknaðir í öðrum hverjum ramma í léttari þrepum. Í myndatriðum í síma nægir fjórði hver, og enginn þegar myndavélin er langt frá þeim. Eftir klippingu alltaf strax */
const skP = V(), skV = V(); let skN = 0; const skuggaRammi = () => { if (!gd) return true; if (!UTLIT.minnst || typeof KAFLI === 'undefined' || !KAFLI.film) return (rammi & 1) === 0; const p = W.dir.target.position; if (p.distanceTo(cam.position) > 260) return false; const klippt = p.distanceToSquared(skP) > 4 || cam.position.distanceToSquared(skV) > 100; skV.copy(cam.position); if (klippt) { skP.copy(p); skN = 0; } return skN++ % 4 === 0; };
STIL.render = t => { M.loka.uniforms.taer.value = UTLIT.taer; M.loka.uniforms.uti.value = inni() ? 0 : 1; rammi++; U.T.value = t; U.camP.value.setFromMatrixPosition(cam.matrixWorld); if (LETT) lettRammi(); LETTIR.fjarri(scene, cam); fletir(); malaHiminn(); R.shadowMap.autoUpdate = skuggaRammi(); R.setRenderTarget(rt); R.render(scene, cam); UTLIT.info = { kall: R.info.render.calls, thri: R.info.render.triangles }; R.shadowMap.autoUpdate = true;
  if (!LETT && !(NY() && gd > 1)) { M.bright.uniforms.t.value = rt.texture; M.bright.uniforms.px.value.set(1 / size.x, 1 / size.y); M.bright.uniforms.th.value = .84 - .24 * U.night.value; pass(M.bright, rtA); for (let i = 0; i < (gd > 1 ? 1 : 2); i++) { const s = 1 + i * 1.6; M.blur.uniforms.t.value = rtA.texture; M.blur.uniforms.dir.value.set(s / rtA.width, 0); pass(M.blur, rtB); M.blur.uniforms.t.value = rtB.texture; M.blur.uniforms.dir.value.set(0, s / rtA.height); pass(M.blur, rtA); } }
  if (NY()) NY().rammi(t, cam, hetja, LETT ? 3 : gd); const f = M.loka.uniforms; f.t.value = rt.texture; f.b.value = rtA.texture; f.dep.value = rt.depthTexture; f.px.value.set(1 / size.x, 1 / size.y); f.ivp.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); f.cp.value.setFromMatrixPosition(cam.matrixWorld); f.near.value = cam.near; f.far.value = cam.far; pass(M.loka, null); };
}
