"use client";

import { useState } from "react";
import { secondaryButton } from "@/components/ui";
import { getAllNotices, getCachedDetail } from "@/lib/api";
import type { Notice } from "@/types/api";
import { downloadIcs, type CalendarItem } from "@/lib/calendar";
import { safeUrl } from "@/lib/safeUrl";

const LABEL = { PREP_START: "준비 시작", APPLY_END: "마감" } as const;

async function plannedItems(): Promise<{ events: CalendarItem[]; missing: number }> {
  const items = await getAllNotices({ myStatus: "PLANNED", openOnly: false });
  const notices: Notice[] = [];
  for (let i = 0; i < items.length; i += 4) {
    const results = await Promise.allSettled(items.slice(i, i + 4).map((n) => getCachedDetail(n.id, true)));
    for (const r of results) if (r.status === "fulfilled") notices.push(r.value);
  }
  const missing = items.length - notices.length;

  const events = notices.flatMap(({ id, title, sourceUrl, card }) =>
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
  return { events, missing };
}

export default function IcsButton() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const download = async () => {
    setBusy(true);
    setMessage({ text: "신청 예정 공지가 많으면 1분쯤 걸릴 수 있어요." });
    try {
      const { events, missing } = await plannedItems();
      if (events.length) {
        downloadIcs(events, "gongji-yebo.ics");
        setMessage({
          text: missing
            ? `일정 ${events.length}개를 내려받았어요. 공지 ${missing}개는 불러오지 못해 빠졌으니 잠시 뒤 다시 눌러 주세요.`
            : `일정 ${events.length}개를 내려받았어요. 파일을 열면 캘린더에 추가돼요.`,
          error: missing > 0,
        });
      } else if (missing) {
        throw new Error("load failed");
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
