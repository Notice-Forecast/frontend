"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { WeatherDefs } from "@/components/WeatherIcon";
import { ArrowUpRight } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { PageHeader } from "@/components/ui";
import { getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { cacheNotices, getCachedNotice } from "@/lib/db";
import { toDetail } from "@/lib/noticeView";
import { getProfile, type Profile } from "@/lib/profile";
import { getSeen, markSeen, type Seen } from "@/lib/seen";
import { useWide } from "@/lib/useWide";
import { useNotices } from "../(list)/NoticesProvider";
import type { MyStatus, Notice } from "@/types/api";
import NoticeBody from "./NoticeBody";

interface Loaded {
  notice: Notice;
  profile: Profile;
  seen: Seen;
}

type State = Loaded | { error: "missing" | "failed" } | null;

async function load(id: number) {
  try {
    const notice = await getNotice(id);
    cacheNotices([notice]).catch(() => {});
    return notice;
  } catch (e) {
    const cached =
      e instanceof ApiError ? undefined : await getCachedNotice(id).catch(() => undefined);
    if (!cached) throw e;
    return cached;
  }
}

export default function NoticeView({ id, embedded }: { id: number; embedded?: boolean }) {
  const router = useRouter();
  const wide = useWide();
  const { reload } = useNotices();
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([load(id), getProfile()])
      .then(([notice, profile]) => {
        if (!profile) return router.replace("/onboarding");
        setState({ notice, profile, seen: getSeen() });
        markSeen(notice.id, notice.revision);
      })
      .catch((e) =>
        setState({
          error: e instanceof ApiError && e.status === 404 ? "missing" : "failed",
        })
      );
  }, [id, version, router]);

  useEffect(() => {
    if (wide && !embedded) router.replace(`/notices?id=${id}`);
  }, [wide, embedded, id, router]);

  const loaded = state && "notice" in state ? state : undefined;
  const detail = loaded && toDetail(loaded.notice, loaded.profile, loaded.seen);

  const onStatus = (myStatus: MyStatus | null) => {
    if (!loaded) return;
    const notice = { ...loaded.notice, myStatus };
    setState({ ...loaded, notice });
    cacheNotices([notice]).catch(() => {});
    reload();
  };

  const body = detail ? (
    <NoticeBody {...detail} onStatus={onStatus} />
  ) : !state ? (
    <Spinner label="공지를 불러오고 있어요" />
  ) : "error" in state && state.error === "missing" ? (
    <EmptyState art="clouds" title="공지를 찾을 수 없어요">
      삭제됐거나 주소가 바뀐 공지예요.
    </EmptyState>
  ) : (
    <LoadError
      what="공지"
      onRetry={() => {
        setState(null);
        setVersion((v) => v + 1);
      }}
    />
  );

  if (embedded) return body;

  return (
    <div className="mx-auto max-w-content">
      <WeatherDefs />
      <PageHeader
        title="공지"
        back="/notices"
        action={
          detail && !detail.unreadable ? (
            <a
              href={detail.url}
              target="_blank"
              rel="noreferrer"
              aria-label="원문 열기 (학교 홈페이지)"
              className="inline-flex h-tap items-center gap-0.5 rounded-md px-2.5 text-callout font-semibold text-brand-text"
            >
              원문
              <ArrowUpRight size={16} strokeWidth={2.2} />
            </a>
          ) : undefined
        }
      />
      {body}
    </div>
  );
}
