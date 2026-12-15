import { guessCountry } from '../guessCountry';

describe('guessCountry', () => {
  it('uses the time zone first (where the user is, not where they come from)', () => {
    expect(guessCountry({ timeZone: 'Australia/Brisbane', languages: ['es-AR'] })).toBe('AU');
    expect(guessCountry({ timeZone: 'Europe/Stockholm', languages: ['es-AR'] })).toBe('SE');
    expect(guessCountry({ timeZone: 'America/Argentina/Salta' })).toBe('AR');
  });

  it('falls back to the region of the browser languages', () => {
    expect(guessCountry({ timeZone: 'Etc/UTC', languages: ['fr', 'es-CL'] })).toBe('CL');
    expect(guessCountry({ timeZone: 'UTC', languages: ['en_nz'] })).toBe('NZ');
  });

  it('skips unsupported codes and returns null when nothing fits', () => {
    const isSupported = (code) => code !== 'AU';
    expect(guessCountry({ timeZone: 'Australia/Perth', languages: ['en-GB'], isSupported })).toBe('GB');
    expect(guessCountry({ timeZone: 'UTC', languages: ['en'] })).toBeNull();
    expect(guessCountry()).toBeNull();
  });
});
