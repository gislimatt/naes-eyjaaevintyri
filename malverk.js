/* Málverkið: nýja listræna stefnan (prufa á Hánni, janúar 2027). Kemur á eftir utlit.js og á undan game.js.
   Hugmyndin: öll pensilförin eru máluð EINU SINNI í tvær litlar myndir þegar leikurinn opnast, og jörð, gras, berg, sjór, himinn og móða lesa
   svo bara úr þeim. Þannig er sama útlitið í öllum tækjum og minna reiknað í hverjum punkti en áður.
   ?gamalt í slóðinni sýnir gamla útlitið til samanburðar. Sé skráin tekin út er leikurinn eins og áður. */
if (!/[?&]gamalt/.test(location.search)) {
const { sin, cos, min, max, hypot, floor, PI, abs } = Math, V = (a, b, c) => new THREE.Vector3(a, b, c), C = h => new THREE.Color(h);
const NY = UTLIT.ny = {}, N = NY.u = { mal: { value: null }, noi: { value: null }, ald: { value: null } };
const ss = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hsh = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };

/* ---------- Stillingar: lág, mið, há. Sama mynd, mismikið af henni ---------- */
Object.assign(UTLIT.GAEDI[0], { stra: 40, langt: 78, ao: 0, msaa: 4 }); Object.assign(UTLIT.GAEDI[1], { stra: 24, langt: 54, ao: 0 }); Object.assign(UTLIT.GAEDI[2], { stra: 14, langt: 40, ao: 0 }); Object.assign(UTLIT.GAEDI[3], { stra: 9, langt: 30, ao: 0, msaa: 2 });
Object.assign(UTLIT.LETT_G, { stra: 7, langt: 24 });

/* ---------- Birta og litir eftir tíma ---------- */
const P = (top, mid, low, cloud, dark, deep, shal, fog, sol, solI, hemi, jord, hemiI) => ({ top, mid, low, cloud, dark, deep, shal, fog, sol, solI, hemi, jord, hemiI, sol3: 1 });
NY.DAGUR = [
  [0, P('#5f94c6', '#eec6a4', '#ffc67c', '#ffe0ac', '#b090b4', '#1f5878', '#58a49c', '#c8b0ac', '#ffa94e', 1.55, '#c0b2d0', '#b08c5c', 1.04)],
  [.2, P('#6280bc', '#f0ae98', '#ffa45c', '#ffcb8c', '#a581b0', '#284f74', '#6f9890', '#cb9dac', '#ff9440', 1.52, '#bca8cc', '#b08258', .98)],
  [1, P('#5f8ec6', '#b9c2cc', '#ffd99c', '#ffe9cc', '#8f97b8', '#204e6c', '#5a9698', '#8ca4c4', '#ffcb94', .90, '#a6b0dc', '#807a68', .90)],
  [1.3, P('#4688cc', '#98c8de', '#fde6b4', '#fff4da', '#8ca8ca', '#1b5a7c', '#48aca6', '#78aacc', '#ffd692', 1.10, '#98b2e2', '#7c8462', 0.86)],
  [1.6, P('#4488c8', '#92c2da', '#e2ecdf', '#fffcf0', '#94b0cc', '#1d5c7c', '#4fb0aa', '#84aecb', '#ffebc0', 1.00, '#9ab6e2', '#747c60', 0.92)],
  [2, P('#4c8ac4', '#9cc2d2', '#f4e2b8', '#fff4de', '#92a6c2', '#1e5674', '#4ca39f', '#86a9c4', '#ffd694', 1.08, '#93abdc', '#6e7560', 0.87)],
];
/* Sólin er lægri en áður svo hæðir og steinar fái langa, mjúka skugga */
const SOL = [[0, -.66, .42, .42], [.2, -.78, .33, .30], [1, .86, .28, -.34], [1.3, .80, .40, -.10], [1.6, -.20, .62, .58], [2, -.74, .42, .34]], att = V(0, 1, 0);
NY.att = t => { let i = 0; while (i < SOL.length - 2 && t > SOL[i + 1][0]) i++; const a = SOL[i], b = SOL[i + 1], k = ss(a[0], b[0], t); return att.set(a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k).normalize(); };

/* ---------- Pensilförin, máluð einu sinni ----------
   mal: r ský og stórir flekkir, g pensildrættir eftir x, b fín strá og korn, a höggnir bergfletir. ald: halli og hæð á öldum. noi: hrein suðmynd */
const BAKA = `varying vec2 u;uniform float hv;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+1.,n)),f.x),f.y);}
float pf(vec2 q,float n){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*pn(q*n+float(i)*17.,n);n*=2.;a*=.5;}return s;}
// pensildrættir: hver dráttur liggur ofan á þeim næsta, með hárum pensilsins í
float drag(vec2 q,vec2 n,float s){vec2 p=q*n;p.y+=(pn(q*6.+s,6.)-.5)*1.1;vec2 i=floor(p),f=fract(p);float best=-1.,tn=.5;for(int y=-1;y<=1;y++)for(int x=-2;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,n)+s;float r=h1(c),r2=h1(c+7.7),r3=h1(c+3.1);vec2 d=f-g-vec2(r2*.9,.5+(r3-.5)*.7);d.y+=(r-.5)*.25*d.x;float L=.75+.75*r,w=.42+.26*r2;float en=d.x/L;if(en<0.||en>1.)continue;float br=w*sqrt(max(0.,1.-pow(abs(en*2.-1.),5.)));br*=.86+.28*pn(q*vec2(64.,64.)+r*9.,64.);if(abs(d.y)<br){float pr=r3+.01*r;if(pr>best){best=pr;tn=r+(h1(floor(vec2(r*99.,(d.y/w+1.)*5.)))-.5)*.16*(.4+en);}}}return tn;}
// höggnir fletir: hver flaga hallar sitt
vec2 flog(vec2 q,float n){q+=(vec2(pf(q,8.),pf(q+.37,8.))-.5)*.05;vec2 p=q*n,i=floor(p),f=fract(p);float a=9.,b=9.;vec2 c=vec2(0.),o=c;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),k=mod(i+g,n);vec2 r=g+vec2(h1(k),h1(k+19.7))*.84+.08-f;float d=dot(r,r);if(d<a){b=a;a=d;c=k;o=r;}else if(d<b)b=d;}float an=h1(c+5.3)*6.283;return vec2(.5+dot(o,vec2(cos(an),sin(an)))*.62+(h1(c+2.2)-.5)*.34,sqrt(b)-sqrt(a));}
float ol(vec2 q){float s=0.;s+=pn(q*vec2(9.,4.)+vec2(pn(q*4.,4.)*.9,0.),9.)*0.;vec2 w=q+vec2(pf(q,4.)-.5,pf(q+.5,4.)-.5)*.10;s+=1.-abs(pf(w,7.)*2.-1.);s+=.45*(1.-abs(pf(w+.3,15.)*2.-1.));return s/1.45;}
void main(){if(hv<.5){float r=clamp((pf(u,5.)-.5)*1.7+.5,0.,1.);float g=drag(u,vec2(9.,30.),0.)*.68+drag(u,vec2(17.,58.),31.)*.32;
 float b=drag(u.yx,vec2(22.,64.),11.)*.6+pn(u*128.,128.)*.25+pn(u*256.,256.)*.15;vec2 f1=flog(u,6.),f2=flog(u+.31,15.);float a=f1.x*.60+f2.x*.40-.20*smoothstep(.07,.0,f1.y)-.10*smoothstep(.08,.0,f2.y)+(pf(u,24.)-.5)*.22;
 gl_FragColor=vec4(r,clamp((g-.5)*1.25+.5,0.,1.),b,clamp(a,0.,1.));}
 else{float e=1./512.,h=ol(u);gl_FragColor=vec4((h-ol(fract(u+vec2(e,0.))))*9.+.5,(h-ol(fract(u+vec2(0.,e))))*9.+.5,h,pf(u,12.));}}`;
