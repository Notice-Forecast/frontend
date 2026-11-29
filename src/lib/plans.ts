import { useState } from "react";
import type { MyStatus } from "@/types/api";
import { saveStatus } from "./api";

export function useMyStatus(
  noticeId: number,
  initial: MyStatus | null,
  onSaved?: (status: MyStatus | null) => void
) {
  const [status, setStatus] = useState(initial);
  const [error, setError] = useState(false);

  const change = async (next: MyStatus | null) => {
    const prev = status;
    setStatus(next);
    setError(false);
    try {
      await saveStatus(noticeId, next);
      onSaved?.(next);
    } catch {
      setStatus(prev);
      setError(true);
    }
  };

  return { status, change, error };
}
