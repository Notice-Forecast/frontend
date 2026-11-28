"use client";

import ListTabs from "./ListTabs";
import { useNotices } from "./NoticesProvider";

export default function ListHeader() {
  const { data } = useNotices();
  const count = (n?: unknown[]) => (n ? n.length : "");
  const tabs = [
    { href: "/notices", label: "내 공지", count: count(data?.rows) },
    { href: "/notices/hidden", label: "숨긴 공지", count: count(data?.hidden) },
    { href: "/notices/dismissed", label: "관심 없음", count: count(data?.dismissed) },
  ];

  return (
    <header className="px-5 pt-6">
      <h1 className="text-title-1 tracking-[-0.01em]">공지</h1>
      <p className="mt-1.5 mb-4 min-h-6 text-callout text-ink-muted">
        {data && `지금 열린 공지 ${data.total}건 중 나에게 맞는 공지`}
      </p>
      <ListTabs tabs={tabs} />
    </header>
  );
}
