"use client";

import { useEffect, useRef, useState } from "react";
import ChipGroup from "@/components/ChipGroup";
import { Check, Close } from "@/components/icons";
import { primaryButton } from "@/components/ui";
import { reportNotice } from "@/lib/api";
import type { ReportReason } from "@/types/api";

const REASONS: Record<string, ReportReason> = {
  "자격 조건이 틀려요": "WRONG_CONDITION",
  "일정이 틀려요": "WRONG_DATE",
  "내 판정이 틀려요": "WRONG_VERDICT",
  기타: "OTHER",
};

export default function Report({ id, info }: { id: number; info?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<ReportReason>();
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const open = () => {
    setReason(undefined);
    setComment("");
    setError(false);
    setRound((n) => n + 1);
    dialog.current?.showModal();
  };

  const send = async () => {
    if (!reason) return;
    setBusy(true);
    setError(false);
    try {
      await reportNotice(id, reason, comment.trim() || null);
      dialog.current?.close();
      setToast(true);
    } catch {
      setError(true);
    }
    setBusy(false);
  };

  return (
    <>
      <p className="mt-4 text-footnote text-ink-muted">
        {info ? "정리가 틀렸나요?" : "판정이 틀렸나요?"}{" "}
        <button
          type="button"
          onClick={open}
          className="font-semibold text-brand-text underline underline-offset-4"
        >
          신고하기
        </button>
      </p>

      <dialog
        ref={dialog}
        aria-labelledby="report-title"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-0 mx-auto mt-auto w-full max-w-none rounded-t-xl bg-surface-000 p-0 text-ink shadow-(--shadow-pop) backdrop:bg-ink/40 sm:max-w-phone"
      >
        <div className="px-5 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))]">
          <span className="mx-auto block h-1 w-9 rounded-full bg-line-strong" />
          <div className="mt-3 flex items-center justify-between">
            <h2 id="report-title" className="text-title-3 font-bold">
              무엇이 틀렸나요?
            </h2>
            <button
              type="button"
              aria-label="닫기"
              onClick={() => dialog.current?.close()}
              className="-mr-2 grid size-tap place-items-center text-ink-muted"
            >
              <Close size={20} />
            </button>
          </div>
          <p className="mt-1 text-footnote text-ink-muted">
            보내 주신 내용으로 이 공지를 다시 확인해요.
          </p>

          <div className="mt-3">
            <ChipGroup
              key={round}
              label="신고 이유"
              options={Object.keys(REASONS)}
              required
              onChange={([label]) => setReason(REASONS[label])}
            />
          </div>

          <label className="mt-4 block">
            <span className="flex items-baseline justify-between text-callout font-semibold">
              자세한 내용
              <span className="text-footnote font-normal text-ink-muted tabular-nums">
                선택 · {comment.length}/200
              </span>
            </span>
            <textarea
              value={comment}
              maxLength={200}
              rows={3}
              onChange={(e) => setComment(e.target.value)}
              placeholder="예: 평점 조건이 2.5 이상으로 바뀌었어요"
              className="field mt-2 h-auto w-full resize-none px-3.5 py-3 text-body placeholder:text-ink-muted"
            />
          </label>
          <p className="mt-2 text-footnote text-ink-muted">
            이름·학번 같은 개인정보는 적지 말아 주세요.
          </p>

          {error && (
            <p role="alert" className="mt-3 text-footnote text-warning-text">
              보내지 못했어요. 잠시 후 다시 눌러 주세요.
            </p>
          )}
          <button
            type="button"
            onClick={send}
            disabled={!reason || busy}
            className={`${primaryButton} mt-5`}
          >
            {busy ? "보내는 중…" : "신고 보내기"}
          </button>
          {!reason && (
            <p className="mt-2.5 text-center text-footnote text-ink-muted">
              무엇이 틀렸는지 먼저 골라 주세요.
            </p>
          )}
        </div>
      </dialog>

      <p
        role="status"
        className={`pointer-events-none fixed inset-x-0 bottom-[calc(28px+env(safe-area-inset-bottom))] z-20 mx-auto w-fit flex items-center gap-2 rounded-full bg-ink px-4.5 py-3 text-callout font-semibold text-surface-000 shadow-(--shadow-pop) transition-all duration-300 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <Check size={16} strokeWidth={2.6} />
        신고를 보냈어요. 다시 확인해 볼게요.
      </p>
    </>
  );
}
