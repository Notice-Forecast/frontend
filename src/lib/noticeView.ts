import type { Notice, NoticeListItem, Topic } from "@/types/api";
import type {
  ChangeGroup,
  ChangeItem,
  HiddenNotice,
  Match,
  NoticeDetail,
  NoticeRow,
  PreviousRound,
  ReasonIcon,
  Reading,
  TidiedNotice,
} from "@/types/notice";
import { dateTime, due, isPast, monthDay, stamp, toTime, withinHours } from "./dates";
import { CHECK_HINT, judge, type Verdict } from "./judge";
import type { Kind } from "./kind";
import type { Profile } from "./profile";
import { type Seen, unseenChange } from "./seen";
import { eulReul } from "./josa";
import { splitMarks } from "./marks";
import { safeUrl } from "./safeUrl";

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

const UNREADABLE: Record<string, { title: string; body: string; icon: ReasonIcon }> = {
  IMAGE_ONLY: {
    icon: "image",
    title: "본문이 이미지라 내용을 읽지 못했어요",
    body: "학교 홈페이지의 본문 이미지는 자동으로 가져올 수 없어요. 대상과 마감은 원문에서 직접 확인해 주세요.",
  },
  ATTACHMENT_UNREADABLE: {
    icon: "attachment",
    title: "첨부파일을 읽지 못했어요",
    body: "첨부파일 형식이 열리지 않아 내용을 정리하지 못했어요. 대상과 마감은 원문에서 직접 확인해 주세요.",
  },
  ROSTER: {
    icon: "roster",
    title: "명단 발표 공지예요",
    body: "합격자나 선발자를 알리는 공지라 정리할 신청 내용이 없어요. 내 이름이 있는지는 원문에서 확인해 주세요.",
  },
  VALIDATION_FAILED: {
    icon: "mismatch",
    title: "AI가 정리한 내용이 원문과 달라 보여요",
    body: "날짜가 서로 맞지 않는 곳이 있어서 정리한 내용을 숨겼어요. 원문에서 직접 확인해 주세요.",
  },
  PENDING: {
    icon: "pending",
    title: "AI가 아직 공지를 정리하고 있어요",
    body: "방금 올라온 공지라 조금만 기다려 주세요. 그동안 원문을 먼저 볼 수 있어요.",
  },
  STALE: {
    icon: "info",
    title: "AI가 정리하지 못한 공지예요",
    body: "지난 공지라 정리 대상에 들어가지 않았어요. 대상과 마감은 원문에서 직접 확인해 주세요.",
  },
};

const stalePending = (n: Pick<Notice, "postedAt">, status: string) =>
  status === "PENDING" && Date.now() - toTime(n.postedAt) > 72 * 3600_000;

const VERDICT_TEXT: Record<Verdict, string> = {
  eligible: "해당",
  conditional: "조건부",
  ineligible: "해당 안 됨",
};

const listOf = (value: string | null) =>
  (value ?? "")
    .split(/\s*[,\n]\s*/)
    .map((v) => v.trim())
    .filter(Boolean);

const DOC: Record<string, string> = {
  RECOMMENDATION: "추천서",
  CERTIFICATE: "증명서",
  SELF_INTRODUCTION: "자기소개서",
  APPLICATION_FORM: "신청서",
  OTHER: "기타 서류",
};

const without = (list: string[], remove: string[]) => {
  const rest = [...remove];
  return list.filter((v) => {
    const i = rest.indexOf(v);
    if (i < 0) return true;
    rest.splice(i, 1);
    return false;
  });
};

function diffDocs(before: string | null, after: string | null) {
  const from = listOf(before).map((d) => DOC[d] ?? d);
  const to = listOf(after).map((d) => DOC[d] ?? d);
  return { added: without(to, from), removed: without(from, to) };
}

