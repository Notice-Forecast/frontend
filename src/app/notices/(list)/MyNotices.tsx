"use client";

import Link from "next/link";
import { useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import { EmptyState, LoadError, NoticeListSkeleton, emptyLink } from "@/components/states";
import NoticeItem from "./NoticeItem";
import { useNotices } from "./NoticesProvider";

export default function MyNotices() {
  const { data, failed, reload } = useNotices();
  const [info, setInfo] = useState(false);

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <NoticeListSkeleton />;

  const { rows, hidden } = data;
  const apply = rows.filter((r) => !r.info);
  const notes = rows.filter((r) => r.info);
  const shown = info ? notes : apply;
  const options = [`신청 ${apply.length}`, `안내 ${notes.length}`];

  return (
    <>
      <div className="px-5 pt-2">
        <ChipGroup
          label="공지 종류"
          options={options}
          defaultValue={[options[info ? 1 : 0]]}
          required
          onChange={([v]) => setInfo(v.startsWith("안내"))}
        />
      </div>
      {shown.length ? (
        <section className="px-5">
          {shown.map((row) => (
            <NoticeItem key={row.id} {...row} />
          ))}
        </section>
      ) : info ? (
        <EmptyState art="clouds" title="안내 공지가 없어요">
          지금 열린 공지 중 안내만 하는 공지가 없어요.
        </EmptyState>
      ) : (
        <EmptyState
          art="sun"
          title="이번 주는 맑아요"
          action={
            hidden.length > 0 && (
              <Link href="/notices/hidden" className={emptyLink}>
                숨긴 공지 {hidden.length}건 보기
              </Link>
            )
          }
        >
          지금 열린 공지 중 나에게 해당되는 신청 공지가 없어요.
        </EmptyState>
      )}
      {shown.length > 0 && hidden.length > 0 && (
        <p className="mx-5 mt-2 rounded-sm bg-surface-200 p-3 text-footnote leading-5 text-ink-muted">
          대상이 아니라서 숨긴 공지 {hidden.length}건은 &apos;숨긴 공지&apos; 탭에 있어요.
        </p>
      )}
    </>
  );
}
