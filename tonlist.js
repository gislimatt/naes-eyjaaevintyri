/* Tónlistin: frumsamin og leikin beint í vafranum, engar hljóðskrár og hvergi notað suð.
   Ein laglína og einn taktur alls staðar, en hljóðfærin og slátturinn skipta mjúkt eftir því hvar maður er. Hvert svæði er vægi frá 0 til 1:
   baer gítar og klapp, hofn harmonika sem ruggar, klettur trommur og flauta (meira eftir því sem ofar dregur), hraun djúpt og hægt með steinspili, sudur strengir og hófatak, nott spiladós. */
const TONLIST = (() => {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const line = s => { let t = 0; return s.trim().split(/\s+/).map(q => { const [n, l] = q.split(':'), o = { t, l: +l, f: n === '-' ? 0 : hz(n) }; t += +l; return o; }).filter(o => o.f); }; // nóta:lengd í áttundupörtum
  const CH = {}; for (const [k, s] of Object.entries({ D: 'D2 A2 D3 F#3 A3 D4', G: 'G2 D3 G3 B3 D4 G4', A: 'A2 E3 A3 C#4 E4 A4', Bm: 'B2 F#3 B3 D4 F#4 B4', Em: 'E2 B2 E3 G3 B3 E4', F: 'F#2 C#3 F#3 A3 C#4 F#4' })) CH[k] = s.split(' ').map(hz);
  const DAG = 'D G D A Bm G Em A G D Em Bm G A D D'.split(' '), NOTT = 'Bm G D A Bm G Em F G D Em Bm G A Bm Bm'.split(' '), E = 30 / 92;
  const MEL = line(`A4:1 D5:1 E5:1 F#5:3 E5:2  D5:2 B4:4 -:2  A4:1 D5:1 E5:1 F#5:3 A5:2  E5:6 -:2
    F#5:2 D5:1 B4:3 D5:2  B4:2 A4:1 G4:3 B4:2  E5:2 D5:1 B4:3 C#5:2  A4:6 -:2
    B4:2 D5:2 G5:3 F#5:1  F#5:2 E5:1 D5:5  G4:2 B4:2 E5:3 D5:1  C#5:1 D5:1 B4:6
    B4:1 D5:1 G5:2 A5:2 G5:2  F#5:2 E5:4 C#5:2  D5:3 A4:1 F#4:4  D5:6 -:2`);
  /* Sögustundin í byrjun kafla 1: annað lag en aðalstefið, hlýtt og hægt, svo talið njóti sín (ósk Gísla 28.12.) */
  const SDAG = 'G D Em Bm G D A A Em Bm G D Em G A D'.split(' '), SMEL = line(`B4:4 D5:2 B4:2  A4:6 -:2  G4:3 A4:1 B4:4  F#4:6 -:2  B4:4 D5:2 E5:2  F#5:4 D5:4  E5:6 D5:2  E5:6 -:2
    G5:4 F#5:2 E5:2  D5:6 B4:2  B4:3 A4:1 G4:4  A4:6 -:2  G4:2 A4:2 B4:4  D5:4 B4:4  A4:4 C#5:4  D5:6 -:2`);
  /* Svar gítarsins þar sem laglínan hvílir sig */
  const SVAR = { 14: 'D5', 15: 'A4', 30: 'E5', 31: 'C#5', 62: 'C#5', 63: 'E5', 126: 'A4', 127: 'B4' }; for (const k in SVAR) SVAR[k] = hz(SVAR[k]);
  let C = null, out, dry, verb, timer = 0, next = 0, step = 0, buf = new Map(), bida = [], st = { on: true, ride: 0, hljod: 1, vog: { baer: 1 } }; const w = { baer: 0, hofn: 0, klettur: 0, hraun: 0, sudur: 0, nott: 0, ride: 0, hae: 0, saga: 0 };
  const blaut = (g, k) => { const q = C.createGain(); q.gain.value = k; g.connect(q).connect(verb); }, pan = (g, p) => { if (!p || !C.createStereoPanner) { g.connect(dry); return; } const q = C.createStereoPanner(); q.pan.value = p; g.connect(q).connect(dry); };
  const osc = (type, f, t, end, to, det = 0) => { const o = C.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; };
  const slegid = (t, v, a, d, k = .25, p = 0) => { const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0003, t + d); pan(g, p); if (k) blaut(g, k); return g; };
  const haldid = (t, len, v, a, r, k = .4, p = 0) => { const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, Math.max(t + a, t + len), r); pan(g, p); if (k) blaut(g, k); return g; };
  /* Gítarstrengur (Karplus-Strong), sleginn af mjúkri bylgju. Reiknaður einu sinni og geymdur */
  const strengur = (f, bjart) => { const key = f.toFixed(1) + (bjart ? 'b' : ''); if (buf.has(key)) return buf.get(key); const R = 22050, s = bjart ? .62 : .54, n = (f < 150 ? 2.6 : 2) * R | 0, b = C.createBuffer(1, n, R), d = b.getChannelData(0), T = R / f, N = Math.floor(T - (1 - s) - .35), fr = T - (1 - s) - N, L = new Float32Array(N), p = .19;
    for (let i = 0; i < N; i++) { const u = i / N; let v = 0; for (let h = 1; h < 14 && h * f < 9000; h++) v += Math.sin(Math.PI * h * p) * Math.sin(2 * Math.PI * h * u) / h ** (bjart ? 1.25 : 1.65); L[i] = v; }
    let i = 0, sid = 0, ap = 0, apx = 0, m = 0; const tap = .9985 - (f > 500 ? .0035 : f > 250 ? .0015 : 0), c = (1 - fr) / (1 + fr); for (let k = 0; k < n; k++) { const x = L[i], y = (x * s + sid * (1 - s)) * tap; sid = x; ap = c * y + apx - c * ap; apx = y; L[i] = ap; i = (i + 1) % N; d[k] = x; m = Math.max(m, Math.abs(x)); }
    for (let k = 0; k < n; k++) d[k] *= (k < 40 ? k / 40 : 1) * Math.min(1, (n - k) / (R * .3)) / m; buf.set(key, b); return b; };
  const git = (f, t, v, p = 0, bjart = 0, len = 2) => { const s = C.createBufferSource(), g = C.createGain(); s.buffer = strengur(f, bjart); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + len, .09); s.connect(g); pan(g, p); blaut(g, .22); s.start(t); s.stop(t + len + .6); };
  /* Slagverk úr hreinum tónum: klapp, bongó, tromma, tréspil og hófar */
  const klapp = (t, v) => { for (const [d, k, f] of [[0, .8, 760], [.011, 1, 905], [.021, .6, 1130]]) osc('sine', f, t + d, t + d + .07, slegid(t + d, v * k, .0015, .055, .5)).frequency.exponentialRampToValueAtTime(f * .72, t + d + .05); };
  const tromma = (t, v, f = 108, p = 0, d = .28) => osc('sine', f, t, t + d + .03, slegid(t, v, .004, d, .3, p)).frequency.exponentialRampToValueAtTime(f * .55, t + d * .4);
  const tre = (t, v, f, p = 0) => { const g = slegid(t, v, .001, .06, .3, p); osc('sine', f, t, t + .07, g); osc('sine', f * 2.4, t, t + .03, g); };
  const dos = (f, t, v, p = 0) => { const g = slegid(t, v, .003, 2.4, .95, p), h = C.createGain(); osc('sine', f, t, t + 2.5, g); h.gain.setValueAtTime(.26, t); h.gain.exponentialRampToValueAtTime(.001, t + .28); h.connect(g); osc('sine', f * 3, t, t + .3, h); };
  /* Steinspil: dimmur, holur hljómur eins og slegið sé á hraunhellu */
  const steinn = (f, t, v, p = 0) => { const g = slegid(t, v, .003, 1.5, .9, p), h = C.createGain(); osc('sine', f, t, t + 1.6, g); h.gain.setValueAtTime(.30, t); h.gain.exponentialRampToValueAtTime(.001, t + .16); h.connect(g); osc('sine', f * 3.93, t, t + .2, h); };
  const flauta = (f, t, len, v) => { const e = t + len + .5, g = haldid(t, len - .05, v, .06, .07, .55, .15), o = osc('sine', f, t, e, g), h = C.createGain(); h.gain.value = .15; h.connect(g); osc('triangle', f * 2, t, e, h); o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .06); if (len > .6) { const l = C.createOscillator(), d = C.createGain(); l.frequency.value = 5.1; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * .006, t + .55); l.connect(d).connect(o.frequency); l.start(t); l.stop(e); } };
  /* Harmonika: tvær fjaðrir á hvern tón, aðeins misstilltar, og belgurinn andar */
  const nikka = (fs, t, len, v, p = 0) => { const lp = C.createBiquadFilter(), g = haldid(t, len, v, .035, .045, .28, p); lp.type = 'lowpass'; lp.frequency.value = 1750; lp.connect(g); for (const f of fs) { osc('sawtooth', f, t, t + len + .3, lp, -5); osc('square', f, t, t + len + .3, lp, 6); } };
  const strengir = (fs, t, len, v, a = .5, hz1 = 950) => { const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = hz1; lp.connect(haldid(t, len - .25, v, a, .32, .6)); for (const f of fs) for (const d of [-7, 6]) osc('sawtooth', f, t, t + len + 1.3, lp, d); };
  const bassi = (f, t, len, v) => { const g = haldid(t, len, v, .015, .08, .06); osc('triangle', f, t, t + len + .4, g); osc('sine', f > 90 ? f / 2 : f, t, t + len + .4, g); };
  const pudi = (fs, t, len, v) => { const g = haldid(t, len - .2, v, .9, .5, .7); for (const f of fs) for (const d of [-4, 4]) osc('triangle', f, t, t + len + 2, g, d); };
  const jit = (s, k) => ((s * 7919 + k * 104729) % 97) / 97 - .5;
  /* Einn áttundapartur */
  const slag = t => { const s = step & 127, bar = s >> 3, i = s & 7, umf = step >> 7, D = CH[DAG[bar]], N = CH[NOTT[bar]], m = MEL.find(q => q.t === s), L = m ? m.l * E : 0, ut = bar > 7; let g;
    if ((g = w.baer * .85) > .03) { const pick = [0, 3, 4, 2, 5, 3, 4, 2][i], h = t + (jit(step, 1) + .5) * .012; git(D[i === 4 ? 1 : pick], h, g * (i === 0 ? .30 : i === 4 ? .22 : .13 + jit(step, 2) * .03), -.28, 0, i % 4 ? 1 : 1.5);
      if (i === 3 || i === 6) [3, 4, 5].forEach((q, j) => git(D[q], h + j * .012, g * (i === 3 ? .085 : .06), -.28, 0, .22)); // stutt slegið á milli, svo lagið hoppi
      if (m) { git(m.f, t, g * .33, .22, 1, L + .12); if (ut && m.l > 1) { const u = D.map(f => f * (m.f / f > 2 ? 2 : 1)).filter(f => f < m.f * .9 && f > m.f * .6).pop(); if (u) git(u, t + .008, g * .15, .34, 1, L); } } if (SVAR[s] && umf % 2) git(SVAR[s], t, g * .17, .34, 1, .5);
      if (i === 2 || i === 6) klapp(t + .004, g * .055); if (i === 7 && bar % 2) klapp(t + .002, g * .026); if (i === 0 || i === 3 && bar % 2 || i === 5) tromma(t, g * (i ? .12 : .22)); }
    if ((g = w.hofn) > .03) { // ruggar þungt og létt: bassi, tveir stuttir hljómar, þrír og þrír og tveir
      if (i === 0) bassi(D[0], t, E * 1.6, g * .11); if (i === 3) bassi(D[1], t, E * 1.4, g * .085); if (i === 6) bassi(D[0] * 1.5, t, E, g * .08); if ([1, 2, 4, 5, 7].includes(i)) nikka([D[3], D[4], D[5]], t + (i % 3 ? 0 : .01), E * .34, g * (i === 2 || i === 5 ? .024 : .033), -.25);
      if (m) nikka(ut && m.l > 1 ? [m.f, m.f / 2] : [m.f], t, L * .9, g * (ut ? .052 : .066), .18); if (i === 3 || i === 6) tre(t, g * .05, 640, .4); if (i === 0) tromma(t, g * .16, 96); if (bar % 8 === 7 && i === 4) dos(hz('D6'), t, g * .018, .5); }
    if ((g = w.klettur) > .03) { const h = w.hae, a = g * (.55 + .45 * h); // trommurnar þéttast eftir því sem ofar er farið
      if (i === 0) tromma(t, a * .34, 92, -.1, .45); if (i === 3 || i === 6) tromma(t, a * .20, 150, .25, .22); if (h > .3 && (i === 2 || i === 5)) tromma(t, a * .13, 205, -.3, .16); if (h > .6) { tromma(t + E / 2, a * (i % 2 ? .10 : .05), 250, .35, .12); if (i === 7 && bar % 2) for (const k of [0, .33, .66]) tromma(t + E * k, a * .13, 175 + k * 90, .2, .14); }
      if (i === 0) { strengir([D[2], D[4]], t, E * 8, g * .012); bassi(D[0], t, E * 5, g * .10); } if (m) { flauta(m.f, t, L * .95, g * .10); if (h > .5 && ut) strengir([m.f / 2], t, L, g * .016, .08, 1400); } }
    if ((g = w.hraun * .82) > .03) { // hálfur hraði, djúpt og dularfullt
      if (i === 0 && bar % 2 === 0) { pudi([N[1], N[2], N[3]], t, E * 16, g * .026); bassi(N[0] / (N[0] > 100 ? 2 : 1), t, E * 9, g * .09); tromma(t, g * .26, 70, 0, .7); } if (i === 4 && bar % 2) tromma(t, g * .12, 84, .2, .5); if (i === 6 && bar % 4 === 3) tromma(t, g * .09, 105, -.2, .4);
      const q = [[0, 2], [3, 4], [5, 3]].find(q => q[0] === i); if (q && !(bar % 2 && i === 5)) steinn(N[q[1]], t, g * .15, i ? .35 : -.35); if (m && m.l > 2) steinn(m.f, t, g * .22, .05); if (bar % 4 === 1 && i === 7) steinn(N[5] * 1.5, t, g * .08, -.5); }
    if ((g = w.sudur) > .03) { // strengir syngja og hófarnir skokka undir
      if (i === 0) strengir([D[2], D[3], D[4]], t, E * 8, g * .015); if (i === 0 || i === 4) bassi(D[i ? 1 : 0], t, E * 2.4, g * .08); if (m) { strengir([m.f], t, L * .96, g * .046, .06, 2100); if (ut) strengir([m.f / 2], t, L * .96, g * .014, .06, 1300); } else if (i % 2) git(D[3 + i % 3], t, g * .10, -.3, 0, .6);
      if (i % 2 === 0) { const k = i === 0 ? 1 : .75; tre(t, g * .085 * k, 330, -.2); tre(t + E * .62, g * .060 * k, 420, .1); tre(t + E * 1.24, g * .070 * k, 370, .25); } }
    if ((g = w.nott * 1.45) > .03) { if (i === 0) { pudi([N[2], N[3], N[4]], t, E * 8, g * .011); dos(N[2] * 2, t, g * .060, -.3); } if (i === 3) dos(N[4] * 2, t + .01, g * .036, .3); if (i === 6 && bar % 2 === 0) dos(N[3] * 4, t, g * .020, .5); if (m) dos(m.f * 2, t + (jit(step, 3) + .5) * .014, g * .098, .05); }
    if ((g = w.saga) > .03) { const H = CH[SDAG[bar]], q = SMEL.find(q => q.t === s); if (i === 0) { strengir([H[2], H[3]], t, E * 8, g * .012, .9, 800); bassi(H[0], t, E * 6, g * .06); } if (i % 2 === 0) git(H[[1, 3, 4, 3][i >> 1]], t + .01, g * (i ? .10 : .15), -.25, 0, 1.6); if (q) { git(q.f, t, g * .24, .15, 0, q.l * E + .2); if (q.l > 3) dos(q.f, t + .01, g * .035, .3); } }
    if ((g = w.ride) > .1) { if (i % 2 === 0) bassi(D[i === 6 ? 1 : 0], t, E * .8, g * .11); if (i === 0 || i === 4) tromma(t, g * .26); if (i === 2 || i === 6) tromma(t, g * .14, 210, .1, .13); tre(t, g * (i % 2 ? .018 : .030), 1250); } // á ferð
    step++; };
  /* Flugið yfir eyjuna (eyjuflug.js): aðalstefið, hægt og hlýtt. Eigin rás, svo hægt sé að deyfa það út í einu ef sleppt er. FE er lengd áttundaparts */
  const FE = .48, FH = 'D D G D A G A D D D D'.split(' '), FMEL = line(`-:8  A4:1 D5:1 E5:1 F#5:3 E5:2  D5:2 B4:4 -:2  A4:1 D5:1 E5:1 F#5:3 A5:2  E5:6 -:2  B4:1 D5:1 G5:2 A5:2 G5:2  F#5:2 E5:4 C#5:2  D5:3 A4:1 F#4:4  D5:6 -:2`); let F = null;
  const flugslag = (s, t) => { const bar = s >> 3, i = s & 7, H = CH[FH[Math.min(bar, 10)]], m = FMEL.find(q => q.t === s), seinni = bar > 4 && bar < 9, L = m ? m.l * FE : 0;
    if (i === 0 && bar < 10) { strengir(seinni ? [H[2], H[3], H[4]] : [H[2], H[3]], t, FE * 8.4, seinni ? .017 : .013, bar ? .9 : 1.8, seinni ? 1000 : 800); bassi(H[0], t, FE * 7.6, bar ? .055 : .035); }
    if (bar < 11) git(H[[0, 2, 3, 4, 5, 4, 3, 2][i]], t + (jit(s, 1) + .5) * .014, (i ? .085 : .15) * (bar === 10 ? 1 - i * .1 : 1), i % 2 ? -.3 : .1, 0, 1.9);
    if (i === 4 && seinni) bassi(H[1], t, FE * 3, .045);
    if (m) { if (seinni) { strengir([m.f], t, L * .97, .030, .14, 1900); strengir([m.f / 2], t, L * .97, .014, .14, 1200); } flauta(m.f, t, L * .97, seinni ? .060 : .075); git(m.f, t, .15, .2, 0, L + .3); if (m.l > 3) dos(m.f, t + .01, .030, .35); }
    if (bar === 9 && i % 2 === 0) dos(H[[3, 4, 5, 4][i >> 1]] * 2, t, .040 - i * .003, i % 4 ? .3 : -.3); if (bar === 10 && i === 0) { git(H[0], t, .13, 0, 0, 3); dos(H[3] * 2, t, .04); dos(H[4] * 2, t + .05, .025, .3); } };
  /* Allt sem slegið er á meðan fer í rás flugsins */
  const iRas = f => { const d = dry, v = verb; dry = F.d; verb = F.v; try { f(); } finally { dry = d; verb = v; } };
  const flugRas = () => { if (F.C === C) return; F.C = C; F.d = C.createGain(); F.v = C.createGain(); F.d.gain.value = F.v.gain.value = 1.35; F.d.connect(dry); F.v.connect(verb); F.t0 = null; };
  const flugtif = til => { if (!F || F.t0 === null || F.C !== C) return; for (; F.s < F.N; F.s++) { const t = F.t0 + F.s * FE; if (t > til) return; if (t < C.currentTime - .02) continue; iRas(() => flugslag(F.N < 60 && F.s >= F.N - 24 ? F.s - F.N + 80 : F.s, t)); } };
  const flug = { byrja: T => { F = { N: Math.round(T / FE), s: 0, t0: null, C: null }; }, haetta: () => { if (!F) return; if (F.t0 !== null) for (const g of [F.d, F.v]) g.gain.setTargetAtTime(0, C.currentTime + (F.s >= F.N ? 1.2 : 0), F.s >= F.N ? .9 : .18); F = null; },
    nu: nu => { if (!F || !C || C.state !== 'running' || !st.on) return null; flugRas(); if (F.t0 === null) { F.t0 = C.currentTime + .12 - nu; F.s = Math.ceil(nu / FE); } return C.currentTime - F.t0; } };
  const stilla = k => { const v = st.vog, n = v.nott || 0; for (const q in w) { const m = q === 'ride' ? st.ride ? 1 : 0 : q === 'saga' || q === 'nott' || q === 'hae' ? v[q] || 0 : (v[q] || 0) * (1 - n * .92); w[q] += (m - w[q]) * k; } };
  const init = (ctx, dest) => { C = ctx; buf = new Map(); out = C.createGain(); out.gain.value = 0; const cp = C.createDynamicsCompressor(); cp.threshold.value = -15; cp.ratio.value = 2.5; out.connect(cp).connect(dest || C.destination); dry = C.createGain(); dry.connect(out); verb = C.createGain(); const lp = C.createBiquadFilter(), vg = C.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2400; vg.gain.value = .32; verb.connect(lp);
    for (const [d0, p0] of [[.113, -.6], [.171, .6], [.263, 0]]) { const d = C.createDelay(.5), f = C.createGain(); d.delayTime.value = d0; f.gain.value = .43; lp.connect(d); d.connect(f).connect(d); if (C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = p0; d.connect(p).connect(vg); } else d.connect(vg); } vg.connect(out); // bergmál: þrjú endurköst
    bida = []; for (const k of new Set(DAG)) for (const f of CH[k]) bida.push([f, 0]); for (const m of MEL) bida.push([m.f, 1]); stilla(1); next = C.currentTime + .15; };
  const start = (ctx, dest) => { clearInterval(timer); init(ctx, dest); timer = setInterval(() => { if (C.state !== 'running') return; out.gain.setTargetAtTime(st.on ? .85 * st.hljod : 0, C.currentTime, .8); if (bida.length) strengur(...bida.shift()); if (!st.on) { next = C.currentTime + .1; if (F) F.t0 = null; return; } flugtif(C.currentTime + .35); if (next < C.currentTime) next = C.currentTime + .05; while (next < C.currentTime + .35) { stilla(.13); slag(next); next += E; } }, 90); };
  return { start, flug, FE, set: o => Object.assign(st, o), get on() { return st.on; }, get now() { return { step, ...w }; },
    taka: async (sek, plan, R = 32000, flugid = 0) => { const x = new OfflineAudioContext(2, sek * R, R); step = 0; if (plan[0]) Object.assign(st, plan[0][1]); init(x); out.gain.value = .85; if (flugid) { flug.byrja(flugid); flugRas(); F.t0 = .1; flugtif(sek); F = null; return x.startRendering(); } for (let t = .15; t < sek - 2; t += E) { for (const [a, o] of plan) if (t >= a && t < a + E) Object.assign(st, o); stilla(.13); slag(t); } return x.startRendering(); } }; // taka: upptaka fyrir prófanir
})();
