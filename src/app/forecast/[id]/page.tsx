import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ForecastDetailSkeleton } from "@/components/states";
import { CheckItem, Muted, PageHeader, Row, Section } from "@/components/ui";
import { forecasts } from "@/lib/mock";
import Subscription from "./Subscription";

export const metadata = { title: "예보" };

export const generateStaticParams = () => forecasts.map(({ id }) => ({ id: String(id) }));

export default function ForecastPage({ params }: PageProps<"/forecast/[id]">) {
  return (
    <Suspense fallback={<Fallback />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/forecast/[id]">, "params">) {
  const { id } = await params;
  const forecast = forecasts.find((f) => f.id === Number(id));
  if (!forecast) notFound();
  const { title, days, range, confidence, bar, axis, history, pattern, prep, subscribed } =
    forecast;

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="예보" back="/forecast" />

      <section className="border-b-8 border-surface-200 px-5 pt-7 pb-8">
        <p className="text-headline">{title}</p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-hero-number tabular-nums">{days}</span>
          <span className="text-hero-condition font-semibold">일 뒤쯤 올라와요</span>
        </p>
        <p className="mt-3 text-body text-ink-muted">
          {range} · 신뢰도 {confidence}
        </p>
      </section>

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

      <Section title={`근거 · 지난 게시 ${history.length}회`}>
        {history.map(({ term, date }) => (
          <Row key={term} label={term}>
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

      <Subscription id={forecast.id} initial={subscribed} direct={forecast.direct} />
    </div>
  );
}

function Fallback() {
  return (
    <div className="mx-auto max-w-content">
      <PageHeader title="예보" back="/forecast" />
      <ForecastDetailSkeleton />
    </div>
  );
}
