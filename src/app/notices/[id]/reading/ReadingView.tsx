"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { CalendarCheck } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { CheckBadge, MatchBadge, Muted, NeutralBadge, PageHeader, primaryButton } from "@/components/ui";
import { getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { KIND_LABEL } from "@/lib/kind";
import { splitMarks } from "@/lib/marks";
import { toReading } from "@/lib/noticeView";
import { getProfile } from "@/lib/profile";
import type { Reading } from "@/types/notice";

const at = (step: number) => 1.68 + step * 1.44;
const delay = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;

function Verdict({ verdict }: Pick<Reading, "verdict">) {
  if (verdict === "planned") return <MatchBadge icon={CalendarCheck}>신청 예정</MatchBadge>;
  if (verdict === "info") return <NeutralBadge>안내</NeutralBadge>;
  if (verdict === "conditional") return <CheckBadge>조건부</CheckBadge>;
  if (verdict === "ineligible") return <NeutralBadge>해당 안 됨</NeutralBadge>;
  return <MatchBadge />;
}

function Body({ dept, posted, title, lines, evidence, fields, verdict, kind, href }: Reading) {
  let mark = 0;
  return (
    <>
      <section className="px-5 pt-5">
        <Muted>
          {dept} · {posted} 게시
        </Muted>
        <h1 className="mt-1.5 text-title-2">{title}</h1>
        <div className="relative mt-4 space-y-1.5 overflow-hidden rounded-md bg-surface-200 p-4 text-callout leading-6.5 shadow-(--shadow-inset)">
          <span
            aria-hidden
            className="read-scan absolute inset-x-0 h-0.5 bg-linear-to-r from-transparent via-brand to-transparent shadow-[0_0_12px_var(--color-brand)]"
          />
          {lines.map((line, i) => {
            const parts = splitMarks(line);
            return (
              <p key={i} className={parts.length > 1 ? "" : "text-ink-muted"}>
                {parts.map((part, j) =>
                  j % 2 ? (
                    <span key={j} className="read-hl" style={delay(at(mark++))}>
                      {part}
                    </span>
                  ) : (
                    part
                  )
                )}
              </p>
            );
          })}
        </div>
      </section>

      <section className="px-5 pt-7">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-title-3 font-bold tracking-[-0.01em]">행동 카드</h2>
          <span className="relative text-label text-ink-muted">
            <span className="read-reading absolute right-0 whitespace-nowrap">AI가 읽는 중…</span>
            <span className="read-done whitespace-nowrap">
              {evidence ? `근거 ${evidence}문장 연결됨` : "정리 완료"}
            </span>
          </span>
        </div>
        {fields.map(([label, value], i) => (
          <div
            key={label}
            className="read-in grid min-h-13 grid-cols-[52px_1fr] items-center gap-3 border-b border-line py-2 last:border-0"
            style={delay(at(i) + 0.48)}
          >
            <span className="text-label text-ink-muted">{label}</span>
            <span className="text-body font-semibold">{value}</span>
          </div>
        ))}

        <div className="read-verdict mt-4 flex items-center justify-between rounded-md bg-caution-soft p-4">
          <span className="text-callout font-semibold text-caution-text">내 프로필과 대조</span>
          <span className="inline-flex items-center gap-2">
            <Verdict verdict={verdict} />
            {kind && (
              <span className="text-label font-bold text-caution-text">{KIND_LABEL[kind]}</span>
            )}
          </span>
        </div>
        <Muted className="mt-3">AI가 정리한 정보예요. 신청 전에 원문을 꼭 확인하세요.</Muted>
        <Link href={href} className={`${primaryButton} mt-4`}>
          카드 자세히 보기
        </Link>
      </section>
    </>
  );
}

type State = { reading: Reading | null } | { error: "missing" | "failed" } | null;

export default function ReadingView({ id }: { id: number }) {
  const router = useRouter();
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getNotice(id), getProfile()])
      .then(([notice, profile]) =>
        profile ? setState({ reading: toReading(notice, profile) }) : router.replace("/onboarding")
      )
      .catch((e) =>
        setState({
          error: e instanceof ApiError && e.code === "NOTICE_NOT_FOUND" ? "missing" : "failed",
        })
      );
  }, [id, version, router]);

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="AI가 읽은 과정" back={`/notices/${id}`} />
      {!state ? (
        <Spinner label="공지를 불러오고 있어요" />
      ) : "reading" in state ? (
        state.reading ? (
          <Body {...state.reading} />
        ) : (
          <EmptyState art="clouds" title="AI가 정리하지 못한 공지예요">
            본문을 읽을 수 없어서 정리 과정을 보여 드릴 수 없어요. 원문에서 직접 확인해 주세요.
          </EmptyState>
        )
      ) : state.error === "missing" ? (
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
