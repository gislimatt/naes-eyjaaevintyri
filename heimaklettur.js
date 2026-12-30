/* Heimaklettur, Miðklettur og Ystiklettur: hamrarnir mótaðir upp á nýtt. Kemur á eftir klettur.js og á undan world.js.
   skerpa: landið sjálft. Mælingin er of mjúk, svo hamrarnir verða brattari, brúnin skýrari og stoðir og skorur koma í bergið. Aldrei nálægt stígnum upp, og grasið og ströndin eru eins og áður.
   smida: það sem sést. Bergið fær fínna net með súlum, lögum, syllum og skútum. Gönguland breytist ekki við það. */
const HEIMAKL = (() => {
const { min, max, abs, floor, hypot, sqrt } = Math, V = 2.5;
const ss = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const stigur = (x, z) => { const S = W.STAIRS; let d = 1e9; for (let i = 0; i < S.length - 1; i++) { const [a, b] = S[i], [c, e] = S[i + 1], u = c - a, v = e - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = min(d, hypot(x - a - u * t, z - b - v * t)); } return d; };
const skerpa = (H, K, vn) => { const w = K.w, n = K.n, c = K.c, A = Float32Array.from(H), B = new Float32Array(H.length);
  const taka = (F, x, z) => { const i = max(0, min(w - 2, floor(x))), j = max(0, min(n - 2, floor(z))), a = max(0, min(1, x - i)), b = max(0, min(1, z - j)), q = j * w + i; return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + w] * (1 - a) + F[q + w + 1] * a) * b; };
  const vaegi = (i, j, s, h) => ss(.95, 1.7, s) * ss(9, 24, h) * ss(8, 17, stigur(K.x + i * c, K.z + j * c)) * ss(2, 7, min(i, j, w - 1 - i, n - 1 - j));
  const halli = (F, q) => [(F[q + 1] - F[q - 1]) / (2 * c * V), (F[q + w] - F[q - w]) / (2 * c * V)];
  for (let l = 0; l < 2; l++) { B.set(A); for (let j = 3; j < n - 3; j++) for (let i = 3; i < w - 3; i++) { const q = j * w + i, h = A[q]; if (h < 9) continue; const [gx, gz] = halli(A, q), s = hypot(gx, gz), k = vaegi(i, j, s, h); if (k <= 0) continue; const x = K.x + i * c, z = K.z + j * c;
    if (!l) { /* stoðir og skorur: hamarinn færist inn og út um allt að 5 einingar */ const r = (abs(vn(x / 17, z / 17)) - .30) * 7 + (abs(vn(x / 9.5 + 9, z / 9.5)) - .30) * 2.2, m = -r * k / c / s; B[q] = taka(A, i + gx * m, j + gz * m); }
    else { /* skýrari brún og rætur */ let lo = 1e9, hi = -1e9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (a * a + b * b < 6) { const v = A[q + b * w + a]; if (v < lo) lo = v; if (v > hi) hi = v; } const t = (h - lo) / (hi - lo + .001); B[q] = h + (lo + (hi - lo) * ss(.16, .84, t) - h) * k * .8; } } A.set(B); }
  /* stakir oddar á brúninni jafnaðir út */ for (let j = 3; j < n - 3; j++) for (let i = 3; i < w - 3; i++) { const q = j * w + i; if (A[q] === H[q]) continue; const m = [A[q - 1], A[q + 1], A[q - w], A[q + w]].sort((a, b) => a - b); B[q] = max(m[0] + (m[1] - m[0]) * .5, min(m[2] + (m[3] - m[2]) * .35, A[q])); } A.set(B);
  H.set(A); };

/* ---------- Bergið sem sést ---------- */
let F3 = null; // punktur: x, y, z -> [út, hola]
const hamar = (x, y, z) => { const vn = W.vnoise, sv = vn(x / 23 + 5, z / 23) * 5, s1 = abs(vn(x / 5.2 + y * .012, z / 5.2 - y * .008)), s2 = abs(vn(x / 2.3 + 8, z / 2.3 + y * .02));
  const p = (y + sv + vn(x / 9, z / 9) * 1.6) / 6.2, f = p - floor(p), lm = .35 + .65 * ss(-.35, .45, vn(x / 13 + floor(p) * 3.1, z / 13)); // berglögin standa misjafnlega langt út
  const by = 9 + 7 * vn(x / 31 + 2, z / 31), sk = ss(.18, .55, vn(x / 8.5 + 40, z / 8.5)) * ss(1, .25, abs(y - by) / 6.5); // skútar neðarlega
  const d = (sqrt(s1) - .52) * 2.5 + (sqrt(s2) - .52) * .85 + (.42 - ss(.05, .85, f)) * 1.5 * lm - sk * 2.6; return [d, max(-1, min(1, d / 1.7))]; };
