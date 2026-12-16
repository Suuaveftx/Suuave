export const toList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  if (typeof value === 'string' && value.length > 0) {
    return value.split(',').map((item) => item.trim());
  }
  return [];
};

export const toInputValue = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';
