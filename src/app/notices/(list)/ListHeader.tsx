"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ListTabs from "./ListTabs";
import { useNotices } from "./NoticesProvider";

function KindSwitch({ apply, notes }: { apply: number; notes: number }) {
  const router = useRouter();
  const info = useSearchParams().get("kind") === "info";
  const options = [`신청 ${apply}`, `안내 ${notes}`];

  return (
    <div
      role="group"
      aria-label="공지 종류"
      className="-ml-2 hidden w-29 grid-cols-2 self-center rounded-[11px] bg-surface-200 p-0.75 lg:grid"
    >
      {options.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-pressed={info === (i === 1)}
          onClick={() => router.replace(i ? "/notices?kind=info" : "/notices", { scroll: false })}
          className="h-7 rounded-[9px] text-[13px] font-semibold whitespace-nowrap text-ink-muted aria-pressed:bg-surface-000 aria-pressed:font-bold aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgba(15,23,34,0.1)]"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function ListHeader() {
  const { data } = useNotices();
  const pathname = usePathname();
  const count = (n?: unknown[]) => (n ? n.length : "");
  const notes = data?.rows.filter((r) => r.info).length ?? 0;
  const tabs = [
    { href: "/notices", label: "내 공지", count: count(data?.rows) },
    { href: "/notices/hidden", label: "숨긴 공지", count: count(data?.hidden) },
    { href: "/notices/dismissed", label: "정리한 공지", count: count(data?.tidied) },
  ];

  return (
    <header
      className={`px-5 pt-6 lg:flex lg:flex-col lg:items-start lg:gap-1 lg:border-b xl:flex-row xl:items-end xl:gap-5.5 lg:border-line lg:px-0 lg:pt-5 lg:pr-6 lg:[grid-area:head] ${
        pathname.endsWith("/dismissed") ? "" : "lg:border-r"
      }`}
    >
      <h1 className="mb-3 text-title-1 tracking-[-0.01em] lg:mb-0 lg:text-[28px] lg:leading-9 xl:mb-1">
        공지
      </h1>
      <ListTabs
        tabs={tabs}
        slot={
          pathname === "/notices" &&
          data && <KindSwitch apply={data.rows.length - notes} notes={notes} />
        }
      />
    </header>
  );
}
