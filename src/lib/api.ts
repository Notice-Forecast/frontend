import type {
  Backtest,
  Device,
  DeviceSettings,
  MyStatus,
  Notice,
  NoticeListItem,
  FollowSource,
  ForecastDetail,
  ForecastList,
  ForecastNotify,
  NotificationList,
  Page,
  PushSubscriptionRequest,
  ReportReason,
  StatusEntry,
} from "@/types/api";
import { ApiError } from "./apiError";
import { deleteMeta, getMeta, setMeta } from "./db";
import { mockRequest } from "./mockServer";
import { getProfile, toMatchFilter } from "./profile";

const BASE = `${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/v1`;
const MOCK = process.env.NEXT_PUBLIC_API_MOCK === "true" || !process.env.NEXT_PUBLIC_API_URL;
export const API_BASE = MOCK ? "" : BASE;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call<T>(
  method: string,
  path: string,
  body?: unknown,
  deviceId?: string
): Promise<T> {
  if (MOCK) return mockRequest<T>(method, path, body, deviceId);

  const send = () =>
    fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(deviceId && { "X-Device-Id": deviceId }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  let res = await send();
  for (let retry = 1; res.status === 429 && retry <= 3; retry++) {
    const wait = Number(res.headers.get("Retry-After")) * 1000 || retry * 1000;
    await sleep(wait);
    res = await send();
  }
  if (!res.ok) {
    const error = await res.json().catch(() => null);
    if (error?.code === "RATE_LIMITED")
      throw new ApiError({
        ...error,
        message: "사용하는 사람이 많아요. 잠시 뒤 다시 시도해 주세요.",
      });
    throw new ApiError(
      error ?? {
        status: res.status,
        code: "INTERNAL_ERROR",
        message: "잠시 후 다시 시도해 주세요.",
      }
    );
  }
  const text = await res.text();
  return text ? JSON.parse(text) : (undefined as T);
}

async function register() {
  const { deviceId, restoreCode } = await call<{ deviceId: string; restoreCode: string }>(
    "POST",
    "/devices"
  );
  await setMeta("deviceId", deviceId);
  await setMeta("restoreCode", restoreCode);
  return deviceId;
}

async function restore(deviceId: string) {
  const profile = await getProfile();
  if (profile) {
    const { alertSettings } = await call<Device>("GET", "/devices/me", undefined, deviceId);
    await call("PUT", "/devices/me/settings", { alertSettings, matchFilter: toMatchFilter(profile) }, deviceId);
  }
  const reg = await navigator.serviceWorker?.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (sub) await call("PUT", "/devices/me/push-subscription", sub.toJSON(), deviceId);
}

let registering: Promise<string> | undefined;

const registerOnce = (lost = false) =>
  (registering ??= register()
    .then(async (id) => {
      if (lost) await restore(id).catch(() => {});
      return id;
    })
    .finally(() => (registering = undefined)));

async function withDevice<T>(method: string, path: string, body?: unknown): Promise<T> {
  const deviceId = (await getMeta("deviceId")) ?? (await registerOnce());
  try {
    return await call<T>(method, path, body, deviceId);
  } catch (e) {
    if (!(e instanceof ApiError) || e.code !== "DEVICE_NOT_FOUND") throw e;
    await deleteMeta("deviceId");
    return call<T>(method, path, body, await registerOnce(true));
  }
}

export const getNotice = (id: number) => withDevice<Notice>("GET", `/notices/${id}`);

export const saveStatus = (noticeId: number, status: MyStatus | null) =>
  withDevice<StatusEntry>("PUT", `/devices/me/statuses/${noticeId}`, { status });

export const deleteDevice = () => withDevice<void>("DELETE", "/devices/me");

type Query = Record<string, string | number | boolean>;

export const getNotices = (query: Query = {}) => {
  const qs = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString();
  return withDevice<Page<NoticeListItem>>("GET", `/notices${qs && `?${qs}`}`);
};

export async function getAllNotices(query: Query = {}) {
  const items = new Map<number, NoticeListItem>();
  let cursor: string | null = null;
  for (let page = 0; page < 10; page++) {
    const res: Page<NoticeListItem> = await getNotices({
      size: 50,
      ...query,
      ...(cursor && { cursor }),
    });
    for (const n of res.items) items.set(n.id, n);
    cursor = res.nextCursor;
    if (!cursor) break;
  }
  return [...items.values()];
}

export const reportNotice = (id: number, reason: ReportReason, comment: string | null) =>
  withDevice<void>("POST", `/notices/${id}/reports`, { reason, comment });

export const saveSettings = (settings: DeviceSettings) =>
  withDevice<Device>("PUT", "/devices/me/settings", settings);

export const getDevice = () => withDevice<Device>("GET", "/devices/me");

export const getNotifications = () =>
  withDevice<NotificationList>("GET", "/devices/me/notifications");

export const getBacktest = () => call<Backtest>("GET", "/backtest");

export const getDepartments = async () =>
  (await call<{ items: { name: string }[] }>("GET", "/departments")).items.map((d) => d.name);

export const getForecasts = (q?: string) =>
  withDevice<ForecastList>("GET", `/forecasts${q ? `?q=${encodeURIComponent(q)}` : ""}`);

export const getForecast = (seriesId: number) =>
  withDevice<ForecastDetail>("GET", `/forecasts/${seriesId}`);

export const followForecast = (seriesId: number, notify: ForecastNotify, source: FollowSource) =>
  withDevice<void>("PUT", `/devices/me/forecast-follows/${seriesId}`, { notify, source });

export const unfollowForecast = (seriesId: number) =>
  withDevice<void>("DELETE", `/devices/me/forecast-follows/${seriesId}`);

export const savePushSubscription = (subscription: PushSubscriptionRequest) =>
  withDevice<void>("PUT", "/devices/me/push-subscription", subscription);

export const deletePushSubscription = () =>
  withDevice<void>("DELETE", "/devices/me/push-subscription");
