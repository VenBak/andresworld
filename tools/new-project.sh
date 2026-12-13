#!/usr/bin/env bash
# Adds a new project to the hub in one step.
#
#   tools/new-project.sh <id> "<Title>" [path/to/existing/site]
#
# - Creates projects/<id>/ (copying an existing site into it if you give one,
#   otherwise a starter index.html).
# - Adds the back-to-hub link to that site's index.html.
# - Inserts an entry into projects.js for you to fill in.
set -euo pipefail

cd "$(dirname "$0")/.."

id="${1:-}"; title="${2:-}"; src="${3:-}"
if [[ -z "$id" || -z "$title" ]]; then
  echo "usage: tools/new-project.sh <id> \"<Title>\" [path/to/existing/site]" >&2; exit 1
fi
if [[ ! "$id" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "id must be lowercase letters, digits and dashes" >&2; exit 1
fi
dest="projects/$id"
if [[ -e "$dest" ]]; then echo "$dest already exists" >&2; exit 1; fi
if grep -q "id: \"$id\"" projects.js; then echo "id \"$id\" is already in projects.js" >&2; exit 1; fi

mkdir -p "$dest"
if [[ -n "$src" ]]; then
  cp -R "$src"/. "$dest"/
  rm -rf "$dest/.git"
else
  cat > "$dest/index.html" <<HTML
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$title</title>
</head>
<body>
<h1>$title</h1>
<p>Your new project starts here.</p>
</body>
</html>
HTML
fi

if [[ -f "$dest/index.html" ]] && ! grep -q back-to-hub.js "$dest/index.html"; then
  python3 - "$dest/index.html" <<'PY'
import sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
tag = '<script src="../../assets/back-to-hub.js" defer></script>\n'
i = s.lower().rfind("</body>")
s = s[:i] + tag + s[i:] if i >= 0 else s + "\n" + tag
open(p, "w", encoding="utf-8").write(s)
PY
fi

month="$(date +%Y-%m)"
python3 - "$id" "$title" "$month" <<'PY'
import sys, json
pid, title, month = sys.argv[1:]
entry = f'''  {{
    id: {json.dumps(pid)},
    title: {json.dumps(title)},
    description: "TODO: one or two sentences.",
    category: "Other",
    tags: [],
    path: "projects/{pid}/",
    date: "{month}",
    glyph: {json.dumps(title[:1].upper())},
    color: "#44403c"
  }},
'''
s = open("projects.js", encoding="utf-8").read()
i = s.find("window.PROJECTS = [")
j = s.find("\n", i) + 1
s = s[:j] + entry + s[j:]
open("projects.js", "w", encoding="utf-8").write(s)
PY

echo "Added $dest and a new entry at the top of projects.js — fill in its description, category, tags and colour."
