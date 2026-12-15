import { EMPTY_WORK_DRAFT, isWorkDraftValid, toWorkData, isDeliveryDraftValid, toDeliveryWorkData } from '../workDraft';

const draft = (overrides) => ({ ...EMPTY_WORK_DRAFT, ...overrides });

describe('welcome flow first job', () => {
  it('needs a name and a positive rate (comma decimals accepted)', () => {
    expect(isWorkDraftValid(draft({ name: 'Café', baseRate: '28,5' }))).toBe(true);
    expect(isWorkDraftValid(draft({ name: 'C', baseRate: '28' }))).toBe(false);
    expect(isWorkDraftValid(draft({ name: 'Café', baseRate: '' }))).toBe(false);
    expect(isWorkDraftValid(draft({ name: 'Café', baseRate: '0' }))).toBe(false);
  });

  it('copies the base rate to every special rate', () => {
    const data = toWorkData(draft({ name: ' Café Luna ', baseRate: '30,25' }), { color: '#EC4899', withVisa: false });
    expect(data.name).toBe('Café Luna');
    expect(data.baseRate).toBe(30.25);
    expect(Object.values(data.rates)).toEqual([30.25, 30.25, 30.25, 30.25, 30.25, 30.25]);
    expect(data.australia88Eligible).toBe(false);
    expect(data.australia88Postcode).toBeNull();
  });

  it('keeps the visa fields only when they were shown and switched on', () => {
    const visa = draft({ name: 'Farm', baseRate: '30', australia88Postcode: '4870', australia88Industry: 'plantAnimal' });
    expect(toWorkData(visa, { color: '#000', withVisa: true })).toMatchObject({
      australia88Eligible: true, australia88Postcode: '4870', australia88Industry: 'plantAnimal',
    });
    expect(toWorkData({ ...visa, australia88Postcode: '48' }, { color: '#000', withVisa: true }).australia88Postcode).toBeNull();
    expect(toWorkData({ ...visa, australia88Eligible: false }, { color: '#000', withVisa: true }).australia88Industry).toBeNull();
  });
});

describe('welcome flow first delivery job', () => {
  it('needs an app and a vehicle, and is named after the app', () => {
    expect(isDeliveryDraftValid({ platform: 'Uber Eats', vehicle: '' })).toBe(false);
    expect(isDeliveryDraftValid({ platform: 'Uber Eats', vehicle: 'bicycle' })).toBe(true);
    const data = toDeliveryWorkData({ platform: 'Uber Eats', vehicle: 'bicycle' });
    expect(data).toMatchObject({ name: 'Uber Eats', platform: 'Uber Eats', vehicle: 'bicycle' });
    expect(data.configuration).toMatchObject({ includeTips: true, trackFuel: false });
    expect(toDeliveryWorkData({ platform: 'DoorDash', vehicle: 'motorbike' }).configuration.trackFuel).toBe(true);
  });
});
