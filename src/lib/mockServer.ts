import type {
  AlertSettings,
  ApiErrorBody,
  Device,
  DeviceSettings,
  FollowSource,
  ForecastDetail,
  MatchFilter,
  MyStatus,
  Notice,
  NoticeListItem,
  Page,
  StatusEntry,
} from "@/types/api";
import { ApiError } from "./apiError";

const KEY = "gongji:mock-server:v3";
const DEPTS = ["경영학과", "데이터사이언스학과", "컴퓨터정보공학부", "회계학과"];

interface MockDevice {
  restoreCode: string;
  createdAt: string;
  statuses: Record<number, MyStatus>;
  alertSettings: AlertSettings;
  matchFilter: MatchFilter | null;
  follows?: Record<number, FollowSource>;
  pushSubscribed?: boolean;
}

const ALL_ON: AlertSettings = {
  newNotice: true,
  prepStart: true,
  noticeChanged: true,
  deadline: true,
};
const ENROLLMENT = ["ENROLLED", "LEAVE", "RETURNING"];

function checkSettings({ alertSettings, matchFilter }: Partial<DeviceSettings>) {
  const fields: Record<string, string> = {};
  if (!alertSettings) fields.alertSettings = "필수 값입니다.";
  if (!matchFilter) fields.matchFilter = "필수 값입니다.";
  else {
    const { department, extraDepartments, grade, enrollmentStatus } = matchFilter;
    if (!department) fields["matchFilter.department"] = "필수 값입니다.";
    if (!Array.isArray(extraDepartments)) fields["matchFilter.extraDepartments"] = "필수 값입니다.";
    else if (extraDepartments.length > 3)
      fields["matchFilter.extraDepartments"] = "최대 3개까지 고를 수 있습니다.";
    if (!(grade >= 1 && grade <= 6)) fields["matchFilter.grade"] = "1~6 사이여야 합니다.";
    if (!ENROLLMENT.includes(enrollmentStatus))
      fields["matchFilter.enrollmentStatus"] = "올바르지 않은 값입니다.";
  }
  if (Object.keys(fields).length) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_FAILED",
      message: "입력한 내용을 다시 확인해 주세요.",
      fields,
    });
  }
}

const SEED: Record<number, MyStatus> = { 1024: "PLANNED", 1029: "DISMISSED" };
const FOLLOWS: Record<number, FollowSource> = { 1: "RECOMMENDED", 2: "MANUAL" };

const series = (
  seriesId: number,
  name: string,
  category: ForecastDetail["category"],
  [expectedFrom, expectedTo]: [string, string],
  past: [term: string, postedAt: string][],
  reason: string,
  prepare: string[] = []
): ForecastDetail => ({
  seriesId,
  name,
  category,
  expectedFrom,
  expectedTo,
  confidence: past.length >= 4 ? "HIGH" : "MEDIUM",
  reason,
  past: past.map(([term, postedAt], i) => ({ term, postedAt, noticeId: seriesId * 100 + i })),
  prepare,
  follow: null,
});

const SERIES = [
  series(1, "교내 장학 신청", "SCHOLARSHIP", ["2026-12-07", "2026-12-11"],
    [["2026-1", "2026-05-26"], ["2025-2", "2025-11-25"]],
    "두 번 모두 학기 종료 4주 전에 올라왔어요.", ["성적증명서 발급", "소득분위 확인"]),
  series(2, "가톨릭대 직무인턴 모집", "CAREER", ["2026-12-14", "2026-12-18"],
    [["2026-1", "2026-06-02"], ["2025-2", "2025-12-02"], ["2025-1", "2025-06-03"]],
    "최근 3개 학기 평균 학기 종료 2주 전에 올라왔어요.", ["자기소개서 초안"]),
  series(3, "국가장학금 1차 신청 안내", "SCHOLARSHIP", ["2026-12-03", "2026-12-09"],
    [["2026-1", "2026-05-28"], ["2025-2", "2025-11-27"], ["2025-1", "2025-05-29"], ["2024-2", "2024-11-28"]],
    "최근 4개 학기 모두 학기 종료 3주 전쯤 올라왔어요."),
  series(4, "동계 교내 근로장학생 모집", "SCHOLARSHIP", ["2026-12-21", "2026-12-26"],
    [["2025-2", "2025-12-22"], ["2024-2", "2024-12-20"]],
    "두 번 모두 종강 직후에 올라왔어요."),
];
const NOTICE_IDS = [1024, 1025, 1026, 1027, 1028, 1029];

