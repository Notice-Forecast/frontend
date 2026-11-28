"use client";

import ChipGroup from "@/components/ChipGroup";
import { MatchBadge, secondaryButton } from "@/components/ui";
import { useFollows } from "@/lib/subscriptions";
import type { ForecastNotify } from "@/types/api";

const NOTIFY: Record<ForecastNotify, string> = { IMMEDIATE: "바로", DAILY: "하루 한 번" };

interface Props {
  id: number;
  initial: boolean;
  direct?: boolean;
}

export default function Subscription({ id, initial, direct }: Props) {
  const { follows, change, failed } = useFollows({ [id]: initial ? "IMMEDIATE" : null });
  const notify = follows[id];
  const byRecommendation = initial && !direct;

  return (
    <section className="px-5 pt-7">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-title-3 font-bold tracking-[-0.01em]">게시되면 알림</h2>
        {notify && <MatchBadge small>구독 중</MatchBadge>}
      </div>

      {failed && (
        <p role="alert" className="mb-2 text-footnote text-warning-text">
          구독 상태를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}

      {notify ? (
        <>
          <p className="mb-2 text-footnote text-ink-muted">
            {byRecommendation
              ? "내 정보와 맞아 추천됐고, 구독 중이에요."
              : "직접 구독했어요. 공지가 올라오면 알려드려요."}
          </p>
          <ChipGroup
            key={notify}
            label="알림 방식"
            options={Object.values(NOTIFY)}
            defaultValue={[NOTIFY[notify]]}
            required
            onChange={([label]) => change(id, label === NOTIFY.DAILY ? "DAILY" : "IMMEDIATE")}
          />
          {notify === "DAILY" && (
            <p className="text-footnote text-ink-muted">매일 오후 6시에 모아서 알려드려요.</p>
          )}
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
            onClick={() => change(id, "IMMEDIATE")}
            className={`${secondaryButton} w-full`}
          >
            예보 받기
          </button>
        </>
      )}
    </section>
  );
}
