// scripts/seed-demo-shifts.js
//
// Fills the emulator's Premium tester (see seed-emulators.js) with about 80
// realistic shifts from the last 13 weeks, to try the visa tracker and the
// report:
//   - Sunrise Farm (Cairns 4870, plant and animal cultivation): counts for
//     the 417, with legal name and ABN. Weekdays 07:00–15:30.
//   - Harbour Café (Sydney 2000, hospitality): marked for the 88 but doesn't
//     qualify by postcode, so the tracker leaves it out. Weekend evenings.
//   - Uber Eats by car: evening sessions with orders, tips, km and fuel
//     (≈ $28/h gross, 9.5 L/100 km at $2.05/L, from drivers' own reports).
//   - Two farm payslips, one of them paying 4 hours short.
// It also sets the account to Australia (QLD holidays), subclass 417, 30 min
// breaks and delivery on. Run again to replace what it created before: every
// document carries seed: 'demo-shifts'.
//
// Prerequisites: emulators running and `npm run seed` done.
// Run with: node scripts/seed-demo-shifts.js

process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';

const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

const firebaserc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.firebaserc'), 'utf8'));
admin.initializeApp({ projectId: firebaserc.projects.default });
const auth = admin.auth();
const db = admin.firestore();

const TEST_EMAIL = 'premium@test.local';
const SEED = 'demo-shifts';
const WEEKS = 13;

// Same random numbers on every run
let state = 20261220;
const rand = () => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return state / 2147483648;
};
const between = (min, max) => min + rand() * (max - min);
const round2 = (n) => Math.round(n * 100) / 100;

const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const minutesOf = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const timeOf = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

const JOBS = {
  farm: {
    name: 'Sunrise Farm',
    type: 'regular',
    color: '#EC4899',
    baseRate: 30.85,
    rates: { day: 30.85, afternoon: 30.85, night: 35.48, saturday: 38.56, sunday: 46.28, holidays: 61.7 },
    australia88Eligible: true,
    australia88Postcode: '4870',
    australia88Industry: 'plantAnimal',
    australia88BusinessName: 'Sunrise Farms Pty Ltd',
    australia88Abn: '51824753556',
  },
  cafe: {
    name: 'Harbour Café',
    type: 'regular',
    color: '#64748B',
    baseRate: 29.1,
    rates: { day: 29.1, afternoon: 29.1, night: 32.0, saturday: 36.38, sunday: 43.65, holidays: 65.48 },
    australia88Eligible: true,
    australia88Postcode: '2000',
    australia88Industry: 'tourism',
  },
  uber: {
    name: 'Uber Eats',
    type: 'delivery',
    platform: 'Uber Eats',
    vehicle: 'car',
    avatarColor: '#111827',
    configuration: { calculateByKm: false, ratePerKm: 0, calculateByOrder: true, baseRatePerOrder: 0, includeTips: true, trackFuel: true },
  },
};

const removePrevious = async (uid) => {
  for (const name of ['works', 'shifts', 'payslips']) {
    const snap = await db.collection(name).where('userId', '==', uid).where('seed', '==', SEED).get();
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = db.batch();
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    if (snap.size) console.log(`• Removed ${snap.size} ${name} from a previous run`);
  }
};

const regularShift = (uid, workId, date, start, end, notes) => {
  const crosses = minutesOf(end) <= minutesOf(start);
  const startDate = key(date);
  return {
    userId: uid, workId, type: 'regular', seed: SEED,
    date: startDate, startDate, endDate: crosses ? key(addDays(date, 1)) : startDate,
    startTime: start, endTime: end, crossesMidnight: crosses,
    hadBreak: true, breakMinutes: 30,
    ...(notes ? { notes } : {}),
    createdAt: new Date(), updatedAt: new Date(),
  };
};

// One evening on Uber Eats by car: ≈ 2.6 orders/h at ≈ $9.20, ≈ 21 km/h
const uberShift = (uid, workId, date) => {
  const startM = minutesOf(rand() < 0.5 ? '17:30' : '18:00');
  const hours = [3.5, 4, 4.5, 5][Math.floor(rand() * 4)];
  const orders = Math.max(6, Math.round(hours * between(2.2, 3.0)));
  const baseEarnings = round2(orders * between(8.4, 10.2));
  const tips = round2(rand() < 0.2 ? 0 : between(4, 22));
  const kilometers = Math.round(hours * between(18, 26));
  const fuelExpense = round2(kilometers * 0.095 * 2.05); // 9.5 L/100 km at $2.05/L
  const startDate = key(date);
  return {
    userId: uid, workId, type: 'delivery', seed: SEED,
    date: startDate, startDate, endDate: startDate,
    startTime: timeOf(startM), endTime: timeOf(startM + hours * 60), crossesMidnight: false,
    baseEarnings, tips, totalEarnings: round2(baseEarnings + tips),
    netEarnings: round2(baseEarnings + tips - fuelExpense), fuelExpense,
    orderCount: orders, kilometers, platform: 'Uber Eats', vehicle: 'car',
    createdAt: new Date(), updatedAt: new Date(),
  };
};