const NOTICES: Record<number, Omit<Notice, "myStatus">> = {
  1024: {
    id: 1024,
    articleNo: 277795,
    title: "2026학년도 겨울 계절학기 수강신청 안내",
    department: "학사지원팀",
    sourceName: "가톨릭대학교",
    category: "ACADEMIC",
    deadlineAt: "2026-12-03T18:00:00+09:00",
    isSimulated: true,
    changeSummary: "신청 마감이 12/1에서 12/3으로 연장됐어요.",
    postedAt: "2026-11-10T09:00:00+09:00",
    sourceUrl: "https://www.catholic.ac.kr/ko/campuslife/notice.do?mode=view&articleNo=277795",
    attachments: [],
    revision: 2,
    updatedAt: "2026-11-15T21:04:00+09:00",
    extraction: { status: "DONE", reason: null, extractedAt: "2026-11-15T21:10:00+09:00" },
    card: {
      summary: "겨울 계절학기 수강신청은 12/3(목) 18시까지 트리니티에서 하면 됩니다.",
      forStudents: true,
      conditions: [
        {
          field: "ENROLLMENT_STATUS",
          op: "IN",
          values: ["ENROLLED"],
          evidence: "2026학년도 2학기 재학생",
          evidenceSource: "본문",
        },
        {
          field: "SEMESTER_COUNT",
          op: "GTE",
          values: ["4"],
          evidence: "직전 학기까지 4학기 이상 이수",
        },
      ],
      schedule: [
        { type: "PREP_START", label: "희망 과목 정하기", at: "2026-11-30", allDay: true },
        { type: "APPLY_END", label: "신청 마감", at: "2026-12-03T18:00:00+09:00", allDay: false },
      ],
      documents: [],
      howToApply: "트리니티 > 수강신청 메뉴",
    },
    changes: [
      {
        revision: 2,
        changedAt: "2026-11-15T21:04:00+09:00",
        field: "APPLY_END",
        before: "2026-12-01T18:00:00+09:00",
        after: "2026-12-03T18:00:00+09:00",
      },
    ],
  },
  1025: {
    id: 1025,
    articleNo: 277801,
    title: "2027학년도 동계방학 기숙사 입사 신청 안내",
    department: "생활관운영팀",
    sourceName: "가톨릭대학교",
    category: "DORM",
    deadlineAt: "2026-12-05T17:00:00+09:00",
    isSimulated: false,
    changeSummary: null,
    postedAt: "2026-11-16T09:00:00+09:00",
    sourceUrl: "https://www.catholic.ac.kr/ko/campuslife/notice.do?mode=view&articleNo=277801",
    attachments: [],
    revision: 1,
    updatedAt: "2026-11-16T09:00:00+09:00",
    extraction: { status: "DONE", reason: null, extractedAt: "2026-11-16T09:30:00+09:00" },
    card: {
      summary: "동계방학 기숙사 입사 신청은 12/5(토) 17시까지 생활관 포털에서 하면 됩니다.",
      forStudents: true,
      conditions: [
        {
          field: "ENROLLMENT_STATUS",
          op: "IN",
          values: ["ENROLLED"],
          evidence: "2026학년도 2학기 재학생",
          evidenceSource: "본문",
        },
        { field: "GPA", op: "GTE", values: ["2.0"], evidence: "직전 학기 평점 2.0 이상" },
        {
          field: "SELF_CHOICE",
          op: "MANUAL",
          values: [],
          evidence: "동계방학 중 거주를 희망하는 자",
        },
      ],
      schedule: [
        { type: "PREP_START", label: "신청서 작성 시작", at: "2026-12-01", allDay: true },
        { type: "DOCUMENT", label: "건강 확인 서류 발급", at: "2026-12-03", allDay: true },
        { type: "APPLY_END", label: "신청 마감", at: "2026-12-05T17:00:00+09:00", allDay: false },
      ],
      documents: [
        { name: "입사 신청서", type: "APPLICATION_FORM" },
        { name: "건강 확인 서류", type: "CERTIFICATE", note: "발급에 하루 이상 걸림" },
      ],
      howToApply: "생활관 포털 → 입사 신청",
    },
    changes: [],
  },
  1028: {
    id: 1028,
    articleNo: 277830,
    title: "2026 겨울 진로 캠프 참가자 모집",
    department: "학생지원팀",
    sourceName: "가톨릭대학교",
    category: "CAREER",
    deadlineAt: null,
    isSimulated: false,
    changeSummary: null,
    postedAt: "2026-11-19T10:00:00+09:00",
    sourceUrl: "https://www.catholic.ac.kr/ko/campuslife/notice.do?mode=view&articleNo=277830",
    attachments: [],
    revision: 1,
    updatedAt: "2026-11-19T10:00:00+09:00",
    extraction: {
      status: "NEEDS_ORIGINAL",
      reason: "IMAGE_ONLY",
      extractedAt: "2026-11-19T10:20:00+09:00",
    },
    card: null,
    changes: [],
  },
};

