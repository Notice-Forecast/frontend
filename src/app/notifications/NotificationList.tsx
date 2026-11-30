"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import WeatherIcon, { WeatherDefs } from "@/components/WeatherIcon";
import { Gear, Rays } from "@/components/icons";
import { EmptyState, LoadError, Spinner, emptyLink } from "@/components/states";
import { PageHeader } from "@/components/ui";
import { getNotifications } from "@/lib/api";
import { clock, daysLeft, stamp, toTime } from "@/lib/dates";
import { getMeta, setMeta } from "@/lib/db";
import type { Kind } from "@/lib/kind";
import type { NotificationItem, NotificationType } from "@/types/api";

const TYPE: Record<NotificationType, { label: string; tone: string; kind?: Kind }> = {
  DEADLINE: { label: "마감 임박", tone: "text-warning-text", kind: "deadline" },
  PREP_START: { label: "준비 시작", tone: "text-caution-text", kind: "prep" },
  NEW_NOTICE: { label: "새 공지", tone: "text-brand-text", kind: "new" },
  NOTICE_CHANGED: { label: "공지 변경", tone: "text-brand-text", kind: "changed" },
  SERIES_POSTED: { label: "예보 게시", tone: "text-brand-text" },
};

const sinceMonday = () => (new Date(Date.now() + 9 * 3600_000).getUTCDay() + 6) % 7;

const dayLabel = (at: string) => {
  const ago = -daysLeft(at);
  if (ago <= 0) return "오늘";
  if (ago === 1) return "어제";
  return ago <= sinceMonday() ? "이번 주" : "지난주";
};

const hrefOf = (n: NotificationItem) => (n.noticeId ? `/notices/${n.noticeId}` : undefined);

function Row({ n, unread }: { n: NotificationItem; unread: boolean }) {
  const { label, tone, kind } = TYPE[n.type] ?? TYPE.NEW_NOTICE;
  const href = hrefOf(n);
  const body: ReactNode = (
    <>
      <span className="mt-0.5 flex-none">
        {kind ? (
          <WeatherIcon kind={kind} size={24} />
        ) : (
          <span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand-text">
            <Rays size={14} strokeWidth={2.2} />
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`flex justify-between text-caption font-bold ${tone}`}>
          {label}
          <span className="font-normal text-ink-muted tabular-nums">
            {dayLabel(n.sentAt) === "오늘" ? clock(n.sentAt) : stamp(n.sentAt)}
          </span>
        </span>
        <span className="mt-0.5 block text-body leading-[22px] font-semibold">
          {n.title ?? label}
        </span>
        {n.body && <span className="mt-0.5 line-clamp-3 text-footnote text-ink-muted">{n.body}</span>}
      </span>
      {unread ? (
        <span aria-label="읽지 않음" className="mt-2 size-2 flex-none rounded-full bg-brand" />
      ) : (
        <span className="w-2 flex-none" />
      )}
    </>
  );
  const className = "flex gap-3 py-3.5 text-ink";

  return (
    <li className="border-b border-line last:border-0">
      {href ? (
        <Link href={href} className={className}>
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  );
}

type State = { items: NotificationItem[]; seenAt: number } | "failed" | null;

export default function NotificationList() {
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getNotifications(), getMeta("notificationsSeenAt")])
      .then(([{ items }, seen]) => {
        setState({ items, seenAt: seen ? toTime(seen) : 0 });
        setMeta("notificationsSeenAt", new Date().toISOString());
      })
      .catch(() => setState("failed"));
  }, [version]);

  const groups = new Map<string, NotificationItem[]>();
  if (state && state !== "failed")
    for (const n of [...state.items].sort((a, b) => toTime(b.sentAt) - toTime(a.sentAt)))
      groups.set(dayLabel(n.sentAt), [...(groups.get(dayLabel(n.sentAt)) ?? []), n]);

  return (
    <div className="mx-auto max-w-content pb-10">
      <WeatherDefs />
      <PageHeader
        title="알림 내역"
        back="/"
        action={
          <Link
            href="/settings"
            aria-label="알림 설정"
            className="grid size-tap place-items-center rounded-md text-ink"
          >
            <Gear size={22} />
          </Link>
        }
      />
      {state === "failed" ? (
        <LoadError
          what="알림 내역"
          onRetry={() => {
            setState(null);
            setVersion((v) => v + 1);
          }}
        />
      ) : !state ? (
        <Spinner label="알림 내역을 불러오고 있어요" />
      ) : !state.items.length ? (
        <EmptyState
          art="bell"
          title="아직 받은 알림이 없어요"
          action={
            <Link href="/settings" className={emptyLink}>
              알림 설정 보기
            </Link>
          }
        >
          신청 예정으로 둔 공지의 마감·변경 알림이 오면 여기서 다시 볼 수 있어요.
        </EmptyState>
      ) : (
        <main className="px-5">
          <p className="mt-3 rounded-sm bg-surface-200 px-3 py-2.5 text-footnote text-ink-muted">
            최근 7일 동안 보낸 알림이에요. 푸시를 놓쳐도 여기서 다시 볼 수 있어요.
          </p>
          {[...groups].map(([label, items]) => (
            <section key={label}>
              <h2 className="pt-5 text-footnote font-semibold text-ink-muted">{label}</h2>
              <ul>
                {items.map((n) => (
                  <Row key={n.id} n={n} unread={toTime(n.sentAt) > state.seenAt} />
                ))}
              </ul>
            </section>
          ))}
        </main>
      )}
    </div>
  );
}