function changeItem(c: Pick<Notice["changes"][number], "field" | "before" | "after">): ChangeItem {
  const field = FIELD[c.field] ?? c.field;
  if (c.field === "CONDITIONS")
    return { field, text: "바뀐 조건은 아래 조건 충족 여부에서 확인할 수 있어요." };
  if (c.field === "DOCUMENTS") return { field, ...diffDocs(c.before, c.after) };
  return { field, before: asDate(c.before), after: asDate(c.after) };
}

const stepsOf = (text: string) =>
  text
    .split(/\s*(?:→|->|\n)\s*|(?<=[.!?])\s+/)
    .map((v) => v.trim())
    .filter(Boolean);

function groupChanges(n: Notice, verdict: string | undefined): ChangeGroup[] {
  const byRevision = new Map<number, Notice["changes"]>();
  for (const c of n.changes) byRevision.set(c.revision, [...(byRevision.get(c.revision) ?? []), c]);
  return [...byRevision.entries()]
    .sort(([a], [b]) => b - a)
    .map(([, list], i) => ({
      at: dateTime(list[0].changedAt),
      summary: i === 0 ? (n.changeSummary ?? undefined) : undefined,
      items: list.map(changeItem),
      regrade:
        verdict && list.some((c) => c.field === "CONDITIONS")
          ? `바뀐 자격으로 다시 판정했어요 · ${verdict}`
          : undefined,
    }));
}

function noteOf(n: Notice, planned: boolean) {
  const latest = Math.max(...n.changes.map((c) => c.revision));
  const docs = n.changes.find((c) => c.revision === latest && c.field === "DOCUMENTS");
  const added = docs ? diffDocs(docs.before, docs.after).added : [];
  if (added.length) return `준비물 목록에도 ${added.join(", ")}${eulReul(added.join(", "))} 넣어 두었어요.`;
  return planned ? "신청 예정이라 변경 알림을 보내드렸어요." : "바뀐 항목만 골라 알려 드려요.";
}

export const deptName = (n: Pick<Notice, "department" | "sourceName">) => n.department ?? n.sourceName;

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}/.test(v) && !Number.isNaN(toTime(v));

const asDate = (value: string | null) => {
  const items = listOf(value);
  if (!items.length) return value || "없음";
  return items.every(isDate) ? items.map(dateTime).join(", ") : (value as string);
};

interface KindInput {
  id: number;
  revision: number;
  info: boolean;
  deadlineAt: string | null;
  isNew: boolean;
  planned: boolean;
}

export function kindOf(n: KindInput, seen: Seen, now = Date.now()): Kind | null {
  if (!n.info && n.deadlineAt && withinHours(n.deadlineAt, 72, now)) return "deadline";
  if (n.planned && !n.info && unseenChange(n.id, n.revision, seen)) return "changed";
  if (n.isNew) return "new";
  return null;
}

const previousOf = (n: Notice): PreviousRound | undefined =>
  n.previousRound && {
    href: `/notices/${n.previousRound.noticeId}`,
    summary: n.previousRound.summary,
    differences: n.previousRound.differences.map(changeItem),
  };

function matchOf(n: NoticeListItem, verdict: Verdict, hint?: string): Match {
  if (n.myStatus === "PLANNED") return "planned";
  if (n.extractionStatus === "PENDING") return stalePending(n, "PENDING") ? "needsOriginal" : "pending";
  if (n.kind === "INFO") return null;
  if (n.extractionStatus === "NEEDS_ORIGINAL" || n.extractionStatus === "FAILED")
    return "needsOriginal";
  if (verdict === "conditional") return { conditional: hint ?? "확인 필요" };
  return "eligible";
}

const hiddenReason = (label: string) =>
  label.endsWith("제외") ? `${label} 공지` : `${label} 대상`;

