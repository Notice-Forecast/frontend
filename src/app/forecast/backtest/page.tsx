import { Muted, PageHeader, Section } from "@/components/ui";
import { backtest } from "@/lib/mock";

export const metadata = { title: "예보 적중 기록" };

const legend = (
  <span className="inline-flex gap-3 text-caption font-normal text-ink-muted">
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

export default function BacktestPage() {
  const hits = backtest.filter((r) => !r.lateDays).length;

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="예보 적중 기록" />

      <section className="border-b-8 border-surface-200 px-5 pt-5 pb-7">
        <p className="text-callout text-ink-muted">
          기준일 이전 데이터만으로 예측한 기간 안에 실제 공지가 올라왔는지 확인했어요.
        </p>
        <p className="mt-4 flex items-baseline gap-2.5">
          <span className="text-[72px] leading-19 font-light tracking-[-0.03em] tabular-nums">
            {hits}/{backtest.length}
          </span>
          <span className="text-title-3">적중</span>
        </p>
        <Muted className="mt-2">
          반복 공지 {backtest.length}개 계열 · 2026년 공지 기준 · 목표 70%
        </Muted>
        <p className="mt-3 inline-block rounded-full bg-surface-200 px-2.5 py-1 text-caption font-semibold text-ink-muted">
          시연용 예시 값 · 12/2에 실측치로 교체
        </p>
      </section>

      <Section
        title={
          <span className="flex items-baseline justify-between">
            공지별 결과
            {legend}
          </span>
        }
      >
        {backtest.map(({ title, predicted, actual, range: [start, width], hit, lateDays }) => (
          <div key={title} className="border-b border-line py-4 last:border-0">
            <div className="flex items-baseline justify-between">
              <span className="text-body font-semibold">{title}</span>
              <span
                className={`text-label font-bold ${lateDays ? "text-warning-text" : "text-brand-text"}`}
              >
                {lateDays ? `${lateDays}일 늦음` : "적중"}
              </span>
            </div>
            <Muted className="mt-0.5 mb-2.5">
              예측 {predicted} · 실제 {actual}
            </Muted>
            <div className="relative h-3.5">
              <span className="absolute inset-x-0 top-1.5 h-0.5 bg-line" />
              <span
                className="absolute top-0.5 h-2.5 rounded-full bg-surface-200 ring-2 ring-pre ring-inset"
                style={{ left: `${start}%`, width: `${width}%` }}
              />
              <span
                className={`absolute top-px size-3 -translate-x-1/2 rounded-full ring-2 ring-surface-000 ${lateDays ? "bg-warning" : "bg-brand"}`}
                style={{ left: `${hit}%` }}
              />
            </div>
          </div>
        ))}
        <Muted className="mt-2">빗나간 예보는 다음 예측에서 기간을 넓혀 보정해요.</Muted>
      </Section>
    </div>
  );
}
