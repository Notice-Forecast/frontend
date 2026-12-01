"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PcHeader from "@/components/PcHeader";
import { CalendarCheck, ChevronLeft, ChevronRight } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import {
  CheckBadge,
  MatchBadge,
  Muted,
  NeutralBadge,
  PageHeader,
  primaryButton,
} from "@/components/ui";
import { getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { KIND_LABEL } from "@/lib/kind";
import { splitMarks } from "@/lib/marks";
import { toReading } from "@/lib/noticeView";
import { getProfile } from "@/lib/profile";
import { useWide } from "@/lib/useWide";
import type { Reading } from "@/types/notice";

const SCAN_START = 0.36;
const SCAN_RUN = 8 * 0.945;
const ROW_GAP = 0.24;

// 스캐너가 지나가는 순간 형광펜을 칠하고, 그 형광펜이 나온 카드 칸을 띄운다
function syncToScan(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>("[data-scan-box]");
  if (!box) return;
  const set = (el: HTMLElement, t: number) => el.style.setProperty("--at", `${t.toFixed(2)}s`);
  const first = new Map<string, number>();
  for (const mark of box.querySelectorAll<HTMLElement>("[data-key]")) {
    const t = SCAN_START + ((mark.offsetTop + mark.offsetHeight / 2) / box.offsetHeight) * SCAN_RUN;
    set(mark, t);
    const key = mark.dataset.key!;
    if (!first.has(key)) first.set(key, t);
  }
  let later = SCAN_START + SCAN_RUN;
  let end = later;
  for (const row of root.querySelectorAll<HTMLElement>("[data-field]")) {
    const hit = first.get(row.dataset.field!);
    const t = hit === undefined ? (later += ROW_GAP) : hit + ROW_GAP;
    set(row, t);
    end = Math.max(end, t);
  }
  const verdict = root.querySelector<HTMLElement>(".read-verdict");
  if (verdict) set(verdict, end + 0.6);
}

function Verdict({ verdict }: Pick<Reading, "verdict">) {
  if (verdict === "planned") return <MatchBadge icon={CalendarCheck}>신청 예정</MatchBadge>;
  if (verdict === "info") return <NeutralBadge>안내</NeutralBadge>;
  if (verdict === "conditional") return <CheckBadge>조건부</CheckBadge>;
  if (verdict === "ineligible") return <NeutralBadge>해당 안 됨</NeutralBadge>;
  return <MatchBadge />;
}

const step = (n: number) => (
  <span
    className={`inline-grid size-5.5 place-items-center rounded-full text-[12px] ${n === 1 ? "bg-surface-200 text-ink" : "bg-brand-soft text-brand-text"}`}
  >
    {n}
  </span>
);

function Body({
  dept,
  posted,
  title,
  lines,
  evidence,
  fields,
  verdict,
  kind,
  href,
  wide,
}: Reading & { wide: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (root.current) syncToScan(root.current);
  }, []);
  const Title = wide ? "h2" : "h1";
  return (
    <div
      ref={root}
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] lg:items-start lg:border-t lg:border-line lg:pt-7"
    >
      <section className="px-5 pt-5 lg:p-0">
        <p className="mb-3.5 hidden items-center gap-2 text-[13px] font-bold text-ink-muted lg:flex">
          {step(1)}원문
        </p>
        <Muted>
          {dept} · {posted} 게시
        </Muted>
        <Title className="mt-1.5 text-title-2 lg:mt-1 lg:text-[22px] lg:leading-[30px] lg:font-bold lg:tracking-[-0.01em]">
          {title}
        </Title>
        <div
          data-scan-box
          className="relative mt-4 space-y-1.5 overflow-hidden rounded-md bg-surface-200 p-4 text-callout leading-6.5 shadow-(--shadow-inset)"
        >
          <span
            aria-hidden
            className="read-scan absolute inset-x-0 h-0.5 bg-linear-to-r from-transparent via-brand to-transparent shadow-[0_0_12px_var(--color-brand)]"
          />
          {lines.map((line, i) => {
            const parts = splitMarks(line);
            return (
              <p key={i} className={evidence ? "" : "text-ink-muted"}>
                {parts.map((part, j) =>
                  j % 2 ? (
                    <span key={j} data-key={part.split("::")[0]} className="read-hl">
                      {part.slice(part.indexOf("::") + 2)}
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

      <span aria-hidden className="hidden self-center justify-self-center text-[#8a919c] lg:block">
        <ChevronRight size={28} />
      </span>

      <section className="px-5 pt-7 lg:p-0">
        <div className="mb-2 flex items-center justify-between lg:mb-3.5">
          <h2 className="text-title-3 font-bold tracking-[-0.01em] lg:flex lg:items-center lg:gap-2 lg:text-[13px] lg:leading-[22px] lg:tracking-normal lg:text-ink-muted">
            <span className="hidden lg:contents">{step(2)}</span>
            행동 카드
          </h2>
          <span className="read-reading text-label whitespace-nowrap text-ink-muted">
            AI가 읽는 중…
          </span>
        </div>
        <div className="lg:rounded-[14px] lg:border lg:border-line lg:px-5.5 lg:py-1">
          {fields.map(([label, value]) => (
            <div
              key={label}
              data-field={label}
              className="read-in grid min-h-13 grid-cols-[52px_1fr] items-center gap-3 border-b border-line py-2 last:border-0 lg:min-h-14 lg:grid-cols-[64px_1fr]"
            >
              <span className="text-label text-ink-muted">{label}</span>
              <span className="text-body font-semibold lg:text-[16px]">{value}</span>
            </div>
          ))}
        </div>

        <div className="read-verdict mt-4 flex items-center justify-between rounded-md bg-caution-soft p-4">
          <span className="text-callout font-semibold text-caution-text">내 프로필과 대조</span>
          <span className="inline-flex items-center gap-2">
            <Verdict verdict={verdict} />
            {kind && (
              <span className="text-label font-bold text-caution-text">{KIND_LABEL[kind]}</span>
            )}
          </span>
        </div>
        <div className="lg:mt-5 lg:flex lg:items-center lg:gap-4">
          <Muted className="mt-3 lg:mt-0 lg:flex-1">
            AI가 정리한 정보예요. 신청 전에 원문을 꼭 확인하세요.
          </Muted>
          <Link
            href={href}
            className={`${primaryButton} mt-4 lg:mt-0 lg:h-12 lg:w-auto lg:flex-none lg:px-6 lg:text-[16px]`}
          >
            카드 자세히 보기
          </Link>
        </div>
      </section>
    </div>
  );
}

type State = { reading: Reading | null } | { error: "missing" | "failed" } | null;

export default function ReadingView({ id }: { id: number }) {
  const router = useRouter();
  const wide = useWide();
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getNotice(id), getProfile()])
      .then(([notice, profile]) =>
        profile ? setState({ reading: toReading(notice, profile) }) : router.replace("/onboarding")
      )
      .catch((e) =>
        setState({
          error: e instanceof ApiError && e.status === 404 ? "missing" : "failed",
        })
      );
  }, [id, version, router]);

  return (
    <div className="mx-auto max-w-content pb-10 lg:max-w-none">
      <PcHeader />
      <div className="lg:hidden">
        <PageHeader title="AI가 읽은 과정" back={`/notices/${id}`} />
      </div>
      <div className="lg:mx-auto lg:max-w-[min(75rem,calc(100%-4rem))]">
        <div className="hidden pt-4 pb-5 lg:block">
          <Link
            href={`/notices/${id}`}
            className="-ml-1 inline-flex min-h-9 items-center gap-1 text-[14px] font-semibold text-ink-muted"
          >
            <ChevronLeft size={18} />
            공지 상세
          </Link>
          <h1 className="mt-1 text-[28px] leading-9 font-bold tracking-[-0.01em]">
            AI가 공지를 읽은 과정
          </h1>
          <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">
            왼쪽 원문에서 표시한 문장이 오른쪽 행동 카드의 각 칸이 돼요.
          </p>
        </div>
        {!state ? (
          <Spinner label="공지를 불러오고 있어요" />
        ) : "reading" in state ? (
          state.reading ? (
            <Body {...state.reading} wide={wide} />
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
    </div>
  );
}
