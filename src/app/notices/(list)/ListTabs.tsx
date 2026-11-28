"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ListTabs({
  tabs,
}: {
  tabs: { href: string; label: string; count: number | string }[];
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="공지 보기" className="flex gap-6 border-b border-line">
      {tabs.map(({ href, label, count }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex h-tap items-center px-0.5 text-body ${
              active
                ? "font-bold text-ink shadow-[inset_0_-2.5px_0_var(--color-ink)]"
                : "font-semibold text-ink-muted"
            }`}
          >
            {label} {count}
          </Link>
        );
      })}
    </nav>
  );
}
