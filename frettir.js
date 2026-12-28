/* „Nýtt í leiknum“: kemur einu sinni eftir hverja útgáfu (ósk Gísla). Hver útgáfa fær þrjár til fimm stuttar línur sem barn getur lesið.
   [tegund, mynd, texti]: n = nýtt, l = lagað. Myndin er úr ICON í game.js eða slóð. Aldrei leyndarmál, vísbendingar eða óútgefin saga. Nýjasta útgáfan er efst */
const FRETTIR = {};
{
const FJORUMYND = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect x="6" y="10" width="84" height="76" rx="16" fill="#9fd6e6"/><path d="M6 46l14-16 12 9 15-19 17 26z" fill="#6f8f63"/><path d="M6 46h84v24H6z" fill="#2f8fae"/><path d="M6 62c16-9 28 5 44-2s26-6 40-3v13a16 16 0 0 1-16 16H22A16 16 0 0 1 6 70z" fill="#fff"/><path d="M6 68c16-9 28 5 44-2s26-6 40-3v7a16 16 0 0 1-16 16H22A16 16 0 0 1 6 70z" fill="#5b5560"/></svg>');
const LYKILL = 'eyjaaevintyrid-frettir';
const KIRKJA = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect x="6" y="10" width="84" height="76" rx="16" fill="#9fd6e6"/><path d="M6 64h84v6a16 16 0 0 1-16 16H22A16 16 0 0 1 6 70z" fill="#6f9a4a"/><path d="M26 44h44v26H26z" fill="#5b3d2a"/><path d="M20 47l28-19 28 19z" fill="#33251d"/><path d="M40 31h16v-8H40z" fill="#5b3d2a"/><path d="M36 25l12-11 12 11z" fill="#33251d"/><path d="M42 70V56a6 6 0 0 1 12 0v14z" fill="#e0a05a"/></svg>');
FRETTIR.L = [
  [61, [['n', 'l_hundur', 'Flautaðu og hundurinn þinn kemur í stutta heimsókn.'], ['n', 'l_hundur', 'Hundurinn þefar uppi jurtir og söl fyrir þig.'], ['n', KIRKJA, 'Skansinn er orðinn miklu flottari. Kíktu á stafkirkjuna.'], ['l', FJORUMYND, 'Stigarnir á bryggjunni eru nú beinir og á réttum stað.']]],
  [60, [['l', 'sol', 'Það voru allt of mörg söl á fjöru. Nú eru þau mest tíu í hverri fjöru.']]],
  [59, [['n', 'l_hundur', 'Hundur bíður nálægt NÆS. Stoppaðu hjá honum til að kynnast honum.']]],
  [58, [['n', 'sol', 'Nú er flóð og fjara. Á fjöru koma fleiri söl í ljós.'], ['n', FJORUMYND, 'Fjörurnar eru orðnar miklu flottari.']]],
  [57, [['n', 'bok/pysja.webp', 'Minningabókin er komin í valmyndina. Hún fyllist af því sem þú finnur.'], ['n', 'rabarbari', 'Jurtir vaxa á miklu fleiri stöðum.'], ['l', 'thorskur', 'Gatið við höfnina er horfið.']]]
];
const lesa = () => { try { return +localStorage.getItem(LYKILL) || 0; } catch (e) { return -1; } };
FRETTIR.merkja = () => { try { localStorage.setItem(LYKILL, FRETTIR.L[0][0]); } catch (e) { /* engin vistun */ } };
/* Nýjustu útgáfurnar þar til línurnar eru orðnar fimm, svo listinn verði aldrei langur */
FRETTIR.stutt = L => { let n = 0; return L.filter(q => (n += q[1].length) <= 5 || q === L[0]); };
/* Það sem spilarinn hefur ekki séð */
FRETTIR.nyjar = () => { const s = lesa(); return s < 0 ? [] : FRETTIR.stutt(FRETTIR.L.filter(q => q[0] > s)); };
FRETTIR.teikna = (hvar, L, icon) => { const u = document.createElement('div'); u.className = 'umlisti frettir'; for (const [, l] of L) for (const [t, m, s] of l) { const w = document.createElement('div'), i = document.createElement('img'), q = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'); i.src = icon[m] || m; i.alt = ''; b.textContent = t === 'l' ? 'Lagað' : 'Nýtt'; b.className = t; p.textContent = s; q.append(b, p); w.append(i, q); u.append(w); } hvar.replaceChildren(u); };
}
