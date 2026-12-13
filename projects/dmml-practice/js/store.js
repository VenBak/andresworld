// Everything is kept in localStorage under one key, and can be exported/imported as JSON.
const KEY = 'dmml-midterm-practice-v1';

const blank = () => ({
  app: 'dmml-midterm-practice', version: 1, created: Date.now(),
  attempts: [], // {qid, topic, title, src, correct, chosen, ts, ms, sid}
  sessions: [], // finished sessions
  active: null, // session in progress
  flags: {}, // qid -> true (starred for later)
  open: {}, // qid -> {pts, max, text, ts}  self-graded open questions
  notes: {}, // qid -> text
  settings: { minutesPerQuestion: 3, mockLength: 19, mixPast: true, conceptWeight: 0.8 },
});

let state = load();
let memoryOnly = false;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return migrate(JSON.parse(raw));
  } catch (e) { memoryOnly = true; return blank(); }
}

function migrate(s) {
  const b = blank();
  return { ...b, ...s, settings: { ...b.settings, ...(s.settings || {}) }, flags: s.flags || {}, open: s.open || {}, notes: s.notes || {}, attempts: s.attempts || [], sessions: s.sessions || [] };
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); memoryOnly = false; } catch (e) { memoryOnly = true; }
}

export const S = () => state;
export const isMemoryOnly = () => memoryOnly;
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function recordAttempt(a) { state.attempts.push({ ts: Date.now(), ...a }); save(); }
export function toggleFlag(qid) { if (state.flags[qid]) delete state.flags[qid]; else state.flags[qid] = true; save(); return !!state.flags[qid]; }

export function setActive(sess) { state.active = sess; save(); }
export function finishActive() {
  const s = state.active; if (!s) return null;
  s.finished = Date.now();
  state.sessions.push(s); state.active = null; save();
  return s;
}

export function exportJSON() { return JSON.stringify({ ...state, exported: new Date().toISOString() }, null, 1); }

export function importJSON(text, mode = 'merge') {
  const inc = migrate(JSON.parse(text));
  if (inc.app && inc.app !== 'dmml-midterm-practice') throw new Error('This file is not a DMML practice export.');
  if (mode === 'replace') { state = inc; save(); return { attempts: inc.attempts.length, sessions: inc.sessions.length }; }
  const ak = new Set(state.attempts.map((a) => `${a.qid}|${a.ts}`));
  let na = 0, ns = 0;
  for (const a of inc.attempts) if (!ak.has(`${a.qid}|${a.ts}`)) { state.attempts.push(a); na++; }
  const sk = new Set(state.sessions.map((s) => s.id));
  for (const s of inc.sessions) if (!sk.has(s.id)) { state.sessions.push(s); ns++; }
  state.attempts.sort((a, b) => a.ts - b.ts); state.sessions.sort((a, b) => a.started - b.started);
  Object.assign(state.flags, inc.flags); Object.assign(state.notes, inc.notes);
  for (const [k, v] of Object.entries(inc.open)) if (!state.open[k] || state.open[k].ts < v.ts) state.open[k] = v;
  save();
  return { attempts: na, sessions: ns };
}

export function resetAll() { state = blank(); save(); }

// ---------- derived statistics ----------
export function topicStats() {
  const out = {};
  for (const a of state.attempts) {
    const t = (out[a.topic] ||= { n: 0, ok: 0, recent: [] });
    t.n++; if (a.correct) t.ok++; t.recent.push(a.correct ? 1 : 0);
  }
  for (const k in out) {
    const r = out[k].recent.slice(-12);
    out[k].recentAcc = r.reduce((s, v) => s + v, 0) / r.length;
  }
  return out;
}

// Latest attempt per question; mistakes = questions whose latest attempt was wrong.
export function latestByQuestion() {
  const m = new Map();
  for (const a of state.attempts) m.set(a.qid, a);
  return m;
}
export function mistakes() { return [...latestByQuestion().values()].filter((a) => !a.correct).sort((a, b) => b.ts - a.ts); }

export function streakDays() {
  const days = new Set(state.attempts.map((a) => new Date(a.ts).toDateString()));
  let n = 0; const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
