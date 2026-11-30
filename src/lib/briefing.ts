import type { Notice, NoticeListItem } from "@/types/api";
import type { AlertCard, Briefing, Clash, News, WeekItem } from "@/types/briefing";
import { DAY, dateTime, daysLeft, due, isPast, monthDay, toTime, weekday, withinHours } from "./dates";
import { deptName } from "./noticeView";
import { judge } from "./judge";
import { KIND_LABEL, type Kind } from "./kind";
import type { Profile } from "./profile";
import { type Seen, unseenChange } from "./seen";

const mondayOf = (at: string) => {
  const kst = toTime(at) + 9 * 3600_000;
  const day = Math.floor(kst / DAY);
  return day - ((new Date(kst).getUTCDay() + 6) % 7);
};

const visible = (n: NoticeListItem, profile: Profile) =>
  n.forStudents !== false && (n.topic !== "DORM" || profile.dormNotices);

const fits = (n: NoticeListItem, profile: Profile) =>
  n.extractionStatus === "DONE" &&
  n.kind !== "INFO" &&
  visible(n, profile) &&
  judge(n.conditions, profile).verdict !== "ineligible";

const ongoing = (n: NoticeListItem, now: number) => !n.deadlineAt || !isPast(n.deadlineAt, now);

interface Task {
  kind: Kind;
  card: AlertCard;
}

export function buildBriefing(
  open: NoticeListItem[],
  details: Notice[],
  applied: NoticeListItem[],
  profile: Profile,
  seen: Seen,
  now = Date.now()
): Briefing {
  const planned = (n: NoticeListItem) => n.myStatus === "PLANNED";
  const mine = open.filter(
    (n) => n.myStatus !== "DISMISSED" && n.myStatus !== "APPLIED" && (planned(n) || fits(n, profile))
  );

  const tasks: Task[] = [];
  for (const n of mine) {
    const href = `/notices/${n.id}`;
    if (n.deadlineAt && withinHours(n.deadlineAt, 72, now)) {
      tasks.push({
        kind: "deadline",
        card: {
          kind: "deadline",
          title: `${n.title} ${due(n.deadlineAt, now)} 마감`,
          body: planned(n)
            ? "신청 예정으로 둔 공지예요. 마감 전에 꼭 신청하세요."
            : "나에게 맞는 공지예요. 마감이 3일도 안 남았어요.",
          meta: `${deptName(n)} · 마감 ${dateTime(n.deadlineAt)}`,
          href,
        },
      });
    } else if (planned(n) && n.kind !== "INFO" && unseenChange(n.id, n.revision, seen)) {
      tasks.push({
        kind: "changed",
        card: {
          kind: "changed",
          title: `${n.title} — 내용이 바뀌었어요`,
          body: n.changeSummary ?? "신청 예정으로 둔 공지가 바뀌었어요. 바뀐 내용을 확인해 주세요.",
          meta: `${deptName(n)} · ${n.revision}차 수정`,
          href,
        },
      });
    } else if (n.isNew && !planned(n)) {
      tasks.push({
        kind: "new",
        card: {
          kind: "new",
          title: `${n.title} — 나에게 맞는 새 공지예요`,
          body: n.deadlineAt
            ? `마감은 ${dateTime(n.deadlineAt)}이에요.`
            : "마감이 따로 없는 공지예요.",
          meta: `${deptName(n)} · ${monthDay(n.postedAt)} 게시`,
          href,
        },
      });
    }
  }

  for (const d of details) {
    if (d.myStatus !== "PLANNED") continue;
    for (const s of d.card?.schedule ?? []) {
      if (s.type === "PREP_START" && daysLeft(s.at, now) === 0) {
        tasks.push({
          kind: "prep",
          card: {
            kind: "prep",
            title: `${s.label} 오늘 시작하기`,
            body: d.deadlineAt
              ? `${d.title} 마감(${monthDay(d.deadlineAt)})에 맞춘 추천 일정이에요.`
              : `${d.title} 추천 일정이에요.`,
            meta: `${d.title} · 추천 일정`,
            href: `/notices/${d.id}`,
          },
        });
      }
    }
  }

  const order: Kind[] = ["deadline", "changed", "new", "prep"];
  tasks.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  const top = tasks[0];
  const count = (kind: Kind) => tasks.filter((t) => t.kind === kind).length;

  const upcoming = mine
    .filter((n) => n.deadlineAt && !isPast(n.deadlineAt, now) && daysLeft(n.deadlineAt, now) < 7)
    .sort((a, b) => toTime(a.deadlineAt!) - toTime(b.deadlineAt!));

  const week: WeekItem[] = upcoming.slice(0, 5).map((n) => {
    const left = daysLeft(n.deadlineAt!, now);
    const task = tasks.find((t) => t.card.href === `/notices/${n.id}`);
    return {
      day: left === 0 ? "오늘" : weekday(n.deadlineAt!),
      kind: task?.kind ?? null,
      note: planned(n)
        ? "신청 예정"
        : judge(n.conditions, profile).verdict === "conditional"
          ? "조건부"
          : "해당",
      title: n.title,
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
    items: crowded[1]
      .sort((a, b) => toTime(a.deadlineAt!) - toTime(b.deadlineAt!))
      .map((n) => ({ href: `/notices/${n.id}`, title: `${monthDay(n.deadlineAt!, true)} · ${n.title}` })),
  };

  const fresh = open
    .filter((n) => n.kind === "INFO" && n.isNew && n.myStatus !== "DISMISSED" && visible(n, profile))
    .sort((a, b) => toTime(b.postedAt) - toTime(a.postedAt));
  const news: News | undefined = fresh.length
    ? {
        count: fresh.length,
        items: fresh.slice(0, 3).map((n) => ({
          href: `/notices/${n.id}`,
          title: n.title,
          meta: `${deptName(n)} · ${monthDay(n.postedAt)} 게시`,
        })),
      }
    : undefined;

  const done = applied
    .filter((n) => n.myStatus === "APPLIED" && n.myStatusUpdatedAt && mondayOf(n.myStatusUpdatedAt) === thisWeek)
    .map((n) => ({ title: n.title, date: monthDay(n.myStatusUpdatedAt!) }));

  const shared = {
    week: week.length ? { title: "7일 안에 마감", items: week } : undefined,
    clash,
    news,
  };

  if (top && top.kind !== "prep") {
    return {
      ...shared,
      status: top.kind,
      statusCount: count(top.kind),
      count: tasks.length,
      summary: order
        .filter((kind) => count(kind))
        .map((kind) => `${KIND_LABEL[kind]} ${count(kind)}`)
        .join(" · "),
      alert: top.card,
    };
  }

  const active = mine.filter((n) => planned(n) && ongoing(n, now)).length;
  if (active) {
    return {
      ...shared,
      status: "prep",
      label: "신청 중",
      statusCount: active,
      count: tasks.length,
      summary: top ? `준비 시작 ${count("prep")}` : "오늘 시작할 준비는 없어요",
      alert: top?.card,
    };
  }

  return {
    ...shared,
    status: "none",
    count: 0,
    summary: done.length ? `이번 주 신청 ${done.length}건을 모두 끝냈어요` : "오늘은 챙길 공지가 없어요",
    done: done.length ? done : undefined,
  };
}

export const needsDetail = (n: NoticeListItem, now = Date.now()) =>
  n.extractionStatus === "DONE" && n.myStatus === "PLANNED" && ongoing(n, now);
