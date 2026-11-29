"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import ScrollChips from "@/components/ScrollChips";
import Segmented from "@/components/Segmented";
import { EmptyState, LoadError, Spinner, emptyLink } from "@/components/states";
import type { Topic } from "@/types/api";
import NoticeItem from "./NoticeItem";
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
  const [info, setInfo] = useState(useSearchParams().get("kind") === "info");
  const [topic, setTopic] = useState<TopicKey>("ALL");

  if (failed) return <LoadError what="공지" onRetry={reload} />;
  if (!data) return <Spinner label="공지를 불러오고 있어요" />;

  const { rows, hidden } = data;
  const apply = rows.filter((r) => !r.info);
  const notes = rows.filter((r) => r.info);
  const kindRows = info ? notes : apply;
  const count = (key: TopicKey) =>
    key === "ALL" ? kindRows.length : kindRows.filter((r) => r.topic === key).length;
  const shown = topic === "ALL" ? kindRows : kindRows.filter((r) => r.topic === topic);

  const pick = (next: boolean) => {
    setInfo(next);
    setTopic("ALL");
  };

  return (
    <>
      <div className="px-5 pt-4">
        <Segmented
          label="공지 종류"
          options={[`신청 ${apply.length}`, `안내 ${notes.length}`]}
          value={info ? 1 : 0}
          onChange={(i) => pick(i === 1)}
        />
      </div>
      <div className="pt-2">
        <ScrollChips
          key={String(info)}
          label="분류"
          chips={TOPICS.map(([key, label]) => ({ key, label, count: count(key) }))}
          value={topic}
          onChange={setTopic}
        />
      </div>
      {shown.length ? (
        <section className="px-5 pt-1">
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
