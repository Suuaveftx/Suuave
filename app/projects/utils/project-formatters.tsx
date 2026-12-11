// Set to false once the timeframe displays correctly.
const DEBUG_TIMEFRAME = false;

// Projects posted before the unit existed were entered as a number of DAYS.
const DEFAULT_UNIT = 'days';

const pick = (...values) =>
  values.find((v) => v !== undefined && v !== null && String(v).trim() !== '');

const pluralize = (value, unit) => {
  const singular = unit.replace(/s$/, '');
  return `${value} ${Number(value) === 1 ? singular : `${singular}s`}`;
};

export const formatProjectTimeline = (project) => {
  const number = pick(
    project?.projectTimeframe,
    project?.project_timeframe,
    project?.timeframe
  );
  const unit = pick(
    project?.durationType,
    project?.duration_type,
    project?.timeframeUnit,
    project?.timeframe_unit,
    project?.duration_unit,
    project?.unit
  );
  const duration = project?.duration;

  let result = '';
  let source = '';

  if (number !== undefined && unit !== undefined) {
    // 1. the structured pair the form sends: number + unit
    result = pluralize(String(number).trim(), String(unit).trim().toLowerCase());
    source = 'projectTimeframe + durationType';
  } else if (typeof duration === 'string' && /[a-z]/i.test(duration)) {
    // 2. API returned a ready-made string like "3 months"
    result = duration.trim();
    source = 'duration (string)';
  } else if (pick(number, duration) !== undefined) {
    // 3. a bare number: use the unit if we have one, otherwise days
    const value = String(pick(number, duration)).trim();
    result = /[a-z]/i.test(value)
      ? value
      : pluralize(
          value,
          String(unit ?? DEFAULT_UNIT)
            .trim()
            .toLowerCase()
        );
    source = unit ? 'number + durationType' : 'number only -> default days';
  }

  if (DEBUG_TIMEFRAME && typeof window !== 'undefined') {
    // eslint-disable-next-line no-console
    console.log('[timeframe]', {
      projectId: project?.projectId,
      raw: {
        duration: project?.duration,
        durationType: project?.durationType,
        projectTimeframe: project?.projectTimeframe,
        timeframe: project?.timeframe,
      },
      shown: result,
      source,
    });
  }
  return result;
};

// "USD 12,500.00" - thousands separators + 2 decimals. Single source of truth so
// every page that shows a project budget looks the same as My Projects.
export const formatProjectBudget = (project) =>
  `${project?.currency ?? 'USD'} ${Number(project?.budget ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  NGN: '₦',
};

// "$12,500.00" - same number format as formatProjectBudget but with the currency
// symbol instead of the code. Used on the artist pages.
export const formatProjectBudgetWithSymbol = (project) => {
  const code = String(project?.currency ?? 'USD').toUpperCase();
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code} `;
  return `${symbol}${Number(project?.budget ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};
