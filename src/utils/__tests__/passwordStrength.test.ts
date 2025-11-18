import { getPasswordStrength } from '@/utils/passwordStrength';

describe('getPasswordStrength', () => {
  it('detects empty password', () => {
    expect(getPasswordStrength('')).toBe('empty');
  });

  it('detects weak password', () => {
    expect(getPasswordStrength('short')).toBe('weak');
  });

  it('detects medium password', () => {
    expect(getPasswordStrength('Password1')).toBe('medium');
  });

  it('detects strong password', () => {
    expect(getPasswordStrength('Password1!@#')).toBe('strong');
  });
});
