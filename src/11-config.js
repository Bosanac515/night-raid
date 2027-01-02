// ===== Everything a player can change. One object, saved in the browser, kept through progress resets =====
const CFG0 = {
  fov: 76, sens: 1, adsSens: 1, invY: 0, adsHold: 1, crouchHold: 0, sprintT: 0, shake: 1, bob: 1, wheelSwap: 1, toasts: 1, leanHold: 0, leanAim: 1, pLean: 1,
  px: 'normal', perf: 'auto', lens: 0, shadows: 1, bright: 1, fps: 0, sky: 1, look: 'toon', shq: 1, soft: 0, ao: 0, bloom: 1, rays: 0, aa: 0, surf: 0, goal: 60,
  vMaster: 0.8, vMusic: 0.7, vFx: 1, vVoice: 1, vFoe: 1, vNarr: 1, cap: 1, muteBlur: 1,
  hud: 1, crossC: '#ffffff', crossS: 1, dot: 1, hitm: 1, map: 1, compass: 1, feed: 1, foeC: '#ff4a3d', subs: 1, calm: 0, scr: 'tidy', bars: 1, talkS: 'bub', subSz: 1, subBg: 1, hObj: 1, hGun: 1, hSquad: 1, hMark: 1, hNames: 1, hXp: 1, stat: 1,
  pSX: 1, pSY: 1, pAds: 0.7, pDzL: 0.14, pDzR: 0.12, pInv: 0, pCurve: 1, pAssist: 2, pRumble: 0.8, pSwap: 0, pGlyph: 'auto', pTrig: 0.25,
};
const cfg = Object.assign({}, CFG0, store.get('cfg', null) || { sens: store.get('sens', 1), adsHold: store.get('adsHold', true) ? 1 : 0, px: store.get('pixels', 'normal'), perf: store.get('perf', 'auto'), lens: store.get('lens', false) ? 1 : 0, vMaster: store.get('vol', 0.8) });
const saveCfg = () => store.set('cfg', cfg);
// ---- what every key does. The first code is the one the game itself listens for; yours are translated into it
const ACTS = [
  ['Moving', [['KeyW', 'Forward'], ['KeyS', 'Back'], ['KeyA', 'Left'], ['KeyD', 'Right'], ['Space', 'Jump, climb'], ['ShiftLeft', 'Run'], ['KeyC', 'Crouch, slide']]],
  ['Fighting', [['Mouse0', 'Fire'], ['Mouse2', 'Aim'], ['KeyR', 'Reload'], ['KeyV', 'Bonk, takedown'], ['KeyG', 'Explosive'], ['KeyT', 'Gadget'], ['Digit4', 'Strap on armor'], ['Digit5', 'Shield'], ['Digit1', 'Main gun'], ['Digit2', 'Second gun'], ['Digit3', 'Melee'], ['KeyY', 'Inspect your weapon'], ['Comma', 'Lean left (or Q while aiming)'], ['Period', 'Lean right (or E while aiming)']]],
  ['Hands and stealth', [['KeyF', 'Use'], ['KeyE', 'Drag, let go'], ['KeyU', 'Whistle'], ['KeyL', 'Night vision or torch'], ['KeyZ', 'Mark a guard or ping (hold: sync fire)']]],
  ['Squad', [['KeyQ', 'Orders (hold)'], ['KeyB', 'Emotes (hold)'], ['Tab', 'Inventory, scoreboard (hold)'], ['KeyX', 'Class kit'], ['Digit6', 'Master move'], ['KeyH', 'Swap teammate'], ['KeyN', 'Walkie-talkie (hold)'], ['KeyM', 'Proximity mic'], ['KeyJ', 'Map']]],
  ['Menu', [['KeyP', 'Pause'], ['F1', 'Key hints']]],
];
const ACT_ALL = ACTS.flatMap((g) => g[1].map((a) => a[0])), ACT_N = Object.fromEntries(ACTS.flatMap((g) => g[1]));
const binds = Object.assign({}, store.get('binds', {}));   // action -> the key you chose
const bindOf = (a) => (a in binds ? binds[a] : a);
let keyMap = {}; const buildKeys = () => { keyMap = {}; for (const a of ACT_ALL) { const k = bindOf(a); if (k) keyMap[k] = a; } if (!('ShiftRight' in keyMap) && !('ShiftLeft' in binds)) keyMap.ShiftRight = 'ShiftLeft'; }; buildKeys();
// your key -> the action's own code. A key whose job you moved elsewhere does nothing
const keyIn = (c) => keyMap[c] || (ACT_ALL.includes(c) ? '' : c);
function setBind(a, k) { const other = ACT_ALL.find((q) => q !== a && bindOf(q) === k), was = bindOf(a); if (k === a) delete binds[a]; else binds[a] = k; if (other) { if (was === other) delete binds[other]; else binds[other] = was; } store.set('binds', binds); buildKeys(); return other; }
const KEY_N = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Right Alt', Tab: 'Tab', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Enter: 'Enter', Backspace: 'Backspace', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5' };
const codeName = (c) => (!c ? 'None' : KEY_N[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num '));
// ---- controller: each button has a tap and a hold. Numbers are the browser's standard layout
const PAD_BTN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const PAD0 = { 0: ['Space', ''], 1: ['KeyC', ''], 2: ['use', 'KeyE'], 3: ['swap', 'Digit3'], 4: ['KeyT', 'KeyL'], 5: ['KeyG', ''], 6: ['Mouse2', ''], 7: ['Mouse0', ''], 8: ['KeyX', 'Digit6'], 9: ['KeyP', 'KeyJ'], 10: ['ShiftLeft', ''], 11: ['KeyV', ''], 12: ['Digit4', 'Tab'], 13: ['KeyU', 'Digit5'], 14: ['KeyZ', 'KeyQ'], 15: ['KeyY', 'KeyB'] };
const padMap = JSON.parse(JSON.stringify(Object.assign({}, PAD0, store.get('padmap', {}))));
const padBtnOf = (a) => { for (const k of [0, 1]) for (const b of PAD_BTN) if (padMap[b]?.[k] === a) return [b, k]; if (a === 'KeyF' || a === 'KeyR') { const q = padBtnOf('use'); return q; } return null; };
const PAD_LAYOUT = { 'Night Raid': {}, 'Jump on shoulder': { 4: ['Space', ''], 0: ['KeyT', ''] }, 'Tactical': { 1: ['KeyV', ''], 11: ['KeyC', ''] }, 'Left handed triggers': { 6: ['Mouse0', ''], 7: ['Mouse2', ''], 4: ['KeyG', ''], 5: ['KeyT', ''] } };
