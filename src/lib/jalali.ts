export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

export const PERSIAN_MONTH_NAMES = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const;

export const PERSIAN_WEEKDAYS = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
] as const;

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}

export function toPersianDigitsLocal(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

function div(a: number, b: number): number {
  return ~~(a / b);
}

function mod(a: number, b: number): number {
  return a - ~~(a / b) * b;
}

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
  2192, 2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy: number) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jm = 0;
  let jump = 0;
  let n = 0;

  if (jy < jp || jy >= BREAKS[bl - 1]) {
    throw new Error(`Invalid Jalali year: ${jy}`);
  }

  for (let i = 1; i < bl; i += 1) {
    jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn: number): JalaliDate {
  const { gy } = d2g(jdn);
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

export function isLeapJalaliYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function getJalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaliYear(jy) ? 30 : 29;
}

export function gregorianToJalali(gy: number, gm: number, gd: number): JalaliDate {
  return d2j(g2d(gy, gm, gd));
}

export function jalaliToGregorian(jy: number, jm: number, jd: number): Date {
  const { gy, gm, gd } = d2g(j2d(jy, jm, jd));
  return new Date(gy, gm - 1, gd, 12, 0, 0);
}

/**
 * Returns today's date in Asia/Tehran timezone as a Jalali date object.
 */
export function getTehranNowParts(date: Date = new Date()): {
  gy: number;
  gm: number;
  gd: number;
  hour: number;
  minute: number;
  jalali: JalaliDate;
  shamsiKey: string;
  timeLabel: string;
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    const gy = get('year') || date.getFullYear();
    const gm = get('month') || date.getMonth() + 1;
    const gd = get('day') || date.getDate();
    const rawHour = get('hour');
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = get('minute');
    const jalali = gregorianToJalali(gy, gm, gd);
    const shamsiKey = formatShamsiKey(jalali);
    const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    return { gy, gm, gd, hour, minute, jalali, shamsiKey, timeLabel };
  } catch {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    const jalali = gregorianToJalali(gy, gm, gd);
    return {
      gy,
      gm,
      gd,
      hour,
      minute,
      jalali,
      shamsiKey: formatShamsiKey(jalali),
      timeLabel: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    };
  }
}

export function getTodayJalali(): JalaliDate {
  return getTehranNowParts().jalali;
}

/**
 * Canonical ASCII sortable key YYYY/MM/DD (e.g. "1405/10/03")
 */
export function formatShamsiKey(j: JalaliDate): string {
  return `${String(j.jy).padStart(4, '0')}/${String(j.jm).padStart(2, '0')}/${String(j.jd).padStart(2, '0')}`;
}

export function normalizeShamsiKey(input: string): string {
  const en = toEnglishDigits(input).trim().replace(/-/g, '/');
  const m = en.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (!m) return en;
  const jy = Number(m[1]);
  const jm = Math.min(12, Math.max(1, Number(m[2])));
  const maxDay = getJalaliMonthLength(jy, jm);
  const jd = Math.min(maxDay, Math.max(1, Number(m[3])));
  return formatShamsiKey({ jy, jm, jd });
}

export function parseShamsiKey(input: string): JalaliDate | null {
  const en = toEnglishDigits(input).trim().replace(/-/g, '/');
  const m = en.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (!m) return null;
  const jy = Number(m[1]);
  const jm = Number(m[2]);
  const jd = Number(m[3]);
  if (jy < 1300 || jy > 1500 || jm < 1 || jm > 12) return null;
  const maxDay = getJalaliMonthLength(jy, jm);
  if (jd < 1 || jd > maxDay) return null;
  return { jy, jm, jd };
}

export function addDaysToJalali(j: JalaliDate, days: number): JalaliDate {
  return d2j(j2d(j.jy, j.jm, j.jd) + days);
}

export function addDaysFromTodayKey(days: number): string {
  return formatShamsiKey(addDaysToJalali(getTodayJalali(), days));
}

export function diffDaysJalali(fromKey: string, toKey: string): number {
  const a = parseShamsiKey(fromKey);
  const b = parseShamsiKey(toKey);
  if (!a || !b) return 9999;
  return j2d(b.jy, b.jm, b.jd) - j2d(a.jy, a.jm, a.jd);
}

/**
 * Saturday-indexed weekday: 0 = شنبه, 1 = یکشنبه, ..., 6 = جمعه
 */
export function getPersianWeekdayIndex(j: JalaliDate): number {
  const gDate = jalaliToGregorian(j.jy, j.jm, j.jd);
  const jsDay = gDate.getDay(); // 0 = Sun, 6 = Sat
  return (jsDay + 1) % 7;
}

export function getShamsiMonthGrid(jy: number, jm: number): Array<JalaliDate | null> {
  const firstDay: JalaliDate = { jy, jm, jd: 1 };
  const startOffset = getPersianWeekdayIndex(firstDay);
  const daysInMonth = getJalaliMonthLength(jy, jm);
  const cells: Array<JalaliDate | null> = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ jy, jm, jd: d });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function getShamsiWeekStart(j: JalaliDate): JalaliDate {
  const offset = getPersianWeekdayIndex(j);
  return addDaysToJalali(j, -offset);
}

export function formatShamsiReadable(input: string): string {
  const j = parseShamsiKey(input);
  if (!j) return toPersianDigitsLocal(input);
  return `${toPersianDigitsLocal(j.jd)} ${PERSIAN_MONTH_NAMES[j.jm - 1]} ${toPersianDigitsLocal(j.jy)}`;
}

export function formatShamsiWithWeekday(input: string): string {
  const j = parseShamsiKey(input);
  if (!j) return toPersianDigitsLocal(input);
  const wd = PERSIAN_WEEKDAYS[getPersianWeekdayIndex(j)];
  return `${wd}، ${toPersianDigitsLocal(j.jd)} ${PERSIAN_MONTH_NAMES[j.jm - 1]} ${toPersianDigitsLocal(j.jy)}`;
}

export function getNowShamsiTehranTimestamp(): string {
  const { shamsiKey, timeLabel } = getTehranNowParts();
  return toPersianDigitsLocal(`${shamsiKey} - ${timeLabel}`);
}

export function shiftShamsiMonth(
  jy: number,
  jm: number,
  delta: number
): { jy: number; jm: number } {
  const total = jy * 12 + (jm - 1) + delta;
  return {
    jy: Math.floor(total / 12),
    jm: (total % 12 + 12) % 12 + 1,
  };
}
