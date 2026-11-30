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
    <nav aria-label="공지 보기" className="flex gap-6 border-b border-line lg:gap-4.5 lg:border-0">
      {tabs.map(({ href, label, count }, i) => {
        const active = pathname === href;
        return (
          <Fragment key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-tap items-center px-0.5 text-body whitespace-nowrap lg:h-11 lg:text-[16px] ${
                active
                  ? "font-bold text-ink shadow-[inset_0_-2.5px_0_var(--color-ink)]"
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
