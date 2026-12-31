/* Krítarsagan hennar Lóu: teikningar með krít á slitnu leðri sem lifna við á meðan hún talar.
   Myndirnar eru málaðar fyrir fram í tveimur útgáfum (bok/k_*0.webp og 1); skipt er á milli þeirra svo línan titri eins og í teiknimynd. */
const KRIT = {};
{
const { sin, cos, min, max, abs, PI } = Math, cl = (v, a = 0, b = 1) => min(b, max(a, v)), mj = t => { t = cl(t); return t * t * (3 - 2 * t); };
const NOFN = ['hv_u', 'hv_n', 'l_u', 'l_n', 'eyjar', 'tungl', 'hus', 'barn', 'ryk', 'pysja'], M = {}; let bak = null, C = null, X = null, A = null, S = -1, t = 0, al = 0, lok = false, raf = 0, sid = 0;
KRIT.hlada = () => { if (bak) return; const ny = s => { const i = new Image(); i.src = 'bok/' + s + '.webp'; return i; }; bak = ny('ledur'); for (const n of NOFN) M[n] = [ny('k_' + n + '0'), ny('k_' + n + '1')]; };
const til = i => i.complete && i.naturalWidth > 0, tilbuid = () => bak && til(bak) && NOFN.every(n => M[n].every(til));
/* Teikna mynd með miðju í (x, y); k er breidd á sviðinu, sem er 1000 x 600; b er hve mikið er búið að teikna */
const mynd = (n, x, y, k, o = {}) => { const a = o.a ?? 1, b = o.b ?? 1; if (a <= 0 || b <= 0) return; const i = M[n][(Math.floor(t * 5) + (o.f || 0)) % 2], h = k * i.naturalHeight / i.naturalWidth; X.save(); X.globalAlpha = al * a; X.translate(x, y); if (o.r) X.rotate(o.r); if (b < 1) { const e = -k / 2 + (k + h * .3) * b; X.beginPath(); X.moveTo(-k / 2, -h / 2); X.lineTo(e, -h / 2); for (let j = 1; j <= 8; j++) X.lineTo(e - h * .3 * j / 8 + (j % 2 ? 9 : -5), -h / 2 + h * j / 8); X.lineTo(-k / 2, h / 2); X.closePath(); X.clip(); } X.drawImage(i, -k / 2, -h / 2, k, h); X.restore(); };
const vaeng = (v, f) => sin(t * v + f) > -.15 ? 'u' : 'n';
/* Hópurinn: [aftar, ofar, stærð, taktur], í oddaflugi á eftir þeim hvíta */
const HOP = [...Array(15)].map((_, i) => { const r = Math.floor(i / 2) + 1, s = i % 2 ? 1 : -1; return [r * 66 + (i * 37 % 23), s * r * 27 + (i * 53 % 21) - 10, 78 + (i * 29 % 17), i * 1.7]; });
/* Hópurinn heldur heim; h er hvenær sá hvíti byrjar að hverfa */
let th = 0; const heim = h => { mynd('eyjar', 500 - min(t, 14) * 5, 438, 940, { b: mj(t / 1.4) }); const inn = mj((t - .5) / 2.2), q = mj((t - h) / 1.5), x = 690 - (1 - inn) * 820, y = 175 + sin(t * 1.5) * 9; for (const [a, b, k, f] of HOP) mynd('l_' + vaeng(11, f), x - 70 - a + q * sin(f * 3) * 46, y + b * (1 + q * .5) + sin(t * 2 + f) * 6 + q * 26, k, { f: f | 0, r: q * sin(t * 1.3 + f) * .14 }); mynd('hv_' + vaeng(9, 0), x + 40 + q * 60, y - 6 - q * 34, 200, { a: 1 - q }); if (q > 0) mynd('ryk', x + 48 + q * 60, y - 6 - q * 34, 90 + mj((t - h) / 3) * 230, { a: min(1, q * 3) * (1 - mj((t - h - 1.2) / 2.6)) }); };
const SENUR = [
  () => { mynd('hv_' + vaeng(9, 0), 500, 290 + sin(t * 1.6) * 14, 620, { b: mj(t / 1.3), r: sin(t * 1.1) * .03 }); },
  () => heim(5.2),
  () => { mynd('tungl', 730, 92, 420, { b: mj((t - .2) / 1.1) }); mynd('hus', 205, 372, 330, { b: mj(t / 1.1) }); mynd('barn', 470, 420, 250, { b: mj((t - .6) / 1.0) }); const p = mj((t - 1.7) / 1.2); mynd('pysja', 770, 428 - abs(sin(t * 2.4)) * 10 * p, 235 + sin(t * 2) * 4, { b: p, r: sin(t * 2.4) * .03 }); },
  /* hjá Lóu í tveimur setningum: fyrst fljúga allir heim, svo hverfur sá hvíti í næstu setningu */
  () => heim(1e9), () => heim(th)], ROD = [0, 3, 4, 2, 2];
const smida = () => { if (C) return; C = document.createElement('canvas'); C.id = 'krit'; C.setAttribute('aria-hidden', 'true'); C.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none'; const T = document.querySelector('#talk'); T.parentNode.insertBefore(C, T); C.style.zIndex = Math.max(0, (parseInt(getComputedStyle(T).zIndex) || 1)); X = C.getContext('2d'); };
const mala = nu => { raf = 0; if (!C) return; raf = requestAnimationFrame(mala); if (nu - sid < 30) return; const dt = min(.1, (nu - sid) / 1000 || 0); sid = nu; KRIT.skref(dt); };
KRIT.skref = dt => { if (!C) return; if (!lok && !tilbuid()) return; t += dt; al = cl(al + (lok ? -dt * 2 : dt * 2.4)); if (lok && al <= 0) { C.remove(); C = X = null; A = null; S = -1; cancelAnimationFrame(raf); raf = 0; return; }
  const W = innerWidth, H = innerHeight, d = min(1.5, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (C.width !== w || C.height !== h) { C.width = w; C.height = h; } X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, w, h); X.globalAlpha = al; const q = max(w / bak.naturalWidth, h / bak.naturalHeight); X.drawImage(bak, (w - bak.naturalWidth * q) / 2, (h - bak.naturalHeight * q) / 2, bak.naturalWidth * q, bak.naturalHeight * q);
  const s = document.querySelector('#talk .card'), nedst = s && s.offsetHeight ? s.getBoundingClientRect().top : H * .75, k = min(W / 1000, nedst / 620); X.setTransform(d * k, 0, 0, d * k, d * (W - 1000 * k) / 2, d * max(0, (nedst - 600 * k) / 2)); if (S >= 0) SENUR[S](); };
/* Sagan byrjar: L eru setningarnar sem eiga sér mynd, þrjár eða fimm (þá deila önnur og þriðja mynd, og tvær þær síðustu) */
KRIT.byrja = L => { KRIT.hlada(); A = L.map(s => ENSKA.t(s)); };
/* Kallað með hverri setningu í samtalinu, null þegar því lýkur */
KRIT.lina = s => { if (!A) return; const i = s === null ? -1 : A.findIndex(q => q.includes(s)); if (i < 0) { if (C) lok = true; else if (s === null) A = null; return; } smida(); lok = false; const n = A.length > 3 ? ROD[i] : i; if (n !== S) { if (n === 4 && S === 3) { t = max(t, 2.7); th = t + .5; } else { t = 0; th = 3; } S = n; } raf ||= requestAnimationFrame(mala); };
/* Ein mynd án samtals, undir texta myndskeiðsins */
KRIT.synaMynd = i => { KRIT.hlada(); smida(); C.style.zIndex = 29; lok = false; S = i; t = 0; raf ||= requestAnimationFrame(mala); }; KRIT.loka = () => { if (C) lok = true; };
KRIT.opin = () => !!C; KRIT.a = () => !!A;
}
