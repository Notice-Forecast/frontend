"use client";

import { useEffect, useState } from "react";
import { getNotifications } from "@/lib/api";

export default function AlertVolume() {
  const [text, setText] = useState("");

  useEffect(() => {
    getNotifications()
      .then(({ sentLastWeek, newNoticesLastWeek }) => {
        if (sentLastWeek === undefined || newNoticesLastWeek === undefined) return;
        setText(`지난주 즉시 알림 ${sentLastWeek}건 · 새 공지 ${newNoticesLastWeek}건 중`);
      })
      .catch(() => {});
  }, []);

  return <p className="mt-1.5 min-h-6 text-callout text-ink-muted">{text}</p>;
}
