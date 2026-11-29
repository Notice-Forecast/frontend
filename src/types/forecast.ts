export interface Forecast {
  id: number;
  title: string;
  following: boolean;
  hero: [value: string, label: string];
  range?: string;
  confidence: string;
  bar?: [start: number, width: number];
  axis?: [string, string, string];
  history: { term: string; date: string }[];
  pattern: string;
  prep: string[];
}

