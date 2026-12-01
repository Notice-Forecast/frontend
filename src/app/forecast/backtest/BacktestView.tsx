"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, ChevronLeft } from "@/components/icons";
import { LoadError, Spinner } from "@/components/states";
import { Muted, PageHeader, Section } from "@/components/ui";
import { getBacktest } from "@/lib/api";
import { DAY, monthDay, toTime } from "@/lib/dates";
import { useWide } from "@/lib/useWide";
import type { Backtest } from "@/types/api";

type Item = Backtest["items"][number];

const GOAL = 70;
const FOLDED = 6;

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

const resultText = ({ result, offsetDays }: Item) =>
  result === "HIT"
    ? "적중"
    : result === "MISSING"
      ? "안 올라옴"
      : `${offsetDays ?? 0}일 ${result === "LATE" ? "늦음" : "빠름"}`;

const dates = (item: Item) =>
  `예측 ${monthDay(item.predictedFrom)}~${monthDay(item.predictedTo)} · ${item.actual ? `실제 ${monthDay(item.actual)}` : "이번 학기 게시 없음"}`;

function Bar({ item, band }: { item: Item; band?: boolean }) {
  const from = toTime(item.predictedFrom);
  const to = toTime(item.predictedTo);
  const actual = item.actual ? toTime(item.actual) : null;
  const center = (from + to) / 2;
  const hitFrom = center - 7 * DAY;
  const hitTo = center + 7 * DAY;
  const start = Math.min(hitFrom, actual ?? hitFrom) - 3 * DAY;
  const span = Math.max(hitTo, actual ?? hitTo) + 3 * DAY - start;
  const pos = (t: number) => ((t - start) / span) * 100;

  return (
    <span className="relative block h-3.5">
      <span className="absolute inset-x-0 top-1.5 h-0.5 bg-line" />
      {band && (
        <span
          className="absolute inset-y-0 rounded-full bg-brand/15"
          style={{ left: `${pos(hitFrom)}%`, width: `${pos(hitTo) - pos(hitFrom)}%` }}
        />
      )}
      <span
        className="absolute top-0.5 h-2.5 rounded-full bg-surface-200 ring-2 ring-pre ring-inset"
        style={{ left: `${pos(from)}%`, width: `${pos(to) - pos(from)}%` }}
      />
      {actual !== null && (
        <span
          className={`absolute top-px size-3 -translate-x-1/2 rounded-full ring-2 ring-surface-000 ${item.result === "HIT" ? "bg-brand" : "bg-warning"}`}
          style={{ left: `${pos(actual)}%` }}
        />
      )}
    </span>
  );
}

function Row(item: Item) {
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
      <Muted className="mt-0.5 mb-2.5">{dates(item)}</Muted>
      <Bar item={item} band />
    </div>
  );
}

function MobileView({ data }: { data: Backtest }) {
  return (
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
          {data.meanErrorDays !== null && ` · 평균 오차 ${data.meanErrorDays}일`} · 목표 {GOAL}%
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
  );
}

const cols = "grid grid-cols-[minmax(0,260px)_minmax(0,1fr)_88px] items-center gap-6";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between border-b border-line text-[15px] last:border-0">
      <dt>{label}</dt>
      <dd className="font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

