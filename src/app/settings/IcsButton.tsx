"use client";

import { useState } from "react";
import { secondaryButton } from "@/components/ui";
import { getAllNotices, getNotice } from "@/lib/api";
import { downloadIcs, type CalendarItem } from "@/lib/calendar";
import { safeUrl } from "@/lib/safeUrl";

const LABEL = { PREP_START: "준비 시작", APPLY_END: "마감" } as const;

async function plannedItems(): Promise<CalendarItem[]> {
  const items = await getAllNotices({ myStatus: "PLANNED", openOnly: false });
  const results = await Promise.allSettled(items.map((n) => getNotice(n.id)));
  const notices = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));

  return notices.flatMap(({ id, title, sourceUrl, card }) =>
    (card?.schedule ?? [])
      .filter((s): s is typeof s & { type: keyof typeof LABEL } => s.type in LABEL)
      .map((s) => ({
        uid: `${id}-${s.type}`,
        title: `[${LABEL[s.type]}] ${title}`,
        at: s.at,
        allDay: s.allDay,
        url: safeUrl(sourceUrl),
      }))
  );
}

export default function IcsButton() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const download = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const items = await plannedItems();
      if (items.length) {
        downloadIcs(items, "gongji-yebo.ics");
        setMessage({
          text: `일정 ${items.length}개를 내려받았어요. 파일을 열면 캘린더에 추가돼요.`,
        });
      } else {
        setMessage({ text: "신청 예정으로 둔 공지가 없어요. 공지에서 '신청 예정'을 눌러 주세요." });
      }
    } catch {
      setMessage({ text: "일정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", error: true });
    }
    setBusy(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={download}
        disabled={busy}
        className={`${secondaryButton} mt-1 w-full disabled:opacity-60`}
      >
        {busy ? "일정을 모으는 중…" : "마감·준비 시작일 .ics 내려받기"}
      </button>
      {message && (
        <p
          role="status"
          className={`mt-2 text-footnote ${message.error ? "text-warning-text" : "text-ink-muted"}`}
        >
          {message.text}
        </p>
      )}
    </>
  );
}
