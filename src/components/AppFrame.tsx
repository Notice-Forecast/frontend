"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export const isWideRoute = (path: string) =>
  path === "/" || path.startsWith("/home/") || path.startsWith("/onboarding");

export default function AppFrame({ children }: { children: ReactNode }) {
  const wide = isWideRoute(usePathname());
  return (
    <div
      className={`relative mx-auto min-h-dvh bg-surface-000 sm:max-w-phone sm:shadow-(--shadow-pop) ${
        wide ? "lg:max-w-none lg:shadow-none" : ""
      }`}
    >
      {children}
    </div>
  );
}
