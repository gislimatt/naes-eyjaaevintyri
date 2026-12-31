/* Kafli 2 er dulkóðaður í kafli2.gogn.js og opnast með lykilorði á meðan hann er í prófun. Stutt lykilorð er bara léttur lás */
const KAFLI2 = { villa: '' };
{
const GEYMT = 'eyjaaevintyrid-k2'; let bida = null;
KAFLI2.kodi = () => { try { return localStorage.getItem(GEYMT) || ''; } catch (e) { return ''; } };
const saekja = () => window.K2GOGN ? Promise.resolve() : new Promise((ja, nei) => { const s = document.createElement('script'); s.src = 'kafli2.gogn.js?v=' + (document.querySelector('meta[name=utgafa]') || {}).content; s.onload = ja; s.onerror = () => { s.remove(); nei(new Error('net')); }; document.head.append(s); });
const baeti = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/* Skilar true ef lykilorðið er rétt. Þá er KAFLI.seinni til */
KAFLI2.opna = kodi => bida ||= (async () => { KAFLI2.villa = ''; if (KAFLI.seinni) return true; if (!window.crypto || !crypto.subtle) { KAFLI2.villa = 'Þetta tæki getur ekki opnað kaflann. Prófaðu nýrri vafra.'; return false; }
  try { await saekja(); } catch (e) { KAFLI2.villa = 'Ekki náðist í kaflann. Athugaðu nettenginguna.'; return false; }
  let texti = ''; try { const [salt, iv, n, gogn] = window.K2GOGN, l = await crypto.subtle.importKey('raw', new TextEncoder().encode(kodi), 'PBKDF2', false, ['deriveKey']), k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: baeti(salt), iterations: n }, l, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); texti = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: baeti(iv) }, k, baeti(gogn))); } catch (e) { return false; }
  const s = document.createElement('script'); s.textContent = texti; document.head.append(s); s.remove(); if (!KAFLI.seinni) try { (0, eval)(texti); } catch (e) { /* ekki leyft hér */ } if (!KAFLI.seinni) { KAFLI2.villa = 'Þetta tæki getur ekki opnað kaflann. Prófaðu nýrri vafra.'; return false; } try { localStorage.setItem(GEYMT, kodi); } catch (e) { /* engin vistun */ } return true; })().finally(() => { bida = null; });
}
