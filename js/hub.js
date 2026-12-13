/* Renders the project hub from site.config.js and projects.js.
   You shouldn't need to edit this file to add projects. */
(function () {
  "use strict";
  var SITE = window.SITE || {};
  var GH = SITE.githubUser || "";
  var GH_PLACEHOLDER = !GH || /YOUR-GITHUB-USERNAME/i.test(GH);
  var host = location.hostname;
  var LOCAL = location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "" || host === "[::1]";
  var SHOW_DRAFTS = LOCAL || /[?&]drafts\b/.test(location.search);

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var gh = function (s) { return String(s || "").replace(/\{gh\}/g, GH); };

  /* ---------- normalise project entries ---------- */
  var all = (window.PROJECTS || []).map(function (p, i) {
    var href = p.path ? p.path : gh(p.url);
    if (GH_PLACEHOLDER && /\{gh\}/.test(p.url || "")) href = ""; // don't link to a placeholder
    return {
      id: p.id || "project-" + i,
      title: p.title || "Untitled",
      description: p.description || "",
      category: p.category || "Other",
      tags: p.tags || [],
      href: href,
      local: !!p.path,
      repo: GH_PLACEHOLDER && /\{gh\}/.test(p.repo || "") ? "" : gh(p.repo),
      date: p.date || "",
      glyph: p.glyph || (p.title || "?").charAt(0),
      color: p.color || "#44403c",
      featured: !!p.featured,
      draft: !!p.draft,
      order: i
    };
  }).filter(function (p) { return SHOW_DRAFTS || !p.draft; });

  all.sort(function (a, b) {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.order - b.order;
  });

  /* ---------- header ---------- */
  document.title = (SITE.name ? SITE.name + " — " : "") + (SITE.title || "Projects");
  $("name").innerHTML = esc(SITE.name || "My") + " <em>/ " + esc((SITE.title || "projects").toLowerCase()) + "</em>";
  $("tagline").textContent = SITE.tagline || "";
  $("foot-name").textContent = "© " + new Date().getFullYear() + " " + (SITE.name || "");
  var live = all.filter(function (p) { return !p.draft; }).length;
  $("count").textContent = live + (live === 1 ? " project" : " projects");

  var ICON = {
    cv: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    email: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v6M8 7.5v.01M12 17v-6m0 3a3 3 0 0 1 6 0v3"/></svg>'
  };
  var LABEL = { cv: "CV", github: "GitHub", email: "Email", linkedin: "LinkedIn" };
  var links = SITE.links || {};
  $("links").innerHTML = ["cv", "github", "linkedin", "email"].filter(function (k) {
    var v = gh(links[k]);
    return v && !(k === "github" && GH_PLACEHOLDER);
  }).map(function (k) {
    var v = gh(links[k]);
    var ext = /^https?:/.test(v) ? ' target="_blank" rel="noopener"' : "";
    return '<a class="btn' + (k === "cv" ? " primary" : "") + '" href="' + esc(v) + '"' + ext + ">" + ICON[k] + LABEL[k] + "</a>";
  }).join("");

  /* ---------- filters ---------- */
  var order = SITE.categoryOrder || [];
  var cats = [];
  all.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });
  cats.sort(function (a, b) {
    var ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
  var state = { cat: "All", q: "" };
  var params = new URLSearchParams(location.search);
  if (params.get("cat") && cats.indexOf(params.get("cat")) >= 0) state.cat = params.get("cat");

  function renderChips() {
    var list = ["All"].concat(cats);
    $("chips").innerHTML = list.map(function (c) {
      var n = c === "All" ? all.length : all.filter(function (p) { return p.category === c; }).length;
      return '<button class="chip" role="tab" type="button" data-cat="' + esc(c) + '" aria-selected="' + (state.cat === c) + '">' + esc(c) + "<span>" + n + "</span></button>";
    }).join("");
  }
  $("chips").addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    state.cat = b.dataset.cat;
    var u = new URL(location.href);
    if (state.cat === "All") u.searchParams.delete("cat"); else u.searchParams.set("cat", state.cat);
    history.replaceState(null, "", u);
    renderChips(); renderGrid();
  });
  $("q").addEventListener("input", function (e) { state.q = e.target.value.trim().toLowerCase(); renderGrid(); });

  /* ---------- cards ---------- */
  function fmtDate(d) {
    if (!/^\d{4}-\d{2}/.test(d)) return d;
    var m = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+d.slice(5, 7) - 1];
    return (m ? m + " " : "") + d.slice(0, 4);
  }
  function card(p) {
    var ext = p.href && !p.local ? ' target="_blank" rel="noopener"' : "";
    var title = p.href ? '<a href="' + esc(p.href) + '"' + ext + ">" + esc(p.title) + "</a>" : esc(p.title);
    var actions = [];
    if (p.repo) actions.push('<a href="' + esc(p.repo) + '" target="_blank" rel="noopener">source</a>');
    actions.push(p.href ? '<span class="open">open ' + (p.local ? "→" : "↗") + "</span>" : "<span>link not set</span>");
    return '<article class="card' + (p.featured ? " featured" : "") + (p.href ? "" : " nolink") + '" style="--c:' + esc(p.color) + '">' +
      '<div class="cover">' + (p.draft ? '<span class="badge">draft</span>' : "") +
        '<span class="cat">' + esc(p.category) + '</span><span class="glyph" aria-hidden="true">' + esc(p.glyph) + "</span></div>" +
      '<div class="body"><h2>' + title + '</h2><p class="desc">' + esc(p.description) + "</p>" +
        '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
        '<div class="meta"><span>' + esc(fmtDate(p.date)) + "</span><span>" + actions.join(" · ") + "</span></div></div></article>";
  }
  function renderGrid() {
    var shown = all.filter(function (p) {
      if (state.cat !== "All" && p.category !== state.cat) return false;
      if (!state.q) return true;
      return [p.title, p.description, p.category].concat(p.tags).join(" ").toLowerCase().indexOf(state.q) >= 0;
    });
    $("grid").innerHTML = shown.map(card).join("");
    $("empty").hidden = shown.length > 0;
  }
  renderChips(); renderGrid();

  /* ---------- theme ---------- */
  $("theme").addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("hub-theme", root.dataset.theme); } catch (e) {}
  });

  /* ---------- setup checks (only when run locally) ---------- */
  if (!LOCAL) return;
  var notes = [];
  if (GH_PLACEHOLDER) notes.push("Set <b>githubUser</b> in site.config.js — projects that use {gh} stay unlinked until you do.");
  (window.PROJECTS || []).forEach(function (p) {
    if (p.draft) notes.push("<b>" + esc(p.title) + "</b> is a draft (hidden on the live site).");
    else if (!p.path && !p.url) notes.push("<b>" + esc(p.title) + "</b> has no path or url.");
  });
  function show() {
    if (!notes.length) return;
    var el = $("devnote");
    el.innerHTML = "<b>Local preview — setup notes (not shown on the live site):</b><ul><li>" + notes.join("</li><li>") + "</li></ul>";
    el.hidden = false;
  }
  if (location.protocol === "file:") { show(); return; }
  var checks = [];
  (window.PROJECTS || []).forEach(function (p) {
    if (p.path) checks.push(fetch(p.path.replace(/\/?$/, "/") + "index.html", { method: "HEAD" })
      .then(function (r) { if (!r.ok) notes.push("Missing <b>" + esc(p.path) + "index.html</b> for “" + esc(p.title) + "”."); })
      .catch(function () {}));
  });
  var cv = links.cv && !/^(https?:|mailto:)/.test(links.cv) ? links.cv : "";
  if (cv) checks.push(fetch(cv, { method: "HEAD" }).then(function (r) {
    if (!r.ok) notes.push("Your CV isn't at <b>" + esc(cv) + "</b> yet — add the file or change links.cv.");
  }).catch(function () {}));
  Promise.all(checks).then(show);
})();
