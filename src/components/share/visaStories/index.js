// src/components/share/visaStories/index.js
// The share story templates, in the order they're offered.

import CountStory from './CountStory';
import BurstStory from './BurstStory';
import ProfileStory from './ProfileStory';
import StatsStory from './StatsStory';

export const VISA_STORIES = [
  { id: 'burst', Component: BurstStory },
  { id: 'count', Component: CountStory },
  { id: 'profile', Component: ProfileStory },
  { id: 'stats', Component: StatsStory },
];
