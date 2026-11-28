import { useEffect, useState } from "react";
import type { ForecastNotify } from "@/types/api";
import { followForecast, getFollows, unfollowForecast } from "./api";

export type Follows = Record<number, ForecastNotify | null>;

export function useFollows(initial: Follows) {
  const [follows, setFollows] = useState(initial);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getFollows()
      .then((list) =>
        setFollows((f) => ({
          ...Object.fromEntries(Object.keys(f).map((id) => [id, null])),
          ...Object.fromEntries(list.map(({ seriesId, notify }) => [seriesId, notify])),
        }))
      )
      .catch(() => setFailed(true));
  }, []);

  const change = async (id: number, notify: ForecastNotify | null) => {
    const prev = follows;
    setFollows({ ...follows, [id]: notify });
    setFailed(false);
    try {
      await (notify ? followForecast(id, notify) : unfollowForecast(id));
    } catch {
      setFollows(prev);
      setFailed(true);
    }
  };

  return { follows, change, failed };
}
