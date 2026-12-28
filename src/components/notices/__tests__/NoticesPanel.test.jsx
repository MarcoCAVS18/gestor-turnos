// The panel with real notices: opening one, removing one, marking them read.

/* eslint-disable testing-library/no-unnecessary-act, testing-library/no-node-access, testing-library/no-container */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { NoticesProvider, useNotices } from '../../../contexts/NoticesContext';
import NoticesPanel from '../NoticesPanel';
import '../../../i18n';

const mockSave = jest.fn(() => Promise.resolve());
const mockNavigate = jest.fn();
const mockWork = { id: 'w1', name: 'Berry Farm', type: 'regular', australia88Eligible: true };
const mockApp = {
  works: [mockWork], shifts: [], holidayCountry: 'AU', australia88VisaYear: 1, australia88SecondVisaRule: 'new',
  australia88Subclass: '417', noticesRead: [], noticesDismissed: [], deadlineReminders: true, language: 'en',
  calculatePayment: () => ({ hours: 0, totalWithDiscount: 0 }), savePreferences: mockSave,
};
let mockLive = {};

jest.mock('../../../hooks/useLodgeDeadline', () => ({ useLodgeDeadline: () => null }));
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }), { virtual: true });
jest.mock('../../../contexts/AppContext', () => ({ useApp: () => mockApp }));
jest.mock('../../../contexts/LiveModeContext', () => ({ useLiveModeContext: () => mockLive }));
jest.mock('../../../data/updates', () => ({ RECENT_UPDATES: [] }));
let mockBroadcasts = [];
jest.mock('../../../hooks/useBroadcasts', () => ({ useBroadcasts: () => mockBroadcasts }));
jest.mock('../../ui/AnimatedNumber', () => ({ AnimatedClock: () => <span>02:05</span> }));
jest.mock('../../../services/native/deadlineReminderService', () => ({ syncDeadlineReminders: jest.fn() }));
jest.mock('../../modals/liveMode/LiveModeActiveModal', () => ({ __esModule: true, default: ({ isOpen }) => (isOpen ? <div id="live-modal" /> : null) }));

global.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let box;
const onEditWork = jest.fn();
const Opener = () => <button id="open" onClick={useNotices().open}>open</button>;

const render = () => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(
    <NoticesProvider onEditWork={onEditWork} onEditShift={jest.fn()}><Opener /><NoticesPanel /></NoticesProvider>
  ));
  act(() => box.querySelector('#open').click());
};
const click = (text) => {
  const button = [...box.querySelectorAll('[role=dialog] button')]
    .find((b) => (b.getAttribute('aria-label') || b.textContent).includes(text));
  expect(button).toBeTruthy();
  act(() => button.click());
};

beforeEach(() => { jest.clearAllMocks(); mockSave.mockReturnValue(Promise.resolve()); mockLive = {}; mockBroadcasts = []; mockApp.noticesRead = []; });
afterEach(() => { act(() => root.unmount()); box.remove(); });

test('a job notice opens the edit dialog of that job and counts as read', () => {
  render();
  click('Berry Farm');
  expect(onEditWork).toHaveBeenCalledWith(mockWork);
  expect(mockSave).toHaveBeenCalledWith({ noticesRead: ['au-missing-data-w1'] });
});

test('only news can be removed', () => {
  render();
  expect(box.querySelectorAll('[aria-label^="Remove"]')).toHaveLength(1);
  click('Remove');
  expect(mockSave).toHaveBeenCalledWith({ noticesDismissed: ['au-ballot-second'] });
});

test('mark all as read saves every listed notice', () => {
  render();
  click('Mark all as read');
  expect(mockSave).toHaveBeenCalledWith({ noticesRead: ['au-missing-data-w1', 'au-ballot-second'] });
});

const running = { isActive: true, liveSession: { id: 'x' }, selectedWork: mockWork };

test('a running session is not listed: the sidebar, home and calendar show it', () => {
  mockLive = running;
  render();
  expect(box.querySelectorAll('[role=dialog] li')).toHaveLength(2);
});

test('a finished session flies to the bell and is counted when it lands', () => {
  mockLive = running;
  let state;
  const Probe = () => { state = useNotices(); return null; };
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  const draw = () => act(() => root.render(
    <NoticesProvider onEditWork={onEditWork} onEditShift={jest.fn()}><Probe /></NoticesProvider>
  ));
  draw();
  mockLive = {};
  draw();
  expect(state.arriving).toBeNull(); // the shift has not arrived yet
  const today = new Date().toLocaleDateString('en-CA');
  mockApp.shifts = [{ id: 's1', workId: 'w1', isLive: true, liveSessionId: 'x', startDate: today, startTime: '09:00' }];
  draw();
  expect(state.arriving).toMatchObject({ id: 'live-finished-x' });
  const before = state.unreadCount;
  act(() => state.land());
  expect(state).toMatchObject({ arriving: null, landings: 1, unreadCount: before + 1 });
  mockApp.shifts = [];
});

test('a session open too long asks when it ended', () => {
  const setPostponedPromptId = jest.fn();
  mockLive = { isActive: true, isLongRunning: true, isForgotten: true, setPostponedPromptId, liveSession: { id: 'x' }, selectedWork: mockWork, formattedTime: {}, formattedEarnings: '$400.00' };
  render();
  click('Did you forget to end it?');
  expect(setPostponedPromptId).toHaveBeenCalledWith(null);
  expect(mockSave).toHaveBeenCalledWith({ noticesRead: ['live-forgotten-x'] });
});

test('a notice from Orary shows its own text and opens its page', () => {
  mockBroadcasts = [{ id: 'b1', title: { en: 'Thank you' }, text: { en: 'New tools soon' }, to: '/about#feedback', sentAt: Date.now() }];
  render();
  click('New tools soon');
  expect(mockNavigate).toHaveBeenCalledWith('/about#feedback');
  expect(mockSave).toHaveBeenCalledWith({ noticesRead: ['broadcast-b1'] });
});

test('reading something before the notices from Orary arrive does not make them unread again', () => {
  mockBroadcasts = null;
  mockApp.noticesRead = ['broadcast-b1'];
  render();
  click('Berry Farm');
  expect(mockSave).toHaveBeenCalledWith({ noticesRead: ['au-missing-data-w1', 'broadcast-b1'] });
});
