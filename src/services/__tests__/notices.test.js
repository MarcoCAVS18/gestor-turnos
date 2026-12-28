import fs from 'fs';
import path from 'path';
import { getNotices, getDeadlineReminders } from '../notices';

jest.mock('../../data/updates', () => {
  const update = (id, date, country) => ({ id, date, country, to: '/x', title: { en: id }, text: { en: id } });
  return { RECENT_UPDATES: [], update };
});
const { RECENT_UPDATES, update } = jest.requireMock('../../data/updates');
afterEach(() => { RECENT_UPDATES.length = 0; });

// No postcode or industry: its days can't be checked
const incomplete = { id: 'w1', name: 'Berry Farm', type: 'regular', australia88Eligible: true };
// Tourism only counts in northern/remote areas, not in Sydney
const wrongPlace = { id: 'w2', name: 'Hotel', type: 'regular', australia88Eligible: true, australia88Postcode: '2000', australia88Industry: 'tourism' };
const base = {
  country: 'AU', works: [incomplete], visaYear: 1, secondVisaRule: 'new', subclass: '417',
  read: [], dismissed: [], todayKey: '2026-12-28',
};
const keys = (over) => getNotices({ ...base, ...over }).map((n) => n.key);

test('only for the country they belong to, and only with a visa job', () => {
  expect(keys({ country: 'NZ' })).toEqual([]);
  expect(keys({ country: null })).toEqual([]);
  expect(keys({ works: [{ ...incomplete, australia88Eligible: false }] })).toEqual([]);
  expect(keys()).toEqual(['auMissingData', 'auBallotSecond']);
});

test('a job notice opens that job and cannot be dismissed', () => {
  const [notice] = getNotices({ ...base, dismissed: ['au-missing-data-w1'] });
  expect(notice).toMatchObject({ key: 'auMissingData', action: { type: 'work', workId: 'w1' }, params: { job: 'Berry Farm' } });
  expect(notice.dismissible).toBeFalsy();
});

test('dismissed news stays away, read news stays listed', () => {
  expect(keys({ dismissed: ['au-ballot-second'] })).toEqual(['auMissingData']);
  const ballot = getNotices({ ...base, read: ['au-ballot-second'] }).find((n) => n.key === 'auBallotSecond');
  expect(ballot.unread).toBe(false);
});

test('the third visa has its own registration notice', () => {
  expect(keys({ visaYear: 2, dismissed: ['au-ballot-second'] })).toContain('auBallotThird');
});

test('urgent ones go first', () => {
  const list = getNotices({ ...base, secondVisaRule: 'transitional' });
  expect(list.map((n) => n.key)).toEqual(['auLodgeDeadline', 'auMissingData']);
  expect(list[0].params.count).toBe(62);
});

test('a job in the wrong place is urgent', () => {
  const list = getNotices({ ...base, works: [incomplete, wrongPlace] });
  expect(list[0]).toMatchObject({ key: 'auNotCounting', urgent: true, action: { workId: 'w2' } });
});

test('deadlines show in their last days and end after the date', () => {
  const lodge = { secondVisaRule: 'transitional' };
  expect(keys({ ...lodge, todayKey: '2026-12-27' })).not.toContain('auLodgeDeadline');
  expect(keys({ ...lodge, todayKey: '2027-02-28' })).toContain('auLodgeDeadline');
  expect(keys({ ...lodge, todayKey: '2027-03-01' })).not.toContain('auLodgeDeadline');
  expect(keys({ todayKey: '2027-05-30' })).not.toContain('auRegistrationDeadline');
  expect(keys({ todayKey: '2027-05-31' })).toContain('auRegistrationDeadline');
  expect(keys({ todayKey: '2027-07-01' })).not.toContain('auRegistrationDeadline');
});

test('phone reminders: only those still to come, none once dismissed', () => {
  const context = { ...base, secondVisaRule: 'transitional' };
  const now = new Date(2027, 1, 1, 12);
  const reminders = getDeadlineReminders({ ...context, todayKey: '2027-02-01' }, now);
  expect(reminders.map((r) => [r.params.count, r.at.getMonth() + 1, r.at.getDate(), r.at.getHours()]))
    .toEqual([[14, 2, 14, 10], [3, 2, 25, 10]]);
  expect(getDeadlineReminders({ ...context, todayKey: '2027-02-01', dismissed: ['au-lodge-2027-02-28'] }, now)).toEqual([]);
});

test('88 days out of reach: replaces the reminder to lodge, on the bell and on the phone', () => {
  const context = { ...base, secondVisaRule: 'transitional', lodgeOutOfReach: true };
  const [notice] = getNotices(context);
  expect(notice).toMatchObject({ key: 'auOutOfReach', urgent: true, action: { to: '/statistics/australia88' } });
  expect(keys(context)).not.toContain('auLodgeDeadline');
  expect(getDeadlineReminders(context, new Date(2026, 11, 28))).toEqual([]);
  expect(keys({ ...context, secondVisaRule: 'new' })).not.toContain('auOutOfReach');
  expect(keys({ ...context, todayKey: '2027-03-01' })).not.toContain('auOutOfReach');
});

