import Link from "next/link";
import { Calendar, Cloud, List, User } from "./icons";

const TABS = [
  { key: "today", href: "/", label: "오늘", Icon: Cloud },
  { key: "notices", href: "/notices", label: "공지", Icon: List },
  { key: "forecast", href: "/forecast", label: "예보", Icon: Calendar },
  { key: "me", href: "/settings", label: "내 정보", Icon: User },
] as const;

export type Tab = (typeof TABS)[number]["key"];

export default function TabBar({ current }: { current: Tab }) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-4 bottom-[calc(20px+env(safe-area-inset-bottom))] z-10 mx-auto grid sm:max-w-[calc(var(--container-phone)-32px)] grid-cols-4 rounded-xl bg-(--nav) p-1.5 shadow-(--shadow-pop) backdrop-blur-xl backdrop-saturate-150"
    >
      {TABS.map(({ key, href, label, Icon }) => {
        const active = key === current;
        return (
          <Link
            key={key}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-lg text-caption font-semibold ${
              active ? "bg-(--nav-active) text-ink" : "text-ink-muted"
            }`}
          >
            <Icon size={22} strokeWidth={active ? 2.4 : 2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
