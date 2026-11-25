"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import WeatherIcon, { WeatherDefs } from "@/components/WeatherIcon";
import { ExternalLink } from "@/components/icons";
import { EmptyState, LoadError, NoticeDetailSkeleton } from "@/components/states";
import { PageHeader } from "@/components/ui";
import { getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { toDetail } from "@/lib/noticeView";
import { getProfile } from "@/lib/profile";
import type { NoticeDetail } from "@/types/notice";
import NoticeBody from "./NoticeBody";

type State = { detail: NoticeDetail } | { error: "missing" | "failed" } | null;

export default function NoticeView({ id }: { id: number }) {
  const router = useRouter();
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getNotice(id), getProfile()])
      .then(([notice, profile]) =>
        profile ? setState({ detail: toDetail(notice, profile) }) : router.replace("/onboarding")
      )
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
              aria-label="원문 열기"
              className="grid size-tap place-items-center rounded-md text-ink"
            >
              <ExternalLink />
            </a>
          ) : undefined
        }
      />
      {detail ? (
        <NoticeBody {...detail} />
      ) : !state ? (
        <NoticeDetailSkeleton />
      ) : "error" in state && state.error === "missing" ? (
        <EmptyState art={<WeatherIcon kind="ref" size={60} />} title="공지를 찾을 수 없어요">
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
