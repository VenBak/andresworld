# DMML midterm practice

A static practice website for the Data Mining & Machine Learning (NWI-IBI008) midterm.

- **Past exams**: the 2025/26 digital sample (19 MCQ), the 2024/25 example exam (13 MCQ) and the 2015 open-question exam (100 points, self-graded with model answers and a numeric check).
- **Mock midterm**: a fresh, timed exam generated from the blueprint of the 2025/26 exam, optionally mixed with past-exam questions.
- **Topic drill**: instant feedback and worked solutions for ten topics (intro, attribute types, preprocessing, similarity, exploration, PCA/SVD, decision trees, evaluation/ROC, cross-validation, probabilistic classifiers).
- **Mistakes & starred**: retry the exact questions you got wrong, or the same skills with new numbers.
- **Formula sheet** and **Data** page (export/import JSON, reset).

63 generators (computational ones plus a statement bank built from the course summary) produce questions in the exam's style: four options, "which statement is correct / incorrect?". Every generated question is reproducible from its id (`gen:<generator>:<seed>`), so reviews show the same numbers.

## Deploy on GitHub Pages

1. Create a new repository on GitHub (e.g. `dmml-practice`) and upload the contents of this folder to its root (keep the folder structure: `index.html`, `css/`, `js/`, `assets/`, `.nojekyll`).
   - With git: `git init && git add . && git commit -m "DMML practice" && git branch -M main && git remote add origin https://github.com/<you>/dmml-practice.git && git push -u origin main`
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
3. After a minute the site is live at `https://<you>.github.io/dmml-practice/`.

No build step is needed. The site loads KaTeX and Google Fonts from CDNs; everything else is local.

## Run locally

ES modules need a web server (opening `index.html` from disk will not work):

```
python3 -m http.server 8000
# then open http://localhost:8000
```

## Data

All progress lives in `localStorage` under the key `dmml-midterm-practice-v1`: answers, finished sessions, the session in progress, stars, open-question answers and settings. Use **Data → Download JSON** to back up and **Import** (merge or replace) on another device or browser.

## Structure

```
index.html
css/style.css
js/main.js            router
js/store.js           localStorage state, export/import, statistics
js/ui.js              helpers (KaTeX rendering, dialogs, question lookup)
js/util.js            seeded RNG, exact fractions, MCQ/statement builders
js/svg.js             boxplot, histogram, ROC and scatter figures
js/gen/*.js           question generators per topic + registry (index.js)
js/data/pastExams.js  transcribed past exams
js/data/concepts.js   true/false statement bank from the course summary
js/data/formulas.js   formula sheet
js/data/topics.js     topics and mock-exam blueprint
js/views/runner.js    question runner (practice and exam mode)
js/views/pages.js     dashboard, past exams, mock, drill, review, results, data
assets/img/           figures from the past exams
```

To add a question type, add an object `{ id, topic, title, make(r) }` to one of the files in `js/gen/`, where `make` returns `mcq(r, …)` or `statements(r, …)` from `util.js` (or `null` to retry with another seed).
