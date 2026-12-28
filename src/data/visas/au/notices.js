// src/data/visas/au/notices.js
// Notices for users whose country is Australia. See services/notices.js for
// what each field does. Only for people with a job marked for the visa days.

import { AU_NEXT_VISA } from './programs';
import { getSpecifiedWorkIssues } from '../../../services/specifiedWork';
import {
  SECOND_VISA_TRANSITION_DEADLINE, getYear1TargetDays, SECOND_VISA_DAYS_LEGACY, needsVisaRegistration,
} from '../../../services/australia88Service';
import { WHM_RULES_POST_SLUG } from '../../../utils/blog';

const REGISTRATION_DEADLINE = AU_NEXT_VISA.registration.deadline;

const guide = { type: 'post', slug: WHM_RULES_POST_SLUG };

const auNotices = ({ works, visaYear, secondVisaRule, subclass, lodgeOutOfReach, todayKey }) => {
  if (!works.some((w) => w.type === 'regular' && w.australia88Eligible === true)) return [];

  const { notCounting, missingData, needsSubclass } = getSpecifiedWorkIssues(works, subclass);
  const year2Active = visaYear === 2;
  const lodgesWith88 = !year2Active && getYear1TargetDays(secondVisaRule, todayKey) === SECOND_VISA_DAYS_LEGACY;
  const needsRegistration = needsVisaRegistration({ rule: secondVisaRule, year2Active }, todayKey);

  return [
    ...notCounting.map((work) => ({
      id: `au-not-counting-${work.id}`,
      key: 'auNotCounting',
      params: { job: work.name },
      urgent: true,
      blocksVisaDays: true,
      action: { type: 'work', workId: work.id },
    })),
    ...missingData.map((work) => ({
      id: `au-missing-data-${work.id}`,
      key: 'auMissingData',
      params: { job: work.name },
      blocksVisaDays: true,
      action: { type: 'work', workId: work.id },
    })),
    needsSubclass.length > 0 && {
      id: 'au-choose-subclass',
      key: 'auChooseSubclass',
      blocksVisaDays: true,
      action: { type: 'route', to: '/settings' },
    },
    // The 88 days no longer fit before the date to lodge: the user decides on
    // the visa page. They may have days not logged, so it can be dismissed.
    lodgesWith88 && lodgeOutOfReach && {
      id: 'au-88-out-of-reach',
      key: 'auOutOfReach',
      urgent: true,
      dismissible: true,
      action: { type: 'route', to: '/statistics/australia88' },
    },
    lodgesWith88 && !lodgeOutOfReach && {
      id: `au-lodge-${SECOND_VISA_TRANSITION_DEADLINE}`,
      key: 'auLodgeDeadline',
      urgent: true,
      dismissible: true,
      deadline: { date: SECOND_VISA_TRANSITION_DEADLINE, showDaysBefore: 62, remindDaysBefore: [30, 14, 3] },
      action: guide,
    },
    needsRegistration && {
      id: `au-registration-${REGISTRATION_DEADLINE}`,
      key: 'auRegistrationDeadline',
      urgent: true,
      dismissible: true,
      deadline: { date: REGISTRATION_DEADLINE, showDaysBefore: 30, remindDaysBefore: [14, 3] },
      action: guide,
    },
    needsRegistration && {
      id: year2Active ? 'au-ballot-third' : 'au-ballot-second',
      key: year2Active ? 'auBallotThird' : 'auBallotSecond',
      dismissible: true,
      action: guide,
    },
  ].filter(Boolean);
};

export default auNotices;
