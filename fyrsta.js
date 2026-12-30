/* Fyrsta sinn: það sem maður getur fengið í leiknum, með stuttri skýringu og óljósri vísbendingu.
   H = { lykill: [heiti, hvað þetta er, vísbending, á maður þetta?] }. Nýr hlutur í leiknum þarf bara nýja línu hér (og enska textann í enska.js). */
const FYRSTA = {};
{
const T3 = THREE, { ball, spun, ring, mesh, shade } = PERS.tools, { kassi } = PERS.smidi, { PI, sin, cos } = Math;
const jurt = k => m => ((m.herbs || {})[k] || 0) > 0, fiskur = k => m => ((m.fish || {})[k] || 0) > 0 || !!(m.fishBest || {})[k];
const H = FYRSTA.H = {
  hundasura: ['Hundasúrur', 'Græn og súr lauf sem krakkar hafa alltaf nartað í.', 'Kokkur nokkur gerir eitthvað gott úr fimm eins. Þá kemur fjör í fæturna.', jurt('hundasura')],
  kerfill: ['Kerfill', 'Há jurt með fínleg blöð. Hún ilmar næstum eins og lakkrís.', 'Þau sem fara hljóðlega komast nær.', jurt('kerfill')],
  hvonn: ['Hvönn', 'Stór og kröftug planta sem vex á hrauninu og innan um hundasúrurnar.', 'Hún róar þau sem eru alltaf að flýta sér.', jurt('hvonn')],
  skessujurt: ['Skessujurt', 'Hávaxin jurt úr görðunum í bænum. Bragðið minnir á súpu.', 'Ekki eru allir hrifnir af lyktinni. Spurðu kött.', jurt('skessujurt')],
  rabarbari: ['Rabarbari', 'Rauðir og súrir leggir. Laufblöðin á aldrei að borða!', 'Einhver sagði að með honum sæi maður lengra á kortinu.', jurt('rabarbari')],
  blodberg: ['Blóðberg', 'Lítil fjólublá blóm sem ilma á hrauninu.', 'Með blóðbergi liggur engum lífið á.', jurt('blodberg')],
  sol: ['Söl', 'Rauð blöð úr fjörunni. Þau eru þurrkuð og borðuð eins og snakk.', 'Gott nesti fyrir þau sem þurfa að bera mikið.', jurt('sol')],
  blalilja: ['Blálilja', 'Ljósblá laufblöð og blá blóm. Hún er líka kölluð ostrulauf, því hún bragðast eins og ferskar ostrur.', 'Hún vex ein og ein. Selunum þætti hún örugglega góð.', jurt('blalilja')],
  thorskur: ['Þorskur', 'Frægasti fiskur Íslands. Hann er með einn skeggþráð á hökunni.', 'Á NÆS fær hann vængi. Kannski þú líka.', fiskur('thorskur')],
  ysa: ['Ýsa', 'Hún þekkist á dökka blettinum á hliðinni.', 'Góð fyrir þau sem vilja hitta vel þegar þau kasta.', fiskur('ysa')],
  ufsi: ['Ufsi', 'Dökkur á bakið og mjög sprettharður.', 'Það er eins og fjórhjólið verði hrifið af honum.', fiskur('ufsi')],
  karfi: ['Karfi', 'Eldrauður með stór augu, því það er dimmt þar sem hann á heima.', 'Eftir einn svona finnst manni handleggirnir hafa lengst.', fiskur('karfi')],
  skotuselur: ['Skötuselur', 'Risastór kjaftur, og veiðistöng á hausnum!', 'Honum líður vel í myrkri. Kannski smitar það.', fiskur('skotuselur')],
  luda: ['Lúða', 'Risastór og flöt, með bæði augun sömu megin.', 'Eftir lúðusúpu vilja allir vera hjá þér, sérstaklega á nóttunni.', fiskur('luda')],
  krabbi: ['Krabbi', 'Hann flækti sig í línunni hjá þér.', 'Gísli gerir súpu úr honum. Klærnar eru besti bitinn.', m => m.krabbi > 0],
  bread: ['Kryddbrauð', 'Nýbakað úr jurtunum þínum.', 'Einhver á fjórum fótum er svangur.', m => m.bread > 0],
  ferna: ['Deig í fernu', 'Rúgbrauðsdeig frá Ömmu Bobbu.', 'Það þarf enga eldavél, bara heita jörð. Hvar rýkur úr fjallinu?', m => !!m.rug && m.rug.st === 1],
  rugbraud: ['Rúgbrauð', 'Dökkt, sætt og bakað í eldfjalli.', 'Amma Bobba vill örugglega smakka. Og það gæti líka verið gott nesti á sjó.', m => m.rugbraud > 0],
  ull: ['Ull', 'Mjúk, hlý og lyktar af kind.', 'Einhver með prjóna yrði mjög glaður.', m => m.ull > 0],
  h_lopa: ['Lopapeysan', 'Amma Bobba prjónaði hana úr ullinni sem þú fékkst hjá kindunum.', 'Hlýrri verður hún ekki. Og klæjar bara smá.', m => !!m.lopa],
  h_hraun: ['Hraunpeysan', 'Amma Bobba prjónaði hana úr svartri ull og smá eldfjalli.', 'Skoðaðu hana vel þegar dimmir.', m => !!m.hraun],
  h_ljos: ['Ennisljós', 'Það lýsir miklu lengra en vasaljósið.', 'Hvað ætli leynist í dimmustu hornum bæjarins?', m => !!(m.gj && m.gj.ljos)],
  h_hufa: ['Lundahúfa', 'Svört og hvít með appelsínugulum goggi.', 'Lundarnir á brúninni horfa öðruvísi á þig núna.', m => !!(m.gj && m.gj.hufa)],
  h_kassi: ['Gullkassi', 'Hann rúmar sex pysjur í stað fjögurra.', 'Hvað nærðu að bjarga mörgum á einni nóttu?', m => !!(m.gj && m.gj.kassi)],
  h_tjald: ['Tjaldið', 'Amma Bobba átti það. Tjaldaðu á grasi og sofðu til klukkan níu.', 'Það er alltaf í bakpokanum.', m => !!m.tj],
  h_teip: ['Teip á úlnliðina', 'Öll sem spranga af alvöru eru með svona.', 'Ástþór á meira handa þeim sem komast hærra.', m => !!m.saga && m.saga.n >= 1],
  h_band: ['Ennisbandið', 'Það heldur hárinu frá augunum þegar þú sprangar.', 'Ástþór kann gamla sögu. Hann segir hana ekki hverjum sem er.', m => !!m.saga && m.saga.n >= 2],
  h_gyllt: ['Gyllta sprangbandið', 'Það er lengra en öll önnur sprangbönd.', 'Hvaða sylla hefur alltaf verið of langt í burtu?', m => !!m.saga && m.saga.n >= 5],
  h_skofla: ['Gamla skóflan', 'Einhver faldi hana hátt uppi í klettinum fyrir löngu.', 'Hver gerir svoleiðis? Og hvað átti að grafa upp?', m => !!m.skofla],
  h_naela: ['Fjaðranælan', 'Lóa bjó hana til úr fjöðrum af pysjum sem hafa náð sér.', 'Lóa man sögu sem allir hinir hafa gleymt.', m => !!m.loa && m.loa.n >= 1],
  h_buxur: ['Sjómannabuxurnar', 'Þær fá bara þau sem fylla bátinn með Auðunni.', 'Það eru enn stærri fiskar þarna úti.', m => !!m.sjobux],
  blom_m: ['Morgunfrúr', 'Appelsínugul blóm úr gróðurhúsinu, eins og litlar sólir.', 'Einhvers staðar er borð sem vantar sól.', m => !!m.kata && m.kata.n >= 1],
  blom_s: ['Silfurblöð', 'Loðin blöð sem virðast vera úr silfri.', 'Þau njóta sín best við glugga.', m => !!m.kata && m.kata.n >= 2],
  blom_a: ['Maríustakkur', 'Regndropar sitja á blöðunum eins og perlur.', 'Það er pláss á fleiri borðum.', m => !!m.kata && m.kata.n >= 3],
  blom_v: ['Stóri blómapotturinn', 'Sá stærsti sem Kata hefur gert.', 'Hann þarf stóran sal.', m => !!m.kata && m.kata.n >= 4],
  h_karfa: ['Blómakarfan', 'Hún er bundin aftan á fjórhjólið þitt.', 'Aktu um bæinn. Það er tekið eftir þér!', m => !!m.kata && !!m.kata.k],
  h_teppi: ['Teppið frá Ömmu Bobbu', 'Hún heklaði það í öllum litum eyjunnar.', 'Geymdu það vel. Einn daginn finnur það sinn stað.', m => !!m.teppi] };

/* Hlutirnir sem áttu ekkert eigið módel, teiknaðir eins og hetjan er með þá */
const K = (r, c, x, y, z, rx, ry, rz, a, b, d) => [kassi(r), c, x, y, z, rx, ry, rz, a, b, d];
const M = FYRSTA.M = {
  krabbi: () => { const R = '#d9582b', D = '#a83c1c', N = [[ball(.22, 18), R, 0, 0, 0, 0, 0, 0, 1.35, .48, 1], [ball(.20, 14), '#f0d9b8', 0, -.035, .01, 0, 0, 0, 1.3, .42, .95]]; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const a = -.75 + i * .42; N.push([ball(.045, 8), D, s * (.30 + cos(a) * .05), .00, -sin(a) * .20 - .02, 0, a * s, s * .5, 2.3, .55, .55], [ball(.032, 8), R, s * (.41 + cos(a) * .06), -.055, -sin(a) * .28 - .02, 0, a * s, s * -.75, 2.2, .5, .5]); } N.push([ball(.055, 10), D, s * .27, .02, .17, 0, s * -.7, 0, 1.7, .8, .8], [ball(.095, 14), R, s * .33, .05, .29, 0, s * -.25, 0, .85, .62, 1.35], [ball(.045, 10), '#2e2320', s * .30, .05, .41, 0, s * .2, 0, .5, .6, 1.5], [ball(.040, 10), '#2e2320', s * .365, .05, .40, 0, s * -.25, 0, .5, .55, 1.4], [spun([[.010, 0], [.010, .08]], 6), D, s * .06, .07, .19], [ball(.024, 8), '#17171b', s * .06, .16, .19]); } return mesh(N); },
  h_ljos: () => { const N = [[new T3.TorusGeometry(.30, .034, 10, 44), '#c8402f', 0, 0, 0, PI / 2, 0, 0, 1, 1.1, 1.5], K(.4, '#33383f', 0, 0, .33, -.1, 0, 0, .12, .085, .05), [spun([[.001, 0], [.07, 0], [.085, .07], [.066, .08], [.001, .062]], 20), '#20242a', 0, 0, .36, PI / 2 - .1, 0, 0]], g = new T3.Group(), l = new T3.Mesh(new T3.CircleGeometry(.064, 24), new T3.MeshBasicMaterial({ color: '#fff6cf' })); l.position.set(0, .004, .435); l.rotation.x = -.1; g.add(mesh(N), l); return g; },
  h_hufa: () => mesh([[new T3.SphereGeometry(.30, 32, 18, 0, PI * 2, 0, PI / 2), '#25262d', 0, 0, 0], [new T3.TorusGeometry(.295, .045, 10, 40), '#f7f3e8', 0, .01, 0, PI / 2], ...[-1, 1].flatMap(s => [[ball(.105, 16), '#f7f3e8', s * .15, .10, .225, 0, s * .5, 0, 1, 1.05, .5], [ball(.034, 12), '#17171b', s * .155, .115, .283]]), [ball(.10, 16), '#e8541a', 0, .035, .335, .25, 0, 0, .55, .85, 1.35], [ball(.06, 12), '#f6c84a', 0, .06, .30, .25, 0, 0, .7, 1.2, .8]]),
  h_kassi: () => { const N = [K(.12, '#b98a1c', 0, -.15, 0, 0, 0, 0, .32, .02, .21)], G = '#efc148'; for (let j = 0; j < 3; j++) for (const s of [-1, 1]) N.push(K(.2, shade(G, j % 2 ? .05 : -.05), 0, -.10 + j * .115, s * .20, 0, 0, 0, .33, .048, .016), K(.2, shade(G, j % 2 ? -.08 : 0), s * .32, -.10 + j * .115, 0, 0, 0, 0, .016, .048, .20)); for (const a of [-1, 1]) for (const b of [-1, 1]) N.push(K(.3, '#b98a1c', a * .315, .015, b * .195, 0, 0, 0, .028, .19, .028)); return mesh(N); },
  h_teip: () => mesh([[-.17, .3], [.17, -.25]].flatMap(([x, r]) => [[spun([[.095, -.055], [.16, -.055], [.16, .055], [.095, .055], [.095, -.055]], 30), '#f4efe2', x, 0, 0, PI / 2 - .35, 0, r], [ring(.16, .008, 30), '#d9d0ba', x, 0, 0, .0, .0, r]])),
  h_band: () => mesh([[new T3.CylinderGeometry(.30, .30, .13, 44, 1, true), '#1fa79a', 0, 0, 0], [new T3.CylinderGeometry(.287, .287, .13, 44, 1, true).scale(-1, 1, 1), '#147a71', 0, 0, 0], ...[-.032, .032].map(y => [ring(.302, .009, 44), '#f4efe2', 0, y, 0, PI / 2]), ...[-.066, .066].map(y => [ring(.294, .012, 44), '#1fa79a', 0, y, 0, PI / 2])]),
  h_gyllt: () => mesh([...[0, 1, 2, 3, 4].map(i => [new T3.TorusGeometry(.25 + (i % 2) * .018, .034, 10, 44), shade('#e9b32c', (i % 2) * .10 - .04), (i % 3 - 1) * .008, -.11 + i * .055, 0, PI / 2 + (i % 2 ? .05 : -.04)]), [new T3.TorusGeometry(.155, .030, 10, 24), '#f3cf62', .27, .0, 0, 0, PI / 2 + .25, 0, .55, 1, 1], [ball(.05, 12), '#c8402f', -.25, -.02, .06], [spun([[.030, 0], [.028, .24]], 10), '#e9b32c', -.25, -.28, .07, .1, 0, .12]]),
  h_naela: () => { const f = (x, c, r, l) => [[ball(.10, 16), c, x + sin(-r) * .16 * l, .12 * l, .0, 0, 0, r, .52, 1.95 * l, .20], [spun([[.012, -.30], [.007, .27 * l]], 8), '#f2ead4', x * .3, .03, .024, 0, 0, r]]; return mesh([...f(-.10, '#2f3a46', .55, .95), ...f(.10, '#fff6e2', -.55, .95), ...f(0, '#ef6a3a', 0, 1.15), [ball(.075, 18), '#f0b83a', 0, -.12, .05, 0, 0, 0, 1, 1, .6], [ball(.03, 12), '#fff3c4', -.02, -.10, .092]]); },
  ull: () => { const N = [[ball(.20, 14), '#f8f3e6', 0, 0, 0, 0, 0, 0, 1.25, .8, 1]]; for (let i = 0; i < 26; i++) { const t = i * 2.4, y = 1 - 2 * (i + .5) / 26, r = Math.sqrt(1 - y * y); N.push([ball(.085 + (i % 3) * .012, 8), i % 3 ? '#f8f3e6' : '#e9dfc9', cos(t) * r * .22, y * .15, sin(t) * r * .18]); } return mesh(N); },
  h_lopa: () => { const D = '#efe6d4', O = ['#4a3b30', '#9a8468'], N = [K(.42, D, 0, -.04, 0, 0, 0, 0, .215, .255, .12), [ring(.10, .034, 26), shade(D, -.08), 0, .215, 0, PI / 2 + .12, 0, 0, 1.1, .9, 1], K(.4, shade(D, -.08), 0, -.275, 0, 0, 0, 0, .205, .035, .122)]; for (const s of [-1, 1]) N.push(K(.6, shade(D, -.03), s * .285, -.02, 0, 0, 0, s * .42, .072, .235, .085), K(.5, shade(D, -.08), s * .372, -.215, 0, 0, 0, s * .42, .066, .035, .08)); for (let i = 0; i < 9; i++) { const x = -.176 + i * .044; N.push([ball(.019, 8), O[i % 2], x, .085 + (i % 2) * .035, .118], [ball(.013, 8), O[(i + 1) % 2], x, .03 + (i % 2) * .02, .121]); } return mesh(N); },
  h_hraun: () => { const D = '#2a2628', O = ['#ff7a1e', '#ffb03a'], N = [K(.42, D, 0, -.04, 0, 0, 0, 0, .215, .255, .12), [ring(.10, .034, 26), shade(D, .10), 0, .215, 0, PI / 2 + .12, 0, 0, 1.1, .9, 1], K(.4, shade(D, .08), 0, -.275, 0, 0, 0, 0, .205, .035, .122)]; for (const s of [-1, 1]) N.push(K(.6, shade(D, .03), s * .285, -.02, 0, 0, 0, s * .42, .072, .235, .085), K(.5, shade(D, .10), s * .372, -.215, 0, 0, 0, s * .42, .066, .035, .08)); for (let i = 0; i < 9; i++) { const x = -.176 + i * .044; N.push([ball(.019, 8), O[i % 2], x, .085 + (i % 2) * .035, .118], [ball(.013, 8), O[(i + 1) % 2], x, .03 + (i % 2) * .02, .121]); } return mesh(N); },
  h_buxur: () => { const O = '#f2701d', B = '#2456a0', N = [K(.4, O, 0, .02, 0, 0, 0, 0, .185, .115, .10), K(.4, O, 0, .20, .045, -.06, 0, 0, .125, .105, .035), K(.4, B, 0, .175, .085, -.06, 0, 0, .06, .045, .012)]; for (const s of [-1, 1]) N.push(K(.45, shade(O, -.04), s * .098, -.215, 0, 0, 0, s * .05, .088, .20, .092), K(.3, B, s * .108, -.385, 0, 0, 0, s * .05, .090, .030, .096), [spun([[.018, 0], [.018, .30]], 8), B, s * .10, .28, .04, -.75, 0, s * -.12], [ball(.024, 10), '#f6d26a', s * .10, .275, .085]); return mesh(N); },
  h_skofla: () => { const g = new T3.Group(), s = PERS.skofla(); s.rotation.z = PI / 2 - .18; g.add(s); return g; },
  h_karfa: () => PERS.blomakarfa(),
  h_teppi: () => PERS.teppi() };
