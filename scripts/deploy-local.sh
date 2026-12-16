#!/bin/sh
# Manual release from this computer (docs/deployment.md): only the clean, current main, and only a fresh build.
set -eu
cd "$(dirname "$0")/.."
git fetch -q origin main
commit=$(git rev-parse HEAD)
test -z "$(git status --porcelain)" || { echo "Commit or remove local changes first." >&2; exit 1; }
test "$commit" = "$(git rev-parse origin/main)" || { echo "Check out the current origin/main first." >&2; exit 1; }
test "$(node scripts/release.mjs decide "$commit" --again)" = "deploy=true" || exit 1
rm -rf .next out
npm run check
node scripts/release.mjs prepare "$commit"
tools/deploy/node_modules/.bin/wrangler deploy --message "$commit"
node scripts/release.mjs wait "$commit"
npm run -s site:check
