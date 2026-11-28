export interface Forecast {
  id: number;
  title: string;
  subscribed: boolean;
  direct?: boolean;
  days: number;
  range: string;
  confidence: string;
  bar: [start: number, width: number];
  axis: [string, string, string];
  history: { term: string; date: string }[];
  pattern: string;
  prep: string[];
}

export interface ForecastItem {
  id: number;
  title: string;
  when: string;
  meta: string;
  subscribed: boolean;
}

export interface BacktestRow {
  title: string;
  predicted: string;
  actual: string;
  range: [start: number, width: number];
  hit: number;
  lateDays?: number;
}
