export type PasswordStrength = 'empty' | 'weak' | 'medium' | 'strong';

const hasLetter = /[A-Za-z]/;
const hasNumber = /\d/;
const hasSymbol = /[^A-Za-z0-9]/;

export const getPasswordStrength = (value: string): PasswordStrength => {
  if (!value) {
    return 'empty';
  }

  let score = 0;

  if (value.length >= 8) score += 1;
  if (hasLetter.test(value) && hasNumber.test(value)) score += 1;
  if (hasSymbol.test(value) || value.length >= 12) score += 1;

  if (score >= 3) {
    return 'strong';
  }
  if (score === 2) {
    return 'medium';
  }
  return 'weak';
};
