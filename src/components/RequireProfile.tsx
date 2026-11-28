"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/profile";

export default function RequireProfile({ children }: { children: ReactNode }) {
  const router = useRouter();
  const profile = useProfile();

  useEffect(() => {
    if (profile === null) router.replace("/onboarding");
  }, [profile, router]);

  return profile ? children : null;
}
