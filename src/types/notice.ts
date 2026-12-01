import type { ConditionResult, HiddenBy, Verdict } from "@/lib/judge";
import type { Kind } from "@/lib/kind";
import type { MyStatus, Topic } from "./api";

export type Match = "planned" | "eligible" | "needsOriginal" | "pending" | { conditional: string } | null;

export interface NoticeRow {
  id: number;
  kind: Kind | null;
  title: string;
  dept: string;
  deadline?: string;
  posted?: string;
  due?: string;
  match: Match;
  info: boolean;
  topic: Topic;
  href: string;
}

export interface HiddenNotice {
  id: number;
  title: string;
  by: HiddenBy;
  reason: string;
}

export interface TidiedNotice {
  id: number;
  title: string;
  dept: string;
  posted: string;
  status: "APPLIED" | "DISMISSED";
  at: string;
}

export type ReasonIcon = "image" | "attachment" | "roster" | "mismatch" | "pending" | "info";

export interface ChangeItem {
  field: string;
  before?: string;
  after?: string;
  added?: string[];
  removed?: string[];
  text?: string;
}

export interface ChangeGroup {
  at: string;
  summary?: string;
  items: ChangeItem[];
  regrade?: string;
}

export interface PreviousRound {
  href: string;
  summary: string;
  differences: { field: string; before: string; after: string }[];
}

interface DetailBase {
  id: number;
  myStatus: MyStatus | null;
  kind: Kind | null;
  previous?: PreviousRound;
  title: string;
  dept: string;
  posted: string;
  source: string;
  url: string;
  attachments?: { name: string; url: string }[];
}

export interface ReadableDetail extends DetailBase {
  unreadable?: false;
  planned?: boolean;
  applied?: boolean;
  info?: boolean;
  simulated?: boolean;
  verdict?: Verdict;
  summary?: string;
  steps?: string[];
  contact?: string;
  due?: string;
  deadline?: string;
  deadlineAt?: string;
  revised?: string;
  changes?: ChangeGroup[];
  changesBase?: string;
  changesNote?: string;
  conditions: Pick<ConditionResult, "label" | "state" | "evidence" | "where">[];
  schedule: {
    date: string;
    when: string;
    task: string;
    due: string;
    done?: boolean;
    deadline?: boolean;
  }[];
  checklist?: { label: string; done?: boolean }[];
}

export interface UnreadableDetail extends DetailBase {
  unreadable: true;
  postedDay: string;
  deadline?: string;
  reason: { title: string; body: string; icon: ReasonIcon };
  similar: { title: string; date: string; href: string }[];
}

export type NoticeDetail = ReadableDetail | UnreadableDetail;

export interface Reading {
  dept: string;
  posted: string;
  title: string;
  lines: string[];
  evidence: number;
  fields: [label: string, value: string][];
  verdict: Verdict | "planned" | "info";
  kind: Kind | null;
  href: string;
}
