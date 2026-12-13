import { renderHome, renderPast, renderMock, renderDrill, renderReview, renderResult, renderHistory, renderFormulas, renderData } from './views/pages.js';
import { renderRunner, runnerKey } from './views/runner.js';
import { S } from './store.js';
import { $$ } from './ui.js';

const root = document.getElementById('app');

function route() {
  const h = (location.hash || '#home').slice(1);
  const [page, ...rest] = h.split('-');
  const arg = rest.join('-');
  $$('.nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${page}` || (page === 'result' && a.getAttribute('href') === '#home')));
  document.body.dataset.page = page;
  try {
    switch (page) {
      case 'past': renderPast(root, arg); break;
      case 'mock': renderMock(root); break;
      case 'drill': renderDrill(root, arg); break;
      case 'review': renderReview(root); break;
      case 'session': renderRunner(root); break;
      case 'result': renderResult(root, arg); break;
      case 'history': renderHistory(root); break;
      case 'formulas': renderFormulas(root); break;
      case 'data': renderData(root); break;
      default: renderHome(root);
    }
  } catch (e) {
    console.error(e);
    root.innerHTML = `<section class="band"><div class="wrap"><h1>Something went wrong</h1><p>${String(e.message).replace(/</g, '&lt;')}</p><a class="btn primary" href="#home">Back to the dashboard</a></div></section>`;
  }
  const resume = document.getElementById('resume');
  if (resume) resume.hidden = !S().active || page === 'session';
  if (page !== 'session') window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
document.addEventListener('keydown', (e) => { if (document.body.dataset.page === 'session' && !document.querySelector('.modal')) runnerKey(e); });
route();
