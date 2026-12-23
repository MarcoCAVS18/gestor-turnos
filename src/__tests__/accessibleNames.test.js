// Guards A11Y-1: every control has a name a screen reader can read.
// Fails on an icon-only button or link without aria-label, an <img> without
// alt, a <Switch> without label, and a field with no label, aria-label or
// matching htmlFor.

const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const SRC = path.join(__dirname, '..');
const SKIP_DIRS = ['__tests__', 'locales'];

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.includes(entry.name)) walk(full);
    } else if (/\.jsx$/.test(entry.name)) {
      files.push(full);
    }
  }
};
walk(SRC);

const nameOf = (n) => {
  if (n.type === 'JSXIdentifier') return n.name;
  if (n.type === 'JSXMemberExpression') return `${nameOf(n.object)}.${n.property.name}`;
  return '';
};
const attrsOf = (el) => Object.fromEntries(el.openingElement.attributes
  .filter((a) => a.type === 'JSXAttribute')
  .map((a) => [a.name.name, a.value]));
const hasSpread = (el) => el.openingElement.attributes.some((a) => a.type === 'JSXSpreadAttribute');
const stringValue = (v) => (v && v.type === 'StringLiteral' ? v.value : null);

// Does this child list render text a screen reader can read?
const hasText = (children) => children.some((c) => {
  if (c.type === 'JSXText') return /\S/.test(c.value);
  if (c.type === 'JSXFragment') return hasText(c.children);
  if (c.type === 'JSXExpressionContainer') {
    const ex = c.expression;
    if (ex.type === 'JSXEmptyExpression') return false;
    if (ex.type === 'Identifier' && /icon/i.test(ex.name)) return false;
    if (ex.type === 'JSXElement') return hasText([ex]);
    if (ex.type === 'ConditionalExpression' || ex.type === 'LogicalExpression') {
      const parts = ex.type === 'ConditionalExpression' ? [ex.consequent, ex.alternate] : [ex.right];
      return parts.some((part) => part.type !== 'JSXElement' || hasText([part]));
    }
    return true; // t('...'), variables
  }
  if (c.type === 'JSXElement') {
    const n = nameOf(c.openingElement.name);
    const a = attrsOf(c);
    if (/sr-only/.test(stringValue(a.className) || '')) return true;
    if (n === 'svg') return false;
    if (n === 'img') return Boolean(a.alt);
    if (/^[A-Z]/.test(n) && c.children.length === 0) return false; // an icon
    return hasText(c.children);
  }
  return false;
});

const findProblems = () => {
  const problems = [];
  files.forEach((file) => {
    const code = fs.readFileSync(file, 'utf8');
    const ast = parser.parse(code, { sourceType: 'module', plugins: ['jsx'] });
    const rel = path.relative(SRC, file);
    traverse(ast, {
      JSXElement(p) {
        const el = p.node;
        if (hasSpread(el)) return;
        const n = nameOf(el.openingElement.name);
        const a = attrsOf(el);
        const at = `${rel}:${el.loc.start.line} <${n}>`;
        const named = a['aria-label'] || a['aria-labelledby'] || a.title;
        // <Trans components={{ link: <Link /> }}> fills the text in at runtime
        const insideTrans = p.findParent((q) => q.isJSXAttribute() && q.node.name.name === 'components');

        if (['button', 'motion.button', 'a', 'Link'].includes(n)) {
          if (!named && !insideTrans && !hasText(el.children)) problems.push(`${at} has no name`);
        }
        if (n === 'img' && !a.alt) problems.push(`${at} has no alt`);
        if (n === 'Switch' && !a.label && !a['aria-label']) problems.push(`${at} has no label`);
        if (['input', 'select', 'textarea'].includes(n)) {
          const type = stringValue(a.type);
          if (['hidden', 'file', 'submit'].includes(type)) return;
          if (/\bhidden\b/.test(stringValue(a.className) || '')) return;
          if (named) return;
          if (p.findParent((q) => q.isJSXElement() && nameOf(q.node.openingElement.name) === 'label')) return;
          if (a.id) {
            // htmlFor with the same value, written the same way: "x" or {`${prefix}X`}
            const idSource = code.slice(a.id.start, a.id.end);
            if (code.includes(`htmlFor=${idSource}`)) return;
            // AuthField-style wrappers: <Field id="x"> renders <label htmlFor="x">
            const id = stringValue(a.id);
            if (id && p.findParent((q) => q.isJSXElement() && stringValue(attrsOf(q.node).id) === id)) return;
          }
          problems.push(`${at} has no label`);
        }
      },
    });
  });
  return problems;
};

describe('accessible names', () => {
  it('every button, link, image, switch and field has a name', () => {
    expect(findProblems()).toEqual([]);
  });
});
