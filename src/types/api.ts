export type Category =
  "ACADEMIC" | "SCHOLARSHIP" | "CAREER" | "EVENT" | "DORM" | "GENERAL" | "DEPARTMENT";
export type NoticeKind = "APPLY" | "INFO";
export type Topic = "ACADEMIC" | "SCHOLARSHIP" | "DORM" | "EVENT" | "CAREER" | "GENERAL";
export type ConditionField =
  | "GRADE"
  | "DEPARTMENT"
  | "ENROLLMENT_STATUS"
  | "GPA"
  | "SEMESTER_COUNT"
  | "DORM_RESIDENT"
  | "INTERNATIONAL"
  | "FREE_TEXT"
  | "SELF_CHOICE";
export type ConditionOp = "IN" | "NOT_IN" | "GTE" | "LTE" | "MANUAL";
export type ScheduleType = "PREP_START" | "APPLY_START" | "APPLY_END" | "DOCUMENT" | "EVENT";
export type ExtractionStatus = "DONE" | "NEEDS_ORIGINAL" | "PENDING" | "FAILED";
export type ExtractionReason =
  "IMAGE_ONLY" | "ATTACHMENT_UNREADABLE" | "ROSTER" | "VALIDATION_FAILED";
export type DocumentType =
  "RECOMMENDATION" | "CERTIFICATE" | "SELF_INTRODUCTION" | "APPLICATION_FORM" | "OTHER";
export type MyStatus = "PLANNED" | "APPLIED" | "DISMISSED";
export type EnrollmentStatus = "ENROLLED" | "LEAVE" | "RETURNING";

export interface Condition {
  field: ConditionField;
  op: ConditionOp;
  values: string[];
  evidence?: string;
  evidenceSource?: string;
}

export interface ScheduleItem {
  type: ScheduleType;
  label: string;
  at: string;
  allDay: boolean;
  source?: string;
}

export interface Card {
  summary: string;
  forStudents: boolean;
  conditions: Condition[];
  schedule: ScheduleItem[];
  documents: { name: string; type?: DocumentType; note?: string }[];
  howToApply: string;
  contact?: string | null;
  kind?: NoticeKind | null;
}

export interface Change {
  revision: number;
  changedAt: string;
  field: string;
  before: string | null;
  after: string | null;
}

export interface Notice {
  id: number;
  articleNo: number;
  title: string;
  department: string | null;
  sourceName: string;
  category: Category | null;
  postedAt: string;
  sourceUrl: string;
  deadlineAt: string | null;
  attachments: { name: string; url: string }[];
  revision: number;
  updatedAt: string;
  isSimulated: boolean;
  extraction: {
    status: ExtractionStatus;
    reason: ExtractionReason | null;
    extractedAt: string | null;
    bodyPreview?: string | null;
  };
  card: Card | null;
  topic?: Topic | null;
  pastRounds?: { noticeId: number; title: string; postedAt: string }[];
  previousRound?: {
    noticeId: number;
    postedAt: string;
    summary: string;
    differences: { field: string; before: string | null; after: string | null }[];
  };
  changeSummary: string | null;
  changes: Change[];
  myStatus: MyStatus | null;
}

export interface NoticeListItem {
  id: number;
  title: string;
  department: string | null;
  sourceName: string;
  category: Category | null;
  topic?: Topic | null;
  postedAt: string;
  deadlineAt: string | null;
  kind?: NoticeKind | null;
  prepStartAt?: string | null;
  revision: number;
  isNew: boolean;
  extractionStatus: ExtractionStatus;
  extractionReason: ExtractionReason | null;
  changeSummary: string | null;
  forStudents: boolean | null;
  conditions: Omit<Condition, "evidence" | "evidenceSource">[];
  myStatus: MyStatus | null;
  myStatusUpdatedAt: string | null;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface AlertSettings {
  newNotice: boolean;
  prepStart: boolean;
  noticeChanged: boolean;
  deadline: boolean;
  infoNotice?: boolean;
  seriesPosted?: boolean;
}

export interface MatchFilter {
  department: string;
  extraDepartments: string[];
  grade: number;
  enrollmentStatus: EnrollmentStatus;
}

export interface DeviceSettings {
  alertSettings: AlertSettings;
  matchFilter: MatchFilter;
}

export interface Device {
  deviceId: string;
  restoreCode: string;
  pushSubscribed: boolean;
  alertSettings: AlertSettings;
  matchFilter: MatchFilter | null;
}

export type ForecastNotify = "IMMEDIATE" | "DAILY";

export type Confidence = "LOW" | "MEDIUM" | "HIGH";
export type FollowSource = "RECOMMENDED" | "MANUAL";

export interface ForecastSummary {
  seriesId: number;
  name: string;
  category: Category | null;
  expectedFrom: string | null;
  expectedTo: string | null;
  confidence: Confidence;
  pastCount: number;
}

export interface ForecastFollow extends ForecastSummary {
  source: FollowSource;
  notify: ForecastNotify;
}

export interface ForecastList {
  following: ForecastFollow[];
  recommended: ForecastSummary[];
  all?: ForecastSummary[];
}

export interface ForecastDetail extends Omit<ForecastSummary, "pastCount"> {
  reason: string;
  past: { term: string; postedAt: string; noticeId: number }[];
  prepare: string[];
  follow: { notify: ForecastNotify; source?: FollowSource } | null;
  semesterEnd?: string;
  department?: string | null;
}

export type NotificationType =
  | "DEADLINE"
  | "PREP_START"
  | "NEW_NOTICE"
  | "NOTICE_CHANGED"
  | "SERIES_POSTED";

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string | null;
  body: string | null;
  noticeId: number | null;
  sentAt: string;
}

export interface Backtest {
  hit: number;
  total: number;
  meanErrorDays: number | null;
  computedAt: string | null;
  items: {
    seriesId: number;
    name: string;
    predictedFrom: string;
    predictedTo: string;
    actual: string | null;
    result: "HIT" | "LATE" | "EARLY" | "MISSING";
    offsetDays?: number;
  }[];
}

export interface NotificationList {
  items: NotificationItem[];
  sentLastWeek?: number;
  newNoticesLastWeek?: number;
}

export interface PushSubscriptionRequest {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface StatusEntry {
  noticeId: number;
  status: MyStatus | null;
  updatedAt: string | null;
}

export type ReportReason = "WRONG_CONDITION" | "WRONG_DATE" | "WRONG_VERDICT" | "OTHER";

export interface ApiErrorBody {
  status: number;
  code: string;
  message: string;
  fields?: Record<string, string>;
}
