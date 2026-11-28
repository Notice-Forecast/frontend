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

const getDB = () =>
  (db ??= openDB<Schema>("gongji-yebo", 1, {
    upgrade(d) {
      const notices = d.createObjectStore("notices", { keyPath: "id" });
      notices.createIndex("postedAt", "postedAt");
      d.createObjectStore("meta");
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
};

export const deleteMeta = async (key: keyof Meta) => (await getDB()).delete("meta", key);

export async function clearLocalData() {
  (await db)?.close();
  db = undefined;
  await deleteDB("gongji-yebo");
}
