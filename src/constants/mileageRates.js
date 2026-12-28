// src/constants/mileageRates.js
//
// Official flat rates a self-employed delivery worker can claim per work
// kilometre (or mile) instead of actual costs. Checked in December 2026
// against ato.gov.au, gov.uk, irs.gov and ird.govt.nz; review every year.
//
// Per country:
//   yearStart  first day of the tax year (MM-DD), when the tiers start over
//   unitKm     kilometres in the unit the rates are given in
//   vehicles   vehicle id → rate periods, oldest first. Each one applies from
//              its date until the next, and the last one until it's replaced.
//              `tiers`: rate up to a distance in the tax year (`upTo`, in the
//              same unit), then the next. Past the last `upTo`: nothing.
// A vehicle that isn't listed has no flat rate: actual costs are claimed.
//
// Canada and Ireland are not here on purpose: their per-km rates are for what
// an employer pays back, and the self-employed claim actual costs.

const KM = 1;
const MILE = 1.609344;

export const MILEAGE_RATES = {
  AU: {
    authority: 'ATO',
    yearStart: '07-01',
    unitKm: KM,
    // Per car. Motorbikes and bikes are not cars for the ATO.
    vehicles: {
      car: [
        { from: '2022-07-01', tiers: [{ rate: 0.78, upTo: 5000 }] },
        { from: '2023-07-01', tiers: [{ rate: 0.85, upTo: 5000 }] },
        { from: '2024-07-01', tiers: [{ rate: 0.88, upTo: 5000 }] },
        { from: '2026-07-01', tiers: [{ rate: 0.91, upTo: 5000 }] },
      ],
    },
  },
  GB: {
    authority: 'HMRC',
    yearStart: '04-06',
    unitKm: MILE,
    vehicles: {
      car: [
        { from: '2011-04-06', tiers: [{ rate: 0.45, upTo: 10000 }, { rate: 0.25 }] },
        { from: '2026-04-06', tiers: [{ rate: 0.55, upTo: 10000 }, { rate: 0.25 }] },
      ],
      motorbike: [{ from: '2011-04-06', tiers: [{ rate: 0.24 }] }],
    },
  },
  US: {
    authority: 'IRS',
    yearStart: '01-01',
    unitKm: MILE,
    vehicles: {
      car: [
        { from: '2025-01-01', tiers: [{ rate: 0.70 }] },
        { from: '2026-01-01', tiers: [{ rate: 0.725 }] },
        { from: '2026-07-01', tiers: [{ rate: 0.76 }] },
      ],
    },
  },
  NZ: {
    authority: 'IRD',
    yearStart: '04-01',
    unitKm: KM,
    // Petrol rates: the app doesn't know the fuel. IRD publishes each year's
    // rates after it ends, so the current year uses the latest ones.
    vehicles: {
      car: [
        { from: '2023-04-01', tiers: [{ rate: 1.04, upTo: 14000 }, { rate: 0.35 }] },
        { from: '2024-04-01', tiers: [{ rate: 1.17, upTo: 14000 }, { rate: 0.37 }] },
        { from: '2025-04-01', tiers: [{ rate: 1.20, upTo: 14000 }, { rate: 0.37 }] },
      ],
    },
  },
};

// Where the self-employed claim actual vehicle costs, with no flat rate
export const ACTUAL_COST_COUNTRIES = ['CA', 'IE'];
