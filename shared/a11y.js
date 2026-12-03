/* ARKANUM – gemeinsame Barrierefreiheits-Schicht (saasbricks), EUPL-1.2.
   Stellt bereit:
   - Ansagen für Screenreader (aria-live) und Dialog-Verhalten (Fokus, Tab-Falle, Escape)
   - Vorlesen per Web Speech API – ausschließlich mit lokal installierten deutschen Stimmen
   - Einfache Sprache: schaltet Spieltexte per Wörterbuch auf eine einfache Fassung um
   - Darstellung: hoher Kontrast, Schriftgröße, weniger Bewegung, Spieltempo, Ton
   Alle Einstellungen bleiben auf dem Gerät (localStorage „ark1-settings“). */

const KEY = 'ark1-settings';
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const S = { sound: true, motion: mq.matches, slow: false, simple: false, contrast: false, font: 100, rate: 1 };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const el = (tag, props = {}, html = '') => { const n = document.createElement(tag); Object.assign(n, props); if (html) n.innerHTML = html; return n; };
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

let live, kbdHintEl, pauseBtn, paused = false, keyboard = false, cfg = { close: {} };

export const sound = () => S.sound;
export const reduced = () => S.motion;
export const slow = () => S.slow;
export const capFactor = () => (S.slow ? 1.7 : 1);
export const isPaused = () => paused;
export const kbd = () => keyboard;
export const settings = () => ({ ...S });

/* ---------- Darstellung ---------- */
export function applyDisplay() {
  const c = document.documentElement.classList;
  c.toggle('rm', !!S.motion);
  c.toggle('hc', !!S.contrast);
  c.toggle('fs125', +S.font === 125);
  c.toggle('fs150', +S.font === 150);
}

/* ---------- Einfache Sprache ---------- */
let DICT = null, PATS = [];
const recEl = new Map(), recTx = new Map();
const SKIP = 'script,style,svg,canvas,video,noscript,#a11yLive,#opts,#srShards,#kbdHint,.tts,[data-simple-skip]';
const KEEP = 'button,input,img,canvas,video,svg,[id],a';
function lookup(k) {
  if (!DICT || !k) return null;
  if (Object.prototype.hasOwnProperty.call(DICT, k)) return DICT[k];
  for (const [re, to] of PATS) { const m = k.match(re); if (m) return typeof to === 'function' ? to(m, lookup) : k.replace(re, to); }
  return null;
}
const stripTags = (s) => String(s).replace(/<[^>]+>/g, '');
/** Text in der aktiven Sprachfassung (für Ansagen und Vorlesen). */
export function t(s) {
  if (!S.simple || s == null) return s;
  const v = lookup(norm(s));
  return v == null ? s : stripTags(v);
}
let applying = false;
function walk(node) {
  for (const c of node.children) {
    if (c.matches(SKIP)) continue;
    const rec = recEl.get(c);
    if (!(rec && c.innerHTML === rec.simple)) {
      const v = c.children.length && c.querySelector(KEEP) ? null : lookup(norm(c.textContent));
      if (v != null && norm(c.textContent)) {
        const orig = c.innerHTML; c.innerHTML = v; recEl.set(c, { orig, simple: c.innerHTML }); continue;
      }
    } else continue;
    for (const n of c.childNodes) {
      if (n.nodeType !== 3) continue;
      const r = recTx.get(n);
      if (r && n.nodeValue === r.simple) continue;
      const k = norm(n.nodeValue);
      const v = k ? lookup(k) : null;
      if (v != null) {
        const lead = /^\s/.test(n.nodeValue) ? ' ' : '', trail = /\s$/.test(n.nodeValue) ? ' ' : '';
        const orig = n.nodeValue; n.nodeValue = lead + stripTags(v) + trail; recTx.set(n, { orig, simple: n.nodeValue });
      }
    }
    walk(c);
  }
}
let simpleMO = null, queued = false;
function simplifyAll() {
  if (!S.simple || !DICT) return;
  applying = true;
  try { walk(document.body); } finally { applying = false; simpleMO && simpleMO.takeRecords(); }
}
function unsimplifyAll() {
  applying = true;
  try {
    for (const [e, r] of recEl) if (e.isConnected && e.innerHTML === r.simple) e.innerHTML = r.orig;
    for (const [n, r] of recTx) if (n.isConnected && n.nodeValue === r.simple) n.nodeValue = r.orig;
    recEl.clear(); recTx.clear();
  } finally { applying = false; simpleMO && simpleMO.takeRecords(); }
}
function setupSimple(dict) {
  if (!dict) return;
  DICT = dict.exact || {}; PATS = dict.patterns || [];
  simpleMO = new MutationObserver(() => {
    if (applying || !S.simple || queued) return;
    queued = true; queueMicrotask(() => { queued = false; simplifyAll(); });
  });
  simpleMO.observe(document.body, { childList: true, characterData: true, subtree: true });
  simplifyAll();
}

