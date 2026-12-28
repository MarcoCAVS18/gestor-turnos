// src/pages/Blog.jsx
// Public SEO blog index at /blog (and localized /es|/fr/blog). Pre-rendered for Google.

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import SocialImage from '../components/seo/SocialImage';
import { Search, X } from 'lucide-react';
import GetStartedLink from '../components/ui/GetStartedLink';
import BlogHeader from '../components/blog/BlogHeader';
import BlogFilterGroup from '../components/blog/BlogFilterGroup';
import BlogPostMeta from '../components/blog/BlogPostMeta';
import useBlogFilters, { ANY_COUNTRY } from '../hooks/useBlogFilters';
import { postsForLang, getLocalizedPost } from '../data/blogPosts';
import { BLOG_ACCENT, blogCountryLabel, blogPath, blogTopicLabel } from '../utils/blog';
import { useLanguageLoaded } from '../i18n';

const BASE = 'https://orary.app';
const LANGS = ['en', 'es', 'fr'];

const UI = {
  en: {
    getStarted: 'Get started free', min: 'min',
    title: 'Guides for workers on the move',
    subtitle: 'Earnings, taxes and Working Holiday Visa days, explained simply by people who’ve done the shifts.',
    search: 'Search articles', country: 'Country', topic: 'Topic', all: 'All', anyCountry: 'Any country',
    articles: (n) => `${n} ${n === 1 ? 'article' : 'articles'}`, clear: 'Clear filters',
    noResults: 'No articles match these filters.', latest: 'Latest', updated: 'Updated',
    seoTitle: 'Blog — Orary | Shift work, earnings & Working Holiday Visa guides',
    seoDesc: 'Practical guides for shift workers, delivery riders and Working Holiday Visa backpackers: track your 88 or 120 visa days, calculate your real pay, and stay on top of your earnings.',
  },
  es: {
    getStarted: 'Empezá gratis', min: 'min',
    title: 'Guías para trabajadores en movimiento',
    subtitle: 'Ganancias, impuestos y los días de la Working Holiday Visa, explicado simple por gente que hizo los turnos.',
    search: 'Buscar artículos', country: 'País', topic: 'Tema', all: 'Todos', anyCountry: 'Cualquier país',
    articles: (n) => `${n} ${n === 1 ? 'artículo' : 'artículos'}`, clear: 'Limpiar filtros',
    noResults: 'Ningún artículo coincide con estos filtros.', latest: 'Lo último', updated: 'Actualizado',
    seoTitle: 'Blog — Orary | Turnos, ganancias y guías de Working Holiday Visa',
    seoDesc: 'Guías prácticas para trabajadores por turnos, riders de delivery y backpackers con Working Holiday Visa: cómo contar tus 88 o 120 días de visa, calcular tu sueldo real y controlar tus ganancias.',
  },
  fr: {
    getStarted: 'Commence gratuitement', min: 'min',
    title: 'Guides pour les travailleurs en mouvement',
    subtitle: 'Revenus, impôts et jours de Working Holiday Visa, expliqués simplement par ceux qui ont fait les services.',
    search: 'Rechercher un article', country: 'Pays', topic: 'Thème', all: 'Tous', anyCountry: 'Tous pays',
    articles: (n) => `${n} ${n === 1 ? 'article' : 'articles'}`, clear: 'Effacer les filtres',
    noResults: 'Aucun article ne correspond à ces filtres.', latest: 'À la une', updated: 'Mis à jour',
    seoTitle: 'Blog — Orary | Travail, revenus et guides Working Holiday Visa',
    seoDesc: 'Guides pratiques pour les travailleurs aux horaires variables, livreurs et backpackers en Working Holiday Visa : compter tes 88 ou 120 jours de visa, calculer ta vraie paie et suivre tes revenus.',
  },
};

const lastChange = (p) => p.updated || p.date;

