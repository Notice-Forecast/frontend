"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteDevice } from "@/lib/api";
import { clearLocalData } from "@/lib/db";

export default function ResetButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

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
    <section className="mx-5 mt-10 border-t border-line pt-2">
      <button
        type="button"
        onClick={reset}
        disabled={busy}
        className="flex min-h-14 w-full items-center text-body text-warning-text disabled:opacity-60"
      >
        {busy ? "지우는 중…" : "이 브라우저의 정보 모두 지우기"}
      </button>
      {failed && (
        <p role="alert" className="text-footnote text-warning-text">
          서버에서 정보를 지우지 못해서 아무것도 지우지 않았어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </section>
  );
}