/* ---------- Vorlesen (nur lokale deutsche Stimmen) ---------- */
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voice = null, speakingBtn = null;
const speakTargets = [];
function pickVoice() {
  if (!synth) return null;
  const rank = (v) => ({ 'de-de': 0, 'de-at': 1, 'de-ch': 2 }[v.lang.replace('_', '-').toLowerCase()] ?? 3);
  // localService === true: Die Stimme rechnet auf dem Gerät. Online-Stimmen (z. B. „Google Deutsch“) senden Text an Server Dritter und sind ausgeschlossen.
  const vs = synth.getVoices().filter((v) => v.localService === true && /^de([-_]|$)/i.test(v.lang));
  vs.sort((a, b) => rank(a) - rank(b) || (b.default ? 1 : 0) - (a.default ? 1 : 0));
  return vs[0] || null;
}
function updateVoice() {
  voice = pickVoice();
  document.documentElement.classList.toggle('no-tts', !voice);
  const hint = document.getElementById('oTtsHint'), set = document.getElementById('oRateSet');
  if (hint) hint.hidden = !!voice;
  if (set) set.hidden = !voice;
}
export const ttsAvailable = () => !!voice;
const ICON_SPEAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>';
function markBtn(b, on) {
  if (!b) return;
  b.setAttribute('aria-pressed', String(on));
  const label = b.querySelector('span');
  b.innerHTML = (on ? ICON_STOP : ICON_SPEAK) + (label ? `<span>${on ? 'Stopp' : 'Vorlesen'}</span>` : '');
}
/** Laufendes Vorlesen abbrechen. */
export function stopSpeech() {
  if (synth && (speakingBtn || synth.speaking || synth.pending)) synth.cancel();
  if (speakingBtn) { markBtn(speakingBtn, false); speakingBtn = null; }
}
/** Text vorlesen (nur auf Knopfdruck aufgerufen). */
export function speak(text, btn = null) {
  stopSpeech();
  if (!voice || !text) return;
  const parts = String(text).split(/(?<=[.!?…:])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return;
  speakingBtn = btn; markBtn(btn, true);
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.voice = voice; u.lang = voice.lang; u.rate = +S.rate || 1;
    if (i === parts.length - 1) u.onend = u.onerror = () => { if (speakingBtn === btn) { markBtn(btn, false); speakingBtn = null; } };
    synth.speak(u);
  });
}
const TTS_HIDE = 'button,.tts,.sr-only,[data-tts-skip],.stars,.row,.legal,.kbdinfo,input,label.small,.lbl';
function textOf(container, textSel) {
  if (textSel) return [...container.querySelectorAll(textSel)].map((n) => n.innerText).join('\n');
  const hide = [...container.querySelectorAll(TTS_HIDE)];
  hide.forEach((n) => n.classList.add('tts-hidden'));
  const s = container.innerText;
  hide.forEach((n) => n.classList.remove('tts-hidden'));
  return s;
}
function attachSpeak(container, o) {
  if (container.querySelector(':scope .tts[data-tts]')) return;
  const b = el('button', { type: 'button', className: o.withText ? 'btn alt tts tts-text' : 'tts' }, ICON_SPEAK + (o.withText ? '<span>Vorlesen</span>' : ''));
  b.dataset.tts = '1';
  b.setAttribute('aria-pressed', 'false');
  const lab = o.labelSel && container.querySelector(o.labelSel);
  const name = lab ? `Vorlesen: ${norm(lab.textContent)}` : (o.label || 'Vorlesen');
  if (!o.withText || name !== 'Vorlesen') b.setAttribute('aria-label', o.withText ? `Vorlesen: ${name.replace(/^Vorlesen:?\s*/, '')}` : name);
  b.title = name;
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (speakingBtn === b) { stopSpeech(); return; }
    speak(textOf(container, o.textSel), b);
  });
  const into = o.into ? container.querySelector(o.into) : null;
  if (into) into.appendChild(b); else container.prepend(b);
}
function ensureSpeak() {
  for (const o of speakTargets) document.querySelectorAll(o.sel).forEach((c) => attachSpeak(c, o));
  if (speakingBtn && !speakingBtn.isConnected) stopSpeech();
}
function setupSpeech(targets = []) {
  speakTargets.push(...targets);
  updateVoice();
  if (synth) {
    synth.addEventListener ? synth.addEventListener('voiceschanged', updateVoice) : (synth.onvoiceschanged = updateVoice);
    setTimeout(updateVoice, 400);
  }
  ensureSpeak();
  new MutationObserver(() => ensureSpeak()).observe(document.body, { childList: true, subtree: true });
  addEventListener('pagehide', stopSpeech);
}