const SIMI = matchMedia('(pointer: coarse)').matches && min(screen.width, screen.height) < 600;
NY.baka = (R, scene) => { NY.scene = scene; const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false;
  const m = q.material = new THREE.ShaderMaterial({ uniforms: { hv: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BAKA, depthTest: false, depthWrite: false });
  const mk = (n, k) => { const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); t.texture.anisotropy = UTLIT.minnst > 1 || SIMI ? 1 : 4; m.uniforms.hv.value = k; R.setRenderTarget(t); R.render(q, c); return t.texture; };
  N.mal.value = mk(1024, 0); N.ald.value = mk(512, 1); R.setRenderTarget(null); m.dispose(); q.geometry.dispose();
  const n = 256, D = new Uint16Array(n * n); for (let i = 0; i < D.length; i++) D[i] = THREE.DataUtils.toHalfFloat(hsh(i % n, floor(i / n) + .37)); const t = new THREE.DataTexture(D, n, n, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; N.noi.value = t; };
const TEX = `uniform sampler2D mal;uniform highp sampler2D noi;
float vn(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(noi,(i+f*f*(3.-2.*f)+.5)/256.).r;}
`;
/* Litur grassins: sami kafli í jörðinni og í rót stránna, svo engin skil sjáist. S les myndina */
const GRAS = S => `
vec3 graslitur(vec2 p,out float gull,out float dr){vec4 a=${S}(mal,p*.0029,1.);vec2 r=vec2(dot(p,vec2(.80,.60)),dot(p,vec2(-.60,.80)));vec4 b=${S}(mal,r*vec2(.0125,.0155)+a.r*.10,0.);dr=b.g;float t=a.r*.58+b.r*.42+(b.g-.5)*.30;
 vec3 k=mix(vec3(.235,.360,.195),vec3(.345,.475,.225),smoothstep(.28,.42,t));k=mix(k,vec3(.455,.560,.265),smoothstep(.47,.60,t));k=mix(k,vec3(.585,.640,.330),smoothstep(.66,.80,t)*.9);
 gull=smoothstep(.50,.66,${S}(mal,p*.0016+.37,1.).r+(b.g-.5)*.26);{float lu=dot(k,vec3(.3,.59,.11));k=mix(vec3(lu)*vec3(1.10,1.0,.80),k,.92)*.95;}k=mix(k,mix(vec3(.545,.530,.270),vec3(.720,.665,.375),b.r),gull*.55);return k;}
`;
const VIND = S => `float vindalda(vec2 p,float T){vec2 q=vec2(dot(p,vec2(.86,.51)),dot(p,vec2(-.51,.86)));return smoothstep(.50,.74,${S}(mal,vec2(q.x*.0098-T*.030,q.y*.0034+T*.001),1.).r);}
`;
NY.hnit = 'float TXL(vec2 a){return 0.;}';
const FT = '#define TB(s,u,l) texture2D(s,u)\n', VT = '#define TB(s,u,l) textureLod(s,u,l)\n';

/* ---------- Jörðin ---------- */
NY.jord = (gat, lett) => { const U = UTLIT.U, m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { Object.assign(s.uniforms, N, { T: U.T, gmap: U.gmap, camP: U.camP, langt: UTLIT.langt, kofi: UTLIT.kofi, hlo: U.low, hmi: U.mid, fjv: U.fjv });
  s.vertexShader = 'attribute vec2 hk;varying vec2 vHk;varying vec3 vW,vN2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vN2=normal;vHk=hk;');
  s.fragmentShader = 'varying vec2 vHk;varying vec3 vW,vN2;uniform vec4 kofi;uniform float T,langt,fjv;uniform vec3 camP,hlo,hmi;uniform sampler2D gmap;\nvec2 hallaK=vec2(0.);\n' + FT + TEX + GRAS('TB') + VIND('TB') + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 ${gat ? '{vec2 kq=vW.xz-kofi.xy;vec2 kr=vec2(kq.x*cos(kofi.z)-kq.y*sin(kofi.z),kq.x*sin(kofi.z)+kq.y*cos(kofi.z));if(abs(kr.x)<3.78&&abs(kr.y)<2.38&&vW.y>kofi.w)discard;if(kr.x>-3.8&&kr.x<3.73&&kr.y>2.3&&kr.y<4.46&&vW.y>kofi.w-.60)discard;}' : ''}
 {vec3 c=diffuseColor.rgb;vec3 N=normalize(vN2);float up=N.y,dn=length(camP-vW),nk=1.-smoothstep(18.,110.,dn);
 float green=smoothstep(.02,.12,c.g-c.r),redd=smoothstep(.14,.30,c.r-c.g);
 float gull,dr;vec3 gr=graslitur(vW.xz,gull,dr);vec4 f1=texture2D(mal,vW.xz*.083),mk4=texture2D(mal,vW.xz*.0067+.21);float fine=f1.b,a=mk4.r,k=f1.r,b=mk4.g;
 // gras: breiðir drættir, fín strá næst, dýpri mosi þar sem hallar og vindur sem líður yfir
 gr*=mix(1.,.80+.40*f1.g,.30+.45*nk);gr=mix(gr,vec3(.215,.335,.190),smoothstep(.90,.70,up+(dr-.5)*.10)*.62);
 float al=vindalda(vW.xz,T);gr+=vec3(.105,.100,.050)*al*(.55+.9*(f1.g-.5))*smoothstep(1400.,300.,dn);gr*=mix(.84,1.,smoothstep(langt*.45,langt,dn));
 // berg: höggnir fletir og lóðrétt pensilför
 float hx=mix(vW.x,vW.z+31.7,step(abs(N.z),abs(N.x)));vec2 rq=vec2(hx,vW.y*.72);vec3 rk=vec3(.4);float tn=0.,ber=1.;
 if(up+(b-.5)*.12+(a-.5)*.16<.95){vec4 r1=texture2D(mal,rq*.021+.13),r2=texture2D(mal,vec2(vW.y*.0085+hx*.0016,hx*.020)),r3=${lett ? 'f1' : 'texture2D(mal,rq*.11)'};tn=r1.a*.50+r2.g*.34+(r3.a-.5)*.30*nk+.10+(a-.5)*.22+(up-.55)*.30;
  float hl=smoothstep(.35,.65,${lett ? 'mk4.r' : 'texture2D(mal,rq*.0052+.6).r'});vec3 d0=mix(vec3(.155,.150,.190),vec3(.205,.155,.140),hl),d1=mix(vec3(.325,.315,.335),vec3(.400,.318,.255),hl),d2=mix(vec3(.520,.498,.470),vec3(.590,.490,.368),hl),d3=mix(vec3(.700,.680,.625),vec3(.760,.680,.540),hl);
  rk=mix(d0,d1,smoothstep(.26,.40,tn));rk=mix(rk,d2,smoothstep(.50,.62,tn));rk=mix(rk,d3,smoothstep(.72,.84,tn)*.85);rk*=.90+.20*r3.b;
  rk=mix(rk,mix(vec3(.235,.295,.150),vec3(.420,.455,.225),r3.g),smoothstep(.46,.70,up+(r1.g-.5)*.42)*.72*green); // mosi á syllunum
  ber=up+(r1.a-.5)*.20+(b-.5)*.12+(a-.5)*.16;hallaK=vec2(r1.a+r3.a*.5-.75,r2.g-.5);}
 float rock=1.-smoothstep(.700,.745,ber);
 // autt: jarðvegur og möl á milli grass og bergs og í slitnum blettum
 float mold=(1.-smoothstep(.735,.800,ber+(f1.g-.5)*.08))*.80;mold=max(mold,smoothstep(.77,.88,texture2D(mal,vW.xz*.0195+.55).r+(f1.g-.5)*.20)*smoothstep(8.,22.,vW.y)*.70);
 vec3 mo=mix(vec3(.395,.355,.255),vec3(.610,.545,.400),f1.g*.55+k*.45)*(.84+.32*fine);gr=mix(gr,mo,mold);
 vec3 ld=c*mix(.66,1.20,smoothstep(.28,.66,k*.55+a*.45))*(.80+.40*mix(.5,f1.a,.3+.7*nk));
 {float hr2=(1.-smoothstep(.27,.33,max(c.r,c.g)))*smoothstep(3.6,5.,vW.y);vec3 hb=mix(vec3(.135,.125,.150),vec3(.330,.300,.300),smoothstep(.34,.62,f1.a*.6+mk4.a*.4));ld=mix(ld,hb,hr2);
  float ms=smoothstep(.44,.60,a*.45+k*.30+f1.g*.25+(up-.9)*.5)*(1.-redd)*(1.-green)*smoothstep(3.,5.,vW.y);ld=mix(ld,mix(vec3(.350,.375,.225),vec3(.560,.570,.370),f1.g),ms*.82);}
 vec3 o;${ELDF.LITIR} o=mix(ld,gr,green);o=mix(o,rk,rock*(1.-redd*.85));
 ${HEIMAKL.LETTIR}
 // svartur sandur og blautt flæðarmál með mjúkri froðu
 float fj=smoothstep(2.9,1.7,vW.y+(k-.5)*1.1);if(fj>.01){o=mix(o,mix(vec3(.120,.112,.130),vec3(.255,.235,.235),f1.g*.6+fine*.4),fj);float bl=smoothstep(1.3,.5,vW.y+(k-.5)*.5);o*=1.-.42*fj*bl;
  float u1=fract(T*.085+a*1.4),hh=vW.y-(-.25+1.15*(u1<.32?smoothstep(0.,.32,u1):1.-smoothstep(.32,1.,u1))*(.6+.6*k));float fr=smoothstep(0.,-.03,hh)*(smoothstep(-.14,-.02,hh)*.8+.35*smoothstep(.45,.62,f1.g))*(1.-.75*u1);o=mix(o,vec3(.88,.92,.90),clamp(fr,0.,.9)*fj*smoothstep(.6,.85,up));}
 {vec2 gu=(vW.xz-vec2(-640.,-390.))/vec2(940.,880.);if(gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.&&up>.8){vec4 gm=texture2D(gmap,gu);float ed=(f1.g-.5)*.55+(fine-.5)*.3;float a1=smoothstep(.42,.58,gm.r+ed*gm.r*1.6),a2=smoothstep(.36,.64,gm.g+ed*gm.g*1.9);o=mix(o,mix(vec3(.400,.345,.265),vec3(.600,.525,.405),f1.g*.6+k*.4)*(.84+.32*fine),a2);o=mix(o,vec3(.345,.345,.365)*(.84+.32*f1.g),a1);}}
 diffuseColor.rgb=o;}`).replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
${lett ? '' : `{vec2 hn=texture2D(mal,vW.xz*.0190+.4).rb-.5;float st=smoothstep(.84,.62,vN2.y)*smoothstep(420.,60.,length(camP-vW));vec3 wn=vec3(hn.x,0.,hn.y)*.34;normal=normalize(normal+(viewMatrix*vec4(wn,0.)).xyz);if(st>.01){vec3 tt=normalize(cross(vN2,vec3(0.,1.,0.))+1e-4),wr=tt*hallaK.x*1.5+vec3(0.,hallaK.y*.7,0.);normal=normalize(normal+(viewMatrix*vec4(wr,0.)).xyz*st);}}`}`); }; m.customProgramCacheKey = () => 'maljord' + (gat ? 1 : 0) + (lett ? 'l' : ''); return m; };

