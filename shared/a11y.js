/* ARKANUM – gemeinsame Barrierefreiheits-Schicht (saasbricks), EUPL-1.2.
   Stellt bereit: Vorlese-Ansagen (aria-live), Dialog-Verhalten (Fokus, Tab-Falle, Escape),
   Einstellungen (Ton, Bewegung, Film-Tempo, gespeichert nur lokal), Pause für den Film,
   Tastatur-Hinweise. Die Spiele rufen init() auf und nutzen die Abfragen. */

const KEY = 'ark1-settings';
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let S = { sound: true, motion: mq.matches, slow: false };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const el = (tag, props = {}, html = '') => { const n = document.createElement(tag); Object.assign(n, props); if (html) n.innerHTML = html; return n; };

let live, kbdHintEl, pauseBtn, paused = false, keyboard = false, cfg = { close: {} };

export const sound = () => S.sound;
export const reduced = () => S.motion;
export const capFactor = () => (S.slow ? 1.7 : 1);
export const isPaused = () => paused;
export const kbd = () => keyboard;

/** Text für Screenreader ansagen (höflich, unterbricht nicht). */
export function announce(text) {
  if (!live || !text) return;
  live.textContent = '';
  setTimeout(() => { live.textContent = String(text).replace(/<[^>]+>/g, ''); }, 60);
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

/** Element sichtbar machen und Fokus auf ein Ziel setzen (z. B. Kapitelkarte). */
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
  const t = ov.querySelector('.stamp,h1,h2,h3') || ov.querySelector(FOCUSABLE);
  if (!t) return;
  if (!t.matches(FOCUSABLE)) t.setAttribute('tabindex', '-1');
  setTimeout(() => t.focus({ preventScroll: true }), 30);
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

function applyMotion() { document.documentElement.classList.toggle('rm', S.motion); }

function buildOptions(hud) {
  const btn = el('button', { className: 'btn alt', id: 'bOpt', type: 'button', title: 'Optionen' }, ICON_GEAR + '<span>Optionen</span>');
  btn.setAttribute('aria-label', 'Optionen');
  hud.appendChild(btn);
  const ov = el('div', { className: 'ov hide', id: 'opts' }, `<div class="panel" style="width:min(520px,100%)">
    <span class="kick">Einstellungen</span><h2>So spielst du am besten</h2>
    <label class="opt"><input type="checkbox" id="oSound"><span><b>Töne</b><span>Klick- und Erfolgsgeräusche.</span></span></label>
    <label class="opt"><input type="checkbox" id="oMotion"><span><b>Weniger Bewegung</b><span>Kein Konfetti, kein Aufblitzen, ruhigere Drehung.</span></span></label>
    <label class="opt"><input type="checkbox" id="oSlow"><span><b>Langsamere Untertitel</b><span>Mehr Zeit zum Lesen im Film.</span></span></label>
    <p class="small" style="margin:10px 0 0">Wird nur auf diesem Gerät gespeichert.</p>
    <div class="row"><button class="btn" id="oClose" type="button">Fertig</button></div></div>`);
  document.body.appendChild(ov);
  const bind = (id, k) => { const i = ov.querySelector('#' + id); i.checked = S[k]; i.onchange = () => { S[k] = i.checked; save(); applyMotion(); }; };
  bind('oSound', 'sound'); bind('oMotion', 'motion'); bind('oSlow', 'slow');
  btn.onclick = () => ov.classList.remove('hide');
  ov.querySelector('#oClose').onclick = () => ov.classList.add('hide');
  cfg.close.opts = 'oClose';
}

/**
 * Initialisierung.
 * @param {{hud?:string, close?:Object<string,string>, pause?:boolean, refocus?:string[]}} options
 *   close: Dialog-ID -> ID des Knopfs, den Escape auslöst.
 *   refocus: IDs von Containern, deren neu gerenderter Inhalt den Fokus auf die Überschrift setzt.
 *   home: Selektor für das Element, das den Fokus bekommt, wenn ein Dialog schließt und kein Auslöser mehr da ist.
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

  // Landmarken: jeder sichtbare Bereich gehört zu einer benannten Region
  for (const [sel, label] of Object.entries(cfg.regions || {})) {
    const n = document.querySelector(sel);
    if (n) { n.setAttribute('role', 'region'); n.setAttribute('aria-label', label); }
  }
  (cfg.hidden || []).forEach((sel) => document.querySelectorAll(sel).forEach((n) => n.setAttribute('aria-hidden', 'true')));
  const hud = document.querySelector(cfg.hud || '.hud');
  if (hud) {
    // Zugängliche Namen für Icon-Knöpfe (Text ist auf kleinen Bildschirmen ausgeblendet)
    hud.querySelectorAll('button[title]').forEach((b) => { if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', b.title); });
    if (cfg.pause) {
      pauseBtn = el('button', { className: 'btn alt hide', id: 'bPause', type: 'button' });
      hud.appendChild(pauseBtn);
      setPaused(false);
      pauseBtn.onclick = () => setPaused(!paused);
    }
    buildOptions(hud);
  }
  applyMotion();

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
