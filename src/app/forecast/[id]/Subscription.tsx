"use client";

import Link from "next/link";
import { BellOff, BellPlus } from "@/components/icons";
import { outlineButton, secondaryButton } from "@/components/ui";
import { useFollows } from "@/lib/subscriptions";
import type { FollowSource } from "@/types/api";

export interface Follow {
  source: FollowSource | null;
  set: (source: FollowSource | null) => void;
  failed: boolean;
}

export function useFollow(
  id: number,
  initial: FollowSource | null,
  suggested: boolean,
  follow?: Follow
) {
  const own = useFollows({ [id]: initial });
  const source = follow ? follow.source : own.follows[id];
  const set = (next: FollowSource | null) => (follow ? follow.set(next) : own.change(id, next));
  return {
    source,
    failed: follow ? follow.failed : own.failed,
    on: () => set(suggested || initial === "RECOMMENDED" ? "RECOMMENDED" : "MANUAL"),
    off: () => set(null),
  };
}

type State = ReturnType<typeof useFollow>;

export default function Subscription({ source, failed, on, off }: State) {
  return (
    <section className="px-5 pt-7">
      <h2 className="mb-1 text-title-3 font-bold tracking-[-0.01em]">게시되면 알림</h2>

      {failed && (
        <p role="alert" className="mb-2 text-footnote text-warning-text">
          구독 상태를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}

      {source ? (
        <>
          <div role="radiogroup" aria-label="알림 방식" className="flex h-tap items-center">
            <span
              role="radio"
              aria-checked
              className="flex h-8.5 items-center rounded-full border-[1.5px] border-brand bg-brand-soft px-3.5 text-callout font-bold text-brand-text"
            >
              바로
            </span>
          </div>
          <button
            type="button"
            onClick={off}
            className="mt-1 flex min-h-tap items-center text-callout font-semibold text-ink-muted underline underline-offset-2 lg:hidden"
          >
            예보 취소
          </button>
        </>
      ) : (
        <>
          <p className="mb-3 text-footnote text-ink-muted">
            구독하면 공지가 올라올 때 바로 알려드려요.
          </p>
          <button type="button" onClick={on} className={`${secondaryButton} w-full lg:hidden`}>
            예보 받기
          </button>
        </>
      )}
    </section>
  );
}

export function FollowBar({ source, on, off }: State) {
  return (
    <div className="sticky bottom-0 mt-auto hidden items-center gap-3 border-t border-line bg-surface-000 px-5 pt-3.5 pb-4.5 lg:flex">
      <Link
        href="/forecast/backtest"
        className="flex min-h-tap flex-1 items-center text-[15px] font-semibold text-brand-text underline underline-offset-4"
      >
        지난 예보 적중 기록 보기
      </Link>
      <button type="button" onClick={source ? off : on} className={`${outlineButton} h-12 px-5`}>
        {source ? (
          <BellOff size={17} strokeWidth={2.2} />
        ) : (
          <BellPlus size={17} strokeWidth={2.2} />
        )}
        <span>{source ? "예보 취소" : "예보 받기"}</span>
      </button>
    </div>
  );
}
