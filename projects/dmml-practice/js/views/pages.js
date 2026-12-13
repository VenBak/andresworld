import { S, save, topicStats, mistakes, streakDays, exportJSON, importJSON, resetAll, isMemoryOnly } from '../store.js';
import { $, $$, math, topicName, topicShort, toast, confirmBox, fmtDate, fmtDur, pctTxt, grade } from '../ui.js';
import { TOPICS, EXAM_BLUEPRINT } from '../data/topics.js';
import { PAST_EXAMS } from '../data/pastExams.js';
import { randomQuestion, buildGenerated, GENERATORS } from '../gen/index.js';
import { newSession, primeCache, getQ } from './runner.js';
import { esc, LETTERS, newSeed } from '../util.js';
import { FORMULAS } from '../data/formulas.js';

const pastMCQ = () => PAST_EXAMS.filter((e) => e.kind === 'mcq').flatMap((e) => e.questions);

function genQids(topics, n, avoid = new Set()) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 5) {
    // Cycle through the generators before repeating one.
    const pool = topics.length ? topics : null;
    if (avoid.size && pool && GENERATORS.filter((g) => pool.includes(g.topic)).every((g) => avoid.has(g.id))) avoid.clear();
    const q = randomQuestion(topics, Math.random, { conceptWeight: S().settings.conceptWeight, avoid });
    if (q && !out.includes(q.id)) { primeCache(q); out.push(q.id); }
  }
  return out;
}

