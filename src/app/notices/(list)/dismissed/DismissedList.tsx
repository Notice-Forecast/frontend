"use client";

import { useState } from "react";
import WeatherIcon from "@/components/WeatherIcon";
import { Undo } from "@/components/icons";
import { EmptyState, LoadError, NoticeListSkeleton } from "@/components/states";
import { saveStatus } from "@/lib/api";
import { useNotices } from "../NoticesProvider";

export default function DismissedList() {
  const { data, failed, reload } = useNotices();
  const [restored, setRestored] = useState<number[]>([]);
  const [error, setError] = useState(false);

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <NoticeListSkeleton rows={2} />;

  const list = data.dismissed.filter((n) => !restored.includes(n.id));

  const restore = async (id: number) => {
    setRestored((r) => [...r, id]);
    setError(false);
    try {
      await saveStatus(id, null);
      reload();
    } catch {
      setRestored((r) => r.filter((x) => x !== id));
      setError(true);
    }
  };

  if (!list.length)
    return (
      <EmptyState art={<WeatherIcon kind="new" size={60} />} title="관심 없음으로 둔 공지가 없어요">
        공지 상세에서 &apos;관심 없음&apos;을 누르면 여기로 모여요.
        <br />
        언제든 되돌릴 수 있어요.
      </EmptyState>
    );

  return (
    <>
      <ul>
        {list.map((n) => (
          <li key={n.id} className="flex items-center gap-3 border-b border-line py-3.5">
            <span className="min-w-0 flex-1">
              <span className="block text-body leading-[22px]">{n.title}</span>
              <span className="mt-1 block text-footnote text-ink-muted">
                {n.dept} · {n.posted} 게시{n.dismissed && ` · ${n.dismissed}에 관심 없음으로 둠`}
              </span>
            </span>
            <button
              type="button"
              onClick={() => restore(n.id)}
              className="group flex h-tap flex-none items-center"
            >
              <span className="inline-flex h-8.5 items-center gap-1 rounded-full bg-brand-soft pr-3.5 pl-3 text-label font-semibold text-brand-text transition-colors group-hover:bg-brand/15 group-active:bg-brand/25">
                <Undo size={15} strokeWidth={2.2} />
                되돌리기
              </span>
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-3 text-footnote text-warning-text">
          되돌리지 못했어요. 잠시 후 다시 눌러 주세요.
        </p>
      )}
    </>
  );
}
