"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { Info } from "@/components/icons";
import { MatchBadge, Muted, PageHeader, Row, Section } from "@/components/ui";
import { getForecast, getForecasts, getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { toForecast } from "@/lib/forecastView";
import { deptName } from "@/lib/noticeView";
import type { FollowSource } from "@/types/api";
import { useWide } from "@/lib/useWide";
import type { Forecast } from "@/types/forecast";
import Subscription, { FollowBar, useFollow, type Follow } from "./Subscription";

interface Loaded {
  forecast: Forecast;
  dept: string | null;
  source: FollowSource | null;
  suggested: boolean;
}

type State = Loaded | { error: "missing" | "failed" } | null;

export default function ForecastView({
  id,
  embedded,
  follow,
}: {
  id: number;
  embedded?: boolean;
  follow?: Follow;
}) {
  const router = useRouter();
  const wide = useWide();
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getForecast(id), getForecasts().catch(() => null)])
      .then(async ([detail, list]) => {
        const forecast = toForecast(detail);
        const last =
          !detail.department && forecast.latestNoticeId
            ? await getNotice(forecast.latestNoticeId).catch(() => null)
            : null;
        setState({
          forecast,
          dept: detail.department ?? (last && deptName(last)),
          source: detail.follow
            ? (detail.follow.source ??
              list?.following.find((f) => f.seriesId === id)?.source ??
              "MANUAL")
            : null,
          suggested: Boolean(list?.recommended.some((f) => f.seriesId === id)),
        });
      })
      .catch((e) =>
        setState({
          error: e instanceof ApiError && e.status === 404 ? "missing" : "failed",
        })
      );
  }, [id, version]);

  useEffect(() => {
    if (wide && !embedded) router.replace(`/forecast?id=${id}`);
  }, [wide, embedded, id, router]);

  const body = !state ? (
    <Spinner label="예보를 불러오고 있어요" />
  ) : "forecast" in state ? (
    <Body key={`${id}-${state.source}`} {...state} follow={follow} />
  ) : state.error === "missing" ? (
    <EmptyState art="search" title="예보를 찾을 수 없어요">
      없어졌거나 주소가 바뀐 예보예요.
    </EmptyState>
  ) : (
    <LoadError
      what="예보"
      onRetry={() => {
        setState(null);
        setVersion((v) => v + 1);
      }}
    />
  );

  if (embedded) return body;

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="예보" back="/forecast" />
      {body}
    </div>
  );
}

function Body({ forecast, dept, source, suggested, follow }: Loaded & { follow?: Follow }) {
  const {
    id,
    title,
    hero,
    range,
    confidence,
    warning,
    bar,
    axis,
    history,
    pastCount,
    pattern,
    prep,
  } = forecast;

  const sub = useFollow(id, source, suggested, follow);

  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-7 pb-8 lg:border-b-0 lg:pb-2">
        <p className="mb-3 hidden items-center gap-2 lg:flex">
          {sub.source && <MatchBadge small>공지 예보</MatchBadge>}
          {dept && <span className="text-[13px] font-semibold text-ink-muted">{dept}</span>}
        </p>
        <p className="flex flex-wrap items-center gap-x-2 text-headline lg:text-[26px] lg:leading-[35px] lg:font-bold">
          {title}
          {dept && (
            <span className="text-footnote font-semibold text-ink-muted lg:hidden">{dept}</span>
          )}
        </p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-hero-number tabular-nums lg:text-[72px] lg:leading-none">
            {hero[0]}
          </span>
          <span className="text-hero-condition font-semibold">{hero[1]}</span>
        </p>
        <p className="mt-3 text-body text-ink-muted">
          {range ? `${range} · ` : ""}신뢰도 {confidence}
        </p>
        {warning && (
          <p className="mt-3.5 flex items-start gap-2 rounded-md bg-surface-200 px-3.5 py-3 text-callout">
            <Info size={18} className="mt-0.5 flex-none rotate-180" />
            {warning}
          </p>
        )}
      </section>

      {bar && axis && (
        <Section title="예상 게시 기간" className="lg:pt-4 lg:[&>h2]:sr-only">
          <div className="relative mt-2.5 h-1.5 rounded-full bg-surface-200 shadow-(--shadow-inset) lg:h-2.5 lg:shadow-none">
            <span
              className="absolute inset-y-0 rounded-full ring-2 ring-pre ring-inset lg:bg-brand lg:ring-0"
              style={{ left: `${bar[0]}%`, width: `${bar[1]}%` }}
            />
            <span className="absolute -top-0.75 left-0 size-3 rounded-full bg-today shadow-[0_0_0_2px_var(--color-surface-000),0_1px_3px_rgba(15,23,34,0.3)] lg:size-4 lg:bg-ink lg:shadow-[0_0_0_3px_var(--color-surface-000)]" />
          </div>
          <div className="mt-2.5 flex justify-between text-footnote text-ink-muted tabular-nums lg:mt-2 lg:text-[12px] lg:font-semibold">
            {axis.map((label, i) => (
              <span key={label} className={i === 1 ? "lg:text-brand-text" : ""}>
                {label}
              </span>
            ))}
          </div>
        </Section>
      )}

      <div className="lg:grid lg:grid-cols-2 lg:gap-x-5 lg:pb-8">
        <Section title={`근거 · 지난 게시 ${pastCount}회`}>
          {history.map(({ term, date }) => (
            <Row key={term + date} label={term}>
              <span className="font-semibold tabular-nums">{date}</span>
            </Row>
          ))}
          <Muted className="mt-1">{pattern}</Muted>
          <Link
            href="/forecast/backtest"
            className="mt-2.5 inline-block text-callout font-semibold underline underline-offset-4 lg:hidden"
          >
            지난 예보 적중 기록 보기
          </Link>
        </Section>

        <div>
          <Section title="미리 준비">
            <p className="text-callout text-ink-muted">{prep}</p>
          </Section>
          <Subscription {...sub} />
        </div>
      </div>

      <FollowBar {...sub} />
    </>
  );
}
