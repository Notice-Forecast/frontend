"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, type ReactNode } from "react";

export default function ListTabs({
  tabs,
  slot,
}: {
  tabs: { href: string; label: string; count: number | string }[];
  slot?: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="공지 보기"
      className="flex gap-6 border-b border-line lg:max-w-full lg:gap-3.5 lg:overflow-x-auto lg:border-0 lg:[scrollbar-width:none] xl:gap-4.5"
    >
      {tabs.map(({ href, label, count }, i) => {
        const active = pathname === href;
        return (
          <Fragment key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-tap items-center px-0.5 text-body whitespace-nowrap lg:h-11 lg:text-[16px] ${
                active
                  ? "font-bold text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-ink"
                  : "font-semibold text-ink-muted"
              }`}
            >
              {label} {count}
            </Link>
            {i === 0 && slot}
          </Fragment>
        );
      })}
    </nav>
  );
}
