"use client";

import Link from "next/link";
import { useState } from "react";
import { Undo } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { MatchBadge, NeutralBadge, outlineButton } from "@/components/ui";
import { saveStatus } from "@/lib/api";
import type { TidiedNotice } from "@/types/notice";
import { useNotices } from "../NoticesProvider";

export default function DismissedList() {
  const { data, failed, reload } = useNotices();
  const [restored, setRestored] = useState<number[]>([]);
  const [error, setError] = useState(false);

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <Spinner label="공지를 불러오고 있어요" />;

  const list = data.tidied.filter((n) => !restored.includes(n.id));

  const restore = async ({ id, status }: TidiedNotice) => {
    setRestored((r) => [...r, id]);
    setError(false);
    try {
      await saveStatus(id, status === "APPLIED" ? "PLANNED" : null);
      reload();
    } catch {
      setRestored((r) => r.filter((x) => x !== id));
      setError(true);
    }
  };

  if (!list.length)
    return (
      <EmptyState art="clouds" title="정리한 공지가 없어요">
        신청을 마친 공지와 알림이 필요 없는 공지는 공지 상세에서 정리할 수 있어요.
      </EmptyState>
    );

  return (
    <>
      <p className="mt-3 rounded-sm bg-surface-200 px-3 py-2.5 text-footnote text-ink-muted">
        신청 완료로 표시했거나 ‘관심 없음’으로 둔 공지예요.
        <br />
        알림을 보내지 않고 목록에서도 빼 둬요.
      </p>
      <ul>
        {list.map((n) => (
          <li key={n.id} className="flex items-center gap-3 border-b border-line py-3.5">
            <Link href={`/notices/${n.id}`} className="min-w-0 flex-1 text-ink">
              <span className="block text-body leading-[22px]">{n.title}</span>
              <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-footnote text-ink-muted">
                {n.status === "APPLIED" ? (
                  <MatchBadge small>신청 완료</MatchBadge>
                ) : (
                  <NeutralBadge>관심 없음</NeutralBadge>
                )}
                <span>
                  <span className="whitespace-nowrap">{n.dept}</span> ·{" "}
                  <span className="whitespace-nowrap">{n.posted} 게시</span>
                  {n.at && (
                    <>
                      {" "}
                      · <span className="whitespace-nowrap">{n.at}에 정리</span>
                    </>
                  )}
                </span>
              </span>
            </Link>
            <button type="button" onClick={() => restore(n)} className={outlineButton}>
              <Undo size={17} strokeWidth={2.2} />
              <span>되돌리기</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-footnote leading-5 text-ink-muted">
        되돌리면 신청 완료는 ‘신청 예정’으로, 관심 없음은 ‘내 공지’나 ‘숨긴 공지’로 다시 돌아가요.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-footnote text-warning-text">
          되돌리지 못했어요. 잠시 후 다시 눌러 주세요.
        </p>
      )}
    </>
  );
}
