/* Eldfell: litirnir í rauða fjallinu, vikursteinar og fyrsti gróðurinn neðst í hlíðunum.
   LITIR er sameiginlegur kafli í báðum litforritum jarðarinnar (utlit.js), svo fjallið er eins í léttri stillingu. Bara skraut, ekkert til að rekast á.
   Kemur á undan utlit.js. strond.js kallar á ELDF.smida þegar landið er tilbúið */
{
const { sin, cos, min, max, floor, PI, hypot, atan2 } = Math, CX = 494, CZ = 354, R = 215;
const ELDF = window.ELDF = { CX, CZ, R };
/* Mjúkar rákir niður hlíðina: hornið frá tindinum er lesið sem stefna á hring, svo engin samskeyti sjást */
ELDF.LITIR = `if(redd>.01&&vW.x>200.&&vW.z>100.&&vW.z<700.){vec2 er=vW.xz-vec2(${CX}.,${CZ}.);float el=length(er);vec2 ed=er/max(el,.01);ed+=vec2(-ed.y,ed.x)*(vn(vW.xz*.030+3.)-.5)*.42;
 float e1=vn(ed*5.+vW.xz*.012+7.),e2=vn(ed*13.+vW.xz*.045+31.),e3=vn(vW.xz*.052+vec2(0.,vW.y*.03)+11.),eh=vW.y+(e1-.5)*20.;
 vec3 ec=mix(vec3(.315,.150,.140),vec3(.560,.270,.180),smoothstep(.22,.76,e1*.55+e3*.45));
 ec=mix(ec,vec3(.700,.420,.235),smoothstep(.52,.80,e2*.5+e3*.5)*.75);
 ec=mix(ec,vec3(.620,.480,.310),smoothstep(56.,74.,eh)*smoothstep(.36,.66,e3*.5+e1*.5)*.60);
 ec=mix(ec,vec3(.215,.165,.185),smoothstep(.50,.26,e2*.55+e1*.45)*.70);
 ec=mix(ec,vec3(.400,.265,.310),smoothstep(.55,.80,vn(vW.xz*.024+60.))*.45);
 float em=smoothstep(54.,32.,eh)*smoothstep(.44,.68,e3*.6+e2*.4);ec=mix(ec,mix(vec3(.385,.405,.200),vec3(.560,.545,.270),e2),em*.72);
 float en=1.-smoothstep(10.,46.,dn);if(en>.01){float g1=vn(mat2(.80,.60,-.60,.80)*vW.xz*2.3+20.),g2=vn(mat2(.45,.89,-.89,.45)*vW.xz*9.7+g1*1.1),g3=vn(vW.xz*.62+vn(vW.zx*.9)*1.2);ec=mix(ec,ec*vec3(.66,.62,.70),smoothstep(.42,.86,g1*.45+g2*.55)*en*.50);ec=mix(ec,ec*vec3(1.32,1.24,1.12)+.02,smoothstep(.60,.18,g1*.35+g2*.65)*en*.36);ec*=1.-.20*en*smoothstep(.45,.72,g3);}
 ld=mix(ld,ec*(.88+.24*fine),redd*.94);}
`;
const h = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
const litur = c => new THREE.Color(c);
const steinn = (s, d) => { const g = new THREE.IcosahedronGeometry(1, d), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = .74 + .42 * h(Math.round(x * 9) + s, Math.round(y * 9) + Math.round(z * 9) * 1.7); a.setXYZ(i, x * k, y * k * .72, z * k); } g.computeVertexNormals(); return g; };
const toppur = () => { const P = [], N = [], K = [], c1 = litur('#6d7a38'), c2 = litur('#a9ab58'), c3 = litur('#8d9648'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .018 * i, l = (.30 - .004 * i) * (.7 + .6 * h(i, 3)), x = cos(a) * r, z = sin(a) * r, w = .030, ex = x + cos(a) * l * .45, ez = z + sin(a) * l * .45, t = i % 3 ? c2 : c3; P.push(x - sin(a) * w, 0, z + cos(a) * w, x + sin(a) * w, 0, z - cos(a) * w, ex, l, ez); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); K.push(c1.r, c1.g, c1.b, c1.r, c1.g, c1.b, t.r, t.g, t.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return g; };
/* autt land: hvorki gras, stígur, vegur né hús */
const autt = (x, z) => !STIL.grasOK(x, z) && !W.akvegur(x, z, 2) && !W.near(x, z).some(s => W.inside(s, x, z, 1.5)) && W.terrain(x, z) > 22 && W.lavaMask(x, z) < .5;
ELDF.smida = scene => { const t0 = performance.now(), st = [[], []], tp = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s3 = new THREE.Vector3();
  const stigar = []; for (const r of W.PATHS) for (let i = 0; i < r.length - 1; i++) { const [a, b] = r[i], [c, d] = r[i + 1]; if (hypot((a + c) / 2 - CX, (b + d) / 2 - CZ) < R + 60) stigar.push([a, b, c - a, d - b, r.w / 2 + .5]); }
  const aStig = (x, z) => stigar.some(([a, b, u, v, w]) => { const t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return hypot(x - a - u * t, z - b - v * t) < w; });
  for (let i = 0; i < 40000; i++) { const x = CX + (h(i, 1) * 2 - 1) * R, z = CZ + (h(i, 2) * 2 - 1) * R; if (hypot(x - CX, z - CZ) > R || (typeof HELLIR !== 'undefined' && HELLIR.HEITT && hypot(x - HELLIR.HEITT.x, z - HELLIR.HEITT.z) < 20)) continue; /* kennileitin í leitinni fá að standa ein */ const hn = atan2(z - CZ, x - CX), rak = .5 + .5 * sin(hn * 11 + sin(hn * 5) * 2), y = W.terrain(x, z), g = h(i, 7);
    const hop = W.vnoise(x / 9 + 4, z / 9), grodur = y < 60 && W.vnoise(x / 15 + 30, z / 15) > .52; if (grodur ? g > .62 : g > (hop > .56 ? .85 : .16) * (.55 + .45 * rak)) continue; if (!autt(x, z) || aStig(x, z)) continue;
    if (grodur) { tp.push([x, y - .03, z, .7 + .9 * h(i, 4), h(i, 5) * 6.28]); continue; } const s = .05 + .40 * Math.pow(h(i, 4), 5); st[s > .15 ? 1 : 0].push([x, y + s * .12, z, s, h(i, 5) * 6.28, h(i, 6)]); }
  const hopur = new THREE.Group(), LIT = ['#5a3230', '#7d4335', '#3f3338', '#94603f', '#6a4a4c'].map(litur), M = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  st.forEach((L, k) => { const o = new THREE.InstancedMesh(steinn(k * 5 + 2, k), M, L.length); L.forEach(([x, y, z, s, a, l], i) => { o.setMatrixAt(i, m4.compose(p.set(x, y, z), q.setFromEuler(e.set((l - .5) * .5, a, (l - .5) * .4)), s3.set(s * (1 + l * .4), s, s))); o.setColorAt(i, LIT[floor(l * 4.99)]); }); o.receiveShadow = true; o.frustumCulled = false; o.name = 'eldfellsgrjot'; hopur.add(o); });
  const T = new THREE.InstancedMesh(toppur(), new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }), tp.length); tp.forEach(([x, y, z, s, a], i) => T.setMatrixAt(i, m4.compose(p.set(x, y, z), q.setFromEuler(e.set(0, a, 0)), s3.setScalar(s)))); T.receiveShadow = true; T.frustumCulled = false; T.name = 'eldfellsgrjot'; hopur.add(T);
  hopur.name = 'eldfell'; scene.add(hopur); ELDF.hopur = hopur; ELDF.ms = Math.round(performance.now() - t0); ELDF.fjoldi = [st[0].length, st[1].length, tp.length];
  const lj = STIL.light; STIL.light = (P, ...a) => { hopur.visible = hypot(P.x - CX, P.z - CZ) < R + 70; return lj(P, ...a); }; };
}
