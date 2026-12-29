/* Atvikin tvö í kafla 1: ljósin í bænum slokkna og pysja á götunni. Ekkert þeirra getur mistekist */
const ATVIK = window.ATVIK = {};
{
const T3 = THREE, { sin, PI, min, max, abs, hypot, atan2 } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)); let G = null, bid = 0, tekid = 0, slT = -1, bill = null, hver = null;
/* Rafmagnið fer: allt dimmt í 28 sekúndur (Gísli 29.12.: „má vera aðeins lengur“), svo blikka ljósin og koma aftur */
const myrkur = (dt, K) => { if (slT < 0) { if ((bid += dt) < 4.5) return; bid = 0; slT = 0; G.tone(220, 70, .5, .07, 'triangle'); G.toast('Rafmagnið fór af bænum og pysjurnar róast!'); } slT += dt; const t = slT; W.slokkt = t < .5 ? (sin(t * 40) > 0 ? .4 : 1) : t < 28 ? 1 : t < 29.2 ? (sin(t * 23) > .2 ? .35 : 1) : 0; W.slU.value = W.slokkt; if (t >= 29.2) { slT = -1; K.a_ljos = 1; G.tone(330, 494, .4, .05, 'triangle'); G.toast('Ljósin eru komin aftur.'); G.save(); } };
const gata = (dt, K) => { if (!bill) { if ((bid -= dt) > 0) return; bid = 1.5; bill = MANNLIF.gotuatvik((x, z) => { const c = G.addChick(false, false, [x, z]); c.gata = c.saga = 1; c.state = 'sit'; return c; }); if (bill) { bill.sagt = 0; G.toast('Pysja á götunni, taktu hana upp!'); G.peep(.08); } return; }
  const c = bill.pysja; if (!G.chicks.includes(c) || !bill.virkur) { c.gata = 0; bill.saga = 0; bill = null; K.a_gata = 1; return; } if (!bill.sagt && bill.v < .1 && bill.stopp > .4 && hypot(c.p.x - bill.x, c.p.z - bill.z) < 9) { bill.sagt = 1; G.toast('Bíllinn stoppar og bíður eftir ykkur.'); } };
 
ATVIK.nullstilla = () => { W.slokkt = W.slU.value = 0; slT = -1; if (bill) { if (bill.pysja) bill.pysja.gata = 0; bill.saga = 0; } bill = null; bid = tekid = 0; };
const i0 = KAFLI.init; KAFLI.init = g => { i0(g); G = g; };
ATVIK.upd = dt => { if (!G) return; const K = KAFLI.on() && G.me && G.me.k1, s = K && K.s, n = K ? s + '|' + G.me.name : null; if (n !== hver) { ATVIK.nullstilla(); hver = n; } if (!K || G.mode !== 'play') return; const inni = W.inTown(G.pl.p.x, G.pl.p.z) > .3;
  if (s === 'nott2' && !K.a_ljos && !G.me.burdur && (slT >= 0 || inni && G.me.box.length === 2)) myrkur(dt, K);
  if (s === 'stora' && !K.a_gata && G.me.box.length < 4 && (bill || inni && G.me.box.length >= 2)) { if (!bill && (tekid += dt) < 4) return; gata(dt, K); } };
const u0 = KAFLI.upd; KAFLI.upd = dt => { u0(dt); ATVIK.upd(dt); };
}
