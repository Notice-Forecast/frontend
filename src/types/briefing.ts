import type { Kind } from "@/lib/kind";

export interface AlertCard {
  kind: Kind;
  title: string;
  body: string;
  meta: string;
  href: string;
}

export interface ForecastCard {
  category: string;
  range: string;
  body: string;
  meta: string;
  href: string;
}

export interface WeekItem {
  day: string;
  kind: Kind | null;
  note?: string;
  title: string;
  bar: [start: number, width: number];
  hot?: boolean;
  due: string;
  href?: string;
}

export interface DoneItem {
  title: string;
  date: string;
}

export interface Clash {
  label: string;
  items: { href: string; title: string }[];
}

export interface News {
  count: number;
  items: { href: string; title: string; meta: string }[];
}

export interface Briefing {
  status: Kind;
  label?: string;
  statusCount?: number;
  alert?: AlertCard;
  done?: DoneItem[];
  forecast?: ForecastCard;
  week?: { title: string; items: WeekItem[] };
  clash?: Clash;
  news?: News;
  filtered?: { total: number; hidden: number };
}
