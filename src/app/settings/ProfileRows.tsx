"use client";

import Link from "next/link";
import { ChevronRight } from "@/components/icons";
import { useProfile } from "@/lib/profile";

export default function ProfileRows() {
  const profile = useProfile();
  const label =
    profile === undefined ? "" : profile ? `${profile.dept} ${profile.grade}` : "입력 안 함";

  return (
    <Link
      href="/settings/profile"
      className="flex min-h-14 items-center justify-between gap-3 text-body text-ink"
    >
      <span className="flex-none">학과·학년·학적</span>
      <span className="inline-flex items-center gap-1.5 text-footnote text-ink-muted">
        <span className="text-right leading-[18px]">
          {label}
          {profile?.extraDepts?.length ? (
            <>
              <br />
              추가 전공 {profile.extraDepts.join(", ")}
            </>
          ) : null}
        </span>
        <ChevronRight size={18} />
      </span>
    </Link>
  );
}
