import type {
  AlertSettings,
  ApiErrorBody,
  Device,
  DeviceSettings,
  ForecastFollow,
  ForecastNotify,
  MatchFilter,
  MyStatus,
  Notice,
  NoticeListItem,
  Page,
  StatusEntry,
} from "@/types/api";
import { ApiError } from "./apiError";
import { DEPARTMENTS } from "./departments";

const KEY = "gongji:mock-server:v2";

interface MockDevice {
  restoreCode: string;
  createdAt: string;
  statuses: Record<number, MyStatus>;
  alertSettings: AlertSettings;
  matchFilter: MatchFilter | null;
  follows?: Record<number, ForecastNotify>;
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
const FOLLOWS: Record<number, ForecastNotify> = { 1: "IMMEDIATE", 2: "IMMEDIATE" };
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
          (!q.has("myStatus") || n.myStatus === q.get("myStatus")) &&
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

  if (method === "GET" && path === "/departments")
    return { items: DEPARTMENTS.map((name) => ({ name })) } as T;

  if (method === "GET" && path === "/forecasts") {
    const following: ForecastFollow[] = Object.entries(device.follows ?? FOLLOWS).map(
      ([seriesId, notify]) => ({ seriesId: Number(seriesId), notify })
    );
    return { following } as T;
  }

  const seriesId = Number(path.match(/^\/devices\/me\/forecast-follows\/(\d+)$/)?.[1]);
  if (seriesId && (method === "PUT" || method === "DELETE")) {
    const follows = { ...(device.follows ?? FOLLOWS) };
    if (method === "PUT") {
      const { notify } = body as { notify: ForecastNotify };
      if (notify !== "IMMEDIATE" && notify !== "DAILY")
        fail(400, "VALIDATION_FAILED", "입력한 내용을 다시 확인해 주세요.");
      follows[seriesId] = notify;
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
