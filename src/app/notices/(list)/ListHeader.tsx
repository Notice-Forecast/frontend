"use client";

import ListTabs from "./ListTabs";
import { useNotices } from "./NoticesProvider";

export default function ListHeader() {
  const { data } = useNotices();
  const count = (n?: unknown[]) => (n ? n.length : "");
  const tabs = [
    { href: "/notices", label: "내 공지", count: count(data?.rows) },
    { href: "/notices/hidden", label: "숨긴 공지", count: count(data?.hidden) },
    { href: "/notices/dismissed", label: "정리한 공지", count: count(data?.tidied) },
  ];

  return (
    <header className="px-5 pt-6">
      <h1 className="mb-3 text-title-1 tracking-[-0.01em]">공지</h1>
      <ListTabs tabs={tabs} />
    </header>
  );
}
