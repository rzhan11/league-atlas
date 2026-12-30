#!/usr/bin/env bash
# Publish the committed static tree, never the working directory or private data.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
git diff --exit-code HEAD -- site
node site/test_frontend.cjs
node site/test_sim.cjs
git fetch origin main gh-pages
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" || { echo 'Publish from the current origin/main commit.' >&2; exit 1; }
tree=$(git rev-parse HEAD:site/dist)
old=$(git rev-parse origin/gh-pages)
if test "$tree" = "$(git rev-parse "$old^{tree}")"; then
 echo 'Pages already matches site/dist.'
 exit 0
fi
new=$(git commit-tree "$tree" -p "$old" -m "Publish site from $(git rev-parse --short HEAD)")
git push origin "$new:refs/heads/gh-pages"