(async () => {
  try {
    const user = await auth.getUserByEmail(TEST_EMAIL);
    const uid = user.uid;
    await removePrevious(uid);

    await db.collection('users').doc(uid).set({
      settings: {
        holidayCountry: 'AU', holidayRegion: 'QLD', useAutoHolidays: true,
        australia88Subclass: '417', australia88VisaYear: 1,
        smokoEnabled: true, smokoMinutes: 30, deliveryEnabled: true,
      },
    }, { merge: true });
    console.log('• Settings: Australia (QLD), subclass 417, 30 min breaks, delivery on');

    const ids = {};
    for (const [id, job] of Object.entries(JOBS)) {
      const ref = db.collection('works').doc();
      await ref.set({ ...job, userId: uid, active: true, seed: SEED, createdAt: new Date(), updatedAt: new Date() });
      ids[id] = ref.id;
    }
    console.log('• Jobs: Sunrise Farm (counts for the 417), Harbour Café (doesn\'t), Uber Eats (car)');

    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const monday = addDays(today, -((today.getDay() + 6) % 7) - 7 * WEEKS);
    const shifts = [];
    for (let w = 0; w < WEEKS; w += 1) {
      for (let d = 0; d < 7; d += 1) {
        const date = addDays(monday, w * 7 + d);
        if (date >= today) continue;
        // Farm: Monday to Thursday, Wednesdays off every other week, the odd early finish
        if (d < 4 && !(d === 2 && w % 2 === 0)) {
          const end = rand() < 0.15 ? '13:30' : '15:30';
          shifts.push(regularShift(uid, ids.farm, date, '07:00', end, rand() < 0.08 ? 'Picking, rows 10–14' : null));
        }
        // Café: Saturday most weeks, some Sundays
        if ((d === 5 && w % 4 !== 3) || (d === 6 && w % 3 === 0)) {
          shifts.push(regularShift(uid, ids.cafe, date, '17:00', d === 5 ? '22:30' : '21:30'));
        }
        // Uber Eats: Friday most weeks, every other Sunday
        if ((d === 4 && w % 4 !== 1) || (d === 6 && w % 2 === 0)) shifts.push(uberShift(uid, ids.uber, date));
      }
    }
    // Two rostered farm shifts next week (not worked yet)
    const nextMonday = addDays(today, 7 - ((today.getDay() + 6) % 7));
    shifts.push(regularShift(uid, ids.farm, nextMonday, '07:00', '15:30'));
    shifts.push(regularShift(uid, ids.farm, addDays(nextMonday, 1), '07:00', '15:30'));

    for (let i = 0; i < shifts.length; i += 400) {
      const batch = db.batch();
      shifts.slice(i, i + 400).forEach((s) => batch.set(db.collection('shifts').doc(), s));
      await batch.commit();
    }
    const count = (workId) => shifts.filter((s) => s.workId === workId).length;
    console.log(`• Shifts: ${shifts.length} (farm ${count(ids.farm)}, café ${count(ids.cafe)}, Uber Eats ${count(ids.uber)}; 2 farm shifts rostered for next week)`);

    // Farm payslips for the two last full weeks: one right, one 4 hours short
    const payslipFor = (weekStart, shortHours) => {
      const from = key(weekStart);
      const to = key(addDays(weekStart, 6));
      const inWeek = shifts.filter((s) => s.workId === ids.farm && s.startDate >= from && s.startDate <= to && s.startDate < key(today));
      const hours = inWeek.reduce((sum, s) => sum + (minutesOf(s.endTime) - minutesOf(s.startTime) - 30) / 60, 0) - shortHours;
      const gross = round2(hours * JOBS.farm.rates.day);
      return {
        userId: uid, seed: SEED, employer: 'Sunrise Farms Pty Ltd', periodStart: from, periodEnd: to,
        hours, gross, tax: round2(gross * 0.15), source: 'manual', fileName: null, parseStatus: null,
        createdAt: new Date(), updatedAt: new Date(),
      };
    };
    const lastMonday = addDays(today, -((today.getDay() + 6) % 7) - 7);
    await db.collection('payslips').add(payslipFor(addDays(lastMonday, -7), 0));
    await db.collection('payslips').add(payslipFor(lastMonday, 4));
    console.log('• Payslips: 2 from Sunrise Farms Pty Ltd (the second one 4 hours short)');

    console.log('\n✅ Demo shifts ready for', TEST_EMAIL);
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Seed failed. Are the emulators running and `npm run seed` done?\n', err);
    process.exit(1);
  }
})();
