import type { Category, Confidence, ForecastDetail, ForecastList, ForecastSummary } from "@/types/api";
import type { ForecastCard } from "@/types/briefing";
import type { Forecast } from "@/types/forecast";
import { daysLeft, monthDay, toTime } from "./dates";

const DAY = 86_400_000;

export const CONFIDENCE: Record<Confidence, string> = { LOW: "낮음", MEDIUM: "보통", HIGH: "높음" };

const CATEGORY: Record<Category, string> = {
  ACADEMIC: "학사",
  SCHOLARSHIP: "장학",
  CAREER: "진로·취업",
  EVENT: "비교과",
  DORM: "기숙사",
  GENERAL: "일반",
  DEPARTMENT: "학과",
};

type Dates = Pick<ForecastSummary, "expectedFrom" | "expectedTo">;
type Phase = { left: number } | "now" | "late" | null;

function phase({ expectedFrom, expectedTo }: Dates, now: number): Phase {
  if (!expectedFrom || !expectedTo) return null;
  const left = daysLeft(expectedFrom, now);
  if (left > 0) return { left };
  return daysLeft(expectedTo, now) >= 0 ? "now" : "late";
}

const roughly = (days: number) =>
  days < 14 ? `${days}일` : days < 60 ? `${Math.round(days / 7)}주` : `${Math.round(days / 30)}달`;

const span = ({ expectedFrom, expectedTo }: Dates) =>
  expectedFrom && expectedTo ? `${monthDay(expectedFrom)}~${monthDay(expectedTo)}` : "";

const term = (t: string) => t.replace(/^(\d{4})-(\d)$/, "$1년 $2학기");

export function forecastWhen(f: Dates, now = Date.now()) {
  const p = phase(f, now);
  if (!p) return "예상 시기를 아직 몰라요";
  if (p === "late") return `예상 기간 지남 · ${span(f)}`;
  return `${p === "now" ? "지금쯤" : `${roughly(p.left)} 뒤쯤`} · ${span(f)} 예상`;
}

export const forecastMeta = (f: ForecastSummary) =>
  [
    `지난 게시 ${f.pastCount}회`,
    `신뢰도 ${CONFIDENCE[f.confidence]}`,
    f.category && CATEGORY[f.category],
  ]
    .filter(Boolean)
    .join(" · ");

export function toForecast(d: ForecastDetail, now = Date.now()): Forecast {
  const p = phase(d, now);
  const today = new Date(now).toISOString();
  const base = {
    id: d.seriesId,
    title: d.name,
    following: Boolean(d.follow),
    confidence: CONFIDENCE[d.confidence],
    history: [...d.past]
      .sort((a, b) => toTime(b.postedAt) - toTime(a.postedAt))
      .map((r) => ({ term: term(r.term), date: monthDay(r.postedAt, true) })),
    pattern: d.reason,
    prep: d.prepare,
  };

  if (!p || p === "late")
    return {
      ...base,
      hero: p ? ["지남", "예상 기간이 지났어요"] : ["?", "예상 시기를 아직 몰라요"],
      range: p ? `${monthDay(d.expectedFrom!, true)} ~ ${monthDay(d.expectedTo!, true)}` : undefined,
    };

  const start = p === "now" ? 0 : p.left;
  const end = daysLeft(d.expectedTo!, now);
  const total = Math.max(end + 4, 7);

  return {
    ...base,
    hero: p === "now" ? ["곧", "올라올 시기예요"] : [String(p.left), "일 뒤쯤 올라와요"],
    range: `${monthDay(d.expectedFrom!, true)} ~ ${monthDay(d.expectedTo!, true)}`,
    bar: [(start / total) * 100, ((end - start + 1) / total) * 100],
    axis: [
      `오늘 ${monthDay(today)}`,
      span(d),
      monthDay(new Date(now + total * DAY).toISOString()),
    ],
  };
}

export function forecastCard({ following, recommended }: ForecastList, now = Date.now()) {
  const upcoming = (list: ForecastSummary[]) =>
    list
      .filter((f) => {
        const p = phase(f, now);
        return p && p !== "late";
      })
      .sort((a, b) => toTime(a.expectedFrom!) - toTime(b.expectedFrom!))[0];
  const f = upcoming(following) ?? upcoming(recommended);
  if (!f) return undefined;

  const p = phase(f, now)!;
  return {
    category: f.name,
    range: span(f),
    body:
      p === "now"
        ? "지금쯤 공지가 올라올 시기예요."
        : `${roughly((p as { left: number }).left)} 뒤쯤 공지가 올라올 것 같아요.`,
    meta: `근거 ${f.pastCount}회 · 신뢰도 ${CONFIDENCE[f.confidence]}`,
    href: `/forecast/${f.seriesId}`,
  } satisfies ForecastCard;
}
