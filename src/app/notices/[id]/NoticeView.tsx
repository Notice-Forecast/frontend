"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { WeatherDefs } from "@/components/WeatherIcon";
import { ArrowUpRight } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { PageHeader } from "@/components/ui";
import { getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { toDetail } from "@/lib/noticeView";
import { getProfile } from "@/lib/profile";
import { getSeen, markSeen } from "@/lib/seen";
import type { NoticeDetail } from "@/types/notice";
import NoticeBody from "./NoticeBody";

type State = { detail: NoticeDetail } | { error: "missing" | "failed" } | null;

export default function NoticeView({ id }: { id: number }) {
  const router = useRouter();
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getNotice(id), getProfile()])
      .then(([notice, profile]) => {
        if (!profile) return router.replace("/onboarding");
        setState({ detail: toDetail(notice, profile, getSeen()) });
        markSeen(notice.id, notice.revision);
      })
      .catch((e) =>
        setState({
          error: e instanceof ApiError && e.code === "NOTICE_NOT_FOUND" ? "missing" : "failed",
        })
      );
  }, [id, version, router]);

  const detail = state && "detail" in state ? state.detail : undefined;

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
      {detail ? (
        <NoticeBody {...detail} />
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
      )}
    </div>
  );
}
