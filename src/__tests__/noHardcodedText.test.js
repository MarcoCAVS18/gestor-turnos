// Guards I18N-1: text the user sees goes through i18n, and dates use the
// user's locale. Fails on a JSX text node or a labelling attribute written in
// English, and on a fixed 'en-US' locale.
//
// Content written per language on purpose (landing, blog, about, admin, the
// /australia-88 page, the visa PDF for Home Affairs) is out of scope.

const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..');
const SKIP_DIRS = ['__tests__', 'locales', 'admin', 'blog', 'about', 'australia88Page', 'landing', 'visaDossier', 'data'];
const SKIP_FILES = ['Admin.jsx', 'Landing.jsx', 'Blog.jsx', 'BlogPost.jsx', 'About.jsx', 'FAQ.jsx', 'Australia88.jsx', 'adminReportText.js', 'locale.js', 'useDateLocale.js'];
const BRAND = /^(Orary\.?|Premium|Orary Premium)$/;

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.includes(entry.name)) walk(full);
    } else if (/\.(js|jsx)$/.test(entry.name) && !SKIP_FILES.includes(entry.name)) {
      files.push(full);
    }
  }
};
walk(SRC);

const codeLines = (file) => {
  const out = [];
  let inBlock = false;
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    const t = line.trim();
    if (inBlock) {
      if (t.includes('*/')) inBlock = false;
      return;
    }
    if (t.startsWith('/*') || t.startsWith('{/*')) {
      if (!t.includes('*/')) inBlock = true;
      return;
    }
    if (t.startsWith('//') || t.startsWith('*') || /logger\.|console\./.test(line)) return;
    out.push({ line, n: i + 1 });
  });
  return out;
};

const rel = (file) => path.relative(SRC, file);

test('no English text written straight into JSX', () => {
  const found = [];
  const inline = />\s*([A-Z][a-z]+(?:[ ,'][A-Za-z'.,!?]+)+)\s*</g;
  const ownLine = /^\s*([A-Z][a-z']+(?:[ ,][A-Za-z'.,!?()-]+){1,})\s*$/;
  const attr = /\b(placeholder|aria-label|title|alt|label)="([^"{}]*[A-Za-z]{3,}[^"{}]*)"/g;
  files.filter((f) => f.endsWith('.jsx')).forEach((file) => {
    codeLines(file).forEach(({ line, n }) => {
      let m;
      while ((m = inline.exec(line))) if (!BRAND.test(m[1])) found.push(`${rel(file)}:${n} ${m[1]}`);
      const own = ownLine.exec(line);
      if (own && !BRAND.test(own[1])) found.push(`${rel(file)}:${n} ${own[1]}`);
      while ((m = attr.exec(line))) if (!BRAND.test(m[2])) found.push(`${rel(file)}:${n} ${m[0]}`);
    });
  });
  expect(found).toEqual([]);
});

test("no fixed 'en-US' locale", () => {
  const found = [];
  files.forEach((file) => {
    codeLines(file).forEach(({ line, n }) => {
      if (/['"]en-US['"]/.test(line)) found.push(`${rel(file)}:${n}`);
    });
  });
  expect(found).toEqual([]);
});
