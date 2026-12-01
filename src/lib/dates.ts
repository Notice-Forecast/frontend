export const DAY = 86_400_000;
const WEEKDAY = "일월화수목금토";

const hasTime = (at: string) => at.length > 10;

export const toTime = (at: string) => Date.parse(hasTime(at) ? at : `${at}T23:59:59+09:00`);

const kst = (at: string) => new Date(toTime(at) + 9 * 3600_000);

export const weekday = (at: string) => WEEKDAY[kst(at).getUTCDay()];

const dayNumber = (time: number) => Math.floor((time + 9 * 3600_000) / DAY);

export function monthDay(at: string, weekday = false) {
  const d = kst(at);
  const md = `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
  return weekday ? `${md}(${WEEKDAY[d.getUTCDay()]})` : md;
}

export const clock = (at: string) => kst(at).toISOString().slice(11, 16);

export const dateTime = (at: string) =>
  hasTime(at) ? `${monthDay(at, true)} ${clock(at)}` : monthDay(at, true);

export const stamp = (at: string) => `${monthDay(at)} ${clock(at)}`;

export const daysLeft = (at: string, now = Date.now()) => dayNumber(toTime(at)) - dayNumber(now);

export const isPast = (at: string, now = Date.now()) => toTime(at) < now;

export function due(at: string, now = Date.now()) {
  if (isPast(at, now)) return "지남";
  const left = daysLeft(at, now);
  if (left === 0) return hasTime(at) ? `오늘 ${clock(at)}` : "오늘";
  return left === 1 ? "내일" : `D-${left}`;
}

export const withinHours = (at: string, hours: number, now = Date.now()) =>
  !isPast(at, now) && toTime(at) - now <= hours * 3600_000;