/* ---------- Grasið ---------- */
NY.gras = ({ slod, langt }) => { const U = UTLIT.U, m = new THREE.MeshLambertMaterial({ side: 2 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, N, { T: U.T, camP: U.camP, sunDir: U.sunDir, sunCol: U.sunCol, slod: { value: slod }, langt, night: U.night });
  s.vertexShader = 'attribute vec4 rot;attribute vec4 gerd;uniform float T,langt;uniform vec3 camP,sunDir;uniform vec4 slod[6];varying vec3 gC;varying float gB;\n' + VT + TEX + GRAS('TB') + VIND('TB') + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(gerd.x,1.,gerd.y));').replace('#include <begin_vertex>', `
 float r=fract(gerd.z+position.z*.381);vec2 hl=position.z*.115*vec2(cos(gerd.z*40.+position.z*2.4),sin(gerd.z*40.+position.z*2.4));vec2 q=rot.xz+hl;float h=position.y,D=length(camP-rot.xyz);float ut=1.-smoothstep(langt*.62,langt,D+r*langt*.16);
 vec4 fl=textureLod(mal,q*.0195+.55,1.);float gull,dr;vec3 g0=graslitur(q,gull,dr);float up=objectNormal.y;
 // háir toppar í flekkjum, snöggt á milli: kindurnar sjá um það
 float top=smoothstep(.46,.64,textureLod(mal,q*.031+.11,1.).r);float autt=smoothstep(.77,.88,fl.r)*smoothstep(8.,22.,rot.y)*.8+smoothstep(.81,.73,up);
 float hd=smoothstep(.1,1.5,D)*(.13+.10*gerd.w+top*(.16+.15*gerd.w))*mix(.35,1.,ut)*abs(rot.w)*(1.-.88*clamp(autt,0.,1.));float wd=(.0080+.0065*r)*(1.+max(0.,60.-langt)*.022)*(1.+D*.070)*smoothstep(.4,2.2,D);
 float an=r*6.283;vec2 d=vec2(cos(an),sin(an)),sd=vec2(-d.y,d.x);vec2 tc=normalize(camP.xz-q+1e-4);sd=normalize(mix(sd,vec2(-tc.y,tc.x)*sign(dot(sd,vec2(-tc.y,tc.x))+1e-4),.55));
 float al=vindalda(q,T);vec2 wind=vec2(.86,.51);float tit=sin(T*(2.4+r*1.6)+r*40.+dot(q,wind)*.9);
 vec2 b=d*(.22+.34*r)+wind*(.16+1.05*al+tit*(.06+.12*al));
 float nid=0.;for(int i=0;i<6;i++){vec2 v=q-slod[i].xz;float l=length(v);float f=(1.-smoothstep(.25,1.05,l))*slod[i].w*step(abs(rot.y-slod[i].y),1.6);b+=v/(l+.12)*f*1.5;nid=max(nid,f);}
 float bl=length(b);b*=min(1.,1.25/max(bl,.001));bl=min(bl,1.25);float hh=hd*(1.-.19*bl*bl)*(1.-nid*.45);
 vec3 transformed=vec3(q.x,rot.y-.04-dot(hl,gerd.xy),q.y)+vec3(b.x*h*h*hd*.95,hh*h,b.y*h*h*hd*.95)+vec3(sd.x,0.,sd.y)*position.x*wd;
 // rótin hefur lit jarðarinnar og broddarnir eru ljósari og hlýrri, hvert strá sinn tón
 if(rot.w<0.)g0=mix(vec3(.335,.365,.215),vec3(.500,.515,.320),fl.g);gC=g0*mix(.80,1.10,h)*(.90+.20*fract(r*7.3));gC=mix(gC,mix(vec3(.545,.565,.330),vec3(.725,.655,.400),gull),h*(.24+.36*step(.76,fract(r*13.7))+.20*top));gC+=vec3(.135,.128,.065)*al*h;
 vec3 e0=normalize(transformed-camP);gB=pow(max(dot(e0,sunDir),0.),3.)*h;`);
  s.fragmentShader = 'varying vec3 gC;varying float gB;uniform vec3 sunCol;uniform float night;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=gC;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;').replace('#include <output_fragment>', 'outgoingLight+=gC*sunCol*gB*.50*(1.-night);\n#include <output_fragment>'); }; m.customProgramCacheKey = () => 'malgras'; return m; };

/* ---------- Himinninn: breiðir drættir, blár að ofan og hlýr bara sólarmegin. Málaður í sneiðum eins og áður, himinhvolfið les eina mynd ---------- */
NY.himinn = m => { m.uniforms = Object.assign({}, UTLIT.U, N); m.fragmentShader = `varying vec2 u;uniform vec3 top,mid,low,cloud,cloudDark,sunDir,sunCol,fogC;uniform float T,night;${TEX}
 void main(){float hh=u.y*u.y,az=(u.x-.5)*6.28318;vec3 n=vec3(sin(az)*sqrt(1.-hh*hh),hh,-cos(az)*sqrt(1.-hh*hh));float h=max(n.y,0.),s=max(dot(n,sunDir),0.),hl=.5+.5*dot(normalize(n.xz+1e-4),normalize(sunDir.xz+1e-4));float dg=1.-smoothstep(.15,.6,night);
 float pn=texture2D(mal,vec2(u.x*3.,u.y*2.2)).g-.5;h=max(0.,h+pn*.012*(h+.10));
 vec3 lo=mix(mix(mid,fogC,.55),low,mix(1.,smoothstep(.30,1.,hl),dg));vec3 c=mix(lo,mid,smoothstep(0.,mix(.13,.24,hl),h));c=mix(c,top,smoothstep(.12,.72,h));c+=sunCol*(pow(s,5.)*.16+pow(s,40.)*.26)*mix(.4,1.,dg);
 float A=0.;
 // þunnar blikur í löngum láréttum dráttum
 {vec2 p=n.xz/(h+.16);p=vec2(dot(p,vec2(.86,.51)),dot(p,vec2(-.51,.86)));p.x-=T*.0035;vec2 w=vec2(texture2D(mal,p*.021).r,texture2D(mal,p*.021+.5).r)-.5;float a=texture2D(mal,p*vec2(.030,.085)+w*.14).r*.62+texture2D(mal,p*vec2(.11,.23)+w*.30).r*.24+texture2D(mal,p*vec2(.085,.20)+w*.2).g*.14;
  float a2=texture2D(mal,(p-sunDir.xz*.35)*vec2(.030,.085)+w*.14).r;float k=smoothstep(.46,.66,a)*smoothstep(.035,.20,h);vec3 cc=mix(cloudDark,cloud,smoothstep(.16,-.14,a2-a+.10)*.75+.25);cc=mix(cc,mid,.22);k*=mix(.45,.72,dg);c=mix(c,cc,k);A=max(A,k);}
 // bólstrar sem rísa upp af hafsbrún, hálfir í mistri
 for(int L=0;L<2;L++){float f=float(L);vec2 p=vec2(u.x*(4.+f*2.)+f*.37-T*(.00045+.0002*f),0.);float env=texture2D(mal,vec2(u.x*(2.+f)-T*.0003,f*.31+.17)).r;float by=.018+f*.030;float hi=max(0.,env-.42)*(.40-.10*f);float e=(h-by);vec2 q=vec2(p.x*2.,h*(5.2+f));vec4 t1=texture2D(mal,q),t2=texture2D(mal,q*3.+.3);float bu=t1.r*.64+t2.r*.24+t2.a*.12;float t0=hi-e+(bu-.5)*.20*smoothstep(0.,.07,hi)*smoothstep(-.02,.06,e);
  float k=smoothstep(0.,.016,t0)*smoothstep(-.012,.030,e);if(k>0.){float sd=clamp(sin(atan(sunDir.x,-sunDir.z)-az)*3.,-1.,1.);vec4 t3=texture2D(mal,q+vec2(sd*.045,.040));float li=smoothstep(-.20,.16,bu-(t3.r*.64+t2.r*.24+.06))*.62+smoothstep(.10,.0,t0)*.38;li=mix(li,floor(li*4.+.5)/4.,.40);vec3 cc=mix(mix(cloudDark,mid,.30),cloud,li);cc=mix(cc,lo,mix(.46,.24,f)*smoothstep(.20,.02,h)+.10);k*=mix(.35,.94,dg);c=mix(c,cc,k);A=max(A,k);}}
 // ljósgeislar sem brjótast út frá sólinni
 {vec2 sa=vec2(atan(sunDir.x,-sunDir.z),sunDir.y);vec2 q=vec2((az-sa.x)*sqrt(1.-h*h),h-sa.y);q.x-=6.28318*floor(q.x/6.28318+.5);float an=atan(q.x,-q.y),d=length(q);float g=smoothstep(.45,.72,texture2D(mal,vec2(an*.16+T*.0006,.3)).r);c+=sunCol*g*smoothstep(1.1,.15,d)*smoothstep(.02,.2,d)*.10*dg;}
 // mistur við sjóndeildarhring
 c=mix(c,mix(lo,cloud,.30),smoothstep(.085,-.01,h+(texture2D(mal,vec2(u.x*4.-T*.0004,.7)).r-.5)*.05)*.60*mix(.4,1.,dg));
 {float mx=max(c.r,max(c.g,c.b));c*=mx>.82?(.82+.18*(1.-exp(-(mx-.82)/.18)))/mx:1.;}
 gl_FragColor=vec4(c,A);}`; m.needsUpdate = true; };

/* ---------- Sjórinn: sama forrit í öllum tækjum, fimm uppflettingar ---------- */
NY.sjor = () => new THREE.ShaderMaterial({ uniforms: Object.assign(UTLIT.U, N), vertexShader: 'varying vec3 w;uniform float fjv;float flodl(vec2 p){return fjv*1.25*smoothstep(215.,125.,length(p-vec2(0.,1535.)));}void main(){vec4 p=modelMatrix*vec4(position,1.);p.y-=flodl(p.xz);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform vec3 seaDeep,seaShal,foam,sunDir,sunCol,low,mid,top,fogC;uniform float T,glint,night,fjv,kyrrt;uniform sampler2D hmap,ald;${TEX}
 float flodl(vec2 p){return fjv*1.25*smoothstep(215.,125.,length(p-vec2(0.,1535.)));}
 void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;vec2 q=vec2(dot(w.xz,vec2(.86,.51)),dot(w.xz,vec2(-.51,.86)));
 vec4 a1=texture2D(ald,q*vec2(.0125,.0085)+vec2(-T*.011,T*.002)),a2=texture2D(ald,q*.047+vec2(-T*.019,-T*.009)),st=texture2D(mal,w.xz*vec2(.0040,.0130)+vec2(T*.0011,(a1.b-.5)*.05)),sm=texture2D(mal,w.xz*.00115+vec2(-T*.0007,0.));
 float fl=1./(1.+d*.0016);vec2 nn=((a1.rg-.5)*1.05+(a2.rg-.5)*.65)*fl;nn=vec2(.86*nn.x-.51*nn.y,.51*nn.x+.86*nn.y);vec3 n=normalize(vec3(nn.x,1.,nn.y));float al=a1.b*.62+a2.b*.38;
 vec2 uv=(w.xz-vec2(-1240.,-660.))/2800.;float y=uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.?-7.:texture2D(hmap,uv).r*9.-7.+flodl(w.xz);float sh=smoothstep(-6.6,-.3,y);
 // dýptin: djúpblár út á hafi, túrkís við land og dökkur botn sem skín í gegn
 vec3 c=mix(seaDeep*.86,mix(seaDeep,seaShal,.42),smoothstep(.34,.70,al*.55+sm.r*.45));c=mix(c,seaShal,sh*.84);c*=mix(1.,.72+.50*st.a,sh*.55);c=mix(c,c*1.20+vec3(.015,.035,.035),smoothstep(.52,.74,st.g+(al-.5)*.5)*.30);
 float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);float ry=max(r.y,0.);float hl=.5+.5*dot(normalize(r.xz+1e-4),normalize(sunDir.xz+1e-4));vec3 sk=mix(mix(mix(mid,fogC,.5),low,hl*hl),top,smoothstep(.02,.55,ry));c=mix(c,sk,clamp(fr*.78,0.,.60));
 float g=max(dot(r,sunDir),0.);c+=sunCol*(pow(g,14.)*.13+smoothstep(.56,.70,st.g*.5+al*.5)*pow(g,9.)*.34*(1.-kyrrt*.7))*glint*(1.-night*.6);
 // hvítfyssi í stuttum pensildráttum og löður sem sækir að landi
 float hv=smoothstep(.74,.86,a1.b*.66+st.g*.30)*smoothstep(.40,.60,sm.r+.1)*(1.-sh)*(1.-smoothstep(700.,2600.,d))*(1.-kyrrt);float f=hv*.72;
 if(sh>.25){float li=fract(sh*6.5+(sm.g-.5)*1.5+(st.r-.5)*.9-T*.36);float ne=st.g*.55+a2.b*.45;f=max(f,smoothstep(.55,.95,li)*smoothstep(1.,.97,li)*smoothstep(.28,.60,sh)*smoothstep(.34,.56,ne+.16*sh)*.9);float sl=smoothstep(.86,.985,sh+.035*sin(T*.9+sm.r*20.)+(ne-.5)*.16);c=mix(c,mix(seaShal,vec3(.80,.90,.86)*mix(1.,.45,night),.5),sl*.5);f=max(f,sl*(.30+.65*smoothstep(.44,.60,ne)));}
 c=mix(c,foam*mix(.96,.55,night),clamp(f,0.,.94));gl_FragColor=vec4(c,1.);}` });

