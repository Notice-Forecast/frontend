"use client";

import Link from "next/link";
import { useState } from "react";
import ScrollChips from "@/components/ScrollChips";
import { ChevronRight } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { useNotices } from "../NoticesProvider";
import SplitView, { useSelected } from "../SplitView";

const FILTERS = ["전체", "학년", "학적", "학과", "기타"] as const;
type Filter = (typeof FILTERS)[number];

export default function HiddenList() {
  const { data, failed, reload } = useNotices();
  const [filter, setFilter] = useState<Filter>("전체");
  const items = data?.hidden ?? [];
  const shown = filter === "전체" ? items : items.filter((n) => n.by === filter);
  const { selected, hrefOf } = useSelected(
    "/notices/hidden",
    shown.map((n) => n.id)
  );

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <Spinner label="공지를 불러오고 있어요" />;

  const count = (by: Filter) =>
    by === "전체" ? items.length : items.filter((n) => n.by === by).length;

  return (
    <SplitView
      selected={selected}
      filters={
        items.length > 0 && (
          <div className="-mx-5 pt-3 lg:mx-0 lg:pt-0">
            <ScrollChips
              label="숨긴 이유로 거르기"
              chips={FILTERS.map((key) => ({ key, label: key, count: count(key) }))}
              value={filter}
              onChange={setFilter}
            />
          </div>
        )
      }
    >
      {items.length ? (
        <>
          <ul>
            {shown.map(({ id, title, reason }) => (
              <li key={id} className="border-b border-line last:border-0">
                <Link
                  href={hrefOf(id)}
                  scroll={false}
                  className={`flex min-h-tap items-center gap-3 py-4 text-ink lg:rounded-[14px] lg:px-4 ${
                    id === selected ? "lg:bg-surface-200" : ""
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-body leading-[23px]">{title}</span>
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
    </SplitView>
  );
}
