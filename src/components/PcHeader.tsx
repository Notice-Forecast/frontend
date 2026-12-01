"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import AlertsPanel from "@/app/notifications/AlertsPanel";
import { loadNotifications, markSeen, type Loaded } from "@/app/notifications/NotificationList";
import Logo from "@/components/Logo";
import { Bell } from "@/components/icons";
import { toTime } from "@/lib/dates";
import { useWide } from "@/lib/useWide";

const MENU = [
  { href: "/", label: "오늘" },
  { href: "/notices", label: "공지" },
  { href: "/forecast", label: "예보" },
];

const isHere = (path: string, href: string) =>
  href === "/" ? path === "/" || path.startsWith("/home/") : path.startsWith(href);

export default function PcHeader({ sky }: { sky?: boolean }) {
  const path = usePathname();
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState<Loaded | "failed" | null>(null);
  const [version, setVersion] = useState(0);
  const bell = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!wide) return;
    loadNotifications().then(setAlerts, () => setAlerts("failed"));
  }, [wide, version]);

  const readAll = useCallback(
    () => setAlerts((a) => (a && a !== "failed" ? { ...a, seenAt: markSeen() } : a)),
    []
  );

  const close = useCallback(() => {
    setOpen(false);
    readAll();
    bell.current?.focus();
  }, [readAll]);

  const unread =
    alerts && alerts !== "failed"
      ? alerts.items.filter((n) => toTime(n.sentAt) > alerts.seenAt).length
      : 0;

  const link = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={isHere(path, href) ? "page" : undefined}
      className={`relative flex items-center px-1 text-[16px] font-semibold aria-[current=page]:font-bold aria-[current=page]:text-ink aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-[2.5px] aria-[current=page]:after:bg-current ${
        sky ? "h-15 text-ink/72" : "h-16 text-ink-muted"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header
      className={`relative z-10 hidden flex-none items-center gap-10 border-b px-10 lg:flex ${
        sky
          ? "h-15 border-white/8 bg-[rgba(10,12,18,0.22)] backdrop-blur-[16px]"
          : "h-16 border-line bg-surface-000"
      }`}
    >
      <Link href="/" aria-label="오늘로 가기" className="flex text-ink">
        <Logo size={32} tile />
      </Link>
      <nav aria-label="주요 메뉴" className="flex gap-7">
        {MENU.map(({ href, label }) => link(href, label))}
      </nav>
      <span className="flex-1" />
      <div className="flex items-center gap-3">
        <button
          ref={bell}
          type="button"
          onClick={() => {
            if (open) return close();
            setOpen(true);
            setVersion((v) => v + 1);
          }}
          aria-label={unread ? `알림 내역 · 새 알림 ${unread}개` : "알림 내역"}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={`relative grid size-10 place-items-center rounded-[10px] text-ink ${sky ? "bg-white/12" : ""}`}
        >
          <Bell size={20} />
          {unread > 0 && (
            <span
              className={`absolute top-2 right-[9px] size-2 rounded-full bg-warning ${sky ? "" : "shadow-[0_0_0_2px_var(--color-surface-000)]"}`}
            />
          )}
        </button>
        {open && (
          <AlertsPanel
            data={alerts}
            sky={sky}
            onClose={close}
            onRetry={() => setVersion((v) => v + 1)}
            onReadAll={readAll}
          />
        )}
        {link("/settings", "내 정보")}
      </div>
    </header>
  );
}
