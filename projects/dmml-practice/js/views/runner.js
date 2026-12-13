// Question session runner: practice mode (instant feedback) and exam mode (submit at the end).
import { S, save, uid, recordAttempt, toggleFlag, setActive, finishActive } from '../store.js';
import { $, $$, math, questionFor, topicName, toast, confirmBox, fmtDur } from '../ui.js';
import { LETTERS, esc } from '../util.js';

const cache = new Map();
export function getQ(qid) {
  if (!cache.has(qid)) cache.set(qid, questionFor(qid));
  return cache.get(qid);
}
export function primeCache(q) { cache.set(q.id, q); }

export function newSession({ kind, title, mode, qids, examId, minutes }) {
  const s = {
    id: uid(), kind, title, mode, examId: examId || null, qids, idx: 0,
    answers: {}, checked: {}, openPts: {}, ms: {}, started: Date.now(),
  };
  if (mode === 'exam') s.endsAt = s.started + (minutes ?? qids.length * S().settings.minutesPerQuestion) * 60000;
  setActive(s);
  location.hash = 'session';
}

let timerH = null, shownAt = 0;

function stamp(s) {
  const q = s.qids[s.idx];
  if (shownAt) s.ms[q] = (s.ms[q] || 0) + (Date.now() - shownAt);
  shownAt = Date.now();
}

export function renderRunner(root) {
  const s = S().active;
  clearInterval(timerH);
  if (!s) {
    root.innerHTML = `<section class="band"><div class="wrap empty"><h2>No session in progress</h2><p>Start one from the dashboard.</p><a class="btn primary" href="#home">Go to dashboard</a></div></section>`;
    return;
  }
  shownAt = Date.now();
  root.innerHTML = `
  <section class="run band">
    <div class="wrap">
      <header class="run-head">
        <div><p class="kicker">${s.mode === 'exam' ? 'Exam mode' : 'Practice mode'} · ${esc(s.kind)}</p><h1 class="run-title">${esc(s.title)}</h1></div>
        <div class="run-meta"><span id="clock" class="clock" aria-live="off"></span><button class="btn ghost sm" id="endBtn">${s.mode === 'exam' ? 'Submit exam' : 'Finish'}</button></div>
      </header>
      <nav class="qnav" id="qnav" aria-label="Questions"></nav>
      <article class="qcard" id="qcard"></article>
      <footer class="run-foot">
        <button class="btn ghost" id="prevBtn">← Previous</button>
        <button class="btn ghost" id="flagBtn" aria-pressed="false">☆ Star</button>
        <button class="btn primary" id="nextBtn">Next →</button>
      </footer>
      <p class="hint">Keys: <kbd>1</kbd>–<kbd>4</kbd> or <kbd>A</kbd>–<kbd>D</kbd> to answer, <kbd>←</kbd>/<kbd>→</kbd> to move, <kbd>S</kbd> to star.</p>
    </div>
  </section>`;
  $('#prevBtn').onclick = () => go(-1);
  $('#nextBtn').onclick = () => { if (s.idx === s.qids.length - 1) end(); else go(1); };
  $('#flagBtn').onclick = () => { const on = toggleFlag(s.qids[s.idx]); toast(on ? 'Starred for later review' : 'Star removed'); paintFlag(); paintNav(); };
  $('#endBtn').onclick = () => end();
  drawQuestion();
  tick(); timerH = setInterval(tick, 1000);
}

function tick() {
  const s = S().active; const c = $('#clock'); if (!s || !c) { clearInterval(timerH); return; }
  if (s.endsAt) {
    const left = s.endsAt - Date.now();
    c.textContent = `⏱ ${fmtDur(left)} left`;
    c.classList.toggle('late', left < 120000);
    if (left <= 0) { clearInterval(timerH); toast('Time is up: exam submitted'); submit(); }
  } else c.textContent = `⏱ ${fmtDur(Date.now() - s.started)}`;
}

function go(d) {
  const s = S().active; stamp(s);
  s.idx = Math.max(0, Math.min(s.qids.length - 1, s.idx + d)); save();
  drawQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' });
}

