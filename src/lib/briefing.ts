import type { Notice, NoticeListItem } from "@/types/api";
import type { AlertCard, Briefing, Clash, WeekItem } from "@/types/briefing";
import { dateTime, daysLeft, due, isPast, monthDay, toTime, withinHours } from "./dates";
import { judge } from "./judge";
import { KIND_LABEL, type Kind } from "./kind";
import type { Profile } from "./profile";

const WEEKDAY = "일월화수목금토";
const DAY = 86_400_000;

const short = (title: string) => title.replace(/^\[[^\]]*\]\s*/, "");
const dept = (n: NoticeListItem) => n.department ?? n.sourceName;
const weekday = (at: string) => WEEKDAY[new Date(toTime(at) + 9 * 3600_000).getUTCDay()];

const mondayOf = (at: string) => {
  const kst = toTime(at) + 9 * 3600_000;
  const day = Math.floor(kst / DAY);
  return day - ((new Date(kst).getUTCDay() + 6) % 7);
};

const eligible = (n: NoticeListItem, profile: Profile) =>
  n.extractionStatus === "DONE" &&
  n.conditions.length > 0 &&
  judge(n.conditions, profile).verdict === "eligible";

interface Task {
  kind: Kind;
  card: AlertCard;
}

export function buildBriefing(
  open: NoticeListItem[],
  details: Notice[],
  applied: NoticeListItem[],
  profile: Profile,
  now = Date.now()
): Briefing {
  const mine = open.filter((n) => {
    if (n.myStatus === "DISMISSED" || n.myStatus === "APPLIED" || n.forStudents === false)
      return false;
    return n.myStatus === "PLANNED" || eligible(n, profile);
  });

  const tasks: Task[] = [];
  for (const n of mine) {
    const href = `/notices/${n.id}`;
    if (n.deadlineAt && withinHours(n.deadlineAt, 24, now)) {
      tasks.push({
        kind: "deadline",
        card: {
          kind: "deadline",
          title: `${short(n.title)} ${due(n.deadlineAt, now)} 마감`,
          body:
            n.changeSummary ??
            (n.myStatus === "PLANNED"
              ? "신청 예정으로 둔 공지예요. 마감 전에 꼭 신청하세요."
              : "나에게 해당되는 공지예요. 마감이 하루도 안 남았어요."),
          meta: `${dept(n)} · 마감 ${dateTime(n.deadlineAt)}`,
          href,
        },
      });
    } else if (n.changeSummary) {
      tasks.push({
        kind: "changed",
        card: {
          kind: "changed",
          title: `${short(n.title)} — 내용이 바뀌었어요`,
          body: n.changeSummary,
          meta: `${dept(n)} · ${n.revision}차 수정`,
          href,
        },
      });
    } else if (n.isNew && n.myStatus !== "PLANNED") {
      tasks.push({
        kind: "new",
        card: {
          kind: "new",
          title: `${short(n.title)} — 해당돼요`,
          body: n.deadlineAt
            ? `마감은 ${dateTime(n.deadlineAt)}이에요.`
            : "마감이 따로 없는 공지예요.",
          meta: `${dept(n)} · ${monthDay(n.postedAt)} 게시`,
          href,
        },
      });
    }
  }

  for (const d of details) {
    for (const s of d.card?.schedule ?? []) {
      if ((s.type === "PREP_START" || s.type === "DOCUMENT") && daysLeft(s.at, now) === 0) {
        tasks.push({
          kind: "prep",
          card: {
            kind: "prep",
            title: `${s.label} 오늘 시작하기`,
            body: d.deadlineAt
              ? `${short(d.title)} 마감(${monthDay(d.deadlineAt)})에 맞춘 추천 일정이에요.`
              : `${short(d.title)} 추천 일정이에요.`,
            meta: `${short(d.title)} · 추천 일정`,
            href: `/notices/${d.id}`,
          },
        });
      }
    }
  }

  const order: Kind[] = ["deadline", "changed", "new", "prep"];
  tasks.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  const top = tasks[0];

  const upcoming = mine
    .filter((n) => n.deadlineAt && !isPast(n.deadlineAt, now) && daysLeft(n.deadlineAt, now) < 7)
    .sort((a, b) => toTime(a.deadlineAt!) - toTime(b.deadlineAt!));

  const week: WeekItem[] = upcoming.slice(0, 5).map((n) => {
    const left = daysLeft(n.deadlineAt!, now);
    const task = tasks.find((t) => t.card.href === `/notices/${n.id}`);
    return {
      day: left === 0 ? "오늘" : weekday(n.deadlineAt!),
      kind: task?.kind ?? "ref",
      note: n.myStatus === "PLANNED" ? "신청 예정" : "해당",
      title: short(n.title),
      bar: [0, Math.max(10, Math.round(((left + 1) / 7) * 100))],
      hot: left <= 2,
      due: due(n.deadlineAt!, now),
      href: `/notices/${n.id}`,
    };
  });

  const byWeek = new Map<number, NoticeListItem[]>();
  for (const n of mine) {
    if (!n.deadlineAt || isPast(n.deadlineAt, now)) continue;
    const key = mondayOf(n.deadlineAt);
    byWeek.set(key, [...(byWeek.get(key) ?? []), n]);
  }
  const crowded = [...byWeek.entries()]
    .filter(([, list]) => list.length >= 3)
    .sort(([a], [b]) => a - b)[0];
  const thisWeek = mondayOf(new Date(now).toISOString());
  const clash: Clash | undefined = crowded && {
    label:
      crowded[0] === thisWeek
        ? "이번 주"
        : crowded[0] === thisWeek + 7
          ? "다음 주"
          : `${monthDay(new Date(crowded[0] * DAY).toISOString())} 주`,
    titles: crowded[1]
      .sort((a, b) => toTime(a.deadlineAt!) - toTime(b.deadlineAt!))
      .map((n) => `${monthDay(n.deadlineAt!, true)} · ${short(n.title)}`),
  };

  const done = applied
    .filter((n) => n.myStatusUpdatedAt && mondayOf(n.myStatusUpdatedAt) === thisWeek)
    .map((n) => ({ title: short(n.title), date: monthDay(n.myStatusUpdatedAt!) }));

  const count = (kind: Kind) => tasks.filter((t) => t.kind === kind).length;

  if (!top) {
    return {
      status: "none",
      count: 0,
      summary: done.length
        ? `이번 주 신청 ${done.length}건을 모두 끝냈어요`
        : "오늘은 챙길 공지가 없어요",
      done: done.length ? done : undefined,
      week: week.length ? { title: "7일 안에 마감", items: week } : undefined,
      clash,
    };
  }

  return {
    status: top.kind,
    statusCount: count(top.kind),
    count: tasks.length,
    summary: order
      .filter((kind) => count(kind))
      .map((kind) => `${KIND_LABEL[kind]} ${count(kind)}`)
      .join(" · "),
    alert: top.card,
    week: week.length ? { title: "7일 안에 마감", items: week } : undefined,
    clash,
  };
}

export const needsDetail = (n: NoticeListItem, profile: Profile, now = Date.now()) =>
  n.extractionStatus === "DONE" &&
  n.myStatus !== "DISMISSED" &&
  n.myStatus !== "APPLIED" &&
  n.forStudents !== false &&
  (!n.deadlineAt || daysLeft(n.deadlineAt, now) <= 21) &&
  (n.myStatus === "PLANNED" || eligible(n, profile));
