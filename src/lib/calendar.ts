import { createEvents, type DateArray, type EventAttributes } from "ics";

export interface CalendarItem {
  uid: string;
  title: string;
  at: string;
  allDay: boolean;
  url?: string;
}

const toDateArray = (at: string, allDay: boolean): DateArray => {
  if (allDay) {
    const [y, m, d] = at.slice(0, 10).split("-").map(Number);
    return [y, m, d];
  }
  const d = new Date(at);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()];
};

const toEvent = ({ uid, title, at, allDay, url }: CalendarItem): EventAttributes => ({
  uid: `${uid}@gongji-yebo`,
  title,
  url,
  start: toDateArray(at, allDay),
  duration: allDay ? { days: 1 } : { hours: 1 },
  alarms: allDay
    ? []
    : [{ action: "display", description: title, trigger: { days: 1, before: true } }],
});

export function downloadIcs(items: CalendarItem[], filename: string) {
  const { error, value } = createEvents(items.map(toEvent));
  if (error || !value) throw error ?? new Error("ics 생성 실패");

  const href = URL.createObjectURL(new Blob([value], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href));
}
