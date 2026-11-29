import type { ConditionResult, HiddenBy, Verdict } from "@/lib/judge";
import type { Kind } from "@/lib/kind";
import type { Topic } from "./api";

export type Match = "planned" | "eligible" | "needsOriginal" | "pending" | { conditional: string } | null;

export interface NoticeRow {
  id: number;
  kind: Kind;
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

interface DetailBase {
  id: number;
  kind: Kind;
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
  info?: boolean;
  simulated?: boolean;
  verdict?: Verdict;
  summary?: string;
  howToApply?: string;
  contact?: string;
  due?: string;
  deadline?: string;
  deadlineAt?: string;
  revised?: string;
  changes?: {
    at: string;
    summary: string;
    field: string;
    before: string;
    after: string;
    note: string;
    simulated?: boolean;
  }[];
  changesBase?: string;
  conditions: Pick<ConditionResult, "label" | "state" | "evidence" | "where">[];
  schedule: { date: string; task: string; due: string; done?: boolean }[];
  checklist?: { label: string; done?: boolean }[];
}

export interface UnreadableDetail extends DetailBase {
  unreadable: true;
  postedDay: string;
  deadline?: string;
  reason?: { title: string; body: string };
  similar: { title: string; date: string }[];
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
  kind: Kind;
  href: string;
}
