const KEY = "gongji:seen-revisions";

export type Seen = Record<number, number>;

export function getSeen(): Seen {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function markSeen(id: number, revision: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...getSeen(), [id]: revision }));
  } catch {}
}

export const unseenChange = (id: number, revision: number, seen: Seen) =>
  revision > (seen[id] ?? 1);
