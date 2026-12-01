"use client";

import { CalendarPlus, Check } from "@/components/icons";
import { primaryButton, secondaryButton } from "@/components/ui";
import { downloadIcs } from "@/lib/calendar";
import { useMyStatus } from "@/lib/plans";
import type { MyStatus } from "@/types/api";

interface Props {
  id: number;
  title: string;
  deadlineAt?: string;
  url: string;
  info?: boolean;
  initial: MyStatus | null;
  onSaved?: (status: MyStatus | null) => void;
}

const pressed =
  "flex h-13 items-center justify-center gap-1.5 rounded-md border-[1.5px] text-headline";

function Undo({ label, onClick, done }: { label: string; onClick: () => void; done?: boolean }) {
  return (
    <>
      {done && <Check size={14} strokeWidth={2.6} className="mr-1 inline-block -translate-y-px" />}
      {label} ·{" "}
      <button type="button" onClick={onClick} className="underline underline-offset-2">
        되돌리기
      </button>
    </>
  );
}

export default function PlanButtons({ id, title, deadlineAt, url, info, initial, onSaved }: Props) {
  const { status, change, error } = useMyStatus(id, initial, onSaved);
  const addToCalendar = () =>
    deadlineAt &&
    downloadIcs(
      [
        {
          uid: `${id}-deadline`,
          title: `[마감] ${title}`,
          at: deadlineAt,
          allDay: deadlineAt.length <= 10,
          url,
        },
      ],
      `gongji-${id}.ics`
    );

  const calendarButton = deadlineAt && (
    <button
      type="button"
      onClick={addToCalendar}
      className={`${secondaryButton} w-37 flex-none gap-1.5 px-0 whitespace-nowrap`}
    >
      <CalendarPlus size={18} className="flex-none" />
      캘린더에 추가
    </button>
  );

  const message = error ? (
    "저장하지 못했어요. 잠시 후 다시 눌러 주세요."
  ) : status === "PLANNED" ? (
    <Undo label="신청 예정으로 두었어요" onClick={() => change(null)} />
  ) : status === "APPLIED" ? (
    <Undo label="신청 완료로 표시했어요" onClick={() => change("PLANNED")} done />
  ) : status === "DISMISSED" ? (
    "관심 없음으로 표시했어요. 이 공지는 알림을 보내지 않아요."
  ) : info ? (
    "안내만 하는 공지예요. 필요 없으면 관심 없음으로 숨겨 두세요."
  ) : (
    "신청 예정으로 두면 준비 시작·공지 변경·마감 알림을 보내드려요."
  );

  return (
    <>
      <p
        aria-live="polite"
        className={`mb-2.5 text-center text-footnote lg:mb-0 lg:flex-1 lg:text-right ${error ? "text-warning-text" : "text-ink-muted"}`}
      >
        {message}
      </p>

      {info ? (
        <button
          type="button"
          aria-pressed={status === "DISMISSED"}
          onClick={() => change(status === "DISMISSED" ? null : "DISMISSED")}
          className={`w-full gap-2 lg:w-auto lg:px-6 ${
            status === "DISMISSED"
              ? `${pressed} border-line-strong bg-surface-200 text-ink-muted`
              : secondaryButton
          }`}
        >
          {status === "DISMISSED" && <Check size={18} strokeWidth={2.6} />}
          관심 없음
        </button>
      ) : status === "PLANNED" ? (
        <div className="flex gap-2 lg:flex-none">
          <button
            type="button"
            onClick={() => change("APPLIED")}
            className={`${primaryButton} lg:w-auto lg:px-6`}
          >
            신청 완료로 표시
          </button>
          {calendarButton}
        </div>
      ) : status === "APPLIED" ? (
        deadlineAt && (
          <button
            type="button"
            onClick={addToCalendar}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-md bg-surface-200 text-headline font-bold text-ink lg:w-auto lg:px-6"
          >
            <CalendarPlus size={20} className="flex-none" />
            캘린더에 추가
          </button>
        )
      ) : (
        <div className="flex gap-2 lg:flex-none">
          <button
            type="button"
            onClick={() => change("PLANNED")}
            className={`${primaryButton} lg:w-auto lg:px-6`}
          >
            신청 예정
          </button>
          <button
            type="button"
            aria-pressed={status === "DISMISSED"}
            onClick={() => change(status === "DISMISSED" ? null : "DISMISSED")}
            className={`w-28 flex-none ${
              status === "DISMISSED"
                ? `${pressed} border-line-strong bg-surface-200 text-ink-muted`
                : `${secondaryButton} px-0`
            }`}
          >
            {status === "DISMISSED" && <Check size={16} strokeWidth={2.6} />}
            관심 없음
          </button>
        </div>
      )}
    </>
  );
}
