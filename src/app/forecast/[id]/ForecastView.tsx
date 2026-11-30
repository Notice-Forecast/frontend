"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { Info } from "@/components/icons";
import { Muted, PageHeader, Row, Section } from "@/components/ui";
import { getForecast, getForecasts, getNotice } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { toForecast } from "@/lib/forecastView";
import { deptName } from "@/lib/noticeView";
import type { FollowSource } from "@/types/api";
import type { Forecast } from "@/types/forecast";
import Subscription from "./Subscription";

interface Loaded {
  forecast: Forecast;
  dept: string | null;
  source: FollowSource | null;
  suggested: boolean;
}

type State = Loaded | { error: "missing" | "failed" } | null;

export default function ForecastView({ id }: { id: number }) {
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

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="예보" back="/forecast" />
      {!state ? (
        <Spinner label="예보를 불러오고 있어요" />
      ) : "forecast" in state ? (
        <Body {...state} />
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
      )}
    </div>
  );
}

function Body({ forecast, dept, source, suggested }: Loaded) {
  const { id, title, hero, range, confidence, warning, bar, axis, history, pastCount, pattern, prep } =
    forecast;

  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-7 pb-8">
        <p className="flex flex-wrap items-center gap-x-2 text-headline">
          {title}
          {dept && <span className="text-footnote font-semibold text-ink-muted">{dept}</span>}
        </p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-hero-number tabular-nums">{hero[0]}</span>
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
        <Section title="예상 게시 기간">
          <div className="relative mt-2.5 h-1.5 rounded-full bg-surface-200 shadow-(--shadow-inset)">
            <span
              className="absolute inset-y-0 rounded-full ring-2 ring-pre ring-inset"
              style={{ left: `${bar[0]}%`, width: `${bar[1]}%` }}
            />
            <span className="absolute -top-0.75 left-0 size-3 rounded-full bg-today shadow-[0_0_0_2px_var(--color-surface-000),0_1px_3px_rgba(15,23,34,0.3)]" />
          </div>
          <div className="mt-2.5 flex justify-between text-footnote text-ink-muted tabular-nums">
            {axis.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </Section>
      )}

      <Section title={`근거 · 지난 게시 ${pastCount}회`}>
        {history.map(({ term, date }) => (
          <Row key={term + date} label={term}>
            <span className="font-semibold tabular-nums">{date}</span>
          </Row>
        ))}
        <Muted className="mt-1">{pattern}</Muted>
        <Link
          href="/forecast/backtest"
          className="mt-2.5 inline-block text-callout font-semibold underline underline-offset-4"
        >
          지난 예보 적중 기록 보기
        </Link>
      </Section>

      <Section title="미리 준비">
        <p className="text-callout text-ink-muted">{prep}</p>
      </Section>

      <Subscription key={`${id}-${source}`} id={id} initial={source} suggested={suggested} />
    </>
  );
}
