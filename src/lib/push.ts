import { API_BASE, deletePushSubscription, savePushSubscription } from "./api";
import { getMeta } from "./db";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export const SW_URL = `/sw.js?api=${encodeURIComponent(API_BASE)}`;

export type PushResult = "subscribed" | "granted" | "denied" | "unsupported";

const toBytes = (base64: string) =>
  Uint8Array.from(
    atob(
      base64
        .replace(/-/g, "+")
        .replace(/_/g, "/")
        .padEnd(Math.ceil(base64.length / 4) * 4, "=")
    ),
    (c) => c.charCodeAt(0)
  );

export const pushSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const ASKED = "gongji:notify-asked";

export const markNotifyAsked = () => {
  try {
    localStorage.setItem(ASKED, "1");
  } catch {}
};

export const shouldAskNotify = () => {
  try {
    return (
      matchMedia("(display-mode: standalone)").matches &&
      pushSupported() &&
      Notification.permission === "default" &&
      !localStorage.getItem(ASKED)
    );
  } catch {
    return false;
  }
};

export async function enablePush(): Promise<PushResult> {
  if (!pushSupported()) return "unsupported";
  if ((await Notification.requestPermission()) !== "granted") return "denied";
  if (!KEY) return "granted";

  await navigator.serviceWorker.register(SW_URL, { updateViaCache: "none" });
  const { pushManager } = await navigator.serviceWorker.ready;
  const sub =
    (await pushManager.getSubscription()) ??
    (await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(KEY) }));
  await save(sub);
  return "subscribed";
}

const save = (sub: PushSubscription) => {
  const { endpoint, keys } = sub.toJSON();
  return savePushSubscription({
    endpoint: endpoint!,
    keys: { p256dh: keys!.p256dh, auth: keys!.auth },
  });
};

// 아이폰은 구독이 조용히 바뀌는 일이 있어서, 알림이 허용된 상태면 열 때마다 현재 구독을 다시 보낸다
export async function syncPush() {
  if (!KEY || !pushSupported() || Notification.permission !== "granted") return;
  if (!(await getMeta("deviceId"))) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (sub) await save(sub);
}

export async function disablePush() {
  await deletePushSubscription();
  const reg = await navigator.serviceWorker?.getRegistration();
  await (await reg?.pushManager.getSubscription())?.unsubscribe();
}
