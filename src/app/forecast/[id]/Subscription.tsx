"use client";

import { MatchBadge, secondaryButton } from "@/components/ui";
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
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-title-3 font-bold tracking-[-0.01em]">게시되면 알림</h2>
        {source && <MatchBadge small>구독 중</MatchBadge>}
      </div>

      {failed && (
        <p role="alert" className="mb-2 text-footnote text-warning-text">
          구독 상태를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}

      {source ? (
        <>
          <p className="text-footnote text-ink-muted">
            {source === "RECOMMENDED"
              ? "내 정보와 맞아 추천됐고, 구독 중이에요. 공지가 올라오면 바로 알려드려요."
              : "직접 구독했어요. 공지가 올라오면 바로 알려드려요."}
          </p>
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
