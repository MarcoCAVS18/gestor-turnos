import { getPostcodeAreas, checkSpecifiedWork, parsePostcode } from '../specifiedWorkPostcodes';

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
