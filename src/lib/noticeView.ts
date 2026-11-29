import type { Notice, NoticeListItem, Topic } from "@/types/api";
import type {
  HiddenNotice,
  Match,
  NoticeDetail,
  NoticeRow,
  Reading,
  TidiedNotice,
} from "@/types/notice";
import { dateTime, daysLeft, due, isPast, monthDay, stamp, toTime, withinHours } from "./dates";
import { CHECK_HINT, judge, type Verdict } from "./judge";
import type { Kind } from "./kind";
import type { Profile } from "./profile";

const TOPIC_OF: Record<string, Topic> = {
  ACADEMIC: "ACADEMIC",
  SCHOLARSHIP: "SCHOLARSHIP",
  CAREER: "CAREER",
  EVENT: "EVENT",
  DORM: "DORM",
  GENERAL: "GENERAL",
};

const FIELD: Record<string, string> = {
  APPLY_START: "신청 시작",
  APPLY_END: "신청 마감",
  PREP_START: "준비 시작",
  DOCUMENT: "서류 준비",
  EVENT: "일정",
  CONDITIONS: "자격 조건",
  DOCUMENTS: "제출 서류",
};

const UNREADABLE: Record<string, { title: string; body: string }> = {
  IMAGE_ONLY: {
    title: "본문이 이미지라 내용을 읽지 못했어요",
    body: "학교 홈페이지의 본문 이미지는 자동으로 가져올 수 없어요. 대상과 마감은 원문에서 직접 확인해 주세요.",
  },
  ATTACHMENT_UNREADABLE: {
    title: "첨부파일을 읽지 못했어요",
    body: "중요한 내용이 첨부파일에 있는데 열 수 없는 형식이에요. 대상과 마감은 원문 첨부에서 직접 확인해 주세요.",
  },
  ROSTER: {
    title: "명단 발표 공지예요",
    body: "합격자·선정자 명단 공지라 따로 정리하지 않았어요. 원문에서 이름을 확인해 주세요.",
  },
  VALIDATION_FAILED: {
    title: "AI가 정리한 내용이 원문과 달라 보여요",
    body: "날짜나 조건이 원문과 맞지 않아 정리 결과를 보여 드리지 않아요. 원문에서 직접 확인해 주세요.",
  },
  PENDING: {
    title: "AI가 아직 공지를 정리하고 있어요",
    body: "보통 몇 분 안에 끝나요. 급하다면 원문에서 먼저 확인해 주세요.",
  },
};

const dept = (n: Pick<Notice, "department" | "sourceName">) => n.department ?? n.sourceName;

const asDate = (value: string | null) =>
  value && /^\d{4}-\d{2}-\d{2}/.test(value) ? dateTime(value) : (value ?? "없음");

interface KindInput {
  info: boolean;
  deadlineAt: string | null;
  changeSummary: string | null;
  isNew: boolean;
  planned: boolean;
  prepStartAt?: string | null;
}

function kindOf(n: KindInput, now = Date.now()): Kind {
  if (!n.info && n.deadlineAt && withinHours(n.deadlineAt, 72, now)) return "deadline";
  if (n.changeSummary) return "changed";
  if (n.isNew) return "new";
  if (n.planned && n.prepStartAt && daysLeft(n.prepStartAt, now) <= 0) return "prep";
  return n.info ? "info" : "open";
}

function matchOf(n: NoticeListItem, verdict: Verdict, hint?: string): Match {
  if (n.myStatus === "PLANNED") return "planned";
  if (n.extractionStatus === "PENDING") return "pending";
  if (n.kind === "INFO") return null;
  if (n.extractionStatus === "NEEDS_ORIGINAL" || n.extractionStatus === "FAILED")
    return "needsOriginal";
  if (verdict === "conditional") return { conditional: hint ?? "확인 필요" };
  return "eligible";
}

const hiddenReason = (label: string) =>
  label.endsWith("제외") ? `${label} 공지` : `${label} 대상`;

export function sortNotices(items: NoticeListItem[], profile: Profile) {
  const rows: NoticeRow[] = [];
  const hidden: HiddenNotice[] = [];
  const tidied: TidiedNotice[] = [];

  for (const n of items) {
    if (n.myStatus === "APPLIED" || n.myStatus === "DISMISSED") {
      tidied.push({
        id: n.id,
        title: n.title,
        dept: dept(n),
        posted: monthDay(n.postedAt),
        status: n.myStatus,
        at: n.myStatusUpdatedAt ? monthDay(n.myStatusUpdatedAt) : "",
      });
      continue;
    }
    const info = n.kind === "INFO";
    const planned = n.myStatus === "PLANNED";
    const { verdict, results } = info
      ? { verdict: "eligible" as const, results: [] }
      : judge(n.conditions, profile);
    if (!planned) {
      if (n.forStudents === false) {
        hidden.push({ id: n.id, title: n.title, by: "기타", reason: "학생 대상 공지가 아니에요" });
        continue;
      }
      if (n.topic === "DORM" && !profile.dormNotices) {
        hidden.push({ id: n.id, title: n.title, by: "기타", reason: "기숙사 공지 안 보기로 둔 공지예요" });
        continue;
      }
      if (verdict === "ineligible") {
        const unmet = results.find((r) => r.state === "unmet")!;
        hidden.push({ id: n.id, title: n.title, by: unmet.by, reason: hiddenReason(unmet.label) });
        continue;
      }
    }
    const check = results.find((r) => r.state === "check");
    rows.push({
      id: n.id,
      kind: kindOf({ ...n, info, planned }),
      title: n.title,
      dept: dept(n),
      deadline: n.deadlineAt ? dateTime(n.deadlineAt) : undefined,
      posted: monthDay(n.postedAt),
      due: n.deadlineAt ? due(n.deadlineAt) : undefined,
      match: matchOf(n, verdict, check && (CHECK_HINT[check.field] ?? check.label)),
      info,
      topic: n.topic ?? TOPIC_OF[n.category ?? ""] ?? "GENERAL",
      href: `/notices/${n.id}`,
    });
  }

  const rank = (r: NoticeRow) => ["deadline", "changed"].indexOf(r.kind) + 1 || 3;
  const deadlineOf = (id: number) => {
    const at = items.find((n) => n.id === id)?.deadlineAt;
    return at ? toTime(at) : Infinity;
  };
  rows.sort((a, b) => rank(a) - rank(b) || deadlineOf(a.id) - deadlineOf(b.id));

  return { rows, hidden, tidied };
}

