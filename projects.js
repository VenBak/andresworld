/* ------------------------------------------------------------------
   PROJECT REGISTRY — the only file you edit to add a project.

   Copy this template, paste it into the list below, fill it in:

   {
     id: "my-project",                  // unique, lowercase, no spaces
     title: "My project",
     description: "One or two sentences on what it does.",
     category: "Apps",                  // becomes a filter chip
     tags: ["JavaScript", "GitHub Pages"],
     path: "projects/my-project/",      // site folder inside this repo …
     // url: "https://…",               // … OR a site hosted anywhere else
     repo: "",                          // optional: link to the source code
     date: "2026-12",                   // YYYY-MM, used for sorting
     glyph: "◆",                        // 1–3 characters drawn on the card
     color: "#3d5afe",                  // card accent colour
     featured: false,                   // true = shown first, wider card
     draft: false                       // true = only visible when run locally
   },

   {gh} anywhere in url / repo is replaced by githubUser from site.config.js.
   ------------------------------------------------------------------ */
window.PROJECTS = [
  {
    id: "dmml-practice",
    title: "DMML midterm practice",
    description: "Practice tool for the Data Mining & Machine Learning midterm: past exams, timed mock exams and 63 question generators with worked solutions, plus a per-topic dashboard.",
    category: "Study tools",
    tags: ["Exam prep", "Machine learning", "JavaScript"],
    path: "projects/dmml-practice/",
    date: "2026-12",
    glyph: "DM",
    color: "#1f6b4a",
    featured: true
  },
  {
    id: "calculus-practice",
    title: "Calculus & Probability exam practice",
    description: "Exam Practice Tool for IBC017 Calculus and Probability, built from the course summary, reference sheet and past exams.",
    category: "Study tools",
    tags: ["Exam prep", "Calculus", "Probability"],
    url: "https://venbak.github.io/CalculusPractice/",
    repo: "https://github.com/{gh}/CalculusPractice",
    date: "2026-12",
    glyph: "∫",
    color: "#c2410c",
    featured: true
  },
  {
    id: "haskell-lambda-lessons",
    title: "Lambda Lessons: Haskell",
    description: "A chapter-by-chapter Haskell tutorial with runnable-style examples, fill-in-the-blank exercises, an operator reference against Python, JavaScript and C, and a precedence ladder.",
    category: "Tutorials",
    tags: ["Haskell", "Functional programming"],
    path: "projects/haskell-lambda-lessons/",
    date: "2026-12",
    glyph: "λ",
    color: "#5e5086"
  },

  /* ---- Drafts: only shown when you run the site locally. Fill in the
          URL and set draft: false to publish them. ---- */
  {
    id: "recomp",
    title: "Recomp workout planner",
    description: "Workout planner and cut tracker: training splits, an exercise library, a calendar log of workouts, calories and weight, and week-over-week trends.",
    category: "Apps",
    tags: ["Fitness", "JavaScript"],
    url: "https://venbak.github.io/workout/",
    date: "2026-09",
    glyph: "↑",
    color: "#0e7490",
  },
  {
    id: "undercover-tourist",
    title: "Undercover Tourist",
    description: "Demo of Blend In, a platform where local guides share walks, spots and events for travellers and locals exploring their own city.",
    category: "Startups",
    tags: ["Travel", "Demo"],
    url: "",
    date: "2026-10",
    glyph: "◎",
    color: "#be185d",
    draft: true
  }
];
