"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Calendar, Cloud, List, User } from "./icons";

const TABS = [
  { href: "/", label: "오늘", Icon: Cloud },
  { href: "/notices", label: "공지", Icon: List },
  { href: "/forecast", label: "예보", Icon: Calendar },
  { href: "/settings", label: "내 정보", Icon: User },
] as const;

const tabOf = (path: string) =>
  path === "/" || path.startsWith("/home/")
    ? 0
    : ["/notices", "/notices/hidden", "/notices/dismissed"].includes(path)
      ? 1
      : path === "/forecast"
        ? 2
        : path === "/settings"
          ? 3
          : -1;

let theme: string | undefined;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const setTheme = (next?: string) => {
  theme = next;
  listeners.forEach((fn) => fn());
};

export function NavTheme({ sky }: { sky: string }) {
  useEffect(() => {
    setTheme(sky);
    return () => setTheme(undefined);
  }, [sky]);
  return null;
}

export default function TabBar() {
  const index = tabOf(usePathname());
  const sky = useSyncExternalStore(
    subscribe,
    () => theme,
    () => undefined
  );
  const [at, setAt] = useState(index);
  const [prev, setPrev] = useState(index);
  const [moving, setMoving] = useState(false);

  if (index !== prev) {
    setPrev(index);
    if (index >= 0 && index !== at) {
      setAt(index);
      setMoving(prev >= 0);
    }
  }

  useEffect(() => {
    if (!moving) return;
    const timer = setTimeout(() => setMoving(false), 260);
    return () => clearTimeout(timer);
  }, [moving, at]);

  if (index < 0) return null;

  const select = (i: number) => {
    if (i === at) return;
    setAt(i);
    setMoving(true);
  };

  return (
    <div
      data-theme={sky}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-(--nav-fade) from-60% to-transparent px-4 pt-10 pb-[calc(20px+env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-phone"
    >
      <nav
        aria-label="주요 메뉴"
        className="pointer-events-auto relative mx-auto grid grid-cols-4 rounded-xl bg-(--nav) p-1.5 shadow-(--shadow-pop) backdrop-blur-xl backdrop-saturate-150"
      >
        <span
          aria-hidden
          className={`absolute inset-y-1.5 left-1.5 w-[calc((100%-12px)/4)] rounded-lg transition-[transform,background-color,box-shadow] duration-[260ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] motion-reduce:transition-none ${
            moving
              ? "bg-(--nav-glass) shadow-[0_6px_20px_rgba(15,23,34,0.18),inset_0_0_0_1px_rgba(255,255,255,0.6)] backdrop-blur-[2px]"
              : "bg-(--nav-active)"
          }`}
          style={{ transform: `translateX(${at * 100}%) scale(${moving ? "1.3, 1.25" : "1"})` }}
        />
        {TABS.map(({ href, label, Icon }, i) => (
          <Link
            key={href}
            href={href}
            onClick={() => select(i)}
            aria-current={i === index ? "page" : undefined}
            className={`relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-lg text-caption font-semibold transition-colors duration-200 ${
              i === at ? "text-brand-text" : "text-ink-muted"
            }`}
          >
            <Icon size={22} strokeWidth={i === at ? 2.4 : 2} />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
