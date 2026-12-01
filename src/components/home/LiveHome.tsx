"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAllNotices, getCachedDetail, getForecasts } from "@/lib/api";
import { cacheNotices } from "@/lib/db";
import { buildBriefing, needsDetail } from "@/lib/briefing";
import { forecastCard } from "@/lib/forecastView";
import { getSeen } from "@/lib/seen";
import { getProfile } from "@/lib/profile";
import { shouldAskNotify } from "@/lib/push";
import type { Briefing } from "@/types/briefing";
import HomeScreen from "./HomeScreen";
import { useResume } from "@/lib/useResume";

async function load() {
  const profile = await getProfile();
  if (!profile) return null;
  const [open, applied, forecasts] = await Promise.all([
    getAllNotices(),
    getAllNotices({ myStatus: "APPLIED", openOnly: false }),
    getForecasts().catch(() => null),
  ]);
  const details = await Promise.all(
    open
      .filter((n) => needsDetail(n))
      .slice(0, 12)
      .map((n) => getCachedDetail(n.id).catch(() => null))
  ).then((list) => list.filter((d) => d !== null));
  cacheNotices(details).catch(() => {});
  return {
    ...buildBriefing(
      open,
      details,
      applied,
      profile,
      getSeen()
    ),
    forecast: forecasts ? forecastCard(forecasts) : undefined,
  };
}

export default function LiveHome() {
  const router = useRouter();
  const [briefing, setBriefing] = useState<Briefing>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useResume(() => setVersion((v) => v + 1));

  useEffect(() => {
    if (shouldAskNotify()) return router.replace("/onboarding/notify");
    load()
      .then((b) => (b ? setBriefing(b) : router.replace("/onboarding")))
      .catch(() => setFailed(true));
  }, [router, version]);

  return (
    <HomeScreen
      briefing={briefing}
      failed={failed}
      onRetry={() => {
        setFailed(false);
        setVersion((v) => v + 1);
      }}
    />
  );
}
