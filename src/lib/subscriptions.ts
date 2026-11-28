import { useState } from "react";
import type { FollowSource } from "@/types/api";
import { followForecast, unfollowForecast } from "./api";

export type Follows = Record<number, FollowSource | null>;

export function useFollows(initial: Follows) {
  const [follows, setFollows] = useState(initial);
  const [failed, setFailed] = useState(false);

  const change = async (id: number, source: FollowSource | null) => {
    const prev = follows;
    setFollows({ ...follows, [id]: source });
    setFailed(false);
    try {
      await (source ? followForecast(id, "IMMEDIATE", source) : unfollowForecast(id));
    } catch {
      setFollows(prev);
      setFailed(true);
    }
  };

  return { follows, change, failed };
}
