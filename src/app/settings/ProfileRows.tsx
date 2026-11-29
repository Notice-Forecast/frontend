"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight } from "@/components/icons";
import { deleteDevice } from "@/lib/api";
import { clearLocalData } from "@/lib/db";
import { useProfile } from "@/lib/profile";

const row =
  "flex min-h-14 items-center justify-between gap-3 border-b border-line text-body last:border-0";

export default function ProfileRows() {
  const router = useRouter();
  const profile = useProfile();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const label =
    profile === undefined ? "" : profile ? `${profile.dept} ${profile.grade}` : "입력 안 함";

  const reset = async () => {
    if (!confirm("학과·학년·학적과 신청 예정 기록을 모두 지울까요? 되돌릴 수 없어요.")) return;
    setBusy(true);
    setFailed(false);
    try {
      await deleteDevice();
    } catch {
      setFailed(true);
      setBusy(false);
      return;
    }
    await clearLocalData().catch(() => {});
    router.push("/onboarding");
  };

  return (
    <>
      <Link href="/settings/profile" className={`${row} text-ink`}>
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
      <button
        type="button"
        onClick={reset}
        disabled={busy}
        className={`${row} w-full text-warning-text disabled:opacity-60`}
      >
        {busy ? "지우는 중…" : "이 브라우저의 정보 모두 지우기"}
        <ChevronRight size={18} className="text-ink-muted" />
      </button>
      {failed && (
        <p role="alert" className="mt-2 text-footnote text-warning-text">
          서버에서 정보를 지우지 못해서 아무것도 지우지 않았어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </>
  );
}
