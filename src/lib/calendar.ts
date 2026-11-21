import { createEvent, type EventAttributes } from "ics";

export interface CalendarNoticeInput {
  title: string;
  description?: string;
  url?: string;
  startDate: Date;
}

/**
 * 공지 일정을 .ics 문자열로 생성합니다.
 */
export function buildNoticeIcs(input: CalendarNoticeInput): Promise<string> {
  const { startDate, title, description, url } = input;
  const event: EventAttributes = {
    title,
    description,
    url,
    start: [
      startDate.getFullYear(),
      startDate.getMonth() + 1,
      startDate.getDate(),
      startDate.getHours(),
      startDate.getMinutes(),
    ],
    duration: { hours: 1 },
  };

  return new Promise((resolve, reject) => {
    createEvent(event, (error, value) => {
      if (error || !value) {
        reject(error ?? new Error("Failed to generate ICS event"));
        return;
      }
      resolve(value);
    });
  });
}
