"use client";

import { secondaryButton } from "@/components/ui";
import { useFollows } from "@/lib/subscriptions";
import type { FollowSource } from "@/types/api";

interface Props {
  id: number;
  initial: FollowSource | null;
  suggested: boolean;
}

export default function Subscription({ id, initial, suggested }: Props) {
  const { follows, change, failed } = useFollows({ [id]: initial });
  const source = follows[id];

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
            onClick={() => change(id, null)}
            className="mt-1 flex min-h-tap items-center text-callout font-semibold text-ink-muted underline underline-offset-2"
          >
            구독 취소
          </button>
        </>
      ) : (
        <>
          <p className="mb-3 text-footnote text-ink-muted">
            구독하면 공지가 올라올 때 바로 알려드려요.
          </p>
          <button
            type="button"
            onClick={() => change(id, suggested || initial === "RECOMMENDED" ? "RECOMMENDED" : "MANUAL")}
            className={`${secondaryButton} w-full`}
          >
            예보 받기
          </button>
        </>
      )}
    </section>
  );
}
