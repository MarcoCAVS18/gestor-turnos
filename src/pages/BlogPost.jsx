// src/pages/BlogPost.jsx
// Public SEO blog article at /blog/:slug (and localized /es|/fr/blog/:slug).
// Pre-rendered for Google. Content comes from src/data/blogPosts.js.

import React, { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, X, ExternalLink } from 'lucide-react';
import { getPost, getLocalizedPost, postLangs } from '../data/blogPosts';
import NZWorkingHolidayFinder from '../components/blog/NZWorkingHolidayFinder';
import AURegionExplorer from '../components/blog/AURegionExplorer';
import EvidenceMatch from '../components/blog/evidence/EvidenceMatch';
import EmployerLetterTemplate from '../components/blog/evidence/EmployerLetterTemplate';
import WeekSheet from '../components/blog/WeekSheet';
import Accordion from '../components/ui/Accordion';
import BlogHeader from '../components/blog/BlogHeader';
import BlogPostMeta from '../components/blog/BlogPostMeta';
import BlogPostActions from '../components/blog/BlogPostActions';
import SocialImage from '../components/seo/SocialImage';
import BlogTableOfContents from '../components/blog/BlogTableOfContents';
import { BLOG_ACCENT as ACCENT, blogPath, blogHeadingId, blogTopicLabel, WHM_RULES_POST_SLUG } from '../utils/blog';
import { useLanguageLoaded } from '../i18n';
import { useBlogLikes } from '../hooks/useBlogLikes';
import { ogImageUrl } from '../utils/ogImage';

// Interactive components that posts can embed via { type: 'embed', component: '<key>' }.
const EMBEDS = {
  nzWorkingHolidayFinder: NZWorkingHolidayFinder,
  auRegionExplorer: AURegionExplorer,
  evidenceMatch: EvidenceMatch,
  employerLetterTemplate: EmployerLetterTemplate,
  weekSheet: WeekSheet,
};

const BASE = 'https://orary.app';

// Localized chrome strings (the article body comes from the post data).
const UI = {
  en: { updated: 'Updated', minRead: 'min read', keepReading: 'Keep reading', allArticles: '← All articles', onThisPage: 'On this page' },
  es: { updated: 'Actualizado', minRead: 'min de lectura', keepReading: 'Seguí leyendo', allArticles: '← Todos los artículos', onThisPage: 'En este artículo' },
  fr: { updated: 'Mis à jour', minRead: 'min de lecture', keepReading: 'À lire ensuite', allArticles: '← Tous les articles', onThisPage: 'Dans cet article' },
};

// Notices for posts written before a rule change (post.rulesNotice). One place to
// word the change, instead of patching every older article that mentions it.
const RULES_NOTICES = {
  whm2027: {
    slug: WHM_RULES_POST_SLUG,
    en: { title: 'Rules changed for second and third visas', text: 'From 1 March 2027 a second Working Holiday visa needs **120 days** of specified work (88 if you finish them and lodge by 28 February 2027), and you must register and be invited before applying. Where this article says 88 days, read 120.', link: 'What changed and what to do' },
    es: { title: 'Cambiaron las reglas de la segunda y tercera visa', text: 'Desde el 1 de marzo de 2027 la segunda Working Holiday Visa pide **120 días** de trabajo especificado (88 si los terminás y presentás hasta el 28 de febrero de 2027), y hay que registrarse y ser invitado antes de aplicar. Donde este artículo dice 88 días, leé 120.', link: 'Qué cambió y qué hacer' },
    fr: { title: 'Les règles des deuxième et troisième visas ont changé', text: "À partir du 1er mars 2027, un deuxième visa Working Holiday demande **120 jours** de travail spécifié (88 si tu les termines et déposes avant le 28 février 2027), et il faut s'inscrire et être invité avant de déposer. Là où cet article dit 88 jours, lis 120.", link: 'Ce qui change et quoi faire' },
  },
};

const RulesNotice = ({ notice, lang }) => {
  const n = RULES_NOTICES[notice];
  if (!n) return null;
  const c = n[lang] || n.en;
  return (
    <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
      <p className="font-semibold">{c.title}</p>
      <p className="mt-1 leading-relaxed">{renderText(c.text, lang)}</p>
      <Link to={blogPath(lang, n.slug)} className="mt-2 inline-flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-950">
        {c.link} <ArrowRight size={14} />
      </Link>
    </div>
  );
};


