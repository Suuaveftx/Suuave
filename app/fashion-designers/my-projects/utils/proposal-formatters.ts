export function formatProposalDate(value?: string): string {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  const elapsedSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  if (Math.abs(elapsedSeconds) < 60) return 'Just now';

  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
  ];
  const relative = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
  const unit = units.find(([, seconds]) => Math.abs(elapsedSeconds) >= seconds);
  if (!unit) return 'Just now';
  return relative.format(Math.round(elapsedSeconds / unit[1]), unit[0]);
}

export function formatProposalAttachmentName(url: string): string {
  const basename = url.split(/[?#]/, 1)[0]?.split('/').pop() || url;
  let decodedName = basename;
  try {
    decodedName = decodeURIComponent(basename);
  } catch {
    // Keep the original filename when the URL contains malformed encoding.
  }
  return decodedName.replace(/\.[a-z0-9]+$/i, '');
}

export function formatProposalRole(role?: string | null): string {
  return (role ?? '')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
