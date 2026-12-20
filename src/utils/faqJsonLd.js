// src/utils/faqJsonLd.js
// FAQPage structured data from the [question, answer] pairs a page shows.

export const faqJsonLd = (items = []) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