/* ---------- Lokamyndin í einni umferð: loftið, mistur í lægðum, skýjaskuggar, ljósrönd á brúnum og litir ---------- */
NY.loka = (mk, V3, G) => mk(`varying vec2 u;uniform sampler2D t,b,dep;uniform vec2 px;uniform float night,near,far,T,uti,berg,taer;uniform vec3 hus[4];uniform mat4 ivp;uniform vec3 cp,fogC,sunDir,sunCol,low,mid,top,cloud;${TEX}
 float Z(float z){z=z*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
 void main(){vec3 c=texture2D(t,u).rgb;float dz=texture2D(dep,u).r;vec4 wp=ivp*vec4(u*2.-1.,dz*2.-1.,1.);vec3 P=wp.xyz/wp.w,r=P-cp;float D=length(r);r/=D;float sg=max(dot(r,sunDir),0.),hl=.5+.5*dot(normalize(r.xz+1e-5),normalize(sunDir.xz+1e-4));
 if(uti>.5&&dz<.99999){
  float dg=1.-night;
  // ljósrönd þar sem brún ber við eitthvað fjarlægara: teiknar hæðir og kletta skýrt án svartra lína
  {float z=Z(dz),z2=Z(texture2D(dep,u+vec2(px.x*.6,px.y*1.6)*max(1.,px.y>0.?1./(px.y*900.):1.)).r);float rd=smoothstep(.16,.60,(z2-z)/z)*smoothstep(5.,16.,z)*(1.-smoothstep(260.,700.,z));c=mix(c,c*1.28+sunCol*vec3(.16,.15,.12),rd*.62*dg);}
  // skuggar skýjanna líða yfir landið
  {vec2 k=(P.xz-sunDir.xz/max(sunDir.y,.25)*P.y)*.00072-vec2(.86,.51)*T*.0034;float sk=smoothstep(.47,.62,texture2D(mal,k).r);c*=mix(vec3(1.),vec3(.60,.69,.84),sk*.78*dg);}
  float hs=0.;if(D>200.)for(int i=0;i<4;i++){vec3 q=P-hus[i];hs=max(hs,smoothstep(190.,70.,dot(q,q)));}hs=1.-hs*.80*smoothstep(.12,.02,(c.g-max(c.r,c.b))/(c.g+.02));
  float E=D*mix(1.,taer,.55);
  // loftið: grænblátt fyrst, svo blátt og loks fjólublátt; hlýnar bara í átt að sólinni
  float hy=max(0.,cp.y*.35+P.y*.65);float m=1.-exp(-pow(max(0.,E-26.)/520.,.92)*exp(-hy*.0042));
  vec3 n1=mix(mid,fogC,.62)*vec3(.92,.95,1.0),n2=mix(fogC,top,.20),n3=mix(fogC,mix(mid,low,.25),.45);vec3 fc=mix(n1,n2,smoothstep(120.,620.,E));fc=mix(fc,n3,smoothstep(900.,3200.,E));fc=mix(fc,mix(low,sunCol,.35),pow(hl,5.)*.62*smoothstep(-.35,.05,r.y));
  float lu=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(lu),c,.92),m*.8);c=mix(c,fc,m*hs*.78);
  // mistur sem liggur í lægðum, yfir sjónum og utan í klettum
  if(D>90.&&P.y<120.){vec2 q=P.xz*.0019-vec2(.86,.51)*T*.0016;vec4 a4=texture2D(mal,q+vec2(0.,P.y*.0016));float a=a4.r,e,f;
#ifdef LETT
 e=.35+a4.g*.3;
#else
 e=texture2D(mal,q*3.1+vec2(P.y*.006,T*.0012)).r;
#endif
 f=a*.66+e*.34;float fj=smoothstep(90.,360.,D);float lag=smoothstep(26.,2.,P.y+(e-.45)*30.)*smoothstep(.45,.66,f);float bel=exp(-pow((P.y-40.-(a-.5)*70.)/14.,2.))*smoothstep(.48,.66,f)*smoothstep(240.,520.,D);vec3 mc=mix(mix(mid,cloud,.55),sunCol,pow(hl,3.)*.25);mc=mix(mc,vec3(.30,.36,.52),night);c=mix(c,mc,clamp(lag*.62+bel*.66,0.,.80)*fj*hs);}
 }
 #if BJARMI>0
 {vec3 bj=texture2D(b,u).rgb;c+=bj*mix(.20,.70,night);}
 #endif
 if(uti>.5)c+=sunCol*(pow(sg,8.)*.10+pow(sg,2.)*.030)*(1.-night);
 // gouache: mjúk kúrfa, hlý ljós, bláfjólubláir skuggar, aldrei kolsvart og aldrei skrækt
 c=max(c,0.);c=(c*(1.+c*.14))/(1.+c*.22)*1.08;float l=dot(c,vec3(.3,.59,.11));
 if(uti>.5){float dg=1.-night;c+=(vec3(.018,.030,.052)*(1.-smoothstep(0.,.40,l))+vec3(.022,.012,-.012)*smoothstep(.45,.95,l))*dg;float mt=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,1.0+.13*dg*(1.-smoothstep(.25,.60,mt)));c=mix(c,smoothstep(vec3(-.04),vec3(1.04),c),.62*dg);}
 else{c=clamp(c,0.,1.);float li=dot(c,vec3(.3,.59,.11));c=mix(c,1.-pow(1.-c,vec3(1.55)),smoothstep(.06,.26,li));}
 vec2 w=u-.5;c*=1.-dot(w,w)*mix(.14,.7,night);vec2 g=u/px;c*=.987+.026*texture2D(mal,g*.0043).b;
 gl_FragColor=vec4(c,1.);}`, Object.assign({}, N, { t: { value: null }, b: { value: null }, dep: { value: null }, px: { value: new THREE.Vector2() }, night: UTLIT.U.night, T: UTLIT.U.T, uti: { value: 1 }, berg: { value: 0 }, taer: { value: 1 }, hus: { value: UTHUS.stadir }, fogC: UTLIT.U.fogC, sunDir: UTLIT.U.sunDir, sunCol: UTLIT.U.sunCol, low: UTLIT.U.low, mid: UTLIT.U.mid, top: UTLIT.U.top, cloud: UTLIT.U.cloud, ivp: { value: new THREE.Matrix4() }, cp: { value: V3() }, near: { value: .3 }, far: { value: 9000 } }), { BJARMI: UTLIT.minnst > 1 ? 0 : 1 });