function PcView({ data }: { data: Backtest }) {
  const [tab, setTab] = useState(0);
  const [unfolded, setUnfolded] = useState(false);
  const missed = data.total - data.hit;
  const rate = data.total ? Math.round((data.hit / data.total) * 100) : 0;
  const lists = [
    data.items,
    data.items.filter((i) => i.result === "HIT"),
    data.items.filter((i) => i.result !== "HIT"),
  ];
  const list = lists[tab];
  const shown = unfolded ? list : list.slice(0, FOLDED);
  const rest = list.slice(FOLDED);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="border-r border-line pt-8 pr-10 pb-6">
        <p className="text-[13px] font-semibold text-ink-muted">전체 적중</p>
        <p className="mt-1.5 flex items-baseline gap-2.5">
          <span className="text-[80px] leading-20 font-light tracking-[-0.03em] tabular-nums">
            {data.hit}
            <span className="text-[#8a919c]">/{data.total}</span>
          </span>
          <span className="text-[20px] font-semibold">적중</span>
        </p>
        <div className="mt-5.5">
          <div className="relative h-2.5 rounded-full bg-surface-200">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-brand"
              style={{ width: `${rate}%` }}
            />
            <span
              className="absolute -inset-y-1 w-0.5 rounded-xs bg-ink"
              style={{ left: `${GOAL}%` }}
            />
          </div>
          <div className="relative mt-2 h-4.5 text-[12px] font-semibold text-ink-muted tabular-nums">
            <span className="absolute left-0 text-brand-text">{rate}%</span>
            <span className="absolute -translate-x-1/2" style={{ left: `${GOAL}%` }}>
              목표 {GOAL}%
            </span>
          </div>
        </div>
        <dl className="mt-6.5">
          <Fact label="확인한 반복 공지">{data.total}개 계열</Fact>
          <Fact label="적중 기준">예측 가운데 ±7일</Fact>
          {data.meanErrorDays !== null && <Fact label="평균 오차">{data.meanErrorDays}일</Fact>}
          <Fact label="적중 / 빗나감">
            <span className="text-brand-text">{data.hit}</span> /{" "}
            <span className="text-warning-text">{missed}</span>
          </Fact>
        </dl>
        <p className="mt-5 rounded-sm bg-surface-200 px-3.5 py-3 text-[13px] leading-[19px] text-ink-muted">
          빗나간 예보는 다음 예측에서 기간을 넓혀 보정해요.
        </p>
        {data.computedAt && (
          <p className="mt-3 inline-block rounded-full bg-surface-200 px-2.5 py-1 text-[12px] font-semibold text-ink-muted">
            {monthDay(data.computedAt)} 실측
          </p>
        )}
      </aside>

      <section className="flex min-w-0 flex-col pt-6 pl-10">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="text-[20px] leading-7 font-bold tracking-[-0.01em]">공지별 결과</h2>
          <div className="flex items-center gap-5">
            <span className="hidden gap-3.5 text-[12px] text-ink-muted xl:inline-flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-4.5 rounded-full bg-brand/15" />
                적중 범위
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-4.5 rounded-full bg-surface-200 ring-2 ring-pre ring-inset" />
                예측 기간
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-brand" />
                실제 게시 · 적중
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-warning" />
                빗나감
              </span>
            </span>
            <div
              role="tablist"
              aria-label="결과 보기"
              className="grid w-54 flex-none grid-cols-3 rounded-[14px] bg-surface-200 p-[3px]"
            >
              {[`전체 ${data.total}`, `적중 ${data.hit}`, `빗나감 ${missed}`].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={tab === i}
                  onClick={() => {
                    setTab(i);
                    setUnfolded(false);
                  }}
                  className={`h-8 rounded-[11px] text-[14px] ${
                    tab === i
                      ? "bg-surface-000 font-bold text-ink shadow-[0_1px_2px_rgba(15,23,34,0.10),0_2px_6px_rgba(15,23,34,0.06)]"
                      : "font-semibold text-ink-muted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`${cols} mt-3.5 border-b border-line pb-2 text-[12px] font-semibold text-ink-muted`}
        >
          <span>반복 공지</span>
          <span>예측 기간과 실제 게시일</span>
          <span className="text-right">결과</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pb-6 scroll-slim">
          {shown.map((item) => (
            <div key={item.seriesId} className={`${cols} min-h-17 border-b border-line`}>
              <span>
                <span className="block text-[16px] leading-[22px] font-semibold">{item.name}</span>
                <span className="mt-0.5 block text-[13px] text-ink-muted tabular-nums">
                  {dates(item)}
                </span>
              </span>
              <Bar item={item} band />
              <span
                className={`text-right text-[14px] font-bold ${item.result === "HIT" ? "text-brand-text" : "text-warning-text"}`}
              >
                {resultText(item)}
              </span>
            </div>
          ))}
          {!list.length && (
            <p className="py-16 text-center text-callout text-ink-muted">
              {tab === 1 ? "적중한 예보가 아직 없어요." : "빗나간 예보가 없어요."}
            </p>
          )}
          {!unfolded && rest.length > 0 && (
            <button
              type="button"
              onClick={() => setUnfolded(true)}
              className="flex min-h-14 items-center gap-2 text-[15px] font-semibold"
            >
              나머지 {rest.length}개 계열 보기
              <span className="text-[13px] font-normal text-ink-muted">
                적중 {rest.filter((i) => i.result === "HIT").length}/{rest.length}
              </span>
              <ChevronDown size={18} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

export default function BacktestView() {
  const wide = useWide();
  const [data, setData] = useState<Backtest | null>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    getBacktest()
      .then(setData)
      .catch(() => setData(null));
  }, [version]);

  const body =
    data === undefined ? (
      <Spinner label="적중 기록을 불러오고 있어요" />
    ) : data === null ? (
      <LoadError
        what="적중 기록"
        onRetry={() => {
          setData(undefined);
          setVersion((v) => v + 1);
        }}
      />
    ) : wide ? (
      <PcView data={data} />
    ) : (
      <MobileView data={data} />
    );

  if (!wide)
    return (
      <div className="mx-auto max-w-content pb-10">
        <PageHeader title="예보 적중 기록" />
        {body}
      </div>
    );

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[min(75rem,calc(100%-4rem))] flex-1 flex-col">
      <header className="border-b border-line pt-5 pb-4.5">
        <Link
          href="/forecast"
          className="-ml-1 inline-flex min-h-8 items-center gap-1 text-[14px] font-semibold text-ink-muted"
        >
          <ChevronLeft size={18} />
          예보
        </Link>
        <h1 className="mt-1 text-[28px] leading-9 font-bold tracking-[-0.01em]">예보 적중 기록</h1>
        <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">
          기준일 이전 데이터만으로 예측한 기간 안에 실제 공지가 올라왔는지 확인했어요.
        </p>
      </header>
      {body}
    </div>
  );
}
