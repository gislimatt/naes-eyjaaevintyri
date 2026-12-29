/* Síldarsagan hennar Kötu: á meðan hún talar birtist máluð mynd af krökkum að salta síld í tunnur og minningin geymist í Minningabókinni.
   Texti Kötu er samþykktur (Gísli, 28.12.). SILD.segja(talk, þá) má kalla á hvaðan sem er, líka úr sögunni; me.sild = 1 þegar hún er sögð. */
const SILD = window.SILD = {};
{
const MYND = 'bok/sild.webp';
SILD.TEXTI = ['Þegar mikill fiskur kom var skólunum lokað og allar hendur á dekk.', 'Ég saltaði síld í tunnur með hinum krökkunum.'];
SILD.enska = { 'Kata sagði þér þetta.': 'Kata told you this.', [SILD.TEXTI[0]]: 'When a big catch came in, the schools closed and it was all hands on deck.', [SILD.TEXTI[1]]: 'I salted herring into barrels with the other kids.', 'Allir í síld': 'All hands on herring', 'Krakkarnir hjálpuðu til þegar mikill fiskur kom. Ýttu til að sjá myndina.': 'The kids helped out when a big catch came in. Tap to see the picture.', 'Ný minning er komin í Minningabókina.': 'There is a new memory in the Memory book.', 'Kata á gamla sögu um síld. Hún segir þér hana þegar blómin eru komin á NÆS.': 'Kata has an old story about herring. She tells it once the flowers are at NÆS.' };
/* Hvert er horft á myndinni með hverri setningu: [stækkun, x, y] í hlutum af myndinni. Byrjar á höfninni, víkkar svo út og fer loks nær krökkunum */
const SJON = [[1.75, .60, .30], [1.4, .44, .74], [1, .5, .5]];
let R = null, M = null, forhladin = null, A = null;
SILD.hlada = () => { if (forhladin) return; forhladin = new Image(); forhladin.src = MYND; };
const stadur = () => { if (!R) return; const c = document.querySelector('#talk .card'), h = c && c.offsetHeight ? c.getBoundingClientRect().top : innerHeight * .75, s = Math.max(140, Math.min(innerWidth - 32, h - 28, 640)); R.style.cssText += `;width:${s}px;height:${s}px;left:${(innerWidth - s) / 2}px;top:${Math.max(10, (h - s) / 2)}px`; };
const horfa = i => { const [k, x, y] = SJON[i], t = q => Math.min(0, Math.max(1 - k, .5 - q * k)) * 100; M.style.transform = `translate(${t(x)}%,${t(y)}%) scale(${k})`; };
const opna = () => { if (R) return; const T = document.querySelector('#talk'); R = document.createElement('div'); R.id = 'sild'; R.setAttribute('aria-hidden', 'true'); R.style.cssText = 'position:fixed;pointer-events:none;overflow:hidden;border-radius:14px;background:#f9f4e8;border:10px solid #f9f4e8;box-shadow:0 14px 40px #0008;box-sizing:border-box;opacity:0;transform:translateY(18px) rotate(-1.2deg);transition:opacity .6s,transform .6s'; R.style.zIndex = Math.max(1, parseInt(getComputedStyle(T).zIndex) || 1); M = document.createElement('img'); M.src = MYND; M.alt = ''; M.style.cssText = 'display:block;width:100%;height:100%;transform-origin:0 0'; R.append(M); T.parentNode.insertBefore(R, T); horfa(0); stadur(); void R.offsetWidth; M.style.transition = 'transform 6s cubic-bezier(.3,.1,.3,1)'; R.style.opacity = 1; R.style.transform = 'rotate(-1.2deg)'; };
const loka = () => { A = null; if (!R) return; const r = R; R = M = null; r.style.opacity = 0; setTimeout(() => r.remove(), 650); };
/* Kallað með hverri setningu í samtalinu, null þegar því lýkur */
SILD.lina = s => { if (!A) return; const i = s === null ? -1 : A.findIndex(q => q.includes(s)); if (i < 0) return loka(); opna(); requestAnimationFrame(() => { if (!R) return; stadur(); horfa(i === 1 && R.offsetWidth > 260 ? 1 : 2); }); };
SILD.opin = () => !!R;
SILD.segja = (talk, tha) => { SILD.hlada(); A = SILD.TEXTI.map(s => ENSKA.t(s)); talk(SILD.TEXTI, tha, 'Kata'); };
addEventListener('resize', stadur);
}