/* ---------- Persónur: málaðar eins og landið. Birtan fellur í tveimur mjúkum tónum með pensilbrún á milli, húðin roðnar þar sem ljós mætir skugga,
   skugginn er hlýr en ekki grár, og efnin fá pensilför. Andlit, hlutföll og föt eru óbreytt ---------- */
{ const K = THREE.ShaderChunk, a = 'reflectedLight.directDiffuse += directLight.color*(material.diffuseColor*.55+.16)*rimS*.62+material.diffuseColor*directLight.color*.10;';
  if (!K.lights_toon_pars_fragment.includes(a) || !K.lights_toon_pars_fragment.includes('mald( nl ) * min(')) console.warn('malverk: fann ekki birtuna á persónunum');
  K.lights_toon_pars_fragment = 'float gPens=.5,gHud=0.;\n' + K.lights_toon_pars_fragment.replace(a, 'reflectedLight.directDiffuse += directLight.color*(material.diffuseColor*.55+.07)*rimS*.72;')
    .replace('mald( nl ) * min(', 'malbirta( nl ) * min(').replace('( material.diffuseColor * .20 + .04 )', '( material.diffuseColor * .12 + .015 )').replace('vec3( 1.15 ) ) * .74', 'vec3( 1.3, 1.18, 1.05 ) ) * .78').replace('struct ToonMaterial', `float malbirta(float nl){nl+=(gPens-.5)*.26;return .16+smoothstep(-.34,.30,nl)*.50+smoothstep(.22,.80,nl)*.34;}
struct ToonMaterial`).replace('float rimS =', `{float hud=gHud;float ba=smoothstep(-.42,-.02,nl)*smoothstep(.55,.08,nl);reflectedLight.directDiffuse+=material.diffuseColor*vec3(.045,.006,.0)*ba*hud+material.diffuseColor*vec3(.100,.082,.066)*(1.-smoothstep(-.3,.4,nl))*(.5+.5*hud);}
 float rimS =`);
  const L = THREE.ShaderLib.toon; L.uniforms.mal = { value: { isColor: true, clone: () => N.mal.value } }; /* sama mynd í öllum efnum, ekki afrit */
  L.vertexShader = 'varying vec3 vPq;\n' + L.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPq=position;');
  L.fragmentShader = 'varying vec3 vPq;uniform sampler2D mal;\n' + L.fragmentShader.replace('#include <normal_fragment_begin>', `{vec3 q=vPq,d=diffuseColor.rgb;gHud=smoothstep(.10,.22,d.r-d.b)*smoothstep(.40,.58,d.r)*smoothstep(.0,.05,d.g-d.b)*smoothstep(.25,.17,d.g-d.b)*smoothstep(.02,.08,d.r-d.g);vec4 m1=texture2D(mal,vec2(q.y*.42+.2*q.x,(q.x+q.z*.9)*.62)+.3),m2=texture2D(mal,vec2(q.y*.9,(q.x-q.z*.9)*1.3));gPens=mix(m1.g*.60+m2.r*.40,.5,gHud*.9);float lu=dot(d,vec3(.3,.59,.11));d=mix(vec3(lu)*vec3(1.05,1.,.93),d,.90);diffuseColor.rgb=d*(.97+(gPens-.5)*.20);}
#include <normal_fragment_begin>`).replace('#include <output_fragment>', '{ float hb = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ); if ( hb > .74 ) outgoingLight *= ( .74 + .22 * ( 1. - exp( ( .74 - hb ) / .40 ) ) ) / hb; }\n\t#include <output_fragment>'); }

