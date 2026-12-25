// src/components/landing/index.jsx
// Everything under the landing hero, in reading order: what Orary sorts out,
// the shift calculator, why it exists, Orary vs a spreadsheet, pricing, make it yours
// (the playful break), articles and quick questions, and the closing call to sign up.

import LandingProblems from './LandingProblems';
import LandingCalculator from './LandingCalculator';
import LandingStory from './LandingStory';
import LandingVsSheet from './LandingVsSheet';
import LandingPricing from './LandingPricing';
import LandingMakeItYours from './LandingMakeItYours';
import LandingReadAndAsk from './LandingReadAndAsk';
import LandingFinalCta from './LandingFinalCta';

const LandingSections = ({ lang }) => (
  <>
    <LandingProblems lang={lang} />
    <LandingCalculator lang={lang} />
    <LandingStory />
    <LandingVsSheet lang={lang} />
    <LandingPricing lang={lang} />
    <LandingMakeItYours lang={lang} />
    <LandingReadAndAsk lang={lang} />
    <LandingFinalCta lang={lang} launchBadge />
  </>
);

export default LandingSections;
