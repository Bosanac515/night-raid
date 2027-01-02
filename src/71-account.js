// ===== Sign in with Google: no key to type, and your progress follows you to another computer. Nothing here runs until you ask for it =====
const acct = { gid: store.get('gid', ''), email: '', at: store.get('syncAt', 0), busy: 0, t: 0, lib: null };
const syncKeys = ['profile', 'xp', 'name'], packSave = () => JSON.stringify(Object.fromEntries(syncKeys.map((k) => [k, store.get(k, null)])));
const saveSum = (s) => { let p = {}; try { p = JSON.parse(s); } catch { /* unreadable */ } const q = p.profile || {}; return { runs: q.runs | 0, cash: q.cash | 0, xp: (q.xp ?? p.xp) | 0, ops: Object.keys(q.ops || {}).length }; };
const sayAcct = (s) => { const m = $('gMsg'); if (m) m.textContent = s || ''; };
const maskMail = (m) => String(m).replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => a + '•'.repeat(Math.max(2, Math.min(8, b.length))) + c);
function drawAcct() { { const w = store.get('gwho', ''); $('gHint').textContent = w ? `Last time on this computer you used ${w}.` : 'Use the Gmail your host put on the guest list. If you are not sure which one that is, ask them.'; } const on = !!acct.email; $('gOut').hidden = on; $('gIn').hidden = !on; $('gWho').textContent = on ? `Signed in as ${acct.email}. Your progress is saved to your account.` : ''; }
const googleLib = () => (acct.lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { acct.lib = null; no(new Error('Could not reach Google.')); }; document.head.append(s); }));
async function googleStart() {
  sayAcct('One moment…'); try { if (!acct.gid) { const h = await ask('hello'); acct.gid = h.gid || ''; store.set('gid', acct.gid); } if (!acct.gid) return sayAcct('Google sign-in is not set up yet.'); await googleLib(); google.accounts.id.initialize({ client_id: acct.gid, callback: (r) => googleDone(r.credential), ux_mode: 'popup' }); $('gBtn').hidden = true; $('gReal').replaceChildren(); google.accounts.id.renderButton($('gReal'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with' }); sayAcct(''); } catch (e) { sayAcct(e.message || 'Could not reach Google.'); }
}
async function googleDone(credential) {
  sayAcct('Checking…'); let r; try { r = await ask('google', { credential }); } catch { return sayAcct('Could not reach the server.'); } if (!r.ok) return sayAcct(r.banned ? 'This connection is banned. Only the owner can lift it.' : r.error || 'That did not work.');
  role = r.role; acct.email = r.email; store.set('gwho', maskMail(r.email)); window.__acct = 1; store.set('online', 1); sayAcct(''); showOnline(); drawBans(); drawUse(); drawAcct(); sfx('unlock'); meetSave(r.save || { at: 0 });
}
// the account's copy against this computer's copy
function meetSave(s) {
  const mine = packSave(), here = saveSum(mine), there = s.data ? saveSum(s.data) : null; if (!there) { acct.at = 0; pushSave(1); return; } if (s.data === mine) { acct.at = s.at; store.set('syncAt', s.at); return; }
  if (here.runs === 0 && here.ops === 0) return takeSave(s); if (acct.at === s.at) { pushSave(); return; } if (acct.at && !store.get('dirty', 0)) return takeSave(s); askSave(s, here, there);
}
function takeSave(s) { if (game.on && !rangeOn) { setTimeout(takeSave, 15000, s); return; } let d; try { d = JSON.parse(s.data); } catch { return; } if (!d?.profile || typeof d.profile !== 'object') return; store.set('profile_before', store.get('profile', null)); for (const k of syncKeys) if (d[k] !== null && d[k] !== undefined) store.set(k, d[k]); store.set('syncAt', s.at); store.set('dirty', 0); acct.gone = 1; location.reload(); }
function askSave(s, here, there) { const line = (n, q) => `${n}: ${q.runs} job${q.runs === 1 ? '' : 's'} done, ${money(q.cash)}, ${q.ops} on the story map`; $('pickS').hidden = false; $('pickH').textContent = line('This computer', here); $('pickT').textContent = line('Your account', there); $('pickHb').onclick = () => { $('pickS').hidden = true; acct.at = s.at; pushSave(1); }; $('pickTb').onclick = () => takeSave(s); }
async function pushSave(force) {
  if (!acct.email || acct.busy || acct.gone) return; acct.busy = 1; try { const r = await ask('save', { data: packSave(), was: acct.at, force: force ? 1 : 0 }); if (r.clash) { const s = await ask('save'); if (s.ok && s.data) askSave(s, saveSum(packSave()), saveSum(s.data)); } else if (r.ok) { acct.at = r.at; store.set('syncAt', r.at); store.set('dirty', 0); } } catch { /* kept here, sent next time */ } acct.busy = 0;
}
// saved a little after things change, never in the middle of a job, and at most every 45 seconds
function saveSoon() { if (!acct.email || acct.gone) return; store.set('dirty', 1); if (acct.t) return; acct.t = setTimeout(function go() { if (game.on && game.phase !== 'end' && !rangeOn) { acct.t = setTimeout(go, 20000); return; } acct.t = 0; pushSave(); }, 45000); }
addEventListener('visibilitychange', () => { if (document.hidden && acct.email && store.get('dirty', 0) && !(game.on && !rangeOn)) pushSave(); });
async function googleOut() { if (store.get('dirty', 0)) await pushSave(); acct.email = ''; acct.at = 0; store.set('syncAt', 0); store.set('dirty', 0); try { window.google?.accounts?.id?.disableAutoSelect(); } catch { /* fine */ } drawAcct(); $('gBtn').hidden = false; $('gReal').replaceChildren(); netLock(); }
// signed in on an earlier visit: see whether another computer has been busy
async function acctHello(h) { if (h.gid) { acct.gid = h.gid; store.set('gid', h.gid); } if (!h.email) return; acct.email = h.email; window.__acct = 1; drawAcct(); if (h.saveAt && h.saveAt !== acct.at) { const s = await ask('save'); if (s.ok && s.data) meetSave(s); } else if (!h.saveAt || store.get('dirty', 0)) pushSave(); }
drawAcct();
// everything the server holds about you, gone. This computer keeps its own copy until you reset it
let wipeT = 0; async function googleWipe() {
  const b = $('gDel'); if (performance.now() - wipeT > 6000) { wipeT = performance.now(); b.textContent = 'Click again to delete it for good'; setTimeout(() => { b.textContent = 'Delete my online data'; }, 6000); return; } wipeT = 0; b.disabled = true;
  try { const r = await fetch('/save', { method: 'DELETE' }); if (!r.ok) throw new Error(); await googleOut(); sayAcct('Deleted: your online save, your sign-ins and your shared guns.'); } catch { sayAcct('That did not work. Try again in a minute.'); } b.disabled = false; b.textContent = 'Delete my online data';
}
