// scripts/sync-native-version.js
// Copies the app version to the native projects so every store upload
// carries a new version. The number comes from scripts/app-version.js
// (major.minor in package.json, one patch per commit):
//   Android: versionName = "3.3.12", versionCode = 3003012
//   iOS:     MARKETING_VERSION = 3.3.12, CURRENT_PROJECT_VERSION = 3003012
// Runs as part of `npm run cap:sync`.

const fs = require('fs');
const path = require('path');
const { appVersion } = require('./app-version');

const root = path.join(__dirname, '..');
let version;
let build;
try {
  ({ version, build } = appVersion());
} catch (error) {
  console.error(`[sync-native-version] ${error.message}`);
  process.exit(1);
}

const edit = (rel, replacers) => {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return console.warn(`[sync-native-version] skipped ${rel} (not found)`);
  let text = fs.readFileSync(file, 'utf8');
  for (const [re, value] of replacers) {
    if (!re.test(text)) throw new Error(`pattern ${re} not found in ${rel}`);
    text = text.replace(re, value);
  }
  fs.writeFileSync(file, text);
};

edit('android/app/build.gradle', [
  [/versionCode \d+/, `versionCode ${build}`],
  [/versionName "[^"]*"/, `versionName "${version}"`],
]);
edit('ios/App/App.xcodeproj/project.pbxproj', [
  [/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`],
  [/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`],
]);
console.log(`[sync-native-version] native apps set to ${version} (build ${build})`);