const smida = (scene, L) => { const t0 = performance.now(), vn = W.vnoise, K = KLETTUR, x0 = K.x, z0 = K.z, x1 = K.x + (K.w - 1) * K.c, z1 = K.z + (K.n - 1) * K.c, inni = (x, z) => x > x0 - .1 && x < x1 + .1 && z > z0 - .1 && z < z1 + .1, minni = new Map(); let tri = 0, adur = 0;
  const lind = (x, z) => { const k = Math.round(x * 64) * 131072 + Math.round(z * 64); let q = minni.get(k); if (q) return q; const e = 2.5, tr = KLETTSH.land, gx = (tr(x + e, z) - tr(x - e, z)) / (2 * e), gz = (tr(x, z + e) - tr(x, z - e)) / (2 * e), s = hypot(gx, gz) || 1e-6; minni.set(k, q = [s, -gx / s, -gz / s, stigur(x, z)]); return q; };
  scene.traverse(o => { if (!o.isMesh || !o.userData.land || o.geometry.index) return; const g = o.geometry; g.computeBoundingBox(); const bb = g.boundingBox; if (bb.max.x <= x0 || bb.min.x >= x1 || bb.max.z <= z0 || bb.min.z >= z1) return;
    const p = g.attributes.position.array, k = g.attributes.color.array, n = g.attributes.normal.array; adur += p.length / 9;
    /* Punktar sem deila stað eru einn og sami punkturinn, og brún er alltaf klofin eins báðum megin: þá opnast aldrei gat */
    const P = [], C = [], N = [], ID = new Map(), nota = (x, y, z, c, a) => { const l = Math.round(x * 128) + '_' + Math.round(z * 128) + '_' + Math.round(y * 32); let i = ID.get(l); if (i === undefined) { ID.set(l, i = P.length / 3); P.push(x, y, z); C.push(c[0], c[1], c[2]); N.push(a[0], a[1], a[2]); } return i; };
    let T = []; for (let i = 0; i < p.length; i += 3) T.push(nota(p[i], p[i + 1], p[i + 2], [k[i], k[i + 1], k[i + 2]], [n[i], n[i + 1], n[i + 2]]));
    const midja = new Map(), kljufa = (a, b) => { if (a > b) { const t = a; a = b; b = t; } const l = a * 2097152 + b; let m = midja.get(l); if (m !== undefined) return m; const x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2], u = P[b * 3], v = P[b * 3 + 1], w = P[b * 3 + 2]; m = -1;
      if (max(y, v) > 3 && inni(x, z) && inni(u, w)) { const d = hypot(x - u, y - v, z - w); if (d > (KLETTSH.fin(x, y, z) && KLETTSH.fin(u, v, w) ? KLETTSH.L : L) && min(lind(x, z)[0], lind(u, w)[0]) > 1.05 || d > 5.5) m = nota((x + u) / 2, (y + v) / 2, (z + w) / 2, [0, 1, 2].map(q => (C[a * 3 + q] + C[b * 3 + q]) / 2), [0, 1, 2].map(q => (N[a * 3 + q] + N[b * 3 + q]) / 2)); } midja.set(l, m); return m; };
    for (let l = 0; l < 7; l++) { const S = []; let br = 0; for (let i = 0; i < T.length; i += 3) { let a = T[i], b = T[i + 1], c = T[i + 2], ab = kljufa(a, b), bc = kljufa(b, c), ca = kljufa(c, a); const fj = (ab >= 0) + (bc >= 0) + (ca >= 0); if (!fj) { S.push(a, b, c); continue; } br = 1;
        if (fj === 3) { S.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); continue; }
        while (fj === 1 ? ab < 0 : ab < 0 || bc < 0) { [a, b, c, ab, bc, ca] = [b, c, a, bc, ca, ab]; }
        if (fj === 1) S.push(a, ab, c, ab, b, c); else S.push(a, ab, c, ab, bc, c, ab, b, bc); } T = S; if (!br) break; }
    const m = P.length / 3, HK = new Float32Array(m * 2), Q = Float32Array.from(P), vg = new Float32Array(m);
    for (let i = 0; i < m; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (!inni(x, z)) continue; HK[i * 2 + 1] = ss(0, 6, min(x - x0, x1 - x, z - z0, z1 - z)); const q = lind(x, z), w = ss(.95, 1.7, q[0]) * ss(...(KLETTSH.fin(x, y, z) ? [0, 3] : [3.2, 7]), y) * ss(5, 11, q[3]) * HK[i * 2 + 1]; if (w <= 0) continue; const [d, h] = KLETTSH.hamar(x, y, z, hamar(x, y, z)); vg[i] = w; Q[i * 3] += q[1] * d * w; Q[i * 3 + 2] += q[2] * d * w; Q[i * 3 + 1] += vn(x / 3 + y * .2, z / 3) * .35 * w; HK[i * 2] = h * w; }
    const M = new Float32Array(m * 3); for (let i = 0; i < T.length; i += 3) { const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3, ux = Q[b] - Q[a], uy = Q[b + 1] - Q[a + 1], uz = Q[b + 2] - Q[a + 2], vx = Q[c] - Q[a], vy = Q[c + 1] - Q[a + 1], vz = Q[c + 2] - Q[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const e of [a, b, c]) { M[e] += nx; M[e + 1] += ny; M[e + 2] += nz; } }
    for (let i = 0; i < m; i++) { const l = hypot(M[i * 3], M[i * 3 + 1], M[i * 3 + 2]) || 1, w = ss(0, .35, vg[i]); let x = N[i * 3] * (1 - w) + M[i * 3] / l * w, y = N[i * 3 + 1] * (1 - w) + M[i * 3 + 1] / l * w, z = N[i * 3 + 2] * (1 - w) + M[i * 3 + 2] / l * w; const r = hypot(x, y, z) || 1; M[i * 3] = x / r; M[i * 3 + 1] = y / r; M[i * 3 + 2] = z / r; }
    const S = KLETTSH.skera(Q, M, C, HK, T) || { Q, N: M, C, HK, T }; T = S.T;
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(S.Q, 3)); G.setAttribute('normal', new THREE.BufferAttribute(S.N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(S.C, 3)); G.setAttribute('hk', new THREE.BufferAttribute(S.HK, 2)); G.setIndex(S.Q.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(T, 1) : new THREE.Uint16BufferAttribute(T, 1)); o.geometry = G; g.dispose(); tri += T.length / 3; });
  return { adur, tri, ms: Math.round(performance.now() - t0) }; };

