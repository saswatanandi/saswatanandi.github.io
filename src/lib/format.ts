const LOCALE = 'en-GB';

export const formatDate = (d: Date) =>
  d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatMonth = (d: Date) => d.toLocaleDateString(LOCALE, { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatYearMonth = (ym: string) => formatMonth(new Date(`${ym}-01T00:00:00Z`));

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const compactNumber = (n: number) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
