export function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function formatWhen(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDay(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(now = new Date()) {
  return formatDay(now);
}

export function parseDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

export function dayNotFuture(day: string, now = new Date()) {
  const date = parseDay(day);
  if (!date) return false;
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return date.getTime() <= end.getTime();
}

export function shiftDay(day: string, delta: number) {
  const date = parseDay(day);
  if (!date) return day;
  date.setDate(date.getDate() + delta);
  return formatDay(date);
}

export function weekKeys(anchor: string) {
  const date = parseDay(anchor) ?? new Date();
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const next = new Date(start);
    next.setDate(start.getDate() + index);
    return formatDay(next);
  });
}

export function monthKey(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}

export function parseMonth(value: string) {
  if (!/^\d{4}-\d{2}$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

export function shiftMonth(key: string, delta: number) {
  const parsed = parseMonth(key);
  if (!parsed) return monthKey();
  const date = new Date(parsed.year, parsed.month - 1 + delta, 1);
  return monthKey(date);
}

export function monthCells(key: string) {
  const parsed = parseMonth(key);
  if (!parsed) return [];
  const first = new Date(parsed.year, parsed.month - 1, 1);
  const count = new Date(parsed.year, parsed.month, 0).getDate();
  const cells: Array<string | null> = Array.from({ length: first.getDay() }, () => null);
  for (let day = 1; day <= count; day += 1) {
    cells.push(formatDay(new Date(parsed.year, parsed.month - 1, day)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function weekdayLabel(day: string) {
  const date = parseDay(day);
  if (!date) return day;
  return WEEKDAYS[date.getDay()];
}