const load = (): Record<string, MockDevice> => JSON.parse(localStorage.getItem(KEY) ?? "{}");
const save = (devices: Record<string, MockDevice>) =>
  localStorage.setItem(KEY, JSON.stringify(devices));
const now = () => new Date(Date.now() + 9 * 3600_000).toISOString().replace(/\.\d+Z$/, "+09:00");
const fail = (status: number, code: string, message: string): never => {
  throw new ApiError({ status, code, message } satisfies ApiErrorBody);
};
const code = () =>
  Array.from(
    { length: 8 },
    () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]
  )
    .join("")
    .replace(/^(.{4})/, "$1-");

export async function mockRequest<T>(
  method: string,
  path: string,
  body?: unknown,
  deviceId?: string
): Promise<T> {
  await new Promise((r) => setTimeout(r, 200));
  const devices = load();

  if (method === "POST" && path === "/devices") {
    const id = crypto.randomUUID();
    devices[id] = {
      restoreCode: code(),
      createdAt: now(),
      statuses: { ...SEED },
      alertSettings: ALL_ON,
      matchFilter: null,
      follows: { ...FOLLOWS },
    };
    save(devices);
    return {
      deviceId: id,
      restoreCode: devices[id].restoreCode,
      createdAt: devices[id].createdAt,
    } as T;
  }

  if (deviceId && !devices[deviceId]) fail(404, "DEVICE_NOT_FOUND", "등록되지 않은 기기입니다.");

  const [route, qs = ""] = path.split("?");
  if (method === "GET" && route === "/notices") {
    const q = new URLSearchParams(qs);
    const statuses = (deviceId && devices[deviceId]?.statuses) || {};
    const items: NoticeListItem[] = Object.values(NOTICES)
      .map((n) => ({
        id: n.id,
        title: n.title,
        department: n.department,
        sourceName: n.sourceName,
        category: n.category,
        postedAt: n.postedAt,
        deadlineAt: n.deadlineAt,
        revision: n.revision,
        isNew: Date.now() - Date.parse(n.postedAt) < 48 * 3600_000,
        extractionStatus: n.extraction.status,
        extractionReason: n.extraction.reason,
        changeSummary: n.changeSummary,
        forStudents: n.card?.forStudents ?? null,
        conditions: (n.card?.conditions ?? []).map(({ field, op, values }) => ({
          field,
          op,
          values,
        })),
        myStatus: statuses[n.id] ?? null,
        myStatusUpdatedAt: statuses[n.id] ? n.updatedAt : null,
      }))
      .filter(
        (n) =>
          (!q.has("myStatus") || q.get("myStatus")!.split(",").includes(n.myStatus ?? "")) &&
          (q.get("includeDismissed") === "true" || n.myStatus !== "DISMISSED") &&
          (q.get("openOnly") === "false" || !n.deadlineAt || Date.parse(n.deadlineAt) >= Date.now())
      )
      .sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
    return { items, nextCursor: null } satisfies Page<NoticeListItem> as T;
  }

  const noticeId = Number(path.match(/^\/notices\/(\d+)$/)?.[1]);
  if (method === "GET" && noticeId) {
    const notice = NOTICES[noticeId] ?? fail(404, "NOTICE_NOT_FOUND", "공지를 찾을 수 없습니다.");
    return {
      ...notice,
      myStatus: (deviceId && devices[deviceId]?.statuses[noticeId]) || null,
    } as T;
  }

  if (!deviceId) return fail(401, "DEVICE_REQUIRED", "기기 정보가 필요합니다.");
  const device = devices[deviceId];

  const statusId = Number(path.match(/^\/devices\/me\/statuses\/(\d+)$/)?.[1]);
  if (method === "PUT" && statusId) {
    if (!NOTICE_IDS.includes(statusId)) fail(404, "NOTICE_NOT_FOUND", "공지를 찾을 수 없습니다.");
    const { status } = body as { status: MyStatus | null };
    if (status !== null && !["PLANNED", "APPLIED", "DISMISSED"].includes(status)) {
      fail(400, "INVALID_STATUS", "상태 값이 올바르지 않습니다.");
    }
    if (status) device.statuses[statusId] = status;
    else delete device.statuses[statusId];
    save(devices);
    return { noticeId: statusId, status, updatedAt: status && now() } satisfies StatusEntry as T;
  }

  const me = (): Device => ({
    deviceId,
    restoreCode: device.restoreCode,
    pushSubscribed: Boolean(device.pushSubscribed),
    alertSettings: device.alertSettings ?? ALL_ON,
    matchFilter: device.matchFilter ?? null,
  });

  if (method === "GET" && path === "/devices/me") return me() as T;

  if (method === "GET" && path === "/devices/me/notifications") {
    const ago = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();
    return {
      items: [
        { id: 5, type: "DEADLINE", title: "계절학기 수강신청 오늘 18:00 마감", body: "신청 예정으로 둔 공지예요.", noticeId: 1024, sentAt: ago(1) },
        { id: 4, type: "PREP_START", title: "오늘부터 준비하세요", body: "동계방학 기숙사 입사 신청 · 마감 12/4 17:00", noticeId: 1025, sentAt: ago(2) },
        { id: 3, type: "NEW_NOTICE", title: "동계방학 기숙사 입사 신청", body: "동계방학 기숙사 입사 신청은 12/4 17시까지입니다.", noticeId: 1025, sentAt: ago(26) },
        { id: 2, type: "NOTICE_CHANGED", title: "공지가 바뀌었어요", body: "신청 마감이 12/1 18:00에서 12/3 18:00로 바뀌었어요.", noticeId: 1028, sentAt: ago(72) },
        { id: 1, type: "SERIES_POSTED", title: "기다리던 공지가 올라왔어요", body: "교내 장학 신청", noticeId: 1024, sentAt: ago(100) },
      ],
      sentLastWeek: 5,
      newNoticesLastWeek: 41,
    } as T;
  }

  if (method === "GET" && path === "/departments")
    return { items: DEPTS.map((name) => ({ name })) } as T;

  if (method === "GET" && path.split("?")[0] === "/forecasts") {
    const q = new URLSearchParams(path.split("?")[1]).get("q") ?? "";
    const follows = device.follows ?? FOLLOWS;
    const summary = ({ past, reason: _r, prepare: _p, follow: _f, ...rest }: ForecastDetail) => ({
      ...rest,
      pastCount: past.length,
    });
    return {
      following: SERIES.filter((f) => follows[f.seriesId] && f.name.includes(q)).map((f) => ({
        ...summary(f),
        source: follows[f.seriesId],
        notify: "IMMEDIATE",
      })),
      recommended: SERIES.filter((f) => !follows[f.seriesId] && f.name.includes(q)).map(summary),
    } as T;
  }

  const detailId = Number(path.match(/^\/forecasts\/(\d+)$/)?.[1]);
  if (method === "GET" && detailId) {
    const found = SERIES.find((f) => f.seriesId === detailId);
    if (!found) fail(404, "SERIES_NOT_FOUND", "예보 계열을 찾을 수 없습니다.");
    const source = (device.follows ?? FOLLOWS)[detailId];
    return { ...found, follow: source ? { notify: "IMMEDIATE" } : null } as T;
  }

  const seriesId = Number(path.match(/^\/devices\/me\/forecast-follows\/(\d+)$/)?.[1]);
  if (seriesId && (method === "PUT" || method === "DELETE")) {
    const follows = { ...(device.follows ?? FOLLOWS) };
    if (method === "PUT") {
      const { notify, source } = body as { notify: string; source?: FollowSource };
      if (notify !== "IMMEDIATE")
        fail(400, "VALIDATION_FAILED", "입력한 내용을 다시 확인해 주세요.");
      follows[seriesId] = source ?? "MANUAL";
    } else delete follows[seriesId];
    device.follows = follows;
    save(devices);
    return undefined as T;
  }

  if (path === "/devices/me/push-subscription" && (method === "PUT" || method === "DELETE")) {
    device.pushSubscribed = method === "PUT";
    save(devices);
    return undefined as T;
  }

  if (method === "PUT" && path === "/devices/me/settings") {
    checkSettings(body as Partial<DeviceSettings>);
    Object.assign(device, body);
    save(devices);
    return me() as T;
  }

  if (method === "DELETE" && path === "/devices/me") {
    delete devices[deviceId];
    save(devices);
    return undefined as T;
  }

  return fail(404, "NOT_FOUND", `[mock] ${method} ${path}`);
}
