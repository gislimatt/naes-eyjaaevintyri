/* Atvikin tvö í kafla 1: ljósin í bænum slokkna og pysja á götunni. Ekkert þeirra getur mistekist */
const ATVIK = window.ATVIK = {};
{
const T3 = THREE, { sin, PI, min, max, abs, hypot, atan2 } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)); let G = null, bid = 0, tekid = 0, slT = -1, bill = null, hver = null;
/* Rafmagnið fer (Gísli 29. og 30.12.: „má vera aðeins lengur“, „gera það greinilegra“): ljósin dofna þrisvar, svo smella ljósastaurarnir út, þá húsin og síðast NÆS, tónlistin þagnar og norðurljósin sjást.
   Þrenns konar ljós: W.slS ljósastaurar, W.slokkt gluggar bæjarins, W.slN NÆS, skilti og sérhúsin. Dýfurnar eru hægar, aldrei hröð blikk */
const smellur = (k, upp) => { G.tone(upp ? 60 + k * 26 : 150 - k * 26, upp ? 170 + k * 40 : 40, .34, .15, 'triangle'); G.tone(upp ? 48 : 82 - k * 8, upp ? 74 : 30, .5, .12); }, dyfa = t => { for (const [a, b] of [[0, .16], [.42, .60], [.86, 1.0]]) if (t > a && t < b) return .8; return 0; };
const setjaLjos = (S, L, N) => { W.slS = S; W.slokkt = L; W.slN = N; W.slU.value = L; }; let slN = 0;
/* Nýja röðin: rafmagnið fer á leiðinni til Frosta (K.myrk). Götuljósin koma aftur við hitaveitustöðina (K.stod) en húsin eru dimm þar til Frosti kallar í bæinn */
const myrkur = (dt, K) => { slT += dt; const t = slT, d = dyfa(t); setjaLjos(t > 1.3 ? 1 : d, t > 1.95 ? 1 : d, t > 2.6 ? 1 : d); const n = (t > 0) + (t > 1.3) + (t > 1.95) + (t > 2.6) + (t > 3.4); while (slN < n) { slN++; if (slN === 1) G.tone(360, 48, 1.9, .06); else if (slN < 5) { smellur(slN - 2); if (slN === 2) G.titill('Rafmagnslaust!'); } else G.toast('Rafmagnið er farið af öllum bænum.'); } KAFLI.straumur = min(1, t / 3.4); };
let gotur = 0; const halda = (dt, K, s) => { const til = s !== 'fjorar' || K.stod ? 0 : 1; gotur += (til - gotur) * min(1, dt * 1.2); if (gotur < .02) gotur = 0; const L = 1 - (KAFLI.ljosKvikna || 0); setjaLjos(gotur, L, L); KAFLI.straumur = 1; };
const gata = (dt, K) => { if (!bill) { if ((bid -= dt) > 0) return; bid = 1.5; bill = MANNLIF.gotuatvik((x, z) => { const c = G.addChick(false, false, [x, z]); c.gata = c.saga = 1; c.state = 'sit'; return c; }); if (bill) { bill.sagt = 0; G.toast('Pysja á götunni, taktu hana upp!'); G.peep(.08); } return; }
  const c = bill.pysja; if (!G.chicks.includes(c) || !bill.virkur) { c.gata = 0; bill.saga = 0; bill = null; K.a_gata = 1; return; } if (!bill.sagt && bill.v < .1 && bill.stopp > .4 && hypot(c.p.x - bill.x, c.p.z - bill.z) < 9) { bill.sagt = 1; G.toast('Bíllinn stoppar og bíður eftir ykkur.'); } };
 
ATVIK.synis = v => setjaLjos(v, v, v);
ATVIK.nullstilla = () => { setjaLjos(0, 0, 0); slT = -1; slN = 0; KAFLI.straumur = 0; if (bill) { if (bill.pysja) bill.pysja.gata = 0; bill.saga = 0; } bill = null; bid = tekid = 0; };
const i0 = KAFLI.init; KAFLI.init = g => { i0(g); G = g; };
ATVIK.upd = dt => { if (!G) return; const K = KAFLI.on() && G.me && G.me.k1, s = K && K.s, n = K ? s + '|' + G.me.name : null; if (n !== hver) { const h = hver; ATVIK.nullstilla(); hver = n; gotur = s === 'fjorar' && K.myrk && !K.stod ? 1 : 0; if (s === 'fjorar' && K.myrk) slT = 9; } if (!K) return; if (s === 'fjorar' && K.myrk && slT > 3.6 || s === 'frosti' || s === 'kall') { if (slT <= 9 && slT > 0) { gotur = 1; slT = 10; } halda(dt, K, s); } if (G.mode !== 'play') return; const inni = W.inTown(G.pl.p.x, G.pl.p.z) > .3;
  if (s === 'fjorar' && K.myrk && slT <= 3.6) { if (slT < 0) slT = 0; myrkur(dt, K); }
  if (s === 'nott2' && !K.a_gata && G.me.box.length < 3 && (bill || inni && G.me.box.length >= 1)) { if (!bill && (tekid += dt) < 4) return; gata(dt, K); } };
const u0 = KAFLI.upd; KAFLI.upd = dt => { u0(dt); ATVIK.upd(dt); };
}