export function toDetail(n: Notice, profile: Profile): NoticeDetail {
  const base = {
    id: n.id,
    title: n.title,
    dept: dept(n),
    posted: monthDay(n.postedAt),
    source: `${n.sourceName}${n.department ? ` ${n.department}` : ""} 공지`,
    url: n.sourceUrl,
    attachments: n.attachments ?? [],
  };

  if (n.extraction.status !== "DONE" || !n.card) {
    return {
      ...base,
      unreadable: true,
      kind: "open",
      postedDay: monthDay(n.postedAt, true),
      deadline: n.deadlineAt ? dateTime(n.deadlineAt) : undefined,
      reason: UNREADABLE[n.extraction.reason ?? n.extraction.status] ?? UNREADABLE.IMAGE_ONLY,
      similar: (n.pastRounds ?? []).slice(0, 3).map((r) => {
        const posted = r.posted ?? r.postedAt;
        return { title: r.title, date: posted ? monthDay(posted) : "" };
      }),
    };
  }

  const { card } = n;
  const info = card.kind === "INFO";
  const planned = n.myStatus === "PLANNED";
  const { verdict, results } = info
    ? { verdict: undefined, results: [] }
    : judge(card.conditions, profile);
  const changed = n.changes.length > 0;

  return {
    ...base,
    kind: kindOf({
      info,
      planned,
      deadlineAt: n.deadlineAt,
      changeSummary: n.changeSummary,
      isNew: Date.now() - toTime(n.postedAt) < 48 * 3600_000,
      prepStartAt: card.schedule.find((s) => s.type === "PREP_START")?.at,
    }),
    planned,
    info,
    simulated: n.isSimulated,
    verdict: card.forStudents === false ? "ineligible" : verdict,
    summary: card.summary,
    howToApply: card.howToApply || undefined,
    contact: card.contact || undefined,
    due: n.deadlineAt ? due(n.deadlineAt) : undefined,
    deadline: n.deadlineAt ? dateTime(n.deadlineAt) : undefined,
    deadlineAt: n.deadlineAt ?? undefined,
    revised: changed ? stamp(n.updatedAt) : undefined,
    changes: changed
      ? n.changes.map((c) => ({
          at: stamp(c.changedAt),
          summary: n.changeSummary ?? `${FIELD[c.field] ?? "내용"}이 바뀌었어요.`,
          field: FIELD[c.field] ?? c.field,
          before: asDate(c.before),
          after: asDate(c.after),
          note: "바뀐 항목만 골라 알려 드려요.",
          simulated: n.isSimulated,
        }))
      : undefined,
    conditions: results,
    schedule: [...card.schedule]
      .sort((a, b) => toTime(a.at) - toTime(b.at))
      .map((s) => ({
        date: monthDay(s.at),
        task: s.label,
        due: due(s.at),
        done: isPast(s.at),
      })),
    checklist: card.documents.length
      ? card.documents.map((d) => ({ label: d.note ? `${d.name} (${d.note})` : d.name }))
      : undefined,
  };
}

export function toReading(n: Notice, profile: Profile): Reading | null {
  const detail = toDetail(n, profile);
  if (detail.unreadable || !n.card) return null;
  const { card } = n;
  const quotes = [...new Set(card.conditions.map((c) => c.evidence).filter(Boolean))];
  const join = (items: string[]) => items.join(" · ");
  const loose = (field: string) => field === "FREE_TEXT" || field === "SELF_CHOICE";
  const labels = detail.conditions.map((c) => c.label);
  const pick = (wanted: boolean) =>
    labels.filter((_, i) => loose(card.conditions[i].field) === wanted);
  const basic = pick(false);
  const extra = pick(true);
  const fields: Reading["fields"] = [
    ["대상", detail.info ? "안내 공지" : basic.length ? join(basic) : "제한 없음"],
  ];
  if (extra.length) fields.push(["자격", join(extra)]);
  fields.push(
    ["마감", detail.deadline ?? "없음"],
    ["서류", card.documents.length ? join(card.documents.map((d) => d.name)) : "없음"]
  );
  if (card.howToApply) fields.push(["신청", card.howToApply]);
  if (card.contact) fields.push(["문의", card.contact]);

  return {
    dept: detail.dept,
    posted: detail.posted,
    title: n.title,
    lines: quotes.length ? quotes.map((q) => `[[${q}]]`) : [card.summary],
    evidence: quotes.length,
    fields,
    verdict: detail.planned ? "planned" : detail.info ? "info" : (detail.verdict ?? "eligible"),
    kind: detail.kind,
    href: `/notices/${n.id}`,
  };
}
