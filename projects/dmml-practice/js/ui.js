import { findPast } from './data/pastExams.js';
import { buildGenerated } from './gen/index.js';
import { topicById } from './data/topics.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const MATH_OPTS = {
  delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
  throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
};
export function math(el) {
  if (!el) return;
  if (window.renderMathInElement) { try { window.renderMathInElement(el, MATH_OPTS); } catch (e) { console.warn(e); } return; }
  // KaTeX still loading (or blocked): retry a few times.
  let tries = 0;
  const t = setInterval(() => {
    if (window.renderMathInElement) { clearInterval(t); try { window.renderMathInElement(el, MATH_OPTS); } catch (e) { /* ignore */ } }
    else if (++tries > 40) clearInterval(t);
  }, 150);
}

export function questionFor(qid) {
  if (qid.startsWith('past:')) return findPast(qid);
  const m = qid.match(/^gen:([^:]+):(\d+)$/);
  return m ? buildGenerated(m[1], +m[2]) : null;
}

export const topicName = (id) => topicById[id]?.name || id;
export const topicShort = (id) => topicById[id]?.short || id;

export function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}

// In-page confirm dialog (window.confirm is blocked in some frames).
export function confirmBox(text, okLabel = 'Yes', cancelLabel = 'Cancel') {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true"><p>${text}</p><div class="btns"><button class="btn ghost" data-v="0">${cancelLabel}</button><button class="btn primary" data-v="1">${okLabel}</button></div></div>`;
    document.body.append(d);
    const done = (v) => { d.remove(); document.removeEventListener('keydown', key); res(v); };
    const key = (e) => { if (e.key === 'Escape') done(false); };
    document.addEventListener('keydown', key);
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) done(b.dataset.v === '1'); else if (e.target === d) done(false); });
    d.querySelector('[data-v="1"]').focus();
  });
}

export const fmtDate = (ts) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + new Date(ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
export const fmtDur = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
export const pctTxt = (x) => `${Math.round(100 * x)}%`;
export const grade = (score, total) => Math.max(1, Math.min(10, 1 + (9 * score) / total));
