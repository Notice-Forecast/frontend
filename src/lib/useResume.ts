import { useEffect, useRef } from "react";

export function useResume(onResume: () => void, after = 5 * 60_000) {
  const callback = useRef(onResume);

  useEffect(() => {
    callback.current = onResume;
  });

  useEffect(() => {
    let hiddenAt = 0;
    const handle = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > after) callback.current();
    };
    document.addEventListener("visibilitychange", handle);
    return () => document.removeEventListener("visibilitychange", handle);
  }, [after]);
}
