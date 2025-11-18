import { isValidRwandaPhone, normalizeRwandaPhone } from '@/utils/phone';

describe('phone utils', () => {
  it('normalizes numbers to +250 format', () => {
    expect(normalizeRwandaPhone('0788123456')).toBe('+250788123456');
    expect(normalizeRwandaPhone('+250 788 123 456')).toBe('+250788123456');
    expect(normalizeRwandaPhone('250788123456')).toBe('+250788123456');
  });

  it('recognizes valid Rwanda numbers', () => {
    expect(isValidRwandaPhone('0788123456')).toBe(true);
    expect(isValidRwandaPhone('+250781123456')).toBe(true);
    expect(isValidRwandaPhone('0612345678')).toBe(false);
    expect(isValidRwandaPhone('123')).toBe(false);
  });
});