function paintNav() {
  const s = S().active;
  $('#qnav').innerHTML = s.qids.map((qid, i) => {
    const q = getQ(qid); let cls = '';
    if (q?.type === 'open') cls = s.openPts[qid] != null ? 'done' : '';
    else if (s.answers[qid] != null) cls = s.mode === 'practice' ? (s.answers[qid] === q.answer ? 'ok' : 'bad') : 'done';
    return `<button class="dot ${cls}${i === s.idx ? ' cur' : ''}${S().flags[qid] ? ' star' : ''}" data-i="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`;
  }).join('');
  $$('#qnav .dot').forEach((b) => (b.onclick = () => { stamp(s); s.idx = +b.dataset.i; save(); drawQuestion(); }));
}
function paintFlag() {
  const s = S().active, on = !!S().flags[s.qids[s.idx]];
  const b = $('#flagBtn'); b.textContent = on ? '★ Starred' : '☆ Star'; b.setAttribute('aria-pressed', on);
}

function drawQuestion() {
  const s = S().active, qid = s.qids[s.idx], q = getQ(qid);
  paintNav(); paintFlag();
  $('#prevBtn').disabled = s.idx === 0;
  $('#nextBtn').textContent = s.idx === s.qids.length - 1 ? (s.mode === 'exam' ? 'Submit exam' : 'See results') : 'Next →';
  const card = $('#qcard');
  if (!q) { card.innerHTML = '<p>This question could not be loaded.</p>'; return; }
  const head = `<div class="qmeta"><span class="chip">${esc(topicName(q.topic))}</span><span>${esc(q.source || '')}${q.n ? ` · question ${esc(q.n)}` : ''}</span><span class="qnum">${s.idx + 1} / ${s.qids.length}</span></div><h2 class="qtitle">${esc(q.title || '')}</h2>`;
  const ctx = q.context ? `<div class="ctx">${q.context}</div>` : '';
  const fig = q.fig ? `<div class="fig-wrap">${q.fig}</div>` : '';
  if (q.type === 'open') { card.innerHTML = head + ctx + fig + `<div class="prompt">${q.prompt}</div>` + openBlock(s, q); bindOpen(s, q); }
  else {
    const chosen = s.answers[qid];
    const reveal = s.mode === 'practice' && chosen != null;
    card.innerHTML = head + ctx + fig + `<div class="prompt">${q.prompt}</div>
      <ol class="opts" role="list">${q.options.map((o, i) => {
        let cls = '';
        if (reveal) cls = i === q.answer ? 'right' : i === chosen ? 'wrong' : 'dim';
        else if (chosen === i) cls = 'sel';
        const fb = reveal && q.feedback?.[i] ? `<span class="fb">${q.feedback[i]}</span>` : '';
        return `<li><button class="opt ${cls}" data-i="${i}" ${reveal ? 'aria-disabled="true"' : ''}><span class="let">${LETTERS[i]}</span><span class="otext">${o}${fb}</span></button></li>`;
      }).join('')}</ol>
      ${reveal ? `<div class="verdict ${chosen === q.answer ? 'good' : 'badv'}"><strong>${chosen === q.answer ? 'Correct.' : `Not quite: the answer is ${LETTERS[q.answer]}.`}</strong>${q.explanation ? `<div class="expl">${q.explanation}</div>` : ''}</div>` : ''}`;
    $$('.opt', card).forEach((b) => (b.onclick = () => choose(+b.dataset.i)));
  }
  math(card);
}

function choose(i) {
  const s = S().active, qid = s.qids[s.idx], q = getQ(qid);
  if (s.mode === 'practice') {
    if (s.answers[qid] != null) return;
    s.answers[qid] = i; stamp(s);
    recordAttempt({ qid, topic: q.topic, title: q.title, src: qid.split(':')[0], correct: i === q.answer, chosen: i, ms: s.ms[qid] || 0, sid: s.id });
  } else {
    s.answers[qid] = s.answers[qid] === i ? undefined : i;
    if (s.answers[qid] === undefined) delete s.answers[qid];
  }
  save(); drawQuestion();
}