function pickPast(topic, exclude) {
  const seen = new Set(S().attempts.map((a) => a.qid));
  const c = pastMCQ().filter((q) => q.topic === topic && !exclude.includes(q.id));
  if (!c.length) return null;
  const fresh = c.filter((q) => !seen.has(q.id));
  const pool = fresh.length ? fresh : c;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

export function startMock(mode = 'exam') {
  const L = S().settings.mockLength;
  const bp = Object.entries(EXAM_BLUEPRINT);
  const base = bp.reduce((s, [, c]) => s + c, 0);
  let counts = bp.map(([t, c]) => [t, Math.round((c * L) / base)]);
  let diff = L - counts.reduce((s, [, c]) => s + c, 0);
  for (let i = 0; diff !== 0; i = (i + 1) % counts.length) { const d = Math.sign(diff); if (counts[i][1] + d >= 0) { counts[i][1] += d; diff -= d; } }
  const qids = [], avoid = new Set();
  for (const [t, c] of counts) for (let k = 0; k < c; k++) {
    if (S().settings.mixPast && Math.random() < 0.25) { const p = pickPast(t, qids); if (p) { qids.push(p); continue; } }
    qids.push(...genQids([t], 1, avoid));
  }
  const shuffled = qids.sort(() => Math.random() - 0.5);
  newSession({ kind: 'Mock midterm', title: `Mock midterm · ${shuffled.length} questions`, mode, qids: shuffled });
}

// ============================================================ dashboard
export function renderHome(root) {
  const st = S(), ts = topicStats();
  const n = st.attempts.length, ok = st.attempts.filter((a) => a.correct).length;
  const mocks = st.sessions.filter((s) => s.mode === 'exam' && s.total);
  const lastMock = mocks[mocks.length - 1];
  const mis = mistakes().length, starred = Object.keys(st.flags).length;
  const weakest = TOPICS.map((t) => ({ t, s: ts[t.id] })).filter((x) => x.s).sort((a, b) => a.s.recentAcc - b.s.recentAcc)[0];
  const act = st.active;
  root.innerHTML = `
  <section class="hero band">
    <div class="wrap hero-grid">
      <div class="hero-text">
        <p class="kicker">NWI-IBI008 · Data Mining &amp; Machine Learning</p>
        <h1>Midterm practice</h1>
        <p class="lede">The three past midterms, plus an endless supply of fresh exam-style questions generated from the course summary. Your progress stays in this browser; export it any time.</p>
        ${act ? `<a class="btn lime big" href="#session">Resume: ${esc(act.title)} (${Object.keys(act.answers).length + Object.keys(act.openPts).length}/${act.qids.length})</a>` : `<button class="btn lime big" id="mockBtn">Start a mock midterm</button>`}
        <div class="hero-actions">
          <a class="btn outline" href="#past">Past exams</a>
          ${weakest ? `<button class="btn outline" id="weakBtn">Drill weakest: ${esc(weakest.t.short)}</button>` : '<a class="btn outline" href="#drill">Topic drill</a>'}
          <a class="btn outline" href="#review">Mistakes${mis ? ` (${mis})` : ''}</a>
        </div>
        <dl class="figs">
          <div><dt>Answered</dt><dd>${n}</dd></div>
          <div><dt>Accuracy</dt><dd>${n ? pctTxt(ok / n) : '–'}</dd></div>
          <div><dt>Last mock</dt><dd>${lastMock ? `${lastMock.score}/${lastMock.total}` : '–'}</dd></div>
          <div><dt>Day streak</dt><dd>${streakDays()}</dd></div>
        </dl>
      </div>
      <div class="mastery" aria-label="Accuracy per topic">
        <h2>Accuracy per topic <span>last 12 answers</span></h2>
        ${TOPICS.map((t) => {
          const s = ts[t.id]; const v = s ? s.recentAcc : 0;
          return `<a class="mrow" href="#drill-${t.id}" title="Drill ${esc(t.name)}">
            <span class="mname">${esc(t.short)}</span>
            <span class="mbar"><i style="width:${s ? Math.max(3, v * 100) : 0}%" class="${!s ? '' : v >= 0.75 ? 'hi' : v >= 0.5 ? 'mid' : 'lo'}"></i></span>
            <span class="mval">${s ? pctTxt(v) : 'new'}</span>
          </a>`;
        }).join('')}
      </div>
    </div>
  </section>
  <section class="band">
    <div class="wrap two">
      <div>
        <h2>Ways to practise</h2>
        <ul class="ways">
          <li><a href="#past"><strong>Past exams</strong><span>2025/26 digital sample (19 MCQ), 2024/25 example (13 MCQ), 2015 open-question exam (100 pts, self-graded).</span></a></li>
          <li><a href="#mock"><strong>Mock midterm</strong><span>${st.settings.mockLength} new questions spread over the topics like the real exam, timed at ${st.settings.minutesPerQuestion} min per question.</span></a></li>
          <li><a href="#drill"><strong>Topic drill</strong><span>Pick topics and get instant feedback with worked solutions.</span></a></li>
          <li><a href="#review"><strong>Mistakes &amp; starred</strong><span>${mis} to retry, ${starred} starred.</span></a></li>
          <li><a href="#formulas"><strong>Formula sheet</strong><span>Every formula the questions use, on one page.</span></a></li>
        </ul>
      </div>
      <div>
        <h2>Recent sessions</h2>
        ${st.sessions.length ? `<ul class="hist">${st.sessions.slice(-6).reverse().map(histRow).join('')}</ul><a class="more" href="#history">All sessions →</a>` : '<p class="muted">No finished sessions yet. Your scores will appear here.</p>'}
      </div>
    </div>
  </section>`;
  $('#mockBtn')?.addEventListener('click', () => startMock('exam'));
  if ($('#weakBtn')) $('#weakBtn').onclick = () => { const t = weakest?.t.id || 'sim'; newSession({ kind: 'Topic drill', title: `Drill: ${topicName(t)}`, mode: 'practice', qids: genQids([t], 10) }); };
}

const histRow = (s) => `<li><a href="#result-${s.id}"><span class="hk">${esc(s.title)}</span><span class="hs">${s.total ? `${fmtScore(s.score)}/${s.total} · ${pctTxt(s.score / s.total)}` : '–'}</span><span class="hd">${fmtDate(s.started)} · ${s.mode}</span></a></li>`;
const fmtScore = (x) => (Number.isInteger(x) ? x : x.toFixed(1));

// ============================================================ past exams
export function renderPast(root, examId) {
  if (examId) return renderPastExam(root, examId);
  const att = new Map(); S().attempts.forEach((a) => att.set(a.qid, a));
  root.innerHTML = `<section class="band"><div class="wrap">
    <h1>Past exams</h1>
    <p class="lede">The official practice material. Take one as a timed exam (answers at the end) or in practice mode (feedback after every question).</p>
    <div class="cards">${PAST_EXAMS.map((ex) => {
      const done = ex.questions.filter((q) => att.has(q.id)).length;
      const ok = ex.questions.filter((q) => att.get(q.id)?.correct).length;
      return `<a class="card" href="#past-${ex.id}"><h3>${esc(ex.title)}</h3><p>${esc(ex.subtitle)}</p><p class="prog"><span class="mbar"><i class="hi" style="width:${(100 * done) / ex.questions.length}%"></i></span><span>${done}/${ex.questions.length} tried · ${ok} right</span></p></a>`;
    }).join('')}</div>
  </div></section>`;
}

function renderPastExam(root, id) {
  const ex = PAST_EXAMS.find((e) => e.id === id);
  if (!ex) { root.innerHTML = '<section class="band"><div class="wrap"><p>Exam not found.</p></div></section>'; return; }
  const att = new Map(); S().attempts.forEach((a) => att.set(a.qid, a));
  const tot = ex.kind === 'open' ? ex.questions.reduce((s, q) => s + q.pts, 0) : ex.questions.length;
  const mins = ex.kind === 'open' ? 120 : ex.questions.length * S().settings.minutesPerQuestion;
  root.innerHTML = `<section class="band"><div class="wrap">
    <p class="crumb"><a href="#past">Past exams</a> /</p>
    <h1>${esc(ex.title)}</h1><p class="lede">${esc(ex.subtitle)}</p>
    <div class="btnrow">
      ${ex.kind === 'mcq' ? `<button class="btn primary" data-mode="exam">Take as exam (${mins} min)</button>` : ''}
      <button class="btn ${ex.kind === 'mcq' ? 'ghost' : 'primary'}" data-mode="practice">${ex.kind === 'open' ? 'Start (self-graded)' : 'Practice mode'}</button>
    </div>
    <h2>Questions</h2>
    <ol class="qlist">${ex.questions.map((q) => {
      const a = att.get(q.id);
      const st = !a ? '' : ex.kind === 'open' ? `<span class="tag">${a.pts ?? '?'}/${q.pts}</span>` : a.correct ? '<span class="tag ok">✓</span>' : '<span class="tag bad">✗</span>';
      return `<li><button class="qrow" data-q="${q.id}"><span class="qn">${esc(q.n)}</span><span class="qt">${esc(q.title)}</span><span class="chip">${esc(topicShort(q.topic))}</span>${ex.kind === 'open' ? `<span class="muted">${q.pts} pts</span>` : ''}${st}</button></li>`;
    }).join('')}</ol>
    <p class="muted">Total: ${tot} ${ex.kind === 'open' ? 'points' : 'questions'}. Click a question to practise it on its own.</p>
  </div></section>`;
  $$('[data-mode]', root).forEach((b) => (b.onclick = () => newSession({ kind: 'Past exam', title: ex.title, mode: b.dataset.mode, qids: ex.questions.map((q) => q.id), examId: ex.id, minutes: mins })));
  $$('.qrow', root).forEach((b) => (b.onclick = () => newSession({ kind: 'Past question', title: `${ex.title} · Q${getQ(b.dataset.q).n}`, mode: 'practice', qids: [b.dataset.q] })));
}

// ============================================================ mock
export function renderMock(root) {
  const st = S().settings;
  root.innerHTML = `<section class="band"><div class="wrap narrow">
    <h1>Mock midterm</h1>
    <p class="lede">A fresh exam every time: questions are spread over the topics in roughly the proportions of the 2025/26 digital exam (PCA, decision trees, evaluation and probabilistic classifiers weigh most).</p>
    <form class="form" id="mockForm">
      <label>Number of questions <input type="number" id="mLen" min="5" max="40" value="${st.mockLength}"></label>
      <label>Minutes per question (exam mode) <input type="number" id="mMin" min="1" max="10" step="0.5" value="${st.minutesPerQuestion}"></label>
      <label class="check"><input type="checkbox" id="mMix" ${st.mixPast ? 'checked' : ''}> Mix in past-exam questions (about one in four)</label>
      <div class="btnrow"><button class="btn primary" data-mode="exam">Start timed exam</button><button class="btn ghost" data-mode="practice">Start in practice mode</button></div>
    </form>
    <h2>Blueprint</h2>
    <ul class="bp">${Object.entries(EXAM_BLUEPRINT).map(([t, c]) => `<li><span>${esc(topicName(t))}</span><b>${c}</b></li>`).join('')}</ul>
  </div></section>`;
  $$('[data-mode]', root).forEach((b) => (b.onclick = (e) => {
    e.preventDefault();
    st.mockLength = Math.max(5, Math.min(40, +$('#mLen').value || 19));
    st.minutesPerQuestion = Math.max(1, Math.min(10, +$('#mMin').value || 3));
    st.mixPast = $('#mMix').checked; save();
    startMock(b.dataset.mode);
  }));
}

// ============================================================ drill
export function renderDrill(root, preset) {
  const ts = topicStats();
  root.innerHTML = `<section class="band"><div class="wrap narrow">
    <h1>Topic drill</h1>
    <p class="lede">Choose one or more topics. Every question is checked immediately and comes with a worked solution.</p>
    <form class="form" id="drillForm">
      <fieldset class="topics"><legend>Topics</legend>${TOPICS.map((t) => `<label class="tpick"><input type="checkbox" value="${t.id}" ${preset === t.id ? 'checked' : ''}><span><strong>${esc(t.name)}</strong><small>${esc(t.blurb)}${ts[t.id] ? ` · ${pctTxt(ts[t.id].recentAcc)} recently` : ''}</small></span></label>`).join('')}</fieldset>
      <div class="btnrow"><button class="btn ghost sm" id="allT">Select all</button><button class="btn ghost sm" id="noT">Clear</button></div>
      <label>Number of questions <select id="dN"><option>5</option><option selected>10</option><option>20</option><option>30</option></select></label>
      <label class="check"><input type="checkbox" id="dPast"> Include past-exam questions on these topics</label>
      <button class="btn primary" id="dGo">Start drill</button>
      <p class="err" id="dErr" role="alert"></p>
    </form>
  </div></section>`;
  $('#allT').onclick = (e) => { e.preventDefault(); $$('.topics input').forEach((c) => (c.checked = true)); };
  $('#noT').onclick = (e) => { e.preventDefault(); $$('.topics input').forEach((c) => (c.checked = false)); };
  $('#dGo').onclick = (e) => {
    e.preventDefault();
    const topics = $$('.topics input:checked').map((c) => c.value);
    if (!topics.length) { $('#dErr').textContent = 'Pick at least one topic.'; return; }
    const n = +$('#dN').value;
    let qids = [];
    if ($('#dPast').checked) {
      const past = pastMCQ().filter((q) => topics.includes(q.topic)).map((q) => q.id).sort(() => Math.random() - 0.5).slice(0, Math.floor(n / 3));
      qids.push(...past);
    }
    qids.push(...genQids(topics, n - qids.length));
    qids = qids.sort(() => Math.random() - 0.5);
    newSession({ kind: 'Topic drill', title: `Drill: ${topics.length === 1 ? topicName(topics[0]) : `${topics.length} topics`}`, mode: 'practice', qids });
  };
}

// ============================================================ review
export function renderReview(root) {
  const mis = mistakes();
  const starred = Object.keys(S().flags);
  const row = (qid, extra = '') => { const q = getQ(qid); return q ? `<li class="rrow"><span class="chip">${esc(topicShort(q.topic))}</span><span class="rt">${esc(q.title)}</span><span class="muted">${esc(q.source || '')}</span>${extra}</li>` : ''; };
  root.innerHTML = `<section class="band"><div class="wrap">
    <h1>Mistakes &amp; starred</h1>
    <p class="lede">A question leaves the mistake list once your latest answer to it is right.</p>
    <div class="two">
      <div><h2>Mistakes (${mis.length})</h2>
        ${mis.length ? `<div class="btnrow"><button class="btn primary" id="retrySame">Retry the same questions</button><button class="btn ghost" id="retryFresh">Same skills, new numbers</button></div><ul class="rlist">${mis.slice(0, 60).map((a) => row(a.qid, `<span class="muted">${fmtDate(a.ts)}</span>`)).join('')}</ul>` : '<p class="muted">Nothing to review. Nice.</p>'}
      </div>
      <div><h2>Starred (${starred.length})</h2>
        ${starred.length ? `<div class="btnrow"><button class="btn primary" id="retryStar">Practise starred</button></div><ul class="rlist">${starred.map((q) => row(q)).join('')}</ul>` : '<p class="muted">Star a question during practice (key <kbd>S</kbd>) to collect it here.</p>'}
      </div>
    </div>
  </div></section>`;
  math(root);
  $('#retrySame')?.addEventListener('click', () => newSession({ kind: 'Review', title: 'Retry mistakes', mode: 'practice', qids: mis.slice(0, 30).map((a) => a.qid) }));
  $('#retryFresh')?.addEventListener('click', () => {
    const qids = mis.slice(0, 30).map((a) => { const m = a.qid.match(/^gen:([^:]+):/); if (!m) return a.qid; const q = buildGenerated(m[1], newSeed()); if (q) { primeCache(q); return q.id; } return a.qid; });
    newSession({ kind: 'Review', title: 'Mistakes with new numbers', mode: 'practice', qids });
  });
  $('#retryStar')?.addEventListener('click', () => newSession({ kind: 'Review', title: 'Starred questions', mode: 'practice', qids: starred.slice(0, 40) }));
}

// ============================================================ results
export function renderResult(root, id) {
  const s = S().sessions.find((x) => x.id === id);
  if (!s) { root.innerHTML = '<section class="band"><div class="wrap"><p>Session not found.</p><a href="#home">Dashboard</a></div></section>'; return; }
  const per = {};
  s.qids.forEach((qid) => {
    const q = getQ(qid); if (!q) return;
    const t = (per[q.topic] ||= { ok: 0, n: 0 });
    if (q.type === 'open') { t.n += q.pts; t.ok += s.openPts[qid] || 0; } else { t.n++; if (s.answers[qid] === q.answer) t.ok++; }
  });
  const dur = (s.finished || Date.now()) - s.started;
  const g = s.total ? grade(s.score, s.total) : null;
  root.innerHTML = `<section class="hero band small"><div class="wrap">
      <p class="kicker">${esc(s.kind)} · ${s.mode} · ${fmtDate(s.started)}</p>
      <h1>${esc(s.title)}</h1>
      <dl class="figs">
        <div><dt>Score</dt><dd>${fmtScore(s.score)}/${s.total}</dd></div>
        <div><dt>Percentage</dt><dd>${s.total ? pctTxt(s.score / s.total) : '–'}</dd></div>
        <div><dt>Indicative grade</dt><dd>${g ? g.toFixed(1) : '–'}</dd></div>
        <div><dt>Time</dt><dd>${fmtDur(dur)}</dd></div>
      </dl>
    </div></section>
    <section class="band"><div class="wrap">
      <div class="two">
        <div><h2>By topic</h2>${Object.entries(per).map(([t, v]) => `<div class="mrow static"><span class="mname">${esc(topicShort(t))}</span><span class="mbar"><i class="${v.ok / v.n >= 0.75 ? 'hi' : v.ok / v.n >= 0.5 ? 'mid' : 'lo'}" style="width:${Math.max(3, (100 * v.ok) / v.n)}%"></i></span><span class="mval">${fmtScore(v.ok)}/${v.n}</span></div>`).join('')}
          <p class="muted">Indicative grade = 1 + 9 × fraction correct, without guessing correction.</p></div>
        <div><h2>Next</h2><div class="btnrow col">
          <a class="btn primary" href="#review">Review mistakes</a>
          <a class="btn ghost" href="#mock">Another mock</a>
          <a class="btn ghost" href="#home">Dashboard</a></div></div>
      </div>
      <h2>All questions</h2>
      <div class="review">${s.qids.map((qid, i) => reviewItem(s, qid, i)).join('')}</div>
    </div></section>`;
  math(root);
}

function reviewItem(s, qid, i) {
  const q = getQ(qid); if (!q) return '';
  if (q.type === 'open') {
    const p = s.openPts[qid];
    return `<details class="ritem"><summary><span class="tag">${p ?? '–'}/${q.pts}</span> ${i + 1}. ${esc(q.title)}</summary><div class="rbody">${q.context || ''}<div class="prompt">${q.prompt}</div><div class="verdict model"><strong>Model answer</strong><div class="expl">${q.model}</div>${q.modelFig || ''}</div></div></details>`;
  }
  const c = s.answers[qid], ok = c === q.answer;
  return `<details class="ritem"${ok ? '' : ' open'}><summary><span class="tag ${ok ? 'ok' : 'bad'}">${ok ? '✓' : c == null ? '–' : '✗'}</span> ${i + 1}. ${esc(q.title)} <span class="muted">· ${esc(topicShort(q.topic))}</span></summary>
    <div class="rbody">${q.context || ''}${q.fig ? `<div class="fig-wrap">${q.fig}</div>` : ''}<div class="prompt">${q.prompt}</div>
    <ol class="opts static">${q.options.map((o, k) => `<li><div class="opt ${k === q.answer ? 'right' : k === c ? 'wrong' : 'dim'}"><span class="let">${LETTERS[k]}</span><span class="otext">${o}${q.feedback?.[k] ? `<span class="fb">${q.feedback[k]}</span>` : ''}</span></div></li>`).join('')}</ol>
    ${q.explanation ? `<div class="verdict ${ok ? 'good' : 'badv'}"><div class="expl">${q.explanation}</div></div>` : ''}</div></details>`;
}

// ============================================================ history
export function renderHistory(root) {
  const ss = S().sessions.slice().reverse();
  root.innerHTML = `<section class="band"><div class="wrap narrow"><h1>All sessions</h1>${ss.length ? `<ul class="hist">${ss.map(histRow).join('')}</ul>` : '<p class="muted">Nothing yet.</p>'}</div></section>`;
}

// ============================================================ formulas
export function renderFormulas(root) {
  root.innerHTML = `<section class="band"><div class="wrap">
    <h1>Formula sheet</h1>
    <p class="lede">Everything the questions rely on, grouped by topic.</p>
    <nav class="scroll toc">${FORMULAS.map((f, i) => `<a href="#formulas" data-j="f${i}">${esc(f.title)}</a>`).join('')}</nav>
    <div class="fgrid">${FORMULAS.map((f, i) => `<article class="fcard" id="f${i}"><h2>${esc(f.title)}</h2>${f.items.map(([k, v]) => `<div class="fi"><h3>${k}</h3><div>${v}</div></div>`).join('')}</article>`).join('')}</div>
  </div></section>`;
  $$('.toc a', root).forEach((a) => (a.onclick = (e) => { e.preventDefault(); document.getElementById(a.dataset.j).scrollIntoView({ behavior: 'smooth' }); }));
  math(root);
}

// ============================================================ data
export function renderData(root) {
  const st = S();
  const size = new Blob([JSON.stringify(st)]).size;
  root.innerHTML = `<section class="band"><div class="wrap narrow">
    <h1>Your data</h1>
    <p class="lede">All progress is stored in this browser's localStorage (${(size / 1024).toFixed(1)} KB: ${st.attempts.length} answers, ${st.sessions.length} sessions). Export it to keep a backup or move to another device.</p>
    ${isMemoryOnly() ? '<p class="warn">Storage is unavailable in this browser view, so progress only lasts until you close the page. Export before leaving.</p>' : ''}
    <h2>Export</h2>
    <div class="btnrow"><button class="btn primary" id="dl">Download JSON</button><button class="btn ghost" id="cp">Copy to clipboard</button><button class="btn ghost" id="shw">Show JSON</button></div>
    <textarea id="exTxt" rows="6" readonly hidden></textarea>
    <h2>Import</h2>
    <p class="muted">Merge adds answers and sessions you don't have yet; replace overwrites everything.</p>
    <label class="file">Choose a file <input type="file" id="fin" accept=".json,application/json"></label>
    <textarea id="imTxt" rows="5" placeholder="…or paste exported JSON here"></textarea>
    <div class="btnrow"><button class="btn primary" id="imM">Merge</button><button class="btn ghost" id="imR">Replace</button></div>
    <p id="imOut" role="status"></p>
    <h2>Reset</h2>
    <button class="btn danger" id="rst">Delete all progress</button>
  </div></section>`;
  const json = () => exportJSON();
  $('#dl').onclick = () => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json()], { type: 'application/json' }));
      a.download = `dmml-practice-${new Date().toLocaleDateString('sv')}.json`;
      document.body.append(a); a.click(); a.remove();
      toast('Download started (if nothing happens, use Copy)');
    } catch (e) { toast('Download blocked here: use Copy instead'); }
  };
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(json()); toast('Copied to clipboard'); } catch (e) { const t = $('#exTxt'); t.hidden = false; t.value = json(); t.select(); toast('Copy blocked: select the text below'); } };
  $('#shw').onclick = () => { const t = $('#exTxt'); t.hidden = !t.hidden; t.value = json(); };
  $('#fin').onchange = async (e) => { const f = e.target.files[0]; if (f) $('#imTxt').value = await f.text(); };
  const doImport = async (mode) => {
    const txt = $('#imTxt').value.trim(); if (!txt) { $('#imOut').textContent = 'Paste or choose an export first.'; return; }
    if (mode === 'replace' && !(await confirmBox('Replace all current progress with the imported data?', 'Replace'))) return;
    try { const r = importJSON(txt, mode); $('#imOut').textContent = `Imported ${r.attempts} answers and ${r.sessions} sessions.`; toast('Import done'); }
    catch (e) { $('#imOut').textContent = `Could not import: ${e.message}`; }
  };
  $('#imM').onclick = () => doImport('merge');
  $('#imR').onclick = () => doImport('replace');
  $('#rst').onclick = async () => { if (await confirmBox('Delete all answers, sessions, stars and notes? Export first if you want a backup.', 'Delete everything')) { resetAll(); toast('All progress deleted'); renderData(root); } };
}