/** Für Seiten ohne Spiel (Landing Page): Darstellung aus den Einstellungen und Vorlese-Knöpfe. */
export function initSpeech(options = {}) {
  applyDisplay();
  setupSpeech(options.speak || []);
}

/* ---------- Ansagen, Hinweise, Pause ---------- */
/** Text für Screenreader ansagen (höflich, unterbricht nicht). */
export function announce(text) {
  if (!live || !text) return;
  live.textContent = '';
  setTimeout(() => { live.textContent = stripTags(t(text)); }, 60);
}
/** Kurzer sichtbarer Tastatur-Hinweis am unteren Rand (null = ausblenden). */
export function kbdHint(text) {
  if (!kbdHintEl) return;
  kbdHintEl.textContent = text || '';
  kbdHintEl.hidden = !text;
}
/** Pause-Knopf für automatisch ablaufende Inhalte (Film) ein-/ausblenden. */
export function pausable(on) {
  if (!pauseBtn) return;
  if (!on) setPaused(false);
  pauseBtn.classList.toggle('hide', !on);
}
function setPaused(p) {
  paused = p;
  if (!pauseBtn) return;
  pauseBtn.setAttribute('aria-pressed', String(p));
  pauseBtn.innerHTML = (p ? ICON_PLAY : ICON_PAUSE) + `<span>${p ? 'Weiter' : 'Pause'}</span>`;
  pauseBtn.setAttribute('aria-label', p ? 'Weiter' : 'Pause');
  pauseBtn.title = p ? 'Film fortsetzen' : 'Film anhalten';
}
/** Fokus auf ein Ziel setzen (z. B. Überschrift der Kapitelkarte). */
export function reveal(target) {
  if (!target) return;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  setTimeout(() => target.focus({ preventScroll: true }), 80);
}

/* ---------- Dialoge ---------- */
const openDialogs = () => [...document.querySelectorAll('.ov')].filter((o) => !o.classList.contains('hide') && o.closest('noscript') === null);
export const dialogOpen = () => openDialogs().length > 0;
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
const state = new WeakMap();

