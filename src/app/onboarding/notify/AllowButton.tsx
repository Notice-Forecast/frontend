"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { primaryButton } from "@/components/ui";
import { enablePush, type PushResult } from "@/lib/push";

const MESSAGE: Partial<Record<PushResult, string>> = {
  unsupported:
    "이 브라우저에서는 알림을 받을 수 없어요. 아이폰은 위 순서대로 홈 화면에 추가한 뒤 다시 눌러 주세요.",
  denied: "알림이 꺼져 있어요. 브라우저 설정에서 공지예보 알림을 허용해 주세요.",
};

export default function AllowButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  const allow = async () => {
    setBusy(true);
    const result = await enablePush().catch(() => undefined);
    if (result === "subscribed" || result === "granted") return router.push("/");
    setMessage((result && MESSAGE[result]) ?? "알림을 켜지 못했어요. 잠시 후 다시 눌러 주세요.");
    setBusy(false);
  };

  return (
    <>
      {message && (
        <p role="alert" className="text-center text-footnote leading-5 text-warning-text">
          {message}
        </p>
      )}
      <button type="button" onClick={allow} disabled={busy} className={primaryButton}>
        {busy ? "알림 켜는 중…" : "알림 허용하기"}
      </button>
    </>
  );
}
