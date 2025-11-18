const RWANDA_PREFIX = '+250';

export const normalizeRwandaPhone = (value: string) => {
  const digits = value.replace(/\D/g, '');

  if (!digits) {
    return '';
  }

  if (digits.startsWith('250')) {
    return `${RWANDA_PREFIX}${digits.slice(3)}`;
  }

  if (digits.startsWith('0')) {
    return `${RWANDA_PREFIX}${digits.slice(1)}`;
  }

  if (digits.startsWith('7')) {
    return `${RWANDA_PREFIX}${digits}`;
  }

  return `${RWANDA_PREFIX}${digits}`;
};

export const isValidRwandaPhone = (value: string) => {
  const digits = value.replace(/\D/g, '');
  const trimmed = digits.startsWith('250')
    ? digits.slice(3)
    : digits.startsWith('0')
    ? digits.slice(1)
    : digits;
  return /^7[2-8]\d{7}$/.test(trimmed);
};
