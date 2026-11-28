"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import WeatherIcon from "@/components/WeatherIcon";
import { EmptyState, ForecastDetailSkeleton, LoadError } from "@/components/states";
import { CheckItem, Muted, PageHeader, Row, Section } from "@/components/ui";
import { getForecast, getForecasts } from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { toForecast } from "@/lib/forecastView";
import type { FollowSource } from "@/types/api";
import type { Forecast } from "@/types/forecast";
import Subscription from "./Subscription";

interface Loaded {
  forecast: Forecast;
  source: FollowSource | null;
  suggested: boolean;
}

type State = Loaded | { error: "missing" | "failed" } | null;

export default function ForecastView({ id }: { id: number }) {
  const [state, setState] = useState<State>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([getForecast(id), getForecasts().catch(() => null)])
      .then(([detail, list]) =>
        setState({
          forecast: toForecast(detail),
          source: detail.follow
            ? (list?.following.find((f) => f.seriesId === id)?.source ?? "MANUAL")
            : null,
          suggested: Boolean(list?.recommended.some((f) => f.seriesId === id)),
        })
      )
      .catch((e) =>
        setState({
          error: e instanceof ApiError && e.code === "SERIES_NOT_FOUND" ? "missing" : "failed",
        })
      );
  }, [id, version]);

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="예보" back="/forecast" />
      {!state ? (
        <ForecastDetailSkeleton />
      ) : "forecast" in state ? (
        <Body {...state} />
      ) : state.error === "missing" ? (
        <EmptyState art={<WeatherIcon kind="forecast" size={60} />} title="예보를 찾을 수 없어요">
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

function Body({ forecast, source, suggested }: Loaded) {
  const { id, title, hero, range, confidence, bar, axis, history, pattern, prep } = forecast;

  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-7 pb-8">
        <p className="text-headline">{title}</p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-hero-number tabular-nums">{hero[0]}</span>
          <span className="text-hero-condition font-semibold">{hero[1]}</span>
        </p>
        <p className="mt-3 text-body text-ink-muted">
          {range ? `${range} · ` : ""}신뢰도 {confidence}
        </p>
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

      <Section title={`근거 · 지난 게시 ${history.length}회`}>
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

      {prep.length > 0 && (
        <Section title="미리 준비">
          {prep.map((label) => (
            <CheckItem key={label} label={label} />
          ))}
        </Section>
      )}

      <Subscription id={id} initial={source} suggested={suggested} />
    </>
  );
}
