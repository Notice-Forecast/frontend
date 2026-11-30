import Link from "next/link";
import Logo from "@/components/Logo";
import { Bell } from "@/components/icons";

const MENU = [
  { href: "/", label: "오늘" },
  { href: "/notices", label: "공지" },
  { href: "/forecast", label: "예보" },
];

export default function PcHeader() {
  return (
    <header className="relative z-10 hidden h-15 items-center gap-10 border-b border-white/8 bg-[rgba(10,12,18,0.22)] px-10 backdrop-blur-[16px] lg:flex">
      <Logo size={32} />
      <nav aria-label="주요 메뉴" className="flex gap-7">
        {MENU.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === "/" ? "page" : undefined}
            className="flex h-15 items-center text-body font-semibold text-ink/70 aria-[current=page]:font-bold aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2.5px_0_currentColor]"
          >
            {label}
          </Link>
        ))}
      </nav>
      <span className="flex-1" />
      <Link
        href="/notifications"
        aria-label="알림 내역"
        className="grid size-10 place-items-center rounded-[10px] bg-white/12 text-ink"
      >
        <Bell size={20} />
      </Link>
      <Link
        href="/settings"
        className="flex h-15 items-center px-1 text-body font-semibold text-ink/70"
      >
        내 정보
      </Link>
    </header>
  );
}
