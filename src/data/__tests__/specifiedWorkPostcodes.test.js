import { getPostcodeAreas, checkSpecifiedWork, parsePostcode, getSpecifiedWorkIssues, getSpecifiedWorkStatus, getCountingVisaWorks } from '../specifiedWorkPostcodes';

describe('specified work postcodes (Home Affairs tables, 2026-12-14)', () => {
  test('parses 4-digit postcodes only', () => {
    expect(parsePostcode('0872')).toBe(872);
    expect(parsePostcode(' 4870 ')).toBe(4870);
    expect(parsePostcode('487')).toBeNull();
    expect(parsePostcode('abcd')).toBeNull();
  });

  test('areas from explicit lists, ranges and whole-state rows', () => {
    expect(getPostcodeAreas('4870')).toEqual(expect.arrayContaining(['remote', 'northern', 'regional', 'bushfire', 'disaster'])); // Cairns
    expect(getPostcodeAreas('0800')).toEqual(expect.arrayContaining(['remote', 'northern', 'regional'])); // Darwin, all NT
    expect(getPostcodeAreas('7000')).toEqual(expect.arrayContaining(['regional', 'disaster'])); // Hobart, all TAS
    expect(getPostcodeAreas('2899')).toEqual(expect.arrayContaining(['remote', 'regional'])); // Norfolk Island
    expect(getPostcodeAreas('2600')).toEqual(['bushfire']); // Canberra, all ACT
    expect(getPostcodeAreas('3000')).toEqual(['disaster']); // Melbourne CBD
    expect(getPostcodeAreas('2000')).toEqual([]); // Sydney CBD
    expect(getPostcodeAreas('6000')).toEqual([]); // Perth CBD
    expect(getPostcodeAreas('4417')).toEqual(expect.arrayContaining(['remote'])); // first of "4417 to 4420"
    expect(getPostcodeAreas('4420')).toEqual(expect.arrayContaining(['remote'])); // last of the range
    expect(getPostcodeAreas('4406')).toEqual(expect.arrayContaining(['remote'])); // Table 2
  });

  test('417: farm work counts in regional Australia, hospitality only up north or remote', () => {
    expect(checkSpecifiedWork({ postcode: '5000', subclass: 417, industry: 'plantAnimal' }).eligible).toBe(true); // Adelaide, all SA regional
    expect(checkSpecifiedWork({ postcode: '5000', subclass: 417, industry: 'tourism' }).eligible).toBe(false);
    expect(checkSpecifiedWork({ postcode: '4870', subclass: 417, industry: 'tourism' }).eligible).toBe(true);
    expect(checkSpecifiedWork({ postcode: '6537', subclass: 417, industry: 'mining' }).eligible).toBe(true);
  });

  test('462: fishing and tree farming only in northern Australia, no mining', () => {
    expect(checkSpecifiedWork({ postcode: '4870', subclass: 462, industry: 'fishing' }).eligible).toBe(true);
    expect(checkSpecifiedWork({ postcode: '7000', subclass: 462, industry: 'fishing' }).eligible).toBe(false);
    expect(checkSpecifiedWork({ postcode: '7000', subclass: 417, industry: 'fishing' }).eligible).toBe(true);
    expect(checkSpecifiedWork({ postcode: '7000', subclass: 462, industry: 'plantAnimal' }).eligible).toBe(true);
    expect(checkSpecifiedWork({ postcode: '6537', subclass: 462, industry: 'mining' }).eligible).toBeNull();
  });

  test('recovery work uses the declared areas; COVID health work counts anywhere', () => {
    expect(checkSpecifiedWork({ postcode: '3000', subclass: 417, industry: 'disasterRecovery' }).eligible).toBe(true);
    expect(checkSpecifiedWork({ postcode: '3000', subclass: 417, industry: 'bushfireRecovery' }).eligible).toBe(false);
    expect(checkSpecifiedWork({ postcode: '2000', subclass: 462, industry: 'covidHealth' }).eligible).toBe(true);
    expect(checkSpecifiedWork({ postcode: '', subclass: 417, industry: 'construction' }).eligible).toBeNull();
  });
});

describe('getSpecifiedWorkIssues (visa stats warning)', () => {
  const job = (id, postcode, industry, extra = {}) => ({ id, name: id, type: 'regular', australia88Eligible: true, australia88Postcode: postcode, australia88Industry: industry, ...extra });
  const works = [
    job('cairnsBar', '4870', 'tourism'),           // counts for both
    job('hobartBoat', '7000', 'fishing'),          // 417 yes, 462 no
    job('sydneyCafe', '2000', 'tourism'),          // counts for neither
    job('farm', '', 'plantAnimal'),                // no postcode
    job('old', '2000', 'tourism', { active: false }),
    { id: 'cafe', type: 'regular', australia88Eligible: false },
  ];

  test('with a subclass, flags what fails for it', () => {
    const r = getSpecifiedWorkIssues(works, '462');
    expect(r.notCounting.map((w) => w.id)).toEqual(['hobartBoat', 'sydneyCafe']);
    expect(r.missingData.map((w) => w.id)).toEqual(['farm']);
  });

  test('without a subclass, only flags what fails for both', () => {
    const r = getSpecifiedWorkIssues(works, null);
    expect(r.notCounting.map((w) => w.id)).toEqual(['sydneyCafe']);
  });
});

describe('getSpecifiedWorkStatus (what goes in the visa record)', () => {
  const job = (postcode, industry) => ({ australia88Postcode: postcode, australia88Industry: industry });

  it('says yes, no or unknown for the subclass', () => {
    expect(getSpecifiedWorkStatus(job('4870', 'plantAnimal'), '417')).toBe('yes');
    expect(getSpecifiedWorkStatus(job('2000', 'tourism'), '417')).toBe('no');
    expect(getSpecifiedWorkStatus(job('', 'plantAnimal'), '417')).toBe('unknown');
    expect(getSpecifiedWorkStatus(job('4870', null), '417')).toBe('unknown');
  });

  it('without a subclass needs the same answer for 417 and 462', () => {
    expect(getSpecifiedWorkStatus(job('4870', 'plantAnimal'))).toBe('yes');
    expect(getSpecifiedWorkStatus(job('2000', 'tourism'))).toBe('no');
  });
});

describe('getCountingVisaWorks (what the tracker counts)', () => {
  it('keeps only marked regular jobs that pass the check', () => {
    const works = [
      { id: 'farm', type: 'regular', australia88Eligible: true, australia88Postcode: '4870', australia88Industry: 'plantAnimal' },
      { id: 'bar', type: 'regular', australia88Eligible: true, australia88Postcode: '2000', australia88Industry: 'tourism' },
      { id: 'shed', type: 'regular', australia88Eligible: true },
      { id: 'office', type: 'regular', australia88Eligible: false, australia88Postcode: '4870', australia88Industry: 'plantAnimal' },
      { id: 'uber', type: 'delivery', australia88Eligible: true, australia88Postcode: '4870', australia88Industry: 'plantAnimal' },
    ];
    expect(getCountingVisaWorks(works, '417').map((w) => w.id)).toEqual(['farm']);
  });
});