function focusTitle(ov) {
  const t0 = ov.querySelector('.stamp,h1,h2,h3') || ov.querySelector(FOCUSABLE);
  if (!t0) return;
  if (!t0.matches(FOCUSABLE)) t0.setAttribute('tabindex', '-1');
  setTimeout(() => t0.focus({ preventScroll: true }), 30);
}
function prepare(ov, i) {
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  const h = ov.querySelector('.stamp,h1,h2,h3');
  if (h) { if (!h.id) h.id = `dlg-h-${ov.id || i}-${Math.random().toString(36).slice(2, 6)}`; ov.setAttribute('aria-labelledby', h.id); }
}
function syncDialogs() {
  const all = [...document.querySelectorAll('.ov')];
  all.forEach((ov, i) => {
    const vis = !ov.classList.contains('hide');
    const st = state.get(ov) || { vis: false, opener: null };
    if (vis && !st.vis) { prepare(ov, i); st.opener = document.activeElement; focusTitle(ov); }
    if (!vis && st.vis) {
      if (speakingBtn && ov.contains(speakingBtn)) stopSpeech();
      const o = st.opener;
      const ok = (n) => n && n.isConnected && n !== document.body && !n.closest('.ov.hide') && n.offsetParent !== null;
      setTimeout(() => {
        if (dialogOpen()) return;
        const home = cfg.home && document.querySelector(cfg.home);
        const target = ok(o) ? o : ok(home) ? home : null;
        if (target && (!document.activeElement || document.activeElement === document.body)) target.focus({ preventScroll: true });
      }, 30);
    }
    st.vis = vis; state.set(ov, st);
  });
  // Hintergrund für Screenreader und Tastatur stilllegen, solange ein Dialog offen ist
  const top = openDialogs().pop();
  [...document.body.children].forEach((c) => {
    if (c === live || c.tagName === 'SCRIPT' || c.tagName === 'NOSCRIPT') return;
    const shouldInert = !!top && c !== top && !c.contains(top);
    if (shouldInert && !c.inert) { c.inert = true; c.dataset.a11yInert = '1'; }
    if (!shouldInert && c.dataset.a11yInert) { c.inert = false; delete c.dataset.a11yInert; }
  });
}

/* ---------- Icons ---------- */
const ICON_GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>';

/* ---------- Einstellungsdialog ---------- */
function radios(name, legend, id, items, cur) {
  return `<fieldset class="opt optset" id="${id}"><legend><b>${legend}</b></legend><span class="optrow">${items.map(([v, l]) =>
    `<label><input type="radio" name="${name}" value="${v}"${+v === +cur ? ' checked' : ''}> ${l}</label>`).join('')}</span></fieldset>`;
}
function buildOptions(hud) {
  const btn = el('button', { className: 'btn alt', id: 'bOpt', type: 'button', title: 'Optionen' }, ICON_GEAR + '<span>Optionen</span>');
  btn.setAttribute('aria-label', 'Optionen');
  hud.appendChild(btn);
  const ov = el('div', { className: 'ov hide', id: 'opts' }, `<div class="panel" style="width:min(560px,100%)">
    <span class="kick">Einstellungen</span><h2>So spielst du am besten</h2>
    <label class="opt"><input type="checkbox" id="oSound"><span><b>Töne</b><span>Klick- und Erfolgsgeräusche.</span></span></label>
    <label class="opt"><input type="checkbox" id="oMotion"><span><b>Weniger Bewegung</b><span>Kein Konfetti, kein Aufblitzen, ruhigere Drehung.</span></span></label>
    <label class="opt"><input type="checkbox" id="oSlow"><span><b>Langsames Spieltempo</b><span>Der Film läuft langsamer, Untertitel und Hinweise bleiben länger stehen.</span></span></label>
    <label class="opt"><input type="checkbox" id="oSimple"><span><b>Einfache Sprache</b><span>Kurze Sätze. Schwierige Wörter werden erklärt.</span></span></label>
    <label class="opt"><input type="checkbox" id="oContrast"><span><b>Hoher Kontrast</b><span>Schwarze Schrift und deutliche Ränder.</span></span></label>
    ${radios('oFont', 'Schriftgröße', 'oFontSet', [[100, 'Normal'], [125, 'Groß'], [150, 'Sehr groß']], S.font)}
    ${radios('oRate', 'Vorlesetempo', 'oRateSet', [[0.75, 'Langsam'], [1, 'Normal'], [1.25, 'Schnell']], S.rate)}
    <p class="small opthint" id="oTtsHint" hidden><b>Vorlesen:</b> Auf diesem Gerät ist keine deutsche Stimme installiert, die ohne Internet funktioniert. Deshalb gibt es hier kein Vorlesen. So installierst du eine Stimme: iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch. Mac: Systemeinstellungen → Bedienungshilfen → Gesprochene Inhalte. Windows: Einstellungen → Zeit und Sprache → Sprache → Deutsch → Sprachausgabe. Android: Einstellungen → Text-in-Sprache-Ausgabe → Sprachdaten installieren. Danach die Seite neu laden.</p>
    <p class="small" style="margin:10px 0 0">Alles wird nur auf diesem Gerät gespeichert.</p>
    <div class="row"><button class="btn" id="oClose" type="button">Fertig</button></div></div>`);
  document.body.appendChild(ov);
  const bind = (id, k, after) => { const i = ov.querySelector('#' + id); i.checked = !!S[k]; i.onchange = () => { S[k] = i.checked; save(); applyDisplay(); after && after(i.checked); }; };
  bind('oSound', 'sound'); bind('oMotion', 'motion'); bind('oSlow', 'slow'); bind('oContrast', 'contrast');
  bind('oSimple', 'simple', (on) => { stopSpeech(); on ? simplifyAll() : unsimplifyAll(); });
  ov.querySelectorAll('input[name="oFont"]').forEach((r) => { r.onchange = () => { S.font = +r.value; save(); applyDisplay(); }; });
  ov.querySelectorAll('input[name="oRate"]').forEach((r) => { r.onchange = () => { S.rate = +r.value; save(); stopSpeech(); }; });
  btn.onclick = () => ov.classList.remove('hide');
  ov.querySelector('#oClose').onclick = () => ov.classList.add('hide');
  cfg.close.opts = 'oClose';
}

