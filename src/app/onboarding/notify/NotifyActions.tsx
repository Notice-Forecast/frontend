"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Info } from "@/components/icons";
import { primaryButton, secondaryButton } from "@/components/ui";
import { setAllAlerts } from "@/lib/alerts";
import { enablePush, markNotifyAsked, type PushResult } from "@/lib/push";

const MESSAGE: Partial<Record<PushResult, string>> = {
  unsupported:
    "이 브라우저에서는 알림을 받을 수 없어요. 아이폰은 위 순서대로 홈 화면에 추가한 뒤 다시 눌러 주세요.",
  denied: "알림이 꺼져 있어요. 브라우저 설정에서 공지예보 알림을 허용한 뒤 다시 눌러 주세요.",
};

export default function NotifyActions() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();

  useEffect(markNotifyAsked, []);

  const allow = async () => {
    setBusy(true);
    const result = await enablePush().catch(() => undefined);
    if (result === "subscribed" || result === "granted") {
      await setAllAlerts(true).catch(() => {});
      return router.push("/");
    }
    setMessage((result && MESSAGE[result]) ?? "알림을 켜지 못했어요. 잠시 후 다시 눌러 주세요.");
    setBusy(false);
  };

  const later = async () => {
    setBusy(true);
    await setAllAlerts(false).catch(() => {});
    router.push("/");
  };

  return (
    <>
      {message && (
        <p
          role="alert"
          className="mb-3 flex items-start gap-1.5 text-callout font-semibold text-warning-text lg:col-span-3 lg:mb-2"
        >
          <Info size={18} strokeWidth={2.2} className="mt-0.5 flex-none rotate-180" />
          <span className="text-pretty">{message}</span>
        </p>
      )}
      <button
        type="button"
        onClick={allow}
        disabled={busy}
        className={`${primaryButton} lg:col-start-3 lg:row-start-2 lg:w-auto lg:px-8`}
      >
        {busy ? "알림 켜는 중…" : "알림 허용하기"}
      </button>
      <button
        type="button"
        onClick={later}
        disabled={busy}
        className={`${secondaryButton} lg:col-start-1 lg:row-start-2 lg:h-tap lg:border-0 lg:bg-transparent lg:px-0 lg:text-[15px] lg:font-semibold lg:text-ink-muted lg:underline lg:underline-offset-3`}
      >
        나중에 할게요
      </button>
    </>
  );
}
