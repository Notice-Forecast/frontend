"use client";

import { useEffect, useState } from "react";
import { LoadError, Spinner } from "@/components/states";
import { Muted, PageHeader, Section } from "@/components/ui";
import { getBacktest } from "@/lib/api";
import { DAY, monthDay, toTime } from "@/lib/dates";
import type { Backtest } from "@/types/api";

const legend = (
  <span className="inline-flex gap-3 text-caption font-normal text-ink-muted">
    <span className="inline-flex items-center gap-1">
      <span className="h-2 w-4 rounded-full bg-brand/15" />
      적중 범위
    </span>
    <span className="inline-flex items-center gap-1">
      <span className="h-2 w-4 rounded-full ring-2 ring-pre ring-inset" />
      예측
    </span>
    <span className="inline-flex items-center gap-1">
      <span className="size-2 rounded-full bg-brand" />
      실제
    </span>
  </span>
);

const resultText = ({ result, offsetDays }: Backtest["items"][number]) =>
  result === "HIT" ? "적중" : `${offsetDays ?? 0}일 ${result === "LATE" ? "늦음" : "빠름"}`;

function Row(item: Backtest["items"][number]) {
  const from = toTime(item.predictedFrom);
  const to = toTime(item.predictedTo);
  const actual = toTime(item.actual);
  const center = (from + to) / 2;
  const hitFrom = center - 7 * DAY;
  const hitTo = center + 7 * DAY;
  const start = Math.min(hitFrom, actual) - 3 * DAY;
  const span = Math.max(hitTo, actual) + 3 * DAY - start;
  const pos = (t: number) => ((t - start) / span) * 100;
  const missed = item.result !== "HIT";

  return (
    <div className="border-b border-line py-4 last:border-0">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-body font-semibold">{item.name}</span>
        <span
          className={`flex-none text-label font-bold ${missed ? "text-warning-text" : "text-brand-text"}`}
        >
          {resultText(item)}
        </span>
      </div>
      <Muted className="mt-0.5 mb-2.5">
        예측 {monthDay(item.predictedFrom)}~{monthDay(item.predictedTo)} · 실제{" "}
        {monthDay(item.actual)}
      </Muted>
      <div className="relative h-3.5">
        <span className="absolute inset-x-0 top-1.5 h-0.5 bg-line" />
        <span
          className="absolute inset-y-0 rounded-full bg-brand/15"
          style={{ left: `${pos(hitFrom)}%`, width: `${pos(hitTo) - pos(hitFrom)}%` }}
        />
        <span
          className="absolute top-0.5 h-2.5 rounded-full bg-surface-200 ring-2 ring-pre ring-inset"
          style={{ left: `${pos(from)}%`, width: `${pos(to) - pos(from)}%` }}
        />
        <span
          className={`absolute top-px size-3 -translate-x-1/2 rounded-full ring-2 ring-surface-000 ${missed ? "bg-warning" : "bg-brand"}`}
          style={{ left: `${pos(actual)}%` }}
        />
      </div>
    </div>
  );
}

export default function BacktestView() {
  const [data, setData] = useState<Backtest | null>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    getBacktest()
      .then(setData)
      .catch(() => setData(null));
  }, [version]);

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="예보 적중 기록" />
      {data === undefined ? (
        <Spinner label="적중 기록을 불러오고 있어요" />
      ) : data === null ? (
        <LoadError
          what="적중 기록"
          onRetry={() => {
            setData(undefined);
            setVersion((v) => v + 1);
          }}
        />
      ) : (
        <>
          <section className="border-b-8 border-surface-200 px-5 pt-5 pb-7">
            <p className="text-callout text-ink-muted">
              기준일 이전 데이터만으로 예측하고, 예측 기간 가운데에서 ±7일 안에 실제 공지가 올라오면
              적중으로 셌어요.
            </p>
            <p className="mt-4 flex items-baseline gap-2.5">
              <span className="text-[72px] leading-19 font-light tracking-[-0.03em] tabular-nums">
                {data.hit}/{data.total}
              </span>
              <span className="text-title-3">적중</span>
            </p>
            <Muted className="mt-2">
              반복 공지 {data.total}개 계열
              {data.meanErrorDays !== null && ` · 평균 오차 ${data.meanErrorDays}일`} · 목표 70%
            </Muted>
            {data.computedAt && (
              <p className="mt-3 inline-block rounded-full bg-surface-200 px-2.5 py-1 text-caption font-semibold text-ink-muted">
                {monthDay(data.computedAt)} 실측
              </p>
            )}
          </section>

          <Section
            title={
              <span className="flex items-baseline justify-between">
                공지별 결과
                {legend}
              </span>
            }
          >
            {data.items.map((item) => (
              <Row key={item.seriesId} {...item} />
            ))}
            <Muted className="mt-2">빗나간 예보는 다음 예측에서 기간을 넓혀 보정해요.</Muted>
          </Section>
        </>
      )}
    </div>
  );
}
