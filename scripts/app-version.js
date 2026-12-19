// scripts/app-version.js
// The app version, worked out from git so every commit gets its own number.
//
//   major.minor  come from "version" in package.json (bump by hand for a
//                release worth naming: 3.3.0 → 3.4.0, or 4.0.0)
//   patch        = commits since that "version" line last changed
//
// So the commit that sets "3.4.0" builds as 3.4.0, the next one as 3.4.1, and
// so on, with no edits. Without git history (shallow clone, tarball) it falls
// back to package.json as is.
//
// Native build number: major*1,000,000 + minor*1,000 + patch, so it always
// grows (3.3.12 → 3003012) as long as patch stays under 1000.

const { execSync } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const git = (args) => execSync(`git ${args}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

function appVersion() {
  const { version } = require(path.join(ROOT, 'package.json'));
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) throw new Error(`package.json version "${version}" is not x.y.z`);
  const [major, minor, basePatch] = match.slice(1).map(Number);

  let patch = basePatch;
  try {
    const base = git(`log -1 --format=%H -G"\\"version\\":" -- package.json`);
    if (base) patch = basePatch + Number(git(`rev-list --count ${base}..HEAD`));
  } catch {
    // No git: keep the package.json patch.
  }
  if (minor > 999 || patch > 999) throw new Error(`version ${major}.${minor}.${patch} does not fit the build number scheme`);

  return {
    version: `${major}.${minor}.${patch}`,
    build: major * 1000000 + minor * 1000 + patch,
  };
}

module.exports = { appVersion };
