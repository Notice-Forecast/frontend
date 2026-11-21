import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { DeviceMeta, NoticeStatus, NoticeSummary, UserProfile } from "@/types";

interface NoticeForecastDB extends DBSchema {
  notices: {
    key: string;
    value: NoticeSummary;
  };
  statuses: {
    key: string;
    value: {
      noticeId: string;
      status: NoticeStatus;
      syncedAt: string;
    };
  };
  meta: {
    key: "profile" | "device";
    value: UserProfile | DeviceMeta;
  };
}

const DB_NAME = "notice-forecast-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<NoticeForecastDB>> | null = null;

function getDb(): Promise<IDBPDatabase<NoticeForecastDB>> {
  if (!dbPromise) {
    dbPromise = openDB<NoticeForecastDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("notices")) {
          db.createObjectStore("notices", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("statuses")) {
          db.createObjectStore("statuses", { keyPath: "noticeId" });
        }
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta");
        }
      },
    });
  }
  return dbPromise;
}

/**
 * 기기 ID 조회 (없으면 새로 생성해 IndexedDB에 저장)
 */
export async function getOrCreateDeviceId(): Promise<string> {
  const db = await getDb();
  const existing = (await db.get("meta", "device")) as DeviceMeta | undefined;
  if (existing?.deviceId) {
    return existing.deviceId;
  }

  const deviceId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  await db.put("meta", { deviceId }, "device");
  return deviceId;
}

export async function saveDeviceMeta(meta: DeviceMeta): Promise<void> {
  const db = await getDb();
  await db.put("meta", meta, "device");
}

export async function getDeviceMeta(): Promise<DeviceMeta | undefined> {
  const db = await getDb();
  return (await db.get("meta", "device")) as DeviceMeta | undefined;
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await getDb();
  await db.put("meta", profile, "profile");
}

export async function getProfile(): Promise<UserProfile | undefined> {
  const db = await getDb();
  return (await db.get("meta", "profile")) as UserProfile | undefined;
}

export async function cacheNotices(notices: NoticeSummary[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction("notices", "readwrite");
  await Promise.all([...notices.map((notice) => tx.store.put(notice)), tx.done]);
}

export async function getCachedNotices(): Promise<NoticeSummary[]> {
  const db = await getDb();
  return db.getAll("notices");
}

/**
 * 공지 상태 로컬 사본 저장 (서버가 기준이며, 로컬에는 사본만 유지)
 */
export async function saveNoticeStatusReplica(
  noticeId: string,
  status: NoticeStatus
): Promise<void> {
  const db = await getDb();
  await db.put("statuses", {
    noticeId,
    status,
    syncedAt: new Date().toISOString(),
  });
}

export async function getNoticeStatusReplica(
  noticeId: string
): Promise<NoticeStatus | undefined> {
  const db = await getDb();
  const record = await db.get("statuses", noticeId);
  return record?.status;
}
