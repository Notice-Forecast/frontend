"use client";

import { useSyncExternalStore } from "react";
import { DAY } from "@/lib/dates";

const KST = 9 * 3_600_000;
const format = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  weekday: "long",
});

const subscribe = (onChange: () => void) => {
  let timer: ReturnType<typeof setTimeout>;
  const arm = () => {
    timer = setTimeout(
      () => {
        onChange();
        arm();
      },
      DAY - ((Date.now() + KST) % DAY) + 1000
    );
  };
  arm();
  addEventListener("visibilitychange", onChange);
  return () => {
    clearTimeout(timer);
    removeEventListener("visibilitychange", onChange);
  };
};

export default function Today() {
  const today = useSyncExternalStore(
    subscribe,
    () => format.format(Date.now()),
    () => ""
  );

  return (
    <p className="mt-2.5 h-[22px] text-[16px] leading-[22px] font-bold tracking-[0.01em] text-ink/78 tabular-nums lg:h-6 lg:text-[17px] lg:leading-6">
      {today}
    </p>
  );
}