FYRSTA.NY = Object.keys(M);

/* Geislar á bak við hlutinn */
let geisli = null; FYRSTA.geislar = () => { if (geisli) return geisli; const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d'); x.translate(128, 128); const r = x.createRadialGradient(0, 0, 10, 0, 0, 126); r.addColorStop(0, 'rgba(255,244,196,.95)'); r.addColorStop(.35, 'rgba(255,214,110,.42)'); r.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = r; for (let i = 0; i < 12; i++) { x.rotate(PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-(i % 2 ? 13 : 21), -126); x.lineTo(i % 2 ? 13 : 21, -126); x.fill(); } x.beginPath(); x.arc(0, 0, 60, 0, 7); x.globalAlpha = .7; x.fill();
  geisli = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(k), transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false })); return geisli; };
/* Hlutur í réttri stærð með miðjuna í núlli */
FYRSTA.hlutur = (o, st = .74) => { const g = new T3.Group(), b = new T3.Box3(), m = new T3.Vector3(), s = new T3.Vector3(); o.updateMatrixWorld(true); b.setFromObject(o); b.getCenter(m); b.getSize(s); const k = st / Math.max(s.x, s.y, s.z); o.position.sub(m); const i = new T3.Group(); i.add(o); i.scale.setScalar(k); g.add(i); g.haed = s.y * k; return g; };
}