export function sortNotices(items: NoticeListItem[], profile: Profile, seen: Seen = {}) {
  const rows: NoticeRow[] = [];
  const hidden: HiddenNotice[] = [];
  const tidied: TidiedNotice[] = [];

  for (const n of items) {
    if (n.myStatus === "APPLIED" || n.myStatus === "DISMISSED") {
      tidied.push({
        id: n.id,
        title: n.title,
        dept: deptName(n),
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
      kind: kindOf({ ...n, info, planned }, seen),
      title: n.title,
      dept: deptName(n),
      deadline: n.deadlineAt ? dateTime(n.deadlineAt) : undefined,
      posted: monthDay(n.postedAt),
      due: n.deadlineAt ? due(n.deadlineAt) : undefined,
      match: matchOf(n, verdict, check && (CHECK_HINT[check.field] ?? check.label)),
      info,
      topic: n.topic ?? TOPIC_OF[n.category ?? ""] ?? "GENERAL",
      href: `/notices/${n.id}`,
    });
  }

  const rank = (r: NoticeRow) => (r.kind === "deadline" ? 1 : r.kind === "changed" ? 2 : 3);
  const deadline = new Map(items.map((n) => [n.id, n.deadlineAt ? toTime(n.deadlineAt) : Infinity]));
  rows.sort((a, b) => rank(a) - rank(b) || deadline.get(a.id)! - deadline.get(b.id)!);

  return { rows, hidden, tidied };
}

export function toDetail(n: Notice, profile: Profile, seen: Seen = {}): NoticeDetail {
  const base = {
    id: n.id,
    myStatus: n.myStatus,
    title: n.title,
    dept: deptName(n),
    posted: monthDay(n.postedAt),
    source: `${n.sourceName}${n.department ? ` ${n.department}` : ""} 공지`,
    url: safeUrl(n.sourceUrl),
    attachments: (n.attachments ?? []).map((a) => ({ ...a, url: safeUrl(a.url) })),
    previous: previousOf(n),
  };

  if (n.extraction.status !== "DONE" || !n.card) {
    return {
      ...base,
      unreadable: true,
      kind: null,
      postedDay: monthDay(n.postedAt, true),
      deadline: n.deadlineAt ? dateTime(n.deadlineAt) : undefined,
      reason: stalePending(n, n.extraction.status)
        ? UNREADABLE.STALE
        : (UNREADABLE[n.extraction.reason ?? n.extraction.status] ?? UNREADABLE.IMAGE_ONLY),
      similar: (n.pastRounds ?? []).slice(0, 3).map((r) => ({
        title: r.title,
        date: monthDay(r.postedAt),
        href: `/notices/${r.noticeId}`,
      })),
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
    kind: kindOf(
      {
        id: n.id,
        revision: n.revision,
        info,
        planned,
        deadlineAt: n.deadlineAt,
        isNew: Date.now() - toTime(n.postedAt) < 48 * 3600_000,
      },
      seen
    ),
    planned,
    applied: n.myStatus === "APPLIED",
    info,
    simulated: n.isSimulated,
    verdict: card.forStudents === false ? "ineligible" : verdict,
    summary: card.summary,
    steps: card.howToApply ? stepsOf(card.howToApply) : undefined,
    contact: card.contact || undefined,
    due: n.deadlineAt ? due(n.deadlineAt) : undefined,
    deadline: n.deadlineAt ? dateTime(n.deadlineAt) : undefined,
    deadlineAt: n.deadlineAt ?? undefined,
    revised: changed ? stamp(n.updatedAt) : undefined,
    changes: changed ? groupChanges(n, verdict && VERDICT_TEXT[verdict]) : undefined,
    changesBase: changed
      ? n.changes.length > 1 && new Set(n.changes.map((c) => c.revision)).size > 1
        ? `${monthDay(n.postedAt)} 게시본 기준 · 최근 변경이 위에 와요`
        : `이전 변경 없음 · ${monthDay(n.postedAt)} 게시본 기준`
      : undefined,
    changesNote: noteOf(n, planned),
    conditions: results,
    schedule: [...card.schedule]
      .sort((a, b) => toTime(a.at) - toTime(b.at))
      .map((s) => ({
        date: monthDay(s.at),
        when: dateTime(s.at),
        task: s.label,
        due: due(s.at),
        done: isPast(s.at),
        deadline: s.type === "APPLY_END",
      })),
    checklist: card.documents.length
      ? card.documents.map((d) => ({ label: d.note ? `${d.name} (${d.note})` : d.name }))
      : undefined,
  };
}

type Find = (text: string) => string | undefined;
type Target = { key: string; find: Find };

const exact = (target: string): Find => (text) => (text.includes(target) ? target : undefined);
const tag = (key: string, text: string) => `[[${key}::${text}]]`;

function markIn(line: string, { key, find }: Target) {
  const parts = splitMarks(line);
  for (let i = 0; i < parts.length; i += 2) {
    const hit = find(parts[i]);
    if (!hit) continue;
    parts[i] = parts[i].replace(hit, () => tag(key, hit));
    return parts.map((part, j) => (j % 2 ? `[[${part}]]` : part)).join("");
  }
}

const DUE_WORD = /마감|기한|기간|까지|접수/;

function dueFind(at: string | null): Find | undefined {
  const [, m, d] = at?.match(/^\d{4}-(\d{2})-(\d{2})/) ?? [];
  if (!m) return;
  const date = new RegExp(
    `(?:\\d{4}\\s*[.년/-]\\s*)?0?${+m}\\s*[.월/-]\\s*0?${+d}(?!\\d)\\s*\\.?\\s*일?(?:\\s*\\([월화수목금토일]\\))?`
  );
  return (text) => (DUE_WORD.test(text) ? text.match(date)?.[0] : undefined);
}

function readingLines(
  body: string | null | undefined,
  quotes: { key: string; text: string }[],
  extras: Target[],
  summary: string
) {
  if (!body) return quotes.length ? quotes.map((q) => tag(q.key, q.text)) : [summary];
  const lines = body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const place = (target: Target) =>
    lines.some((line, i) => {
      const next = markIn(line, target);
      if (next) lines[i] = next;
      return !!next;
    });
  const left = quotes.filter((q) => !place({ key: q.key, find: exact(q.text) }));
  extras.forEach(place);
  return [...lines, ...left.map((q) => tag(q.key, q.text))];
}

export function toReading(n: Notice, profile: Profile): Reading | null {
  const detail = toDetail(n, profile);
  if (detail.unreadable || !n.card) return null;
  const { card } = n;
  const join = (items: string[]) => items.join(" · ");
  const loose = (field: string) => field === "FREE_TEXT" || field === "SELF_CHOICE";
  const quotes: { key: string; text: string }[] = [];
  for (const c of card.conditions)
    if (c.evidence && !quotes.some((q) => q.text === c.evidence))
      quotes.push({ key: loose(c.field) ? "자격" : "대상", text: c.evidence });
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

  const extras: Target[] = [];
  const seen = new Set<string>();
  const add = (key: string, value?: string | null) => {
    if (!value || value.length < 4 || seen.has(value)) return;
    seen.add(value);
    extras.push({ key, find: exact(value) });
  };
  add("신청", card.howToApply);
  add("문의", card.contact);
  card.documents.forEach((d) => add("서류", d.name));
  const due = dueFind(n.deadlineAt);
  if (due) extras.push({ key: "마감", find: due });
  const lines = readingLines(
    n.extraction.bodyPreview,
    quotes,
    extras,
    card.summary || "원문에서 근거 문장을 찾지 못했어요."
  );

  return {
    dept: detail.dept,
    posted: detail.posted,
    title: n.title,
    lines,
    evidence: lines.join("").split("[[").length - 1,
    fields,
    verdict: detail.planned ? "planned" : detail.info ? "info" : (detail.verdict ?? "eligible"),
    kind: detail.kind,
    href: `/notices/${n.id}`,
  };
}
