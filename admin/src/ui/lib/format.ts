// Money and time, the way the panel's operators read them. One place decides
// the locale, the currency and the time zone, so every table, tile and
// tooltip agrees. The defaults are India's (rupees with lakh grouping, IST);
// a project elsewhere calls configureFormat once, before the first render.

export interface FormatConfig {
  locale: string;
  currency: string;
  timeZone: string;
  /** Appended to exact times ("IST"). Empty to leave it off. */
  zoneLabel: string;
  /** How many minor units make one major (100 paise to the rupee). Money is always held in minor units, as integers. */
  minorUnits: number;
}

let config: FormatConfig = { locale: 'en-IN', currency: 'INR', timeZone: 'Asia/Kolkata', zoneLabel: 'IST', minorUnits: 100 };

interface Formatters {
  whole: Intl.NumberFormat;
  exact: Intl.NumberFormat;
  compact: Intl.NumberFormat;
  grouped: Intl.NumberFormat;
  date: Intl.DateTimeFormat;
  dateShort: Intl.DateTimeFormat;
  time: Intl.DateTimeFormat;
  full: Intl.DateTimeFormat;
  month: Intl.DateTimeFormat;
  collator: Intl.Collator;
}

// Built once per configuration: constructing an Intl formatter per call cost
// a long list ~10ms on a slow phone.
function build(c: FormatConfig): Formatters {
  const zone = { timeZone: c.timeZone };
  return {
    whole: new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.currency, maximumFractionDigits: 0 }),
    exact: new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    compact: new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.currency, notation: 'compact', maximumFractionDigits: 1 }),
    grouped: new Intl.NumberFormat(c.locale),
    date: new Intl.DateTimeFormat(c.locale, { ...zone, day: 'numeric', month: 'short', year: 'numeric' }),
    dateShort: new Intl.DateTimeFormat(c.locale, { ...zone, day: 'numeric', month: 'short' }),
    time: new Intl.DateTimeFormat(c.locale, { ...zone, hour: 'numeric', minute: '2-digit', hour12: true }),
    full: new Intl.DateTimeFormat(c.locale, { ...zone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
    month: new Intl.DateTimeFormat(c.locale, { ...zone, month: 'short', year: '2-digit' }),
    collator: new Intl.Collator(c.locale, { numeric: true, sensitivity: 'base' }),
  };
}

let f = build(config);

/** Sets the locale, currency and time zone for the whole panel. Call once, in main.tsx. */
export function configureFormat(next: Partial<FormatConfig>) {
  config = { ...config, ...next };
  f = build(config);
}

/** Minor units to "₹1,49,999". Whole units unless `exact`, which shows the fraction ("₹1,769.82"). */
export function money(minor: number, exact = false): string {
  if (!Number.isFinite(minor)) return '—';
  const major = minor / config.minorUnits;
  return exact ? f.exact.format(major) : f.whole.format(Math.round(major));
}

/** Minor units to "₹3.4 L" / "₹1.2 Cr" (or the locale's own short form): for tiles and chart axes, where the full figure crowds. */
export function moneyShort(minor: number): string {
  if (!Number.isFinite(minor)) return '—';
  const r = minor / config.minorUnits;
  // Intl's compact Indian form says "₹3.4L" in some browsers and "₹3.4 lakh"
  // in others; rupees are spelt here so every browser agrees.
  if (config.currency !== 'INR') return Math.abs(r) >= 1e3 ? f.compact.format(r) : f.whole.format(r);
  const sign = r < 0 ? '-' : '';
  const a = Math.abs(r);
  if (a >= 1e7) return `${sign}₹${trim(a / 1e7)} Cr`;
  if (a >= 1e5) return `${sign}₹${trim(a / 1e5)} L`;
  if (a >= 1e3) return `${sign}₹${trim(a / 1e3)} K`;
  return f.whole.format(r);
}

function trim(n: number) {
  return n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1).replace(/\.0$/, '') : n.toFixed(2).replace(/\.?0+$/, '');
}

export function count(n: number): string {
  return Number.isFinite(n) ? f.grouped.format(n) : '—';
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${count(n)} ${n === 1 ? one : many}`;
}

/** Orders two values the way a person would: "Item 9" before "Item 10", case and accents aside. */
export function compareText(a: string, b: string): number {
  return f.collator.compare(a, b);
}

// A date that cannot be read is shown as a dash, never as "Invalid Date": a
// record from an older schema once put those words in every row of a list.
const ms = (iso: string | number | Date) => new Date(iso).getTime();
const safe = (iso: string | number | Date | null | undefined, draw: (t: number) => string): string => {
  if (iso === null || iso === undefined || iso === '') return '—';
  const t = ms(iso);
  return Number.isNaN(t) ? '—' : draw(t);
};
const lowerMeridiem = (s: string) => s.replace(/\s?(am|pm)/i, (m) => ' ' + m.trim().toLowerCase());

export const date = (iso: string | null | undefined) => safe(iso, (t) => f.date.format(t));
export const dateShort = (iso: string | null | undefined) => safe(iso, (t) => f.dateShort.format(t));
export const time = (iso: string | null | undefined) => safe(iso, (t) => lowerMeridiem(f.time.format(t)));
export const month = (iso: string | null | undefined) => safe(iso, (t) => f.month.format(t));
/** "Sun, 22 Nov 2026, 5:40 pm IST": the exact time, for titles and tooltips. */
export const exact = (iso: string | null | undefined) => safe(iso, (t) => `${lowerMeridiem(f.full.format(t))}${config.zoneLabel ? ` ${config.zoneLabel}` : ''}`);

/** "just now", "4 min ago", "3 h ago", "yesterday", "in 6 days", then the date. */
export function relative(iso: string | null | undefined, now = Date.now()): string {
  return safe(iso, (t) => {
    const diff = t - now;
    const abs = Math.abs(diff);
    const future = diff > 0;
    const min = Math.round(abs / 60_000);
    if (min < 1) return future ? 'in a moment' : 'just now';
    if (min < 60) return future ? `in ${String(min)} min` : `${String(min)} min ago`;
    const h = Math.round(abs / 3_600_000);
    if (h < 24) return future ? `in ${String(h)} h` : `${String(h)} h ago`;
    const d = Math.round(abs / 86_400_000);
    if (d === 1) return future ? 'tomorrow' : 'yesterday';
    if (d < 14) return future ? `in ${String(d)} days` : `${String(d)} days ago`;
    return f.date.format(t);
  });
}

export function daysUntil(iso: string, now = Date.now()): number {
  return Math.ceil((ms(iso) - now) / 86_400_000);
}

export function percent(n: number, digits = 1): string {
  return Number.isFinite(n) ? `${n.toFixed(digits)}%` : '—';
}

export function initials(name: string): string {
  const parts = name.replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '')).toUpperCase();
}