/**
 * Initialisierung für die Spiele.
 * @param {object} options
 *   close:   Dialog-ID -> ID des Knopfs, den Escape auslöst
 *   refocus: IDs von Containern, deren neu gerenderter Inhalt den Fokus auf die Überschrift setzt
 *   home:    Selektor für den Fokus nach dem Schließen eines Dialogs ohne Auslöser
 *   regions: Selektor -> Name einer Region (Landmarke); hidden: Selektoren mit aria-hidden
 *   pause:   Pause-Knopf für den Film
 *   simple:  Wörterbuch {exact:{Original: Einfach}, patterns:[[RegExp, Ersatz]]}
 *   speak:   [{sel, label, into, withText, textSel}] – wo Vorlese-Knöpfe hinkommen
 */
export function init(options = {}) {
  cfg = { ...cfg, ...options, close: { ...(options.close || {}) } };
  live = el('div', { id: 'a11yLive', className: 'sr-only' });
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  document.body.appendChild(live);
  kbdHintEl = el('div', { id: 'kbdHint', hidden: true });
  kbdHintEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(kbdHintEl);

  for (const [sel, label] of Object.entries(cfg.regions || {})) {
    const n = document.querySelector(sel);
    if (n) { n.setAttribute('role', 'region'); n.setAttribute('aria-label', label); }
  }
  (cfg.hidden || []).forEach((sel) => document.querySelectorAll(sel).forEach((n) => n.setAttribute('aria-hidden', 'true')));
  const hud = document.querySelector(cfg.hud || '.hud');
  if (hud) {
    hud.querySelectorAll('button[title]').forEach((b) => { if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', b.title); });
    if (cfg.pause) {
      pauseBtn = el('button', { className: 'btn alt hide', id: 'bPause', type: 'button' });
      hud.appendChild(pauseBtn);
      setPaused(false);
      pauseBtn.onclick = () => setPaused(!paused);
    }
    buildOptions(hud);
  }
  applyDisplay();
  setupSimple(cfg.simple);
  setupSpeech(cfg.speak || []);

  addEventListener('keydown', (e) => {
    keyboard = true;
    const top = openDialogs().pop();
    if (!top) return;
    if (e.key === 'Escape') {
      const id = cfg.close[top.id];
      const b = id && document.getElementById(id);
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === 'Tab') {
      const f = [...top.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !top.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
  addEventListener('pointerdown', () => { keyboard = false; kbdHint(null); }, true);

  const mo = new MutationObserver((list) => {
    let changed = false;
    for (const m of list) {
      if (m.type === 'attributes' && m.target.classList && m.target.classList.contains('ov')) changed = true;
      if (m.type === 'childList' && (cfg.refocus || []).includes(m.target.id) && m.addedNodes.length) {
        const ov = m.target.closest('.ov');
        if (ov && !ov.classList.contains('hide')) { prepare(ov, 0); focusTitle(ov); }
      }
    }
    if (changed) syncDialogs();
  });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
  syncDialogs();
}
