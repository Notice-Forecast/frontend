"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useWide } from "@/lib/useWide";
import NoticeView from "../[id]/NoticeView";

export function useSelected(base: string, ids: number[]) {
  const wide = useWide();
  const params = useSearchParams();
  const picked = Number(params.get("id")) || undefined;
  const kind = params.get("kind");
  return {
    selected: wide ? (picked ?? ids[0]) : undefined,
    hrefOf: (id: number) =>
      wide ? `${base}?${kind ? `kind=${kind}&` : ""}id=${id}` : `/notices/${id}`,
  };
}

export const leftColumn = "lg:border-r lg:border-line lg:pr-6";

export default function SplitView({
  filters,
  selected,
  children,
}: {
  filters?: ReactNode;
  selected?: number;
  children: ReactNode;
}) {
  return (
    <>
      <div className={`lg:border-b lg:border-line lg:py-3 lg:[grid-area:chips] ${leftColumn}`}>
        {filters}
      </div>
      <div
        className={`lg:overflow-y-auto lg:pt-4 lg:pb-8 lg:scroll-slim lg:[grid-area:list] ${leftColumn}`}
      >
        {children}
      </div>
      {selected && (
        <div className="hidden min-w-0 flex-col overflow-y-auto pl-5 scroll-slim lg:flex lg:[grid-area:detail]">
          <NoticeView key={selected} id={selected} embedded />
        </div>
      )}
    </>
  );
}
