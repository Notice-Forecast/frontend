"use client";

import { useEffect, useState } from "react";
import { EmptyState, RetryButton } from "@/components/states";
import { dateTime } from "@/lib/dates";
import { getCachedNotices } from "@/lib/db";
import { deptName } from "@/lib/noticeView";
import type { Notice } from "@/types/api";

export default function OfflineView() {
  const [planned, setPlanned] = useState<Notice[]>([]);

  useEffect(() => {
    getCachedNotices()
      .then((all) => setPlanned(all.filter((n) => n.myStatus === "PLANNED").reverse()))
      .catch(() => {});
  }, []);

  return (
    <main role="alert" className="mx-auto flex min-h-dvh max-w-content flex-col justify-center pb-10">
      <EmptyState
        art="offline"
        title="인터넷에 연결되어 있지 않아요"
        action={<RetryButton onRetry={() => location.reload()} />}
      >
        연결되면 새 공지를 바로 불러올게요.
        {planned.length > 0 && (
          <>
            <br />
            신청 예정으로 둔 공지는 아래에서 볼 수 있어요.
          </>
        )}
      </EmptyState>

      {planned.length > 0 && (
        <ul className="mx-5 mt-6 border-t border-line">
          {planned.map((n) => (
            <li key={n.id} className="border-b border-line py-3">
              <p className="text-callout font-semibold">{n.title}</p>
              <p className="mt-0.5 text-footnote text-ink-muted">
                {deptName(n)}
                {n.deadlineAt && ` · 마감 ${dateTime(n.deadlineAt)}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
