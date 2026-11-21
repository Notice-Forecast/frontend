"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed: boolean;
  children: ReactNode;
}

/**
 * 접근성 기준을 준수하는 칩 컴포넌트 (aria-pressed + 최소 44px 터치 영역)
 */
export function Chip({ pressed, children, className = "", ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors ${
        pressed
          ? "border-neutral-900 bg-neutral-900 text-white"
          : "border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface TabButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  children: ReactNode;
}

/**
 * 접근성 기준을 준수하는 탭 컴포넌트 (role="tab" + aria-selected + 최소 44px 터치 영역)
 */
export function TabButton({ selected, children, className = "", ...props }: TabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-b-2 px-4 text-sm font-semibold transition-colors ${
        selected
          ? "border-neutral-900 text-neutral-900"
          : "border-transparent text-neutral-500 hover:text-neutral-800"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
