"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { getAllNotices } from "@/lib/api";
import { sortNotices } from "@/lib/noticeView";
import { getProfile, type Profile } from "@/lib/profile";

type Sorted = ReturnType<typeof sortNotices>;

interface Data extends Sorted {
  total: number;
  basis: string;
}

interface State {
  data?: Data;
  failed: boolean;
  reload: () => void;
}

const Ctx = createContext<State>({ failed: false, reload: () => {} });

export const useNotices = () => use(Ctx);

const basisOf = (p: Profile) =>
  [
    p.dept,
    p.extraDepts.length ? `추가 전공 ${p.extraDepts.join(", ")}` : "",
    p.grade,
    `학부 ${p.status}`,
  ]
    .filter(Boolean)
    .join(" · ");

async function load(): Promise<Data | null> {
  const profile = await getProfile();
  if (!profile) return null;
  const [open, tidied] = await Promise.all([
    getAllNotices(),
    getAllNotices({ myStatus: "APPLIED,DISMISSED", includeDismissed: true, openOnly: false }),
  ]);
  return {
    ...sortNotices([...open, ...tidied], profile),
    total: open.length,
    basis: basisOf(profile),
  };
}

export default function NoticesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<Data>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    load()
      .then((d) => (d ? setData(d) : router.replace("/onboarding")))
      .catch(() => setFailed(true));
  }, [router, version]);

  const reload = () => {
    setFailed(false);
    setData(undefined);
    setVersion((v) => v + 1);
  };

  return <Ctx value={{ data, failed, reload }}>{children}</Ctx>;
}
