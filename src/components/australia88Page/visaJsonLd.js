// src/components/australia88Page/visaJsonLd.js
// Structured data for the 88-day page: a HowTo (English, it's what Google
// indexes) and a FAQPage built from the questions shown on the page.

export const HOWTO_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to count your 88 (or 120) days for the Australian Working Holiday Visa extension',
  description:
    'Step-by-step guide to calculating visa-accredited days for the Australian Working Holiday Visa (subclass 417 & 462) second and third year extension, following Home Affairs guidance on full-time and part-time work.',
  totalTime: 'PT5M',
  estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: '0' },
  step: [
    {
      '@type': 'HowToStep',
      name: 'Work in a qualifying regional area',
      text: 'Find specified work (farm work, harvesting, construction, mining, fishing, or approved hospitality) in a designated regional postcode of Australia. Keep all payslips and employment records.',
      position: 1,
    },
    {
      '@type': 'HowToStep',
      name: 'Track the days and hours you work each Monday–Sunday week',
      text: 'Record every shift: which days you worked and how many paid hours. Each Monday-to-Sunday week is counted on its own.',
      position: 2,
    },
    {
      '@type': 'HowToStep',
      name: 'Count each week',
      text: 'Home Affairs counts calendar days, not shifts. Each day worked counts as one normal day at most (a long day never counts as two; a short day counts in proportion to a normal day, 7.6 hours by default). With a 5-day full-time week each normal day is worth 7 ÷ 5 = 1.4 calendar days, weekend included, up to 7 a week. Casual and part-time work count the same way, it just takes longer.',
      position: 3,
    },
    {
      '@type': 'HowToStep',
      name: 'Accumulate days across all weeks',
      text: 'Add the visa days from every qualifying week together. Days from different employers and regions all count toward your total as long as the work is in an approved category and area.',
      position: 4,
    },
    {
      '@type': 'HowToStep',
      name: 'Reach 120 days to apply for a second year (88 if you lodge by 28 February 2027)',
      text: 'From 1 March 2027 a second-year Working Holiday Visa needs 120 visa-accredited days. If you complete 88 days and lodge your application by 28 February 2027, the old 88-day rule still applies. Work done before 1 March 2027 counts toward the 120. For a third year you need a separate 6 months (179 days) of specified work done on your second visa.',
      position: 5,
    },
  ],
});

/** FAQPage from [question, answer] pairs. */
export const faqJsonLd = (items = []) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
