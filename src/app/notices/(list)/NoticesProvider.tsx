"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { getAllNotices } from "@/lib/api";
import { sortNotices } from "@/lib/noticeView";
import { getProfile } from "@/lib/profile";
import { getSeen } from "@/lib/seen";
import { useResume } from "@/lib/useResume";

type Data = ReturnType<typeof sortNotices>;

interface State {
  data?: Data;
  failed: boolean;
  reload: () => void;
}

const Ctx = createContext<State>({ failed: false, reload: () => {} });

export const useNotices = () => use(Ctx);

async function load(): Promise<Data | null> {
  const profile = await getProfile();
  if (!profile) return null;
  const [open, tidied] = await Promise.all([
    getAllNotices(),
    getAllNotices({ myStatus: "APPLIED,DISMISSED", includeDismissed: true, openOnly: false }),
  ]);
  const byId = new Map([...open, ...tidied].map((n) => [n.id, n]));
  return sortNotices([...byId.values()], profile, getSeen());
}

export default function NoticesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<Data>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useResume(() => setVersion((v) => v + 1));

  useEffect(() => {
    load()
      .then((d) => (d ? setData(d) : router.replace("/onboarding")))
      .catch(() => setFailed(true));
  }, [router, version]);

  const reload = () => {
    setFailed(false);
    setVersion((v) => v + 1);
  };

  return <Ctx value={{ data, failed, reload }}>{children}</Ctx>;
}