/* ---------- Litirnir: sett inn í jörðina í utlit.js. vHk.x er hola (mínus) eða bunga (plús), vHk.y er 1 á klettunum þremur ---------- */
const LITIR = `
 if(vHk.y>.01&&vW.y>1.8){float hb=vHk.x,K1=vn(vW.xz*.055+11.),K2=vn(vec2(hx*.10+3.,vW.y*.055)),K3=vn(vec2(hx*.34,vW.y*.10+7.)),wk=smoothstep(.38,.62,w.x/(w.x+w.y)),K4=mix(vn(vec2(vW.x*1.15+2.,vW.y*.62)),vn(vec2(vW.z*1.15+38.,vW.y*.62)),wk),K5=nk>.01?mix(.5,mix(vn(vec2(vW.x*3.1,vW.y*2.1)),vn(vec2(vW.z*3.1+9.,vW.y*2.1)),wk),nk):.5;
  float lg=vW.y+hx*.05+K2*5.,l1=vn(vec2(hx*.035,lg*.42)),l2=vn(vec2(hx*.09+9.,lg*1.35));
  float tn=.56+hb*.26+(l1-.5)*.34+(l2-.5)*.13+(K3-.5)*.30+(K2-.5)*.30+(K4-.5)*.10*mk+(K5-.5)*.14;
  // nálægt: mjúkar flögur, þunn lög og korn, svo bergið sé ekki slétt þegar staðið er við það
  float n3=1.-smoothstep(45.,150.,dn),n4=1.-smoothstep(12.,50.,dn),ko=.5;if(n3>.01&&up<.93){vec2 pa=vec2(vW.x,vW.y)+vn(vW.zy*.35)*1.6,pb=vec2(vW.z+31.7,vW.y)+vn(vW.xy*.35)*1.6;
   #define BG(q) mix(vn(pa*q),vn(pb*q),wk)
   float a1=BG(vec2(.55,.24)),a2=BG(vec2(.22,1.35));tn+=((a1-.5)*.22+(a2-.5)*.11)*n3;if(n4>.01){ko=BG(vec2(2.1,1.5));float k2=BG(vec2(5.3,4.1));tn+=((ko-.5)*.22+(k2-.5)*.12)*n4;hkT=(a1*.9+a2*.34)*n3+(ko*.26+k2*.07)*n4;}else hkT=(a1*.9+a2*.34)*n3;}
  // hlýtt móberg: dökkbrúnt í skorum, gullbrúnt á bungum, ljóst efst á nefjunum
  vec3 hr=mix(vec3(.265,.215,.225),vec3(.455,.370,.315),smoothstep(.10,.50,tn));hr=mix(hr,vec3(.645,.540,.420),smoothstep(.38,.76,tn));hr=mix(hr,vec3(.790,.710,.575),smoothstep(.62,1.02,tn)*.80);
  hr=mix(hr,hr*vec3(.80,.86,1.14),smoothstep(.52,.20,K1)*.60);hr*=vec3(1.10,1.06,1.02);hr=mix(hr,hr*vec3(1.13,.95,.76),smoothstep(.48,.82,K2)*.65);
  hr=mix(hr,vec3(.560,.500,.220),smoothstep(.64,.86,K3*.5+K5*.5)*.30);
  hr*=mix(vec3(1.),vec3(.74,.71,.80),smoothstep(-.20,-1.,hb));
  hr=mix(hr,vec3(.800,.780,.710),smoothstep(.70,.86,vn(vec2(hx*.62+20.,vW.y*.045))*.62+K1*.38)*smoothstep(10.,22.,vW.y)*.45); // fugladrit
  hr*=mix(vec3(.60,.62,.72),vec3(1.),smoothstep(2.,11.,vW.y+K3*4.));
  // gras á syllum og brúnum, dekkra og mosagrænt þar sem það hangir fram af
  float g0=smoothstep(.50,.66,up+(K3-.5)*.26+(K4-.5)*.12+(K5-.5)*.16+(ko-.5)*.22*n4+max(hb,0.)*.05);
  vec3 gk=mix(gr,mix(vec3(.270,.400,.160),vec3(.440,.530,.200),K4*.6+K5*.4),smoothstep(.88,.72,up)*.75*nk);if(g0>.004||up>.86){float th=vW.y*.62+vn(vW.xz*.11)*2.6;float tr=abs(fract(th)-.5)*2.;gk*=1.-.13*smoothstep(.62,.98,tr)*smoothstep(.95,.86,up)*smoothstep(300.,60.,dn);gk=mix(gk,vec3(.620,.600,.240),smoothstep(.46,.80,K1)*.42);gk=mix(gk,vec3(.155,.290,.140),smoothstep(.74,.56,up)*.55);}
  o=mix(o,mix(hr,gk,g0),vHk.y*max(smoothstep(.94,.86,up),0.));o=mix(o,gk,vHk.y*smoothstep(.86,.94,up)*green*.9);}
`;
const LETTIR = `
 if(vHk.y>.01&&vW.y>1.8){float hx=mix(vW.x,vW.z+31.7,step(abs(N.z),abs(N.x))),hb=vHk.x,K3=vn(vec2(hx*.30,vW.y*.10+7.)),l1=vn(vec2(hx*.05,(vW.y+a*8.)*.62)),tn=.5+hb*.34+(l1-.5)*.50+(K3-.5)*.42;if(nk>.01)tn+=((vn(vec2(hx*1.3,vW.y*.8))-.5)*.20+(vn(vec2(hx*3.1,vW.y*2.3))-.5)*.10)*nk;
  vec3 hr=mix(vec3(.265,.215,.225),vec3(.455,.370,.315),smoothstep(.10,.50,tn));hr=mix(hr,vec3(.645,.540,.420),smoothstep(.38,.76,tn));hr=mix(hr,vec3(.790,.710,.575),smoothstep(.62,1.02,tn)*.80);hr=mix(hr,hr*vec3(.80,.86,1.14),smoothstep(.50,.18,a)*.45);hr=mix(hr,hr*vec3(1.13,.97,.80),smoothstep(.35,.75,K3)*.7);hr*=mix(vec3(1.),vec3(.66,.64,.72),smoothstep(-.20,-.95,hb));hr*=mix(vec3(.60,.62,.72),vec3(1.),smoothstep(2.,11.,vW.y+K3*4.));
  o=mix(o,mix(hr,mix(gr,vec3(.155,.290,.140),smoothstep(.74,.56,up)*.5),smoothstep(.50,.66,up+(K3-.5)*.3)),vHk.y*smoothstep(.94,.86,up));}
`;
/* Upphleypt berg: birtan fylgir sprungunum og lögunum */
const BUNGA = `{vec3 vx=dFdx(vViewPosition),vy=dFdy(vViewPosition);float hx1=dFdx(hkT),hy1=dFdy(hkT);if(vHk.y>.01){float hd=length(vViewPosition);vec3 r1=cross(vy,normal),r2=cross(normal,vx);float dt=dot(vx,r1);vec3 gd=sign(dt)*(hx1*r1+hy1*r2);vec3 nb=normalize(abs(dt)*normal+gd*.60);normal=normalize(mix(normal,nb,vHk.y*.75*smoothstep(260.,60.,hd)*smoothstep(.92,.75,vN2.y)));}}`;
return { BUNGA, skerpa, smida, stigur, LITIR, LETTIR };
})();
