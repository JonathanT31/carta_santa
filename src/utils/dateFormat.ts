const MONTHS_ES = [
  'ENE',
  'FEB',
  'MAR',
  'ABR',
  'MAY',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OCT',
  'NOV',
  'DIC',
] as const;

export function formatPostalDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'POLO NORTE';
  }
  const day = parsed.getDate();
  const month = MONTHS_ES[parsed.getMonth()] ?? 'DIC';
  const year = parsed.getFullYear();
  return `${day} ${month} ${year}`;
}