const LINK_CLS = 'font-semibold text-pink-600 hover:text-pink-700 underline underline-offset-2';

// Pull the post slug out of an internal blog href like /es/blog/<slug>.
const slugFromHref = (href) => {
  const m = href.match(/\/blog\/([^/?#]+)/);
  return m ? m[1] : null;
};

// Internal blog link that shows a small localized preview card on hover.
const BlogLink = ({ href, label, lang }) => {
  const slug = slugFromHref(href);
  const target = slug ? getLocalizedPost(slug, lang) : null;
  const [open, setOpen] = useState(false);

  if (!target) return <Link to={href} className={LINK_CLS}>{label}</Link>;

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link to={href} className={LINK_CLS}>{label}</Link>
      <AnimatePresence>
        {open && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 top-full z-20 mt-2 block w-72 max-w-[80vw] rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xl pointer-events-none"
          >
            <span className="mb-1.5 block text-[11px] font-semibold text-slate-500 not-italic">
              {blogTopicLabel(target.topic, lang)}
            </span>
            <span className="block text-sm font-bold text-slate-800 leading-snug">{target.title}</span>
            <span className="block text-xs text-slate-500 leading-relaxed mt-1 line-clamp-3">{target.description}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

// Render **bold** spans and [label](url) links inside a plain-text block.
// Internal paths (starting with "/") become preview-card blog links; anything
// else renders as a normal anchor.
const renderText = (text, lang = 'en') => {
  const nodes = [];
  const regex = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let match;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[1] !== undefined) {
      nodes.push(<strong key={key++}>{match[1]}</strong>);
    } else {
      const [, , label, href] = match;
      nodes.push(
        href.startsWith('/')
          ? <BlogLink key={key++} href={href} label={label} lang={lang} />
          : <a key={key++} href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLS}>{label}</a>
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

// Table cells can carry yes/no markers — rendered as icons, never emoji.
// Use '✓' for yes and '✗' for no (optionally wrapped in ** for bold styling).
const renderCell = (cell, lang) => {
  const bare = cell.replace(/\*\*/g, '').trim();
  if (bare === '✓') return <Check size={17} className="text-emerald-600 dark:text-emerald-400" aria-label="yes" />;
  if (bare === '✗') return <X size={17} className="text-rose-600 dark:text-rose-400" aria-label="no" />;
  return renderText(cell, lang);
};

const Block = ({ block, lang, isLast }) => {
  switch (block.type) {
    case 'h2':
      return <h2 id={blogHeadingId(block.text)} className="scroll-mt-24 text-xl sm:text-2xl font-bold text-slate-800 mt-8 mb-3">{block.text}</h2>;
    case 'ul':
      return (
        <ul className="list-disc pl-5 space-y-1.5 my-3 text-slate-600">
          {block.items.map((it, i) => <li key={i}>{renderText(it, lang)}</li>)}
        </ul>
      );
    case 'table':
      return (
        // Focusable so a wide table can be scrolled with the keyboard on a phone
        <div
          className="my-5 overflow-x-auto rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500"
          role="region"
          aria-label={block.headers.join(', ')}
          tabIndex={0}
        >
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i} className="text-left font-semibold text-slate-700 border-b-2 border-slate-200 px-3 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, ri) => (
                <tr key={ri} className="border-b border-slate-100">
                  {r.map((c, ci) => <td key={ci} className="px-3 py-2 text-slate-600 align-top">{renderCell(c, lang)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'steps':
      return (
        <div className="my-6">
          {block.items.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center">
                <div
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                  style={{ backgroundColor: ACCENT }}
                >
                  {i + 1}
                </div>
                {i < block.items.length - 1 && (
                  <div className="w-0.5 flex-1 my-1" style={{ backgroundColor: `${ACCENT}33` }} />
                )}
              </div>
              <div className="pb-5">
                <p className="font-semibold text-slate-800">{step.title}</p>
                <p className="text-slate-600 text-sm leading-relaxed mt-1">{renderText(step.text, lang)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      );
    case 'bars': {
      const max = Math.max(...block.items.map((it) => it.value), 0) || 1;
      return (
        <div className="my-6 space-y-3.5">
          {block.items.map((it, i) => (
            <div key={i}>
              <div className="flex items-baseline justify-between text-sm mb-1.5">
                <span className="font-medium text-slate-700">{it.label}</span>
                <span className="font-bold text-slate-800">{it.display}</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(it.value / max) * 100}%` }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.7, delay: i * 0.08, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: it.color || ACCENT }}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }
    case 'faq':
      return (
        <div className="my-6 space-y-3">
          {block.items.map((it, i) => (
            <Accordion key={i} title={it.q} accentColor={ACCENT}>
              {renderText(it.a, lang)}
            </Accordion>
          ))}
        </div>
      );
    case 'embed': {
      const Embedded = EMBEDS[block.component];
      return Embedded ? <Embedded lang={lang} /> : null;
    }
    case 'sources':
      return (
        <div className="my-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{block.title}</p>
          <ul className="space-y-1.5">
            {block.items.map((s, i) => (
              <li key={i}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 text-sm text-slate-600 hover:text-pink-600 transition-colors"
                >
                  <ExternalLink size={13} className="flex-shrink-0 mt-1 text-slate-400" />
                  <span>{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      );
    // A note that closes the article is its disclaimer: small print. Anywhere
    // else it is a point worth stopping at, set larger than the text around it.
    case 'note':
      return isLast ? (
        <p className="mt-8 text-xs leading-relaxed text-slate-500">{renderText(block.text, lang)}</p>
      ) : (
        <p className="my-7 text-lg font-medium leading-snug text-slate-900">{renderText(block.text, lang)}</p>
      );
    case 'cta':
      return (
        <div className="my-7 rounded-2xl bg-slate-900 p-6 text-center">
          <p className="text-white font-semibold mb-4">{block.text}</p>
          <Link
            to={block.to}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: ACCENT }}
          >
            {block.label} <ArrowRight size={15} />
          </Link>
        </div>
      );
    case 'p':
    default:
      return <p className="text-slate-600 leading-relaxed my-3">{renderText(block.text, lang)}</p>;
  }
};

const BlogPost = ({ lang = 'en' }) => {
  const { slug } = useParams();
  // Footer links: the same labels as the other public pages, in the post's language
  const { i18n } = useTranslation();
  useLanguageLoaded(lang);
  const tl = i18n.getFixedT(lang);
  const post = getPost(slug);
  const L = post ? getLocalizedPost(slug, lang) : null;
  const likes = useBlogLikes(post?.slug);
  // Section titles for the sidebar index (memoised by article, not by render).
  const headings = useMemo(
    () => (getPost(slug) ? getLocalizedPost(slug, lang).content.filter((b) => b.type === 'h2').map((b) => b.text) : []),
    [slug, lang]
  );

  if (!post) return <Navigate to={blogPath(lang)} replace />;
  // No translation for this language → send to the English version.
  if (lang !== 'en' && !post.translations?.[lang]) return <Navigate to={`/blog/${slug}`} replace />;

  const ui = UI[lang] || UI.en;
  const langs = postLangs(post);
  const url = `${BASE}${blogPath(lang, slug)}`;
  const actions = { likes, title: L.title, url, lang };
  const dateLocale = lang === 'en' ? 'en-US' : lang;
  const formatDate = (d) => new Date(d).toLocaleDateString(dateLocale, { month: 'long', day: 'numeric', year: 'numeric' });

  // Only posts that exist in this language: an English title in "Seguí
  // leyendo" sent Spanish and French readers to an article they can't read
  const relatedPosts = (post.related || []).map(getPost).filter((rp) => rp && (lang === 'en' || rp.translations?.[lang]));
  const relHref = (rp) => blogPath(lang, rp.slug);

  const articleJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: L.title,
    description: L.description,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    inLanguage: lang,
    mainEntityOfPage: url,
    url,
    author: { '@type': 'Organization', name: 'Orary' },
    publisher: {
      '@type': 'Organization',
      name: 'Orary',
      logo: { '@type': 'ImageObject', url: 'https://orary.app/assets/images/logo2.png' },
    },
    image: ogImageUrl(blogPath(lang, slug)),
  });
  // Strip inline markdown (**bold**, [label](url)) so schema text stays plain.
  const plain = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1');
  const faqItems = L.content.filter((b) => b.type === 'faq').flatMap((b) => b.items);
  const faqJsonLd = faqItems.length
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map((it) => ({
          '@type': 'Question',
          name: plain(it.q),
          acceptedAnswer: { '@type': 'Answer', text: plain(it.a) },
        })),
      })
    : null;
  const breadcrumbJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Blog', item: `${BASE}${blogPath(lang)}` },
      { '@type': 'ListItem', position: 2, name: L.title, item: url },
    ],
  });

  return (
    <div className="min-h-screen bg-slate-50 font-poppins">
      <Helmet>
        <html lang={lang} />
        <title>{`${L.title} | Orary`}</title>
        <meta name="description" content={L.description} />
        <link rel="icon" href="/assets/images/logo1.ico" />
        <link rel="apple-touch-icon" href="/assets/images/logo2.png" />
        <link rel="canonical" href={url} />
        {langs.map((l) => (
          <link key={l} rel="alternate" hrefLang={l} href={`${BASE}${blogPath(l, slug)}`} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={`${BASE}/blog/${slug}`} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={L.title} />
        <meta property="og:description" content={L.description} />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:modified_time" content={post.updated || post.date} />
        <script type="application/ld+json">{articleJsonLd}</script>
        <script type="application/ld+json">{breadcrumbJsonLd}</script>
        {faqJsonLd && <script type="application/ld+json">{faqJsonLd}</script>}
      </Helmet>
      <SocialImage path={blogPath(lang, slug)} title={L.title} topic={post.topic} topicLabel={blogTopicLabel(post.topic, lang)} />

      <BlogHeader lang={lang} languages={langs.map((l) => ({ lang: l, to: blogPath(l, slug) }))}>
        <Link to={blogPath(lang)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
          <ArrowLeft size={14} /> Blog
        </Link>
      </BlogHeader>

      <div className="mx-auto max-w-screen-xl px-5 xl:px-10">
        <div className="max-w-4xl pb-6 pt-10">
          <BlogPostMeta post={L} lang={lang} minLabel={ui.minRead} />
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">{L.title}</h1>
          <p className="mt-3 text-xs text-slate-500">
            {formatDate(post.date)}
            {post.updated && <> · {ui.updated} {formatDate(post.updated)}</>}
          </p>
          <BlogPostActions {...actions} className="mt-3" />
        </div>

        {/* Desktop: the article takes the width, with a sticky sidebar (sections + related).
            Mobile: one column, the related articles follow the article. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_19rem] xl:gap-14">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-9 lg:p-10">
            {post.rulesNotice && <RulesNotice notice={post.rulesNotice} lang={lang} />}
            {L.content.map((block, i) => <Block key={i} block={block} lang={lang} isLast={i === L.content.length - 1} />)}
            <BlogPostActions {...actions} className="mt-8 border-t border-slate-200 pt-4" />
          </article>

          <aside className="mt-10 space-y-8 lg:sticky lg:top-20 lg:mt-0 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pb-4">
            <div className="hidden lg:block">
              <BlogTableOfContents headings={headings} title={ui.onThisPage} />
            </div>
            {relatedPosts.length > 0 && (
              <div>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{ui.keepReading}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {relatedPosts.map((rp) => {
                    const rl = getLocalizedPost(rp.slug, lang);
                    return (
                      <Link
                        key={rp.slug}
                        to={relHref(rp)}
                        className="group block rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
                      >
                        <p className="mb-1.5 text-xs font-semibold text-slate-500">{blogTopicLabel(rp.topic, lang)}</p>
                        <p className="text-sm font-semibold leading-snug text-slate-900 group-hover:underline group-hover:decoration-slate-300 group-hover:underline-offset-4">{rl.title}</p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>

        <div className="mt-8 mb-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
          <Link to={blogPath(lang)} className="hover:text-slate-700 transition-colors">{ui.allArticles}</Link>
          <Link to="/australia-88" className="hover:text-slate-700 transition-colors">{tl('legal.footer.visa88')}</Link>
          <Link to="/faq" className="hover:text-slate-700 transition-colors">{tl('legal.footer.faq')}</Link>
        </div>
      </div>
    </div>
  );
};

export default BlogPost;
