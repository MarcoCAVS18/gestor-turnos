// Every text that names the old 88-day rule must also give the current one.
//
// The rule (numbers live in src/services/australia88Service.js):
//   • 2nd visa: 120 days of specified work done on the 1st visa. Until
//     28 Feb 2027, 88 days are enough for whoever completes them and lodges
//     by then.
//   • 3rd visa: 6 months (179 days) done on the 2nd visa.
//
// So "88 days" on its own, or "88 or 179", tells people the wrong goal. Any
// text that mentions 88 days must also say 120 or the 2027 transition.
// Exempt: blog posts written before the change (they carry `rulesNotice`, a
// banner with the rule), the post that explains the change itself, and
// data/updates.js, a dated changelog.

import fs from 'fs';
import path from 'path';
import { BLOG_POSTS } from '../blogPosts';
import { WHM_RULES_POST_SLUG } from '../../utils/blog';
import { isSecondVisaTransitionOpen, SECOND_VISA_TRANSITION_DEADLINE } from '../../services/australia88Service';

const SRC = path.join(__dirname, '..', '..');

// "88 días", "88-day", "88 jours", "88 o 179", "88/179"
const MENTIONS_88_DAYS = /\b88(?:\s|-)?(?:d[ií]as?|days?|jours?)\b|\b88\s*(?:o|or|ou|\/)\s*179\b/i;
const GIVES_CURRENT_RULE = /\b120\b|2027/;
// Slugs and routes that carry the number but say nothing about the rule
const IDS = /track-88-days[\w-]*|\/australia-88\b/g;

const isWrong = (text) => {
  const clean = text.replace(IDS, '');
  return MENTIONS_88_DAYS.test(clean) && !GIVES_CURRENT_RULE.test(clean);
};

const strings = (value, at = '') => {
  if (typeof value === 'string') return [[at, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => strings(v, at ? `${at}.${k}` : k));
  }
  return [];
};

const files = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const full = path.join(dir, e.name);
  if (e.isDirectory()) return e.name === '__tests__' ? [] : files(full, ext);
  return ext.test(e.name) ? [full] : [];
});

const rel = (file) => path.relative(SRC, file);

describe('visa rule wording', () => {
  it('locales never give 88 days as the goal on their own', () => {
    const wrong = files(path.join(SRC, 'locales'), /\.json$/).flatMap((file) =>
      strings(JSON.parse(fs.readFileSync(file, 'utf8')))
        .filter(([, text]) => isWrong(text))
        .map(([key, text]) => `${rel(file)} ${key}: ${text}`));
    expect(wrong).toEqual([]);
  });

  it('blog posts without the rules notice never do either', () => {
    const wrong = BLOG_POSTS.filter((post) => !post.rulesNotice && post.slug !== WHM_RULES_POST_SLUG).flatMap((post) =>
      strings(post)
        .filter(([key, text]) => key !== 'slug' && !key.startsWith('related') && isWrong(text))
        .map(([key, text]) => `${post.slug} ${key}: ${text.slice(0, 120)}`));
    expect(wrong).toEqual([]);
  });

  it('nor does any text in the code', () => {
    const skip = new Set(['data/blogPosts.js', 'data/updates.js']);
    const wrong = files(SRC, /\.jsx?$/)
      .filter((file) => !skip.has(rel(file)))
      .flatMap((file) => fs.readFileSync(file, 'utf8').split('\n')
        .map((line, i) => [i + 1, line])
        .filter(([, line]) => !/^\s*(\/\/|\/?\*|\{\/\*)/.test(line) && isWrong(line))
        .map(([n, line]) => `${rel(file)}:${n} ${line.trim().slice(0, 120)}`));
    expect(wrong).toEqual([]);
  });

  // From 1 March 2027 a 2nd or 3rd visa also needs registration and an
  // invitation. A text about applying from then on must say so.
  it('locales mention registration wherever they talk about applying from March 2027', () => {
    const FROM_MARCH = /(?:from|desde el|à partir du) (?:1 March|1 de marzo de|1er mars) 2027/i;
    const APPLYING = /\bappl(?:y|ications?)\b|aplicar|solicitud|demandes\b|déposer/i;
    const REGISTRATION = /regist|inscri/i;
    const wrong = files(path.join(SRC, 'locales'), /\.json$/).flatMap((file) =>
      strings(JSON.parse(fs.readFileSync(file, 'utf8')))
        .filter(([, text]) => FROM_MARCH.test(text) && APPLYING.test(text) && !REGISTRATION.test(text))
        .map(([key, text]) => `${rel(file)} ${key}: ${text}`));
    expect(wrong).toEqual([]);
  });

  it('the visa page and the tracker tell people to register, again for the third visa', () => {
    files(path.join(SRC, 'locales'), /^translation\.json$/).forEach((file) => {
      const { australia88, australia88Page, notices } = JSON.parse(fs.readFileSync(file, 'utf8'));
      [
        notices.items.auBallotSecond.title, notices.items.auBallotThird.title,
        australia88.rule.newDesc, australia88.rule.closedNote,
        australia88Page.rules2027.item3, australia88Page.rules2027.item4,
      ].forEach((text) => expect(text).toMatch(/regist|inscri/i));
      [notices.items.auBallotThird.title, australia88Page.rules2027.item4]
        .forEach((text) => expect(text).toMatch(/again|de nuevo|à nouveau/i));
    });
  });

  // Fails on purpose once the transition closes: every "88 if you lodge by
  // 28 Feb 2027" text is then out of date and has to say 120 only.
  it('the 88-day transition is still open (else: reword the 88-day texts)', () => {
    expect({ open: isSecondVisaTransitionOpen(), deadline: SECOND_VISA_TRANSITION_DEADLINE })
      .toEqual({ open: true, deadline: SECOND_VISA_TRANSITION_DEADLINE });
  });
});