/* ---------- Húsin: litirnir jarðbundnari, sterku litirnir fá að skína á stöku húsi ---------- */
const husin = scene => scene.traverse(o => { const m = o.material; if (!m || !m.customProgramCacheKey || m.userData.malad) return; const k = m.customProgramCacheKey(); if (!/^(roof|wall)mykt/.test(k)) return; m.userData.malad = 1; const f = m.onBeforeCompile, thak = k[0] === 'r'; m.onBeforeCompile = (s, r) => { f.call(m, s, r); Object.assign(s.uniforms, N); s.fragmentShader = 'uniform sampler2D mal;\n' + s.fragmentShader.replace('#include <alphamap_fragment>', `{vec2 tq=${thak ? 'vW.xz' : 'vec2(vW.x+vW.z,vW.y)'};vec4 m1=texture2D(mal,tq*.045+vHs.z*3.),m2=texture2D(mal,tq.yx*.13);float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));float hl=step(.86,fract(vHs.z*7.3));vec3 c=mix(vec3(lu)*vec3(1.03,1.,.95),diffuseColor.rgb,mix(${thak ? '.84' : '.86'},.92,hl));c=mix(c,c*vec3(1.06,.98,.90),m1.r);c*=.80+.26*m1.g+.16*m2.g;${thak ? 'c=mix(c,vec3(.43,.30,.22),smoothstep(.62,.80,m1.r*.6+m2.g*.4)*.30);' : 'c*=mix(vec3(.84,.86,.94),vec3(1.),smoothstep(0.,.35,vHs.y));'}diffuseColor.rgb=c;}\n#include <alphamap_fragment>`); }; m.customProgramCacheKey = () => k + 'mal'; m.needsUpdate = true; });

