/* Adds a small "All projects" link to any page inside projects/.
   Include it in a project's index.html with:
     <script src="../../assets/back-to-hub.js" defer></script>
   It works out the hub's address from its own location, so it keeps
   working whatever your repo is called. */
(function () {
  var me = document.currentScript;
  if (!me) return;
  var hub = new URL("../", me.src).href;
  var a = document.createElement("a");
  a.href = hub;
  a.textContent = "← All projects";
  a.setAttribute("aria-label", "Back to all projects");
  a.style.cssText = [
    "position:fixed", "right:16px", "bottom:16px", "z-index:2147483000",
    "font:500 13px/1 system-ui,-apple-system,Segoe UI,sans-serif",
    "padding:9px 14px", "border-radius:999px", "text-decoration:none",
    "background:#16161a", "color:#f6f4ef", "box-shadow:0 4px 16px rgba(0,0,0,.25)",
    "opacity:.82", "transition:opacity .15s"
  ].join(";");
  a.onmouseenter = function () { a.style.opacity = "1"; };
  a.onmouseleave = function () { a.style.opacity = ".82"; };
  (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener("DOMContentLoaded", r); }))
    .then(function () { document.body.appendChild(a); });
})();
