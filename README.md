# Projects hub

One GitHub Pages site that lists every website and project I've made, with each
project living in its own folder under `projects/` (or linked from wherever it is hosted).

```
index.html                 the hub page (no need to edit)
site.config.js             your name, tagline, GitHub username, CV / email / LinkedIn links
projects.js                the project list: add one entry per project
css/hub.css, js/hub.js     hub styling and rendering
assets/back-to-hub.js      the "← All projects" button shown inside each project
cv/                        put CV.pdf here
projects/
  dmml-practice/           Data Mining & Machine Learning midterm practice
  haskell-lambda-lessons/  Haskell tutorial
tools/new-project.sh       adds a new project folder + registry entry
404.html, .nojekyll
```

No build step, no dependencies: plain HTML, CSS and JavaScript.

## 1. First-time setup

1. Open `site.config.js` and set `githubUser` to your GitHub username. Fill in `email` / `linkedin` if you want those buttons.
2. Put your CV at `cv/CV.pdf` (or point `links.cv` at another file or URL).

## 2. Deploy on GitHub Pages

The nicest address is `https://<username>.github.io/`, which you get by naming the repository **`<username>.github.io`**.
Any other name also works; the site is then at `https://<username>.github.io/<repo-name>/`.

```bash
git init
git add .
git commit -m "Projects hub"
git branch -M main
git remote add origin https://github.com/<username>/<username>.github.io.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
It goes live within a minute or two.

## 3. Add a project

**Option A: the project lives in this repo** (recommended for small static sites)

```bash
tools/new-project.sh my-project "My project" ../path/to/my-project-site
```

This copies the site into `projects/my-project/`, adds the "All projects" button to it, and
puts an entry at the top of `projects.js`. Fill in the description, category, tags, glyph and colour.
Leave out the third argument to start from an empty page instead.

Doing it by hand is just as quick:
1. Copy the site's files into `projects/my-project/` (keep its `index.html` at the top of that folder).
2. Paste the template from the top of `projects.js` into the list and set `path: "projects/my-project/"`.
3. Optional: add `<script src="../../assets/back-to-hub.js" defer></script>` before `</body>` in its `index.html`.

The project's links must be relative (`css/style.css`, not `/css/style.css`), so it works inside a sub-folder.

**Option B: the project is hosted somewhere else** (its own repo, Heroku, Vercel, …)

Add an entry with `url:` instead of `path:`. `{gh}` is replaced by your GitHub username:

```js
url: "https://{gh}.github.io/CalculusPractice/",
repo: "https://github.com/{gh}/CalculusPractice",
```

### Entry fields

| field | |
|---|---|
| `id` | unique, lowercase, dashes |
| `title`, `description` | shown on the card |
| `category` | becomes a filter chip; chip order is set by `categoryOrder` in `site.config.js` |
| `tags` | small labels, also searchable |
| `path` **or** `url` | where the card links to |
| `repo` | optional "source" link |
| `date` | `YYYY-MM`; newest first |
| `glyph`, `color` | the card's cover: 1–3 characters on a colour |
| `featured` | shown first, as a double-width card |
| `draft` | hidden on the live site, visible when you preview locally (or with `?drafts` in the URL) |

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

The local preview shows a yellow setup bar listing anything still missing (GitHub username, CV file,
project folders without an `index.html`, drafts). It never appears on the live site.
Some projects (the DMML one uses ES modules) need this local server; opening the file directly won't run them.

## Already included

- **DMML midterm practice**: copied in full into `projects/dmml-practice/`.
- **Lambda Lessons: Haskell**: copied into `projects/haskell-lambda-lessons/`.
- **Calculus & Probability exam practice**: linked from its own GitHub Pages repo (`CalculusPractice`).
  To move it in here instead: `tools/new-project.sh calculus-practice "Calculus & Probability exam practice" ../CalculusPractice`,
  then delete the old `url`/`repo` entry.
- **Recomp** and **Undercover Tourist**: drafts. Fill in their `url` and set `draft: false` to publish.

## Notes

- Every project on `<username>.github.io` shares the same browser storage. The included sites
  already use their own `localStorage` keys; give any new project its own key prefix too.
- `.nojekyll` stops GitHub from running Jekyll, so folders starting with `_` are served as-is.