/* ---------- Prufusvæðið: grjót, mold og fræ í lofti á Hánni ---------- */
const SVAEDI = { x0: -430, x1: -228, z0: -200, z1: -24 }; NY.SVAEDI = SVAEDI;
const LEID = [[-356, -138], [-386, -47], [-338, -172], [-391, -136], [-380, -112], [-350, -104], [-310, -104], [-272, -106], [-254, -118], [-243, -136]];
const aLeid = (x, z) => { let m = 1e9; for (let i = 0; i < LEID.length - 1; i++) { const [a, b] = LEID[i], [c, d] = LEID[i + 1], u = c - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); m = min(m, hypot(x - a - u * t, z - b - v * t)); } return m; };
const steinn = (s, d) => { const g = new THREE.IcosahedronGeometry(1, d).toNonIndexed(), p = g.attributes.position, F = []; for (let i = 0; i < 15; i++) { const a = hsh(s, i) * 6.283, y = hsh(s + 3, i) * 1.6 - .6, r = Math.sqrt(max(0, 1 - y * y)); F.push([V(cos(a) * r, y, sin(a) * r), (.58 + .26 * hsh(s + 7, i))]); } const v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (let n = 0; n < 2; n++) for (const [f, k] of F) { const e = v.dot(f) - k; if (e > 0) v.addScaledVector(f, -e * .96); } { const u = 1 + .16 * (W.vnoise(v.x * 2.1 + s, v.z * 2.1 + v.y * 1.7) - .5) + .10 * (W.vnoise(v.x * 5 + s, v.z * 5 + v.y * 4) - .5); v.multiplyScalar(u); } p.setXYZ(i, v.x * 1.15, v.y * .84, v.z); }
  /* mjúkir normalar innan flatar, hvassir á brún */ const n = p.count, Nf = [], M = new Map(), a = V(), b = V(), c = V(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 400)).join(); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); Nf.push(b.sub(a).cross(c.sub(a)).clone()); } for (let i = 0; i < n; i++) { const k = key(i); M.has(k) ? M.get(k).push(floor(i / 3)) : M.set(k, [floor(i / 3)]); } const O = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = Nf[floor(i / 3)], q = V(); for (const j of M.get(key(i))) if (Nf[j].dot(f) > .62 * f.length() * Nf[j].length()) q.add(Nf[j]); q.normalize().toArray(O, i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(O, 3)); return g; };
