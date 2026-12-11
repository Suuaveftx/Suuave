const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: '₦',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export const COMMISSION_RATE = 0.1;
export const PREVIEW_LENGTH = 120;

export const getCurrencySymbol = (currency?: string) =>
  CURRENCY_SYMBOLS[currency ?? ''] ?? '₦';

export const formatMoney = (symbol: string, amount: number) =>
  `${symbol}${new Intl.NumberFormat('en-NG').format(amount)}`;

/** What the artist receives after the platform commission. */
export const getPayout = (amount: number) =>
  Number.isFinite(amount) && amount > 0
    ? Math.round(amount * (1 - COMMISSION_RATE))
    : 0;

// 23-06-2024
export const formatPostedDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${date.getFullYear()}`;
};

// June 23, 2024
export const formatListDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getJobStatus = (status?: string) => {
  switch (status) {
    case 'in_progress':
      return { label: 'In progress', color: 'text-[#035A7A]' };
    case 'completed':
      return { label: 'Completed', color: 'text-[#767676]' };
    case 'cancelled':
      return { label: 'Cancelled', color: 'text-[#B42318]' };
    default:
      return { label: 'Active', color: 'text-[#056D16]' };
  }
};

export const fileNameFromUrl = (url: string) => {
  const last = String(url).split('?')[0].split('/').pop() || String(url);
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};
