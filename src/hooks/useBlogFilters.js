// src/hooks/useBlogFilters.js
// Search, country and topic filters for the blog index. The state lives in the
// URL (?q=&country=&topic=) so a filtered list can be shared and survives the
// back button. With no params every post is listed (that's what gets pre-rendered).

import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BLOG_TOPICS, blogTopicLabel } from '../utils/blog';

// Value of the country filter for articles that apply anywhere (countries: []).
export const ANY_COUNTRY = 'any';

const normalize = (s) =>
  String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const postCountries = (post) => (post.countries?.length ? post.countries : [ANY_COUNTRY]);

const useBlogFilters = (posts, lang) => {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const country = params.get('country') || '';
  const topic = params.get('topic') || '';

  const setFilter = useCallback(
    (key, value) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const reset = useCallback(() => setParams({}, { replace: true }), [setParams]);

  return useMemo(() => {
    const words = normalize(q).split(/\s+/).filter(Boolean);
    const matchesQuery = (p) => {
      if (!words.length) return true;
      const haystack = normalize(`${p.title} ${p.description} ${blogTopicLabel(p.topic, lang)}`);
      return words.every((w) => haystack.includes(w));
    };
    const matchesCountry = (p) => !country || postCountries(p).includes(country);
    const matchesTopic = (p) => !topic || p.topic === topic;

    // Each group counts what it would show with the *other* filters applied.
    const countryPool = posts.filter((p) => matchesQuery(p) && matchesTopic(p));
    const topicPool = posts.filter((p) => matchesQuery(p) && matchesCountry(p));
    const countryCounts = {};
    countryPool.forEach((p) => {
      postCountries(p).forEach((c) => { countryCounts[c] = (countryCounts[c] || 0) + 1; });
    });
    const topicCounts = {};
    topicPool.forEach((p) => {
      topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
    });

    // Countries that have articles in this language, most covered first; "any" last.
    const countries = [...new Set(posts.flatMap(postCountries))]
      .filter((c) => c !== ANY_COUNTRY)
      .sort((a, b) => posts.filter((p) => p.countries?.includes(b)).length - posts.filter((p) => p.countries?.includes(a)).length);
    if (posts.some((p) => !p.countries?.length)) countries.push(ANY_COUNTRY);
    const topics = Object.keys(BLOG_TOPICS).filter((t) => posts.some((p) => p.topic === t));

    return {
      q,
      country,
      topic,
      setFilter,
      reset,
      isFiltered: Boolean(q || country || topic),
      results: posts.filter((p) => matchesQuery(p) && matchesCountry(p) && matchesTopic(p)),
      countries,
      topics,
      countryCounts,
      topicCounts,
      countryTotal: countryPool.length,
      topicTotal: topicPool.length,
    };
  }, [posts, lang, q, country, topic, setFilter, reset]);
};

export default useBlogFilters;