const steinEfni = () => { const m = new THREE.MeshLambertMaterial(); m.onBeforeCompile = s => { Object.assign(s.uniforms, N); s.vertexShader = 'varying vec3 vQ,vM;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=(instanceMatrix*vec4(position,1.)).xyz;vM=normalize(mat3(instanceMatrix)*normal);vH=position.y;'); s.fragmentShader = 'varying vec3 vQ,vM;varying float vH;\n' + FT + TEX + GRAS('TB') + s.fragmentShader.replace('#include <color_fragment>', `
 {vec2 q=abs(vM.y)>.6?vQ.xz:vec2(abs(vM.x)>abs(vM.z)?vQ.z:vQ.x,vQ.y);vec4 a=texture2D(mal,q*.13+.2),b=texture2D(mal,q*.43);float tn=a.a*.45+b.a*.25+b.g*.22+(vM.y-.3)*.16+.02;vec3 c=mix(vec3(.255,.245,.275),vec3(.455,.440,.435),smoothstep(.24,.38,tn));c=mix(c,vec3(.640,.615,.565),smoothstep(.46,.58,tn));c=mix(c,vec3(.735,.710,.640),smoothstep(.70,.82,tn)*.85);c=mix(c,vec3(.640,.560,.300),smoothstep(.70,.80,a.r*.5+b.r*.5)*.45);
 float g,d;vec3 gr=graslitur(vQ.xz,g,d);c=mix(c,gr*(.85+.4*b.g),smoothstep(.80,.98,vM.y+(a.g-.5)*.8)*.62);c=mix(c,gr*.62,smoothstep(.16,-.18,vH+(b.g-.5)*.25)*.85);c*=.86+.28*smoothstep(-.3,.6,vH);diffuseColor.rgb=c;}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.13,.15,.20);'); }; m.customProgramCacheKey = () => 'malsteinn'; return m; };
let AGNIR, FUGLAR; const B = { st: [], n: 0 };
/* Blómin: ávöl krónublöð með litaskiptum, lúpínan þétt og mjókkar upp. Símar halda einfaldari gerðinni */
const blomin = scene => { if (SIMI) return; const [lup, bal] = scene.children.filter(o => o.isInstancedMesh && o.instanceMatrix.count === 900); if (!bal) return;
  const gera = f => { const P = [], K = []; const t = (L, ...H) => { for (let i = 0; i < L.length; i++) { const c = C(H[i % H.length]); P.push(...L[i]); K.push(c.r, c.g, c.b); } }; f(t); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); return g; };
  // krónublað: mjótt við rót, breiðast utan við miðju og ávalur broddur
  const blad = (t, c0, c1, x, y, z, a, l, w, u, tip = .8) => { const c = cos(a), s = sin(a), p = (r, k, h) => [x + c * l * r - s * w * k, y + u * h, z + s * l * r + c * w * k], A = p(0, 0, 0), B = p(.62, 1, .8), D = p(.62, -1, .8), E = p(.95, .55 * tip, 1), F = p(.95, -.55 * tip, 1); t([A, B, D], c0, c1, c1); t([B, E, D, D, E, F], c1); };
  lup.geometry = gera(t => { t([[-.011, 0, 0], [.011, 0, 0], [0, .68, 0]], '#54803f', '#54803f', '#6d9a50'); const N = 12, lo = C('#4a3c9e'), hi = C('#a99bea'), q = C(); for (let i = 0; i < N; i++) { const f = i / (N - 1), y = .22 + f * .44, r = (.074 * (1 - f * f * .80)) * (i ? 1 : .8), m = i > 8 ? 4 : 6; q.copy(lo).lerp(hi, f * .85 + .05); const c1 = '#' + q.getHexString(), c0 = '#' + q.clone().multiplyScalar(.72).getHexString(), ljos = '#' + q.clone().lerp(C('#e6dcf6'), .55).getHexString(); for (let j = 0; j < m; j++) { const a = j * 6.283 / m + i * 1.15; blad(t, c0, (i * 3 + j) % 4 ? c1 : ljos, 0, y, 0, a, r, r * .30 + .004, .018 + .022 * f); } }
    for (let k = 0; k < 2; k++) { const y = .05 + k * .07, x = k ? .05 : -.04, z = k ? -.03 : .03; for (let j = 0; j < 7; j++) blad(t, '#4f7f3c', j % 2 ? '#7fab58' : '#6a9a4a', x, y, z, j * .9 + k, .15 - k * .03, .021, .045, .5); } });
  bal.geometry = gera(t => { for (const [x, z, h, hl] of [[0, 0, .30, .0], [.16, .08, .22, .5], [-.09, .15, .26, 1.2]]) { const sx = cos(hl * 3) * .03, sz = sin(hl * 3) * .03; t([[x - .005, 0, z], [x + .005, 0, z], [x + sx, h, z + sz]], '#5b8a42'); for (let j = 0; j < 11; j++) blad(t, '#e3dfcf', j % 3 ? '#fdfaf0' : '#f1ede2', x + sx, h, z + sz, j * .5712 + hl, .050 + .005 * (j % 2), .0105, .004 + .006 * (j % 2)); const n = 7; for (let j = 0; j < n; j++) { const a = j * 6.283 / n, b = (j + 1) * 6.283 / n, r = .0165; t([[x + sx + cos(a) * r, h + .006, z + sz + sin(a) * r], [x + sx + cos(b) * r, h + .006, z + sz + sin(b) * r], [x + sx, h + .016, z + sz]], '#d8941f', '#d8941f', '#f7c943'); } } }); };
NY.smida = scene => { husin(scene); blomin(scene); setTimeout(() => husin(scene), 3000);
  const e = steinEfni(), L = [[], [], []], rokk = (x, z) => W.vnoise(x / 17 + 9, z / 17 + 4), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), eu = new THREE.Euler();
  const { x0, x1, z0, z1 } = SVAEDI; for (let i = 0; i < 7000; i++) { const x = x0 + hsh(i, 1) * (x1 - x0), z = z0 + hsh(i, 2) * (z1 - z0), y = W.terrain(x, z); if (y < 9) continue; const d = aLeid(x, z), hop = rokk(x, z), halli = hypot(W.terrain(x + 2, z) - W.terrain(x - 2, z), W.terrain(x, z + 2) - W.terrain(x, z - 2)) / 4; if (W.akvegur(x, z, 1.5) || STIL.malbik && STIL.malbik(x, z)) continue;
    if (hsh(i, 3) > .06 + .75 * ss(.52, .74, hop) + .25 * ss(.45, .9, halli)) continue; const h = hsh(i, 4); let s = .05 + .11 * h; if (hop > .60 && hsh(i, 5) > .80 && d > 3.2) s = .28 + .55 * h * h; if (hop > .64 && hsh(i, 6) > .955 && d > 7) s = .9 + 1.0 * h; if (s < .2 && d < .5) continue; L[s > .5 ? 0 : s > .2 ? 1 : 2].push([x, y, z, s, i]); }
  /* valdir steinar í forgrunni við brúnina: ramma útsýnið inn */ for (const [x, z, s] of [[-398.2, -131.5, 1.25], [-399.8, -133.6, .62], [-396.6, -129.4, .45], [-384.2, -141.8, .80], [-382.9, -143.2, .42], [-366, -113, 1.1], [-364.3, -114.6, .5], [-322, -98, 1.0], [-320.4, -99.6, .55]]) L[s > .5 ? 0 : 1].push([x, W.terrain(x, z), z, s, x * 7.3]);
  L.forEach((l, j) => { const D = (SIMI ? [3, 1, 0] : [5, 2, 1])[j]; for (let v = 0; v < 2; v++) { const k = l.filter((_, i) => i % 2 === v), o = new THREE.InstancedMesh(steinn(j * 5 + v * 11 + 2, D), e, max(1, k.length)); k.forEach(([x, y, z, s, i], n) => { o.setMatrixAt(n, m4.compose(V(x, y + s * .16, z), q.setFromEuler(eu.set((hsh(i, 8) - .5) * .5, hsh(i, 9) * 6.28, (hsh(i, 10) - .5) * .5)), V(s * (.85 + .4 * hsh(i, 11)), s * (.75 + .5 * hsh(i, 12)), s))); }); o.count = k.length; o.castShadow = j < 2; o.receiveShadow = true; o.name = 'malsteinar'; const g = o.geometry; g.boundingSphere = null; o.frustumCulled = false; o.userData.fl = j; scene.add(o); B.st.push(o); B.n += k.length; } });
  /* fræ og flugur í birtunni, fuglar yfir brúninni */
  { const n = 90, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = hsh(i, 5.5); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const U = UTLIT.U; AGNIR = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { T: U.T, mi: { value: V(0, 0, 0) }, sunCol: U.sunCol, night: U.night }, vertexShader: 'uniform float T;uniform vec3 mi;varying float a;void main(){vec3 b=vec3(26.,7.,26.);vec3 q=position*b+vec3(T*(.5+position.y*.6),sin(T*.7+position.x*30.)*.5+T*.05,T*.3+sin(T*.5+position.z*40.)*.6);q=mod(q-mi+b*.5,b)-b*.5+mi;q.y+=1.6;vec4 v=viewMatrix*vec4(q,1.);a=smoothstep(13.,8.,-v.z)*smoothstep(.8,2.5,-v.z)*(.45+.55*sin(T*1.3+position.x*50.));gl_Position=projectionMatrix*v;gl_PointSize=clamp(projectionMatrix[1][1]*16.*(.6+position.z)/-v.z,1.5,7.);}', fragmentShader: 'uniform vec3 sunCol;uniform float night;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.),sunCol,.45),smoothstep(.5,.15,d)*a*.75*(1.-night*.8));}' })); AGNIR.frustumCulled = false; AGNIR.renderOrder = 9; scene.add(AGNIR); }
  { const P0 = [], K = [], W0 = [], t = (c, w, ...q) => { c = C(c); P0.push(...q); W0.push(...w); for (let i = 0; i < 3; i++) K.push(c.r, c.g, c.b); }; for (const s of [-1, 1]) { t('#23252c', [0, 0, .5], 0, 0, .12, 0, 0, -.12, s * .38, .02, .02); t('#2b2e36', [.5, .5, 1], s * .38, .02, .12, s * .38, .02, -.10, s * .82, .02, -.10); t('#23252c', [0, .5, .5], 0, 0, -.12, s * .38, .02, .12, s * .38, .02, -.10); t('#f3efe4', [0, 0, 0], 0, -.10, .30, s * .09, .0, .05, 0, -.04, -.34); t('#1f2128', [0, 0, 0], 0, .07, .28, s * .10, .0, .05, 0, .05, -.36); } t('#f0802c', [0, 0, 0], -.03, .0, .30, .03, .0, .30, 0, -.03, .44);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('w', new THREE.Float32BufferAttribute(W0, 1)); const n = 14, f = new Float32Array(n * 4); for (let i = 0; i < n; i++) f.set([hsh(i, 1), hsh(i, 2), hsh(i, 3), hsh(i, 4)], i * 4); g.setAttribute('f', new THREE.InstancedBufferAttribute(f, 4)); g.instanceCount = n; const U = UTLIT.U;
    FUGLAR = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: 2, vertexColors: true, uniforms: { T: U.T, sunCol: U.sunCol, night: U.night }, vertexShader: 'attribute float w;attribute vec4 f;uniform float T;varying vec3 k;void main(){float t=T*(.16+.05*f.y)+f.x*6.283;float R=26.+f.z*34.;vec3 m=vec3(-372.,70.+f.w*22.+sin(t*1.7)*4.,-92.);vec3 o=m+vec3(cos(t)*R*1.25,0.,sin(t)*R);vec3 fr=normalize(vec3(-sin(t)*1.25,.05*cos(t*1.7),cos(t)));vec3 ri=normalize(cross(vec3(0.,1.,0.),fr));vec3 up=normalize(cross(fr,ri)+ri*-.28);float sl=smoothstep(-.3,.5,sin(T*.55+f.y*20.));float b=sin(T*21.+f.x*40.)*w*.34*sl+w*.07;vec3 p=position;p.y+=b;k=color;vec4 q=vec4(o+(ri*p.x+up*p.y+fr*p.z)*.72,1.);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec3 k;uniform vec3 sunCol;uniform float night;void main(){gl_FragColor=vec4(k*mix(vec3(.95),sunCol,.35)*(1.-night*.6)+.03,1.);}' })); FUGLAR.frustumCulled = false; FUGLAR.name = 'malfuglar'; scene.add(FUGLAR); }
};
/* Smámölin er bara teiknuð þegar maður er á svæðinu */
NY.rammi = (t, cam, h, g) => { const p = cam.position, { x0, x1, z0, z1 } = SVAEDI, d = hypot(max(x0 - p.x, 0, p.x - x1), max(z0 - p.z, 0, p.z - z1)); for (const o of B.st) o.visible = d < [420, 130, g > 1 ? 1 : 24][o.userData.fl] && p.y < 300; AGNIR.visible = g < 3 && p.y < 300; AGNIR.material.uniforms.mi.value.copy(p); AGNIR.geometry.setDrawRange(0, g > 1 ? 35 : 90); FUGLAR.visible = d < 300 && p.y < 300; };
}
