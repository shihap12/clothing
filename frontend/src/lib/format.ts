const CURRENCY_SYMBOL: Record<string, string> = { ILS: '₪', USD: '$', EUR: '€', JOD: 'د.أ', SAR: 'ر.س', AED: 'د.إ' };

let westernDigits = true;
export const setWesternDigits = (v: boolean) => {
  westernDigits = v;
};

// Explicit numbering systems: modern ICU defaults plain 'ar' to Latin digits in many regions.
const locale = () => (westernDigits ? 'ar-u-nu-latn' : 'ar-u-nu-arab');

export function formatMoney(value: number, currency = 'ILS') {
  const n = new Intl.NumberFormat(locale(), { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
  return `${n} ${CURRENCY_SYMBOL[currency] ?? currency}`;
}

export const formatNumber = (value: number) => new Intl.NumberFormat(locale()).format(value);

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

export const formatDay = (value: string | Date) =>
  new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(new Date(value));
