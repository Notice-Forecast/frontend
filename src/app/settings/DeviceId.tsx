"use client";

import { useEffect, useState } from "react";
import { getMeta } from "@/lib/db";

export default function DeviceId() {
  const [id, setId] = useState<string>();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getMeta("deviceId").then(setId);
  }, []);

  if (!id) return null;
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(id).then(() => setCopied(true))}
      className="mx-5 mt-8 block min-h-tap text-left text-footnote break-all text-ink-muted"
    >
      기기 ID {id} · {copied ? "복사했어요" : "눌러서 복사"}
    </button>
  );
}
