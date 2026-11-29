import { deleteDB, openDB, type DBSchema } from "idb";
import type { Notice } from "@/types/api";
import type { Profile } from "./profile";

interface Meta {
  profile: Profile;
  deviceId: string;
  restoreCode: string;
  briefingTime: string;
  notificationsSeenAt: string;
}

interface Schema extends DBSchema {
  notices: {
    key: number;
    value: Notice;
    indexes: { postedAt: string };
  };
  meta: {
    key: keyof Meta;
    value: Meta[keyof Meta];
  };
}

let db: ReturnType<typeof openDB<Schema>> | undefined;

// 아이폰은 홈 화면에 추가할 때 쿠키만 앱으로 넘겨줘서 기기·프로필을 쿠키에도 둔다
const CARRY = "gongji-carry";
const CARRIED: (keyof Meta)[] = ["profile", "deviceId", "restoreCode"];

function readCarry(): Partial<Meta> {
  const raw = document.cookie.match(/(?:^|; )gongji-carry=([^;]*)/)?.[1];
  try {
    return raw ? JSON.parse(decodeURIComponent(raw)) : {};
  } catch {
    return {};
  }
}

function writeCarry(data: Partial<Meta>) {
  const value = encodeURIComponent(JSON.stringify(data));
  document.cookie = `${CARRY}=${value}; path=/; max-age=31536000; samesite=lax; secure`;
}

const getDB = () =>
  (db ??= openDB<Schema>("gongji-yebo", 1, {
    upgrade(d) {
      const notices = d.createObjectStore("notices", { keyPath: "id" });
      notices.createIndex("postedAt", "postedAt");
      const meta = d.createObjectStore("meta");
      for (const [key, value] of Object.entries(readCarry())) meta.put(value, key as keyof Meta);
    },
    blocking() {
      db?.then((d) => d.close());
      db = undefined;
    },
  }));

export async function cacheNotices(items: Notice[]) {
  const tx = (await getDB()).transaction("notices", "readwrite");
  await Promise.all([...items.map((n) => tx.store.put(n)), tx.done]);
}

export const getCachedNotices = async () => (await getDB()).getAllFromIndex("notices", "postedAt");

export const getCachedNotice = async (id: number) => (await getDB()).get("notices", id);

export const getMeta = async <K extends keyof Meta>(key: K) =>
  (await getDB()).get("meta", key) as Promise<Meta[K] | undefined>;

export const setMeta = async <K extends keyof Meta>(key: K, value: Meta[K]) => {
  await (await getDB()).put("meta", value, key);
  if (CARRIED.includes(key)) writeCarry({ ...readCarry(), [key]: value });
};

export const deleteMeta = async (key: keyof Meta) => {
  await (await getDB()).delete("meta", key);
  const { [key]: _, ...rest } = readCarry();
  writeCarry(rest);
};

export async function clearLocalData() {
  (await db)?.close();
  db = undefined;
  await deleteDB("gongji-yebo");
  document.cookie = `${CARRY}=; path=/; max-age=0`;
}
