// src/components/onboarding/WelcomeFlow/workDraft.js
// The first job of the welcome flow: only a name and an hourly rate (plus the
// visa fields for people chasing the 88/179 days). Every special rate starts
// equal to the base rate; they can be changed later in the work form.

import { parseDecimal } from '../../../utils/currency';
import { normalizePostcode } from '../../../data/specifiedWorkPostcodes';
import { getDefaultDeliveryConfig } from '../../../utils/deliveryUtils';

export const EMPTY_WORK_DRAFT = {
  name: '',
  baseRate: '',
  australia88Eligible: true,
  australia88Postcode: '',
  australia88Industry: '',
};

const RATE_KEYS = ['day', 'afternoon', 'night', 'saturday', 'sunday', 'holidays'];

export const isWorkDraftValid = (draft) => draft.name.trim().length >= 2 && parseDecimal(draft.baseRate) > 0;

/**
 * @param {object} draft - EMPTY_WORK_DRAFT shape
 * @param {object} options
 * @param {string} options.color - avatar colour
 * @param {boolean} options.withVisa - the visa fields were shown
 * @returns {object} data for addJob
 */
export const toWorkData = (draft, { color, withVisa }) => {
  const rate = parseDecimal(draft.baseRate);
  const eligible = withVisa && draft.australia88Eligible;
  return {
    name: draft.name.trim(),
    color,
    baseRate: rate,
    rates: Object.fromEntries(RATE_KEYS.map((key) => [key, rate])),
    australia88Eligible: eligible,
    australia88Postcode: eligible ? normalizePostcode(draft.australia88Postcode) : null,
    australia88Industry: eligible ? (draft.australia88Industry || null) : null,
  };
};

// ── Delivery: platform + vehicle; the job is named after the platform ─────────

export const EMPTY_DELIVERY_DRAFT = { platform: '', vehicle: '' };

export const isDeliveryDraftValid = (draft) => Boolean(draft.platform && draft.vehicle);

/** @returns {object} data for addDeliveryJob */
export const toDeliveryWorkData = (draft) => ({
  name: draft.platform,
  platform: draft.platform,
  vehicle: draft.vehicle,
  avatarColor: '#10B981',
  configuration: getDefaultDeliveryConfig(draft.vehicle),
});
