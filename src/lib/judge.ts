import type { Condition, EnrollmentStatus } from "@/types/api";
import { toMatchFilter, type Profile } from "./profile";

export type ConditionState = "met" | "unmet" | "check" | "choice";
export type Verdict = "eligible" | "conditional" | "ineligible";
export type HiddenBy = "학적" | "학년" | "학과" | "기타";

export interface ConditionResult {
  field: Condition["field"];
  label: string;
  state: ConditionState;
  by: HiddenBy;
  evidence?: string;
  where?: string;
}

type Rule = Omit<Condition, "evidence" | "evidenceSource"> &
  Partial<Pick<Condition, "evidence" | "evidenceSource">>;

const STATUS_LABEL: Record<string, string> = {
  ENROLLED: "재학생",
  LEAVE: "휴학생",
  RETURNING: "복학 예정자",
  GRADUATE_STUDENT: "대학원생",
  COMPLETED: "수료생",
};

const GPA_BANDS: Record<string, [number, number]> = {
  "4.0 이상": [4, 4.5],
  "3.5 이상": [3.5, 4],
  "3.0 이상": [3, 3.5],
  "2.5 이상": [2.5, 3],
  "2.0 이상": [2, 2.5],
  "2.0 미만": [0, 2],
};

const listLabel = (values: string[], suffix = "") => values.map((v) => v + suffix).join("·");

function compare(op: Rule["op"], value: number, target: number) {
  if (op === "GTE") return value >= target;
  if (op === "LTE") return value <= target;
  return null;
}

function inList(op: Rule["op"], matched: boolean) {
  if (op === "IN") return matched;
  if (op === "NOT_IN") return !matched;
  return null;
}

const state = (ok: boolean | null): ConditionState =>
  ok === null ? "check" : ok ? "met" : "unmet";

function label({ field, op, values, evidence }: Rule) {
  const [first] = values;
  const not = op === "NOT_IN" ? " 제외" : "";
  switch (field) {
    case "ENROLLMENT_STATUS":
      return listLabel(values.map((v) => STATUS_LABEL[v] ?? v)) + not;
    case "GRADE":
      if (op === "GTE") return `${first}학년 이상`;
      if (op === "LTE") return `${first}학년 이하`;
      return `${listLabel(values)}학년${not}`;
    case "DEPARTMENT":
      return listLabel(values) + not;
    case "GPA":
      return `평점 ${first} ${op === "LTE" ? "이하" : "이상"}`;
    case "SEMESTER_COUNT":
      return `${first}학기 ${op === "LTE" ? "이하" : "이상"} 이수`;
    case "DORM_RESIDENT":
      return first === "FALSE" ? "기숙사생 제외" : "기숙사생";
    case "INTERNATIONAL":
      return first === "FALSE" ? "외국인 유학생 제외" : "외국인 유학생";
    default:
      return evidence ?? (field === "SELF_CHOICE" ? "본인 선택" : "직접 확인");
  }
}

function evaluate(rule: Rule, profile: Profile): Pick<ConditionResult, "state" | "by"> {
  const { field, op, values } = rule;
  const filter = toMatchFilter(profile);

  switch (field) {
    case "ENROLLMENT_STATUS": {
      const status: EnrollmentStatus =
        filter.enrollmentStatus === "RETURNING" ? "LEAVE" : filter.enrollmentStatus;
      return { state: state(inList(op, values.includes(status))), by: "학적" };
    }
    case "GRADE": {
      const ok =
        compare(op, filter.grade, Number(values[0])) ??
        inList(op, values.map(Number).includes(filter.grade));
      return { state: state(ok), by: "학년" };
    }
    case "DEPARTMENT": {
      if (op === "NOT_IN") {
        if (values.includes(filter.department)) return { state: "unmet", by: "학과" };
        return {
          state: filter.extraDepartments.some((d) => values.includes(d)) ? "check" : "met",
          by: "학과",
        };
      }
      if (values.includes(filter.department)) return { state: "met", by: "학과" };
      return {
        state: filter.extraDepartments.some((d) => values.includes(d)) ? "check" : "unmet",
        by: "학과",
      };
    }
    case "GPA": {
      const band = profile.gpa ? GPA_BANDS[profile.gpa] : undefined;
      if (!band) return { state: "check", by: "기타" };
      const target = Number(values[0]);
      const [low, high] = band;
      if (op === "GTE")
        return { state: low >= target ? "met" : high <= target ? "unmet" : "check", by: "기타" };
      if (op === "LTE")
        return { state: high <= target ? "met" : low > target ? "unmet" : "check", by: "기타" };
      return { state: "check", by: "기타" };
    }
    case "DORM_RESIDENT":
    case "INTERNATIONAL": {
      const mine = field === "DORM_RESIDENT" ? profile.dorm : profile.intl;
      return { state: state(inList(op, values.includes(mine ? "TRUE" : "FALSE"))), by: "기타" };
    }
    case "SELF_CHOICE":
      return { state: "choice", by: "기타" };
    default:
      return { state: "check", by: "기타" };
  }
}

export function judge(rules: Rule[], profile: Profile) {
  const results: ConditionResult[] = rules.map((rule) => ({
    field: rule.field,
    label: label(rule),
    ...evaluate(rule, profile),
    evidence: rule.evidence,
    where: rule.evidenceSource && `출처: ${rule.evidenceSource}`,
  }));
  const verdict: Verdict = results.some((r) => r.state === "unmet")
    ? "ineligible"
    : results.some((r) => r.state === "check")
      ? "conditional"
      : "eligible";
  return { verdict, results };
}

export const CHECK_HINT: Partial<Record<Condition["field"], string>> = {
  GPA: "평점 확인",
  SEMESTER_COUNT: "이수 학기 확인",
  DEPARTMENT: "추가 전공 기준",
  FREE_TEXT: "직접 확인",
};