// ---------- open (self-graded) questions ----------
function openBlock(s, q) {
  const o = S().open[q.id] || {};
  const pts = s.openPts[q.id];
  const shown = s.checked[q.id];
  return `<label class="lab" for="ownAns">Your answer</label>
  <textarea id="ownAns" rows="4" placeholder="Write your answer, as you would on paper…">${esc(o.text || '')}</textarea>
  ${q.check != null ? `<div class="numcheck"><label for="numIn">Numeric check</label><input id="numIn" inputmode="decimal" placeholder="e.g. 0.6 or 3/5"><button class="btn ghost sm" id="numBtn">Check</button><span id="numOut" role="status"></span></div>` : ''}
  ${shown ? `<div class="verdict model"><strong>Model answer</strong><div class="expl">${q.model}</div>${q.modelFig || ''}</div>
    <div class="selfgrade"><span>Points earned (max ${q.pts}):</span>${Array.from({ length: q.pts + 1 }, (_, k) => `<button class="pt ${pts === k ? 'on' : ''}" data-k="${k}">${k}</button>`).join('')}</div>`
    : `<button class="btn primary" id="showModel">Show model answer</button>`}`;
}
function bindOpen(s, q) {
  const ta = $('#ownAns');
  ta.oninput = () => { S().open[q.id] = { ...(S().open[q.id] || {}), text: ta.value, max: q.pts, ts: Date.now() }; save(); };
  const sm = $('#showModel'); if (sm) sm.onclick = () => { s.checked[q.id] = true; save(); drawQuestion(); };
  $$('.pt').forEach((b) => (b.onclick = () => {
    const k = +b.dataset.k; const first = s.openPts[q.id] == null;
    s.openPts[q.id] = k; stamp(s);
    S().open[q.id] = { ...(S().open[q.id] || {}), pts: k, max: q.pts, ts: Date.now() };
    if (first) recordAttempt({ qid: q.id, topic: q.topic, title: q.title, src: 'past', correct: k >= q.pts * 0.6, chosen: k, pts: k, max: q.pts, ms: s.ms[q.id] || 0, sid: s.id });
    else { const a = [...S().attempts].reverse().find((x) => x.qid === q.id && x.sid === s.id); if (a) { a.correct = k >= q.pts * 0.6; a.pts = k; } }
    save(); drawQuestion();
  }));
  const nb = $('#numBtn');
  if (nb) nb.onclick = () => {
    const raw = $('#numIn').value.trim().replace(',', '.');
    let v = NaN; const fr = raw.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    v = fr ? +fr[1] / +fr[2] : +raw;
    $('#numOut').textContent = Number.isNaN(v) ? 'Enter a number or fraction.' : Math.abs(v - q.check) < 0.006 ? '✓ Matches the model answer.' : '✗ Does not match — have another look.';
  };
}

// ---------- ending ----------
async function end() {
  const s = S().active;
  if (s.mode === 'exam') {
    const open = s.qids.filter((qid) => getQ(qid)?.type !== 'open' && s.answers[qid] == null).length;
    const ok = await confirmBox(open ? `You have ${open} unanswered question${open > 1 ? 's' : ''}. Submit anyway?` : 'Submit the exam and see your score?', 'Submit', 'Keep going');
    if (!ok) return;
    submit();
  } else {
    const left = s.qids.filter((qid) => (getQ(qid)?.type === 'open' ? s.openPts[qid] == null : s.answers[qid] == null)).length;
    if (left) { const ok = await confirmBox(`${left} question${left > 1 ? 's are' : ' is'} still open. Finish the session now?`, 'Finish', 'Keep going'); if (!ok) return; }
    submit();
  }
}

function submit() {
  const s = S().active; if (!s) return;
  clearInterval(timerH); stamp(s);
  let score = 0, total = 0;
  for (const qid of s.qids) {
    const q = getQ(qid); if (!q) continue;
    if (q.type === 'open') { total += q.pts; score += s.openPts[qid] || 0; continue; }
    total += 1;
    const ok = s.answers[qid] === q.answer; if (ok) score++;
    if (s.mode === 'exam') recordAttempt({ qid, topic: q.topic, title: q.title, src: qid.split(':')[0], correct: ok, chosen: s.answers[qid] ?? null, ms: s.ms[qid] || 0, sid: s.id });
  }
  s.score = score; s.total = total;
  const done = finishActive();
  location.hash = `result-${done.id}`;
}

export function runnerKey(e) {
  const s = S().active; if (!s || !$('#qcard')) return;
  if (e.target.closest('textarea, input') || e.metaKey || e.ctrlKey || e.altKey) return;
  const q = getQ(s.qids[s.idx]);
  const k = e.key.toLowerCase();
  const map = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
  if (q?.type !== 'open' && k in map) { e.preventDefault(); choose(map[k]); }
  else if (k === 'arrowright') { e.preventDefault(); if (s.idx < s.qids.length - 1) go(1); }
  else if (k === 'arrowleft') { e.preventDefault(); go(-1); }
  else if (k === 's') { e.preventDefault(); $('#flagBtn')?.click(); }
}
