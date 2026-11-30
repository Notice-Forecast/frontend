"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { WeatherDefs } from "@/components/WeatherIcon";
import { Bell, Close, Gear } from "@/components/icons";
import { EmptyState, LoadError, Spinner, emptyLink } from "@/components/states";
import { toTime } from "@/lib/dates";
import { NotificationGroups, type Loaded } from "./NotificationList";

const iconButton = "grid size-10 place-items-center rounded-[10px]";

export default function AlertsPanel({
  data,
  sky,
  onClose,
  onRetry,
  onReadAll,
}: {
  data: Loaded | "failed" | null;
  sky?: boolean;
  onClose: () => void;
  onRetry: () => void;
  onReadAll: () => void;
}) {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => closeRef.current?.focus(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  const loaded = data && data !== "failed" ? data : null;
  const unread = loaded ? loaded.items.filter((n) => toTime(n.sentAt) > loaded.seenAt) : [];
  const empty = loaded && !loaded.items.length;
  const top = sky ? "top-15" : "top-16";

  return createPortal(
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-x-0 bottom-0 z-40 bg-[rgba(15,23,34,0.28)] ${top}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="알림"
        className={`fixed right-0 bottom-0 z-50 flex w-110 flex-col border-l border-line bg-surface-000 text-ink shadow-[-12px_0_32px_rgba(15,23,34,0.10)] ${top}`}
      >
        <WeatherDefs />
        <header className="flex flex-none items-center gap-2 pt-5 pr-4 pl-7">
          <h2 className="text-[22px] leading-[30px] font-bold tracking-[-0.01em]">알림</h2>
          {unread.length > 0 && (
            <span className="inline-flex h-5.5 items-center rounded-full bg-brand-soft px-2 text-[12px] font-bold text-brand-text">
              새 알림 {unread.length}
            </span>
          )}
          <span className="flex-1" />
          <Link
            href="/settings"
            onClick={onClose}
            aria-label="알림 설정"
            className={`${iconButton} text-ink-muted`}
          >
            <Gear size={20} />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="알림 닫기"
            className={iconButton}
          >
            <Close size={20} />
          </button>
        </header>

        {loaded && !empty && (
          <div className="flex flex-none items-center justify-between border-b border-line px-7 pt-3.5 pb-3">
            <div
              role="tablist"
              aria-label="알림 보기"
              className="grid w-46 grid-cols-2 rounded-[14px] bg-surface-200 p-[3px]"
            >
              {["전체", `안 읽음 ${unread.length}`].map((label, i) => {
                const on = unreadOnly === (i === 1);
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setUnreadOnly(i === 1)}
                    className={`h-8 rounded-[11px] text-[14px] ${
                      on
                        ? "bg-surface-000 font-bold text-ink shadow-[0_1px_2px_rgba(15,23,34,0.10),0_2px_6px_rgba(15,23,34,0.06)]"
                        : "font-semibold text-ink-muted"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onReadAll}
              disabled={!unread.length}
              className="h-9 px-1 text-[14px] font-semibold text-brand-text disabled:text-ink-muted"
            >
              모두 읽음
            </button>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-7 scroll-slim">
          {data === "failed" ? (
            <LoadError what="알림 내역" onRetry={onRetry} />
          ) : !loaded ? (
            <Spinner label="알림 내역을 불러오고 있어요" />
          ) : empty ? (
            <EmptyState
              art="bell"
              title="아직 받은 알림이 없어요"
              action={
                <Link href="/settings" onClick={onClose} className={emptyLink}>
                  알림 설정 보기
                </Link>
              }
            >
              신청 예정으로 둔 공지의 마감·변경 알림이 오면 여기서 다시 볼 수 있어요.
            </EmptyState>
          ) : unreadOnly && !unread.length ? (
            <p className="py-16 text-center text-callout text-ink-muted">안 읽은 알림이 없어요.</p>
          ) : (
            <NotificationGroups
              items={unreadOnly ? unread : loaded.items}
              seenAt={loaded.seenAt}
              panel
              onPick={onClose}
            />
          )}
        </div>

        <footer className="flex flex-none items-center gap-1.5 border-t border-line px-7 pt-3.5 pb-4.5 text-[12px] leading-[17px] text-ink-muted">
          {empty ? (
            <>
              <Bell size={14} />
              최근 7일 동안 보낸 알림을 여기서 모아 보여드려요.
            </>
          ) : (
            "최근 7일 동안 보낸 알림이에요. 푸시를 놓쳐도 여기서 다시 볼 수 있어요."
          )}
        </footer>
      </aside>
    </>,
    document.body
  );
}