const liveShift = (n, date) => ({ id: `s${n}`, workId: 'w1', isLive: true, liveSessionId: `l${n}`, startDate: date, endDate: date, startTime: '09:00' });

test('a finished Live shift is a notice that opens the shift and can be removed', () => {
  const context = {
    ...base, country: 'NZ', shifts: [liveShift(1, '2026-12-27'), { ...liveShift(2, '2026-12-27'), isLive: false }],
    describeShift: () => ({ time: '8h', earnings: '$255' }),
  };
  expect(getNotices(context)).toEqual([expect.objectContaining({
    key: 'liveFinished', unread: true, dismissible: true, action: { type: 'shift', shiftId: 's1' },
    params: { job: 'Berry Farm', time: '8h', earnings: '$255' },
  })]);
  expect(getNotices({ ...context, dismissed: ['live-finished-l1'] })).toEqual([]);
});

test('only the last three Live shifts of the week, and removing one brings back no older one', () => {
  const shifts = ['27', '26', '25', '24', '10'].map((d, i) => liveShift(i, `2026-12-${d}`));
  const ids = (dismissed) => getNotices({ ...base, country: 'NZ', shifts, dismissed }).map((n) => n.action.shiftId);
  expect(ids([])).toEqual(['s0', 's1', 's2']);
  expect(ids(['live-finished-l0'])).toEqual(['s1', 's2']);
});

test('a session left running is urgent, unread and stays until it ends', () => {
  const [notice] = getNotices({ ...base, longSession: { id: 'x' }, dismissed: ['live-forgotten-x'] });
  expect(notice).toMatchObject({ key: 'liveForgotten', urgent: true, unread: true, action: { type: 'live' } });
});

test('every notice has its texts in the three languages', () => {
  const src = fs.readFileSync(path.join(__dirname, '../../data/visas/au/notices.js'), 'utf8');
  const used = [...new Set(src.match(/\bau[A-Z]\w+/g))].filter((k) => k !== 'auNotices');
  expect(used).toHaveLength(8);
  ['en', 'es', 'fr'].forEach((lang) => {
    const { items } = JSON.parse(fs.readFileSync(path.join(__dirname, `../../locales/${lang}/translation.json`), 'utf8')).notices;
    used.forEach((k) => {
      expect(items[k]?.title).toBeTruthy();
      expect(items[k].text || (items[k].text_one && items[k].text_other)).toBeTruthy();
    });
  });
});

test('news about the app: the last two of the month, visa ones only in their country, never on the phone', () => {
  RECENT_UPDATES.push(update('visa', '2026-12-20', 'AU'), update('a', '2026-12-14'), update('b', '2026-12-13'), update('old', '2026-11-01'));
  const ids = (over) => getNotices({ ...base, works: [], ...over }).map((n) => n.id);
  expect(ids()).toEqual(['update-visa', 'update-a']);
  expect(ids({ country: 'NZ' })).toEqual(['update-a', 'update-b']);
  expect(ids({ dismissed: ['update-visa'] })).toEqual(['update-a']);
  expect(ids({ todayKey: '2027-02-01' })).toEqual([]);
  expect(getDeadlineReminders({ ...base, works: [] })).toEqual([]);
});

test('a notice sent to everyone reaches every country, can be removed and lasts a month', () => {
  const broadcasts = [{ id: 'b1', title: { en: 'Hi' }, text: { en: 'x' }, to: '', sentAt: Date.parse('2026-12-28T09:00:00Z') }];
  const list = (over) => getNotices({ ...base, works: [], country: null, broadcasts, ...over });
  expect(list()).toEqual([expect.objectContaining({ id: 'broadcast-b1', dismissible: true, unread: true, action: { type: 'none' } })]);
  expect(list({ dismissed: ['broadcast-b1'] })).toEqual([]);
  expect(list({ todayKey: '2027-02-01' })).toEqual([]);
  expect(getDeadlineReminders({ ...base, works: [], broadcasts })).toEqual([]);
});

test('texts written in the code are complete and what admin proposes passes the server checks', () => {
  const { RECENT_UPDATES: real } = jest.requireActual('../../data/updates');
  const { BROADCAST_TEMPLATE, BROADCAST_LINKS, BROADCAST_LIMITS } = jest.requireActual('../../data/broadcastTemplate');
  const { validateBroadcast, LINKS } = jest.requireActual('../../../functions/broadcasts');
  real.forEach((u) => ['en', 'es', 'fr'].forEach((l) => expect(u.title[l] && u.text[l] && u.to).toBeTruthy()));
  expect(Object.values(BROADCAST_LINKS).sort()).toEqual([...LINKS].sort());
  expect(validateBroadcast({ content: BROADCAST_TEMPLATE, to: BROADCAST_LINKS.feedback }).ok).toBe(true);
  const tooLong = { en: { title: 'a'.repeat(BROADCAST_LIMITS.title + 1), text: 'x' } };
  expect(validateBroadcast({ content: tooLong }).ok).toBe(false);
});
