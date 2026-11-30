"use client";

import { useEffect } from "react";
import { SW_URL, syncPush } from "@/lib/push";

const enabled =
  process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_SW === "true";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!enabled || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register(SW_URL, { updateViaCache: "none" })
      .then(syncPush)
      .catch(console.error);
  }, []);

  return null;
}
