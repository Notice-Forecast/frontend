"use client";

import { useState } from "react";
import { Close } from "@/components/icons";
import { CheckBadge, MatchBadge, NeutralBadge } from "@/components/ui";
import type { ConditionState } from "@/lib/judge";
import { splitMarks } from "@/lib/marks";
import type { ReadableDetail } from "@/types/notice";

export function StateBadge({ state }: { state: ConditionState }) {
  if (state === "met") return <MatchBadge small>충족</MatchBadge>;
  if (state === "check") return <CheckBadge icon>확인 필요</CheckBadge>;
  if (state === "choice") return <NeutralBadge>본인 선택</NeutralBadge>;
  return (
    <span className="inline-flex h-6.5 items-center gap-1 rounded-full border-[1.5px] border-warning px-2.5 text-label font-semibold text-warning-text">
      <Close size={13} strokeWidth={2.6} />
      <span className="pt-px">미충족</span>
    </span>
  );
}

export default function Conditions({ items }: { items: ReadableDetail["conditions"] }) {
  const [current, setCurrent] = useState(0);
  const withEvidence = items.some((c) => c.evidence);
  const { label, evidence, where } = items[current];

  return (
    <>
      <div className="-mx-5">
        {items.map((c, i) => (
          <button
            key={c.label + i}
            type="button"
            aria-pressed={withEvidence ? i === current : undefined}
            disabled={!withEvidence}
            onClick={() => setCurrent(i)}
            className={`block w-full px-5 text-left transition-colors ${withEvidence && i === current ? "bg-surface-200" : ""}`}
          >
            <span
              className={`flex min-h-13 items-center justify-between gap-3 py-2 text-body ${
                i < items.length - 1 ? "border-b border-line" : ""
              } ${withEvidence && i === current ? "font-semibold" : ""}`}
            >
              {c.label}
              <span className="flex-none">
                <StateBadge state={c.state} />
              </span>
            </span>
          </button>
        ))}
      </div>

      {withEvidence && (
        <figure
          aria-live="polite"
          className="mt-3 rounded-md bg-surface-200 p-4 shadow-(--shadow-inset)"
        >
          <figcaption className="text-caption font-semibold text-ink-muted">
            {evidence && splitMarks(evidence).join("").trim() === label.trim()
              ? "원문 근거"
              : <>&apos;{label}&apos;의 근거</>}
          </figcaption>
          <blockquote className="mt-2 text-callout leading-6">
            {evidence
              ? splitMarks(evidence).map((part, i) =>
                  i % 2 ? (
                    <mark key={i} className="rounded-[3px] bg-evidence px-0.5 py-px text-inherit">
                      {part}
                    </mark>
                  ) : (
                    part
                  )
                )
              : "원문에서 근거 문장을 찾지 못했어요."}
          </blockquote>
          {where && <p className="mt-2 text-caption font-normal text-ink-muted">{where}</p>}
        </figure>
      )}
    </>
  );
}
