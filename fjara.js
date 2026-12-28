/* Flóð og fjara (Gísli: „vissan tíma dags og kvölds sem er low tide, og þá er hægt að finna töluvert meira af söl“).
   FJARA.v er 0 á flóði og 1 á lágfjöru og breytist alltaf mjúkt. Útlit fjörunnar og sölin fara bæði eftir henni.
   Tímarnir eru utan við pysjutímann (21 til 5). Klukkutíma tekur að falla út og klukkutíma að flæða að. */
const FJARA = { v: 0, TIMAR: [[8, 11], [17, 20]], REITIR: [], fast: null };
{
/* Þarabreiðurnar sem koma upp úr sjónum eru { x, z, r } í FJARA.REITIR. sjor(x, z) er hve mikið sjórinn hefur lækkað þar (0 eða mínustala) */
FJARA.sjor = () => 0;
FJARA.vid = h => { let v = 0; for (const [a, b] of FJARA.TIMAR) v = Math.max(v, Math.min(1, h - a + 1, b + 1 - h)); v = Math.max(0, v); return v * v * (3 - 2 * v); };
/* Hoppi klukkan til (svefn) líður sjórinn samt á nokkrum sekúndum. beint = true þegar leikur er opnaður */
FJARA.lifa = (h, dt, beint) => { const m = FJARA.fast ?? FJARA.vid(h), d = m - FJARA.v; FJARA.v = beint || FJARA.fast !== null ? m : FJARA.v + Math.sign(d) * Math.min(Math.abs(d), dt * .35); return FJARA.v; };
FJARA.setja = v => { FJARA.fast = v; if (v !== null) FJARA.v = v; };
}
