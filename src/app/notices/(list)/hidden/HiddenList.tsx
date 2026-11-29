"use client";

import Link from "next/link";
import { useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import { ChevronRight } from "@/components/icons";
import { EmptyState, LoadError, NoticeListSkeleton } from "@/components/states";
import { useNotices } from "../NoticesProvider";

const REASONS = ["학적", "학년", "학과", "기타"] as const;

export default function HiddenList() {
  const { data, failed, reload } = useNotices();
  const [filter, setFilter] = useState("전체");

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <NoticeListSkeleton rows={3} />;

  const items = data.hidden;
  const count = (by: string) => items.filter((n) => n.by === by).length;
  const options = [
    `전체 ${items.length}`,
    ...REASONS.filter((by) => count(by)).map((by) => `${by} ${count(by)}`),
  ];
  const shown = filter === "전체" ? items : items.filter((n) => n.by === filter);

  return (
    <>
      <p className="mt-3 flex items-start gap-3 rounded-sm bg-surface-200 px-3 py-2.5 text-footnote text-ink-muted">
        <span className="min-w-0 flex-1">
          기준:{" "}
          {data.basis.split(" · ").map((part, i) => (
            <span key={part}>
              {i > 0 && " · "}
              <span className="whitespace-nowrap">{part}</span>
            </span>
          ))}
        </span>
        <Link
          href="/settings"
          className="-my-0.75 inline-flex min-h-6 flex-none items-center font-semibold whitespace-nowrap text-brand-text"
        >
          내 정보 수정
        </Link>
      </p>

      {items.length ? (
        <>
          <div className="mt-2">
            <ChipGroup
              label="숨긴 이유로 거르기"
              options={options}
              defaultValue={[options[0]]}
              required
              onChange={([v]) => setFilter(v.split(" ")[0])}
            />
          </div>
          <ul>
            {shown.map(({ id, title, reason }) => (
              <li key={id} className="border-b border-line last:border-0">
                <Link
                  href={`/notices/${id}`}
                  className="flex min-h-tap items-center gap-3 py-3.5 text-ink"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-body leading-[22px]">{title}</span>
                    <span className="mt-1 block text-footnote text-ink-muted">{reason}</span>
                  </span>
                  <ChevronRight size={18} className="flex-none text-ink-muted/60" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 rounded-sm bg-surface-200 p-3 text-footnote leading-5 text-ink-muted">
            판정이 틀렸다면 공지를 열어 &apos;신고하기&apos;를 눌러 주세요. 신고된 공지는 다시
            확인해요.
          </p>
        </>
      ) : (
        <EmptyState art="sunCloud" title="숨긴 공지가 없어요">
          지금 열린 공지는 모두 내 학과·학년·학적에 맞았어요.
        </EmptyState>
      )}
    </>
  );
}
