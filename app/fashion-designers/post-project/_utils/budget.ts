// Budget helpers: the form stores a plain numeric string ("12500.5") and only the
// text shown in the input is formatted with thousands separators ("12,500.5").

const MAX_DECIMALS = 2;

/** Strips everything but digits and one decimal point; keeps at most 2 decimals. */
export const sanitizeBudgetInput = (raw: string): string => {
  const [integerPart = '', ...rest] = raw.replace(/[^\d.]/g, '').split('.');
  const integer = integerPart.replace(/^0+(?=\d)/, '');
  if (rest.length === 0) return integer;
  const decimals = rest.join('').slice(0, MAX_DECIMALS);
  return `${integer || '0'}.${decimals}`;
};

/** "1234567.5" -> "1,234,567.5" (what the person sees while typing). */
export const formatBudgetDisplay = (value: string): string => {
  if (!value) return '';
  const [integer, decimals] = value.split('.');
  const withCommas = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decimals === undefined ? withCommas : `${withCommas}.${decimals}`;
};

/** Rounds a finished value to exactly 2 decimals: "1500" -> "1500.00". */
export const toFixedBudget = (value: unknown): string => {
  const parsed = Number(value);
  return value !== '' && value != null && Number.isFinite(parsed)
    ? parsed.toFixed(MAX_DECIMALS)
    : '';
};
