"use client";

import { useEffect, useState } from "react";
import PcHeader from "@/components/PcHeader";
import { Refresh } from "@/components/icons";
import { EmptyState, RetryButton } from "@/components/states";
import { primaryButton, secondaryButton } from "@/components/ui";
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

  const retry = () => location.reload();

  return (
    <div className="lg:flex lg:min-h-dvh lg:flex-col">
      <PcHeader />
      <p
        role="status"
        className="hidden h-10 flex-none items-center justify-center gap-2 border-b border-line bg-surface-200 text-[13px] font-semibold text-ink-muted lg:flex"
      >
        <span className="size-2 rounded-full bg-[#8a919c]" />
        오프라인 상태예요 · 저장해 둔 신청 예정 공지만 볼 수 있어요
      </p>
      <main
        role="alert"
        className="mx-auto flex min-h-dvh max-w-content flex-col justify-center pb-10 lg:min-h-0 lg:w-full lg:flex-1 lg:py-16"
      >
        <EmptyState
          art="offline"
          title="인터넷에 연결되어 있지 않아요"
          large
          action={
            <>
              <span className="lg:hidden">
                <RetryButton onRetry={retry} />
              </span>
              <span className="mt-7 hidden items-center gap-2.5 lg:flex">
                <button
                  type="button"
                  onClick={retry}
                  className={`${primaryButton} gap-1.5 lg:h-12 lg:w-auto lg:px-5.5 lg:text-[16px]`}
                >
                  <Refresh size={18} strokeWidth={2.2} />
                  다시 시도
                </button>
                {planned.length > 0 && (
                  <a
                    href="#planned"
                    className={`${secondaryButton} lg:h-12 lg:text-[16px] lg:font-semibold`}
                  >
                    신청 예정 공지 보기
                  </a>
                )}
              </span>
            </>
          }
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
          <ul
            id="planned"
            className="mx-5 mt-6 scroll-mt-6 border-t border-line lg:mx-auto lg:w-140"
          >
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
    </div>
  );
}
