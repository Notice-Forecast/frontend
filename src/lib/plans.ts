import { useEffect, useState } from "react";
import type { MyStatus } from "@/types/api";
import { getNotice, saveStatus } from "./api";

export function useMyStatus(noticeId: number) {
  const [status, setStatus] = useState<MyStatus | null>(null);
  const [error, setError] = useState<"load" | "save" | null>(null);

  useEffect(() => {
    getNotice(noticeId)
      .then((n) => setStatus(n.myStatus))
      .catch(() => setError("load"));
  }, [noticeId]);

  const change = async (next: MyStatus | null) => {
    const prev = status;
    setStatus(next);
    setError(null);
    try {
      await saveStatus(noticeId, next);
    } catch {
      setStatus(prev);
      setError("save");
    }
  };

  return { status, change, error };
}
