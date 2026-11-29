export interface Forecast {
  id: number;
  title: string;
  hero: [value: string, label: string];
  range?: string;
  confidence: string;
  warning?: string;
  bar?: [start: number, width: number];
  axis?: [string, string, string];
  history: { term: string; date: string }[];
  pastCount: number;
  latestNoticeId?: number;
  pattern: string;
  prep: string;
}