const Blog = ({ lang = 'en' }) => {
  const ui = UI[lang] || UI.en;
  // Footer links: the same labels as the other public pages, in the blog's language
  const { i18n } = useTranslation();
  useLanguageLoaded(lang);
  const tl = i18n.getFixedT(lang);
  // Newest first; posts with the same date keep their order in the data file.
  const posts = useMemo(
    () => postsForLang(lang)
      .map((p) => getLocalizedPost(p.slug, lang))
      .sort((a, b) => lastChange(b).localeCompare(lastChange(a))),
    [lang]
  );
  const url = `${BASE}${blogPath(lang)}`;
  const dateLocale = lang === 'en' ? 'en-US' : lang;
  const formatDate = (d) => new Date(d).toLocaleDateString(dateLocale, { month: 'long', day: 'numeric', year: 'numeric' });

  const f = useBlogFilters(posts, lang);
  // The newest article gets the top spot only on the unfiltered list.
  const featured = f.isFiltered ? null : f.results[0];
  const list = featured ? f.results.slice(1) : f.results;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Orary Blog',
    url,
    inLanguage: lang,
    description: ui.seoDesc,
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.description,
      datePublished: p.date,
      url: `${BASE}${blogPath(lang, p.slug)}`,
    })),
  });

  return (
    <div className="min-h-screen bg-slate-50 font-poppins">
      <Helmet>
        <html lang={lang} />
        <title>{ui.seoTitle}</title>
        <meta name="description" content={ui.seoDesc} />
        <link rel="icon" href="/assets/images/logo1.ico" />
        <link rel="apple-touch-icon" href="/assets/images/logo2.png" />
        <link rel="canonical" href={url} />
        {LANGS.map((l) => (
          <link key={l} rel="alternate" hrefLang={l} href={`${BASE}${blogPath(l)}`} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={`${BASE}/blog`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={ui.seoTitle} />
        <meta property="og:description" content={ui.seoDesc} />
        <script type="application/ld+json">{jsonLd}</script>
      </Helmet>
      <SocialImage path={blogPath(lang)} title={ui.seoTitle} />
      <BlogHeader lang={lang} languages={LANGS.map((l) => ({ lang: l, to: blogPath(l) }))}>
        <GetStartedLink
          className="hidden items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:flex"
          style={{ backgroundColor: BLOG_ACCENT }}
          iconSize={13}
        >
          {ui.getStarted}
        </GetStartedLink>
      </BlogHeader>

      <main className="mx-auto max-w-screen-xl px-5 pb-16 xl:px-10">
        <div className="max-w-2xl pb-6 pt-10">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{ui.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">{ui.subtitle}</p>
          <div className="relative mt-6">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={f.q}
              onChange={(e) => f.setFilter('q', e.target.value)}
              placeholder={ui.search}
              aria-label={ui.search}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
          <aside className="mb-6 space-y-5 lg:sticky lg:top-20 lg:mb-0 lg:self-start">
            <BlogFilterGroup
              label={ui.country}
              allLabel={ui.all}
              allCount={f.countryTotal}
              value={f.country}
              onChange={(v) => f.setFilter('country', v)}
              options={f.countries.map((c) => ({
                value: c,
                label: c === ANY_COUNTRY ? ui.anyCountry : blogCountryLabel(c, lang),
                count: f.countryCounts[c] || 0,
              }))}
            />
            <BlogFilterGroup
              label={ui.topic}
              allLabel={ui.all}
              allCount={f.topicTotal}
              value={f.topic}
              onChange={(v) => f.setFilter('topic', v)}
              options={f.topics.map((t) => ({ value: t, label: blogTopicLabel(t, lang), count: f.topicCounts[t] || 0 }))}
            />
          </aside>

          <section aria-live="polite">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
              <span>{ui.articles(f.results.length)}</span>
              {f.isFiltered && (
                <button type="button" onClick={f.reset} className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900">
                  <X size={13} /> {ui.clear}
                </button>
              )}
            </div>

            {featured && (
              <Link
                to={blogPath(lang, featured.slug)}
                className="group mb-4 block rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
              >
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide" style={{ color: BLOG_ACCENT }}>
                  {ui.latest}
                  <span className="ml-2 font-normal normal-case tracking-normal text-slate-500">
                    {featured.updated ? `${ui.updated} ${formatDate(featured.updated)}` : formatDate(featured.date)}
                  </span>
                </p>
                <h2 className="text-xl font-bold leading-snug text-slate-900 group-hover:underline group-hover:decoration-slate-300 group-hover:underline-offset-4 sm:text-2xl">
                  {featured.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{featured.description}</p>
                <BlogPostMeta post={featured} lang={lang} minLabel={ui.min} className="mt-4" />
              </Link>
            )}

            {list.length > 0 && (
              <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {list.map((p) => (
                  <li key={p.slug}>
                    <Link to={blogPath(lang, p.slug)} className="group block px-5 py-4 transition-colors hover:bg-slate-50">
                      <BlogPostMeta post={p} lang={lang} minLabel={ui.min} />
                      <h2 className="mt-1.5 text-base font-semibold leading-snug text-slate-900 group-hover:underline group-hover:decoration-slate-300 group-hover:underline-offset-4">
                        {p.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">{p.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {f.results.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center text-sm text-slate-500">
                <p>{ui.noResults}</p>
                <button type="button" onClick={f.reset} className="mt-3 font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-900">
                  {ui.clear}
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 px-5 py-6 xl:px-10">
        <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
          <Link to="/australia-88" className="transition-colors hover:text-slate-600">{tl('legal.footer.visa88')}</Link>
          <Link to="/faq" className="transition-colors hover:text-slate-600">{tl('legal.footer.faq')}</Link>
          <Link to="/terms" className="transition-colors hover:text-slate-600">{tl('legal.footer.terms')}</Link>
          <Link to="/privacy" className="transition-colors hover:text-slate-600">{tl('legal.footer.privacy')}</Link>
        </div>
      </footer>
    </div>
  );
};

export default Blog;
