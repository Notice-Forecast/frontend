"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "./icons";

export default function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      aria-label="뒤로"
      onClick={() => (history.length > 1 ? router.back() : router.push(fallback))}
      className="grid size-tap place-items-center rounded-md"
    >
      <ChevronLeft size={22} />
    </button>
  );
}
