"use client";

import Link from "next/link";
import WeatherIcon from "@/components/WeatherIcon";
import { EmptyState, LoadError, NoticeListSkeleton } from "@/components/states";
import NoticeItem from "./NoticeItem";
import { useNotices } from "./NoticesProvider";

export default function MyNotices() {
  const { data, failed, reload } = useNotices();

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <NoticeListSkeleton />;

  const { rows, hidden } = data;
  if (!rows.length)
    return (
      <EmptyState
        art={<WeatherIcon kind="prep" size={60} />}
        title="이번 주는 맑아요"
        action={
          hidden.length > 0 && (
            <Link
              href="/notices/hidden"
              className="text-callout font-semibold underline underline-offset-4"
            >
              숨긴 공지 {hidden.length}건 보기
            </Link>
          )
        }
      >
        나에게 맞는 새 공지가 없어요.
        <br />
        새로 올라오면 바로 알려드릴게요.
      </EmptyState>
    );

  return (
    <>
      <section className="px-5 pt-2">
        {rows.map((row) => (
          <NoticeItem key={row.id} {...row} />
        ))}
      </section>
      {hidden.length > 0 && (
        <p className="mx-5 mt-2 rounded-sm bg-surface-200 p-3 text-footnote leading-5 text-ink-muted">
          대상이 아니라서 숨긴 공지 {hidden.length}건은 &apos;숨긴 공지&apos; 탭에 있어요.
        </p>
      )}
    </>
  );
}
