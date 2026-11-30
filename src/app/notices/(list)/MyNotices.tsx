"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import ScrollChips from "@/components/ScrollChips";
import Segmented from "@/components/Segmented";
import { EmptyState, LoadError, Spinner, emptyLink } from "@/components/states";
import type { Topic } from "@/types/api";
import NoticeItem from "./NoticeItem";
import SplitView, { useSelected } from "./SplitView";
import { useNotices } from "./NoticesProvider";

type TopicKey = Topic | "ALL";

const TOPICS: [TopicKey, string][] = [
  ["ALL", "전체"],
  ["ACADEMIC", "학사"],
  ["SCHOLARSHIP", "장학"],
  ["EVENT", "비교과"],
  ["CAREER", "진로·취업"],
  ["DORM", "기숙사"],
  ["GENERAL", "일반"],
];

export default function MyNotices() {
  const { data, failed, reload } = useNotices();
  const router = useRouter();
  const info = useSearchParams().get("kind") === "info";
  const [picked, setPicked] = useState<{ info: boolean; topic: TopicKey }>();
  const topic = picked?.info === info ? picked.topic : "ALL";
  const setTopic = (next: TopicKey) => setPicked({ info, topic: next });
  const rows = data?.rows ?? [];
  const kindRows = rows.filter((r) => !r.info === !info);
  const shown = topic === "ALL" ? kindRows : kindRows.filter((r) => r.topic === topic);
  const { selected, hrefOf } = useSelected(
    "/notices",
    shown.map((r) => r.id)
  );

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <Spinner label="공지를 불러오고 있어요" />;

  const { hidden } = data;
  const notes = rows.filter((r) => r.info).length;
  const count = (key: TopicKey) =>
    key === "ALL" ? kindRows.length : kindRows.filter((r) => r.topic === key).length;

  const pick = (next: boolean) =>
    router.replace(next ? "/notices?kind=info" : "/notices", { scroll: false });

  return (
    <SplitView
      selected={selected}
      filters={
        <>
          <div className="px-5 pt-4 lg:hidden">
            <Segmented
              label="공지 종류"
              options={[`신청 ${rows.length - notes}`, `안내 ${notes}`]}
              value={info ? 1 : 0}
              onChange={(i) => pick(i === 1)}
            />
          </div>
          <div className="pt-2 lg:pt-0">
            <ScrollChips
              key={String(info)}
              label="분류"
              chips={TOPICS.map(([key, label]) => ({ key, label, count: count(key) }))}
              value={topic}
              onChange={setTopic}
            />
          </div>
        </>
      }
    >
      {shown.length ? (
        <section className="px-5 pt-1 lg:px-0 lg:pt-0">
          {shown.map((row) => (
            <NoticeItem key={row.id} {...row} href={hrefOf(row.id)} active={row.id === selected} />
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
        <p className="mx-5 mt-2 rounded-sm lg:mx-0 bg-surface-200 p-3 text-footnote leading-5 text-ink-muted">
          대상이 아니라서 숨긴 공지 {hidden.length}건은 &apos;숨긴 공지&apos; 탭에 있어요.
        </p>
      )}
    </SplitView>
  );
}
