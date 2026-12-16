const TIME_UNITS: ReadonlyArray<readonly [string, number]> = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export const formatMemberSince = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.toLocaleDateString('en-GB', { month: 'long' });
  return `${date.getDate()} ${month}, ${date.getFullYear()}`;
};

export const formatTimeAgo = (value?: string, prefix = '') => {
  const date = new Date(value ?? '');
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
  for (const [unit, size] of TIME_UNITS) {
    if (seconds >= size) {
      const count = Math.floor(seconds / size);
      return `${prefix}${count} ${unit}${count === 1 ? '' : 's'} ago`;
    }
  }
  return `${prefix}just now`;
};
