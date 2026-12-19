// scripts/git-dates.js
// Date (YYYY-MM-DD) of the last commit that touched any of the given paths.
// Shared by gen-build-info.js (legal "last updated") and sitemap-lastmod.js.

const { execSync } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const isoDay = (date) => date.toISOString().slice(0, 10);

/** Paths are relative to the repo root; globs like src/locales/* are fine. */
function lastCommitDate(files) {
  try {
    const paths = files.map((f) => `"${f}"`).join(' ');
    const iso = execSync(`git log -1 --format=%cI -- ${paths}`, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return iso ? isoDay(new Date(iso)) : isoDay(new Date());
  } catch {
    // No git history available (shallow clone, etc.) — fall back to today.
    return isoDay(new Date());
  }
}

module.exports = { lastCommitDate, isoDay };
