"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BellOff, BellPlus, Plus, Search } from "@/components/icons";
import { EmptyState, LoadError, Spinner } from "@/components/states";
import { outlineButton } from "@/components/ui";
import { getForecasts } from "@/lib/api";
import { forecastBar, forecastMeta, forecastWhen } from "@/lib/forecastView";
import { useFollows } from "@/lib/subscriptions";
import type { ForecastList as Data, ForecastSummary } from "@/types/api";
import { useResume } from "@/lib/useResume";
import { useWide } from "@/lib/useWide";
import ForecastView from "./[id]/ForecastView";

function Item({
  item,
  meta,
  action,
  href,
  active,
}: {
  item: ForecastSummary;
  meta: string;
  action: ReactNode;
  href: string;
  active: boolean;
}) {
  const bar = forecastBar(item);
  return (
    <li
      className={`flex items-center gap-3 border-b border-line py-3.5 last:border-0 lg:relative lg:rounded-[14px] lg:border-0 lg:px-4 lg:after:absolute lg:after:inset-x-4 lg:after:bottom-0 lg:after:h-px lg:after:bg-line lg:last:after:hidden ${
        active ? "lg:bg-surface-200" : ""
      }`}
    >
      <Link href={href} scroll={false} className="min-w-0 flex-1 text-ink">
        <span className="block text-body leading-[22px] font-semibold">{item.name}</span>
        <span className="mt-1 block text-footnote">{forecastWhen(item)}</span>
        <span className="mt-0.5 block text-footnote text-ink-muted">{meta}</span>
        {bar && (
          <span className="relative mt-2.5 hidden h-1.5 rounded-full bg-surface-200 lg:block">
            <span
              className={`absolute inset-y-0 rounded-full ${
                item.confidence === "LOW"
                  ? "border-[1.5px] border-dashed border-brand bg-surface-000"
                  : "bg-brand"
              }`}
              style={{ left: `${bar[0]}%`, width: `${bar[1]}%` }}
            />
            <span className="absolute -top-0.5 left-0 size-2.5 rounded-full bg-ink shadow-[0_0_0_2px_var(--color-surface-000)]" />
          </span>
        )}
      </Link>
      {action}
    </li>
  );
}

export default function ForecastList({ footer }: { footer: ReactNode }) {
  const [data, setData] = useState<{ list: Data; at: number }>();
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useResume(() => setVersion((v) => v + 1));

  useEffect(() => {
    getForecasts()
      .then((list) => setData({ list, at: Date.now() }))
      .catch(() => setFailed(true));
  }, [version]);

  if (failed)
    return (
      <LoadError
        what="예보"
        onRetry={() => {
          setFailed(false);
          setVersion((v) => v + 1);
        }}
      />
    );
  if (!data) return <Spinner label="예보를 불러오고 있어요" />;
  return <List key={data.at} data={data.list} footer={footer} />;
}

function List({ data, footer }: { data: Data; footer: ReactNode }) {
  const wide = useWide();
  const picked = Number(useSearchParams().get("id")) || undefined;
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ q: string; data: Data }>();
  const q = query.trim();

  useEffect(() => {
    if (!q) return;
    const timer = setTimeout(
      () =>
        getForecasts(q).then(
          (data) => setFound({ q, data }),
          () => {}
        ),
      300
    );
    return () => clearTimeout(timer);
  }, [q]);

  const searched = q && found?.q === q ? found.data : undefined;
  const searching = Boolean(q) && !searched;
  const uniq = (list: ForecastSummary[]) => [...new Map(list.map((f) => [f.seriesId, f])).values()];
  const source = searched ?? data;
  const items = uniq([...source.following, ...source.recommended, ...(source.all ?? [])]).filter(
    (f) => searched || f.name.includes(q)
  );
  const {
    follows: subs,
    change,
    failed,
  } = useFollows(
    Object.fromEntries([
      ...data.following.map((f) => [f.seriesId, f.source]),
      ...data.recommended.map((f) => [f.seriesId, null]),
    ])
  );

  const sourceOf = (f: ForecastSummary) =>
    f.seriesId in subs
      ? subs[f.seriesId]
      : (searched?.following.find((x) => x.seriesId === f.seriesId)?.source ?? null);
  const subscribed = items.filter((f) => sourceOf(f));
  const recommended = items.filter(
    (f) => !sourceOf(f) && data.recommended.some((r) => r.seriesId === f.seriesId)
  );
  const others = (data.all ?? []).filter(
    (f) => !sourceOf(f) && !data.recommended.some((r) => r.seriesId === f.seriesId)
  );
  const follow = (f: ForecastSummary) => (
    <button
      type="button"
      onClick={() =>
        change(
          f.seriesId,
          data.recommended.some((r) => r.seriesId === f.seriesId) ? "RECOMMENDED" : "MANUAL"
        )
      }
      className={outlineButton}
    >
      <BellPlus size={17} strokeWidth={2.2} />
      <span>예보 받기</span>
    </button>
  );
  const unfollow = (f: ForecastSummary) => (
    <button type="button" onClick={() => change(f.seriesId, null)} className={outlineButton}>
      <BellOff size={17} strokeWidth={2.2} />
      <span>예보 취소</span>
    </button>
  );

  const shown = q ? items : [...subscribed, ...recommended, ...others];
  const selected = wide ? (picked ?? shown[0]?.seriesId) : undefined;
  const row = (f: ForecastSummary, action: ReactNode) => (
    <Item
      key={f.seriesId}
      item={f}
      meta={forecastMeta(f)}
      action={action}
      href={wide ? `/forecast?id=${f.seriesId}` : `/forecast/${f.seriesId}`}
      active={f.seriesId === selected}
    />
  );

  return (
    <>
      <div className="lg:border-r lg:border-b lg:border-line lg:pt-4 lg:pr-6 lg:pb-3.5 lg:[grid-area:search]">
        <label className="field flex h-12 items-center gap-2 rounded-md px-3.5 focus-within:border-brand lg:h-11 lg:rounded-xl lg:border-transparent lg:bg-surface-200">
          <Search size={20} className="flex-none text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="반복 공지 찾기 (예: 졸업시험)"
            className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-ink-muted"
          />
        </label>
      </div>

      <div className="lg:contents">
        <div className="lg:overflow-y-auto lg:border-r lg:border-line lg:pr-6 lg:pb-8 lg:scroll-slim lg:[grid-area:list]">
          {failed && (
            <p role="alert" className="mt-3 text-footnote text-warning-text">
              구독 상태를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.
            </p>
          )}

          {!items.length && searching ? (
            <Spinner label="찾고 있어요" compact />
          ) : !items.length ? (
            <EmptyState
              art="search"
              title={
                <>
                  <span className="whitespace-nowrap">‘{q}’</span> 예보를 찾지 못했어요
                </>
              }
            >
              매 학기 반복되는 공지만 예보해요.
              <br />더 짧은 이름으로 찾아보세요. 예: 졸업, 장학
            </EmptyState>
          ) : q ? (
            <section className="pt-7 lg:pt-5">
              <div className="lg:mb-2 lg:flex lg:items-baseline lg:gap-2 lg:pl-4">
                <h2 className="flex-none text-title-3 font-bold tracking-[-0.01em] lg:text-[16px]">
                  검색 결과 {items.length}
                </h2>
                <p className="mt-0.5 mb-1 text-footnote text-ink-muted lg:m-0 lg:min-w-0">
                  받고 있는 예보는 오른쪽에 &apos;예보 취소&apos; 버튼이 있어요.
                </p>
              </div>
              <ul>{items.map((f) => row(f, sourceOf(f) ? unfollow(f) : follow(f)))}</ul>
            </section>
          ) : (
            <>
              <section className="pt-7 lg:pt-5">
                <div className="lg:mb-2 lg:flex lg:items-baseline lg:gap-2 lg:pl-4">
                  <h2 className="flex-none text-title-3 font-bold tracking-[-0.01em] lg:text-[16px]">
                    공지 예보 {subscribed.length}
                  </h2>
                  <p className="mt-0.5 mb-1 text-footnote text-ink-muted lg:m-0 lg:min-w-0">
                    공지가 올라오면 알림을 보내요.
                  </p>
                </div>
                {subscribed.length ? (
                  <ul>{subscribed.map((f) => row(f, unfollow(f)))}</ul>
                ) : (
                  <div className="mt-3 mb-5 flex items-center gap-3.5 rounded-lg border-[1.5px] border-dashed border-line-strong px-5 py-4.5">
                    <span className="grid size-10 flex-none place-items-center rounded-full border-[1.5px] border-dashed border-[#6b7480] text-[#6b7480]">
                      <Plus size={18} strokeWidth={2.2} />
                    </span>
                    <p className="min-w-0 flex-1 text-footnote text-ink-muted text-pretty">
                      <span className="block text-body leading-[22px] font-semibold text-ink">
                        아직 받는 공지 예보가 없어요
                      </span>
                      아래 추천에서 <span className="whitespace-nowrap">‘예보 받기’를</span> 누르면
                      공지가 올라올 때 알려드려요.
                    </p>
                  </div>
                )}
              </section>

              <section className="-mx-5 mt-2 border-t-8 border-surface-200 px-5 pt-7 lg:mx-0 lg:mt-4 lg:border-t lg:border-line lg:px-0 lg:pt-5">
                <div className="lg:mb-2 lg:flex lg:items-baseline lg:gap-2 lg:pl-4">
                  <h2 className="flex-none text-title-3 font-bold tracking-[-0.01em] lg:text-[16px]">
                    추천 {recommended.length}
                  </h2>
                  <p className="mt-0.5 mb-1 text-footnote text-ink-muted lg:m-0 lg:min-w-0">
                    내 정보와 맞는 반복 공지예요. 구독하기 전에는 알림을 보내지 않아요.
                  </p>
                </div>
                <ul>{recommended.map((f) => row(f, follow(f)))}</ul>
                {!recommended.length && (
                  <p className="py-6 text-center text-callout text-ink-muted">
                    {data.recommended.length
                      ? "추천한 예보를 모두 구독하고 있어요."
                      : "앞으로 45일 안에 올라올 것 같은 반복 공지가 아직 없어요."}
                  </p>
                )}
              </section>

              {others.length > 0 && (
                <section className="-mx-5 mt-2 border-t-8 border-surface-200 px-5 pt-7 lg:mx-0 lg:mt-4 lg:border-t lg:border-line lg:px-0 lg:pt-5">
                  <h2 className="mb-1 text-title-3 font-bold tracking-[-0.01em]">
                    그 외 {others.length}
                  </h2>
                  <ul>{others.map((f) => row(f, follow(f)))}</ul>
                </section>
              )}
            </>
          )}
          {footer}
        </div>
        {selected && (
          <div className="hidden min-w-0 flex-col overflow-y-auto pl-5 scroll-slim lg:flex lg:[grid-area:detail]">
            <ForecastView
              key={selected}
              id={selected}
              embedded
              follow={
                selected in subs
                  ? {
                      source: subs[selected],
                      set: (next) => change(selected, next),
                      failed,
                    }
                  : undefined
              }
            />
          </div>
        )}
      </div>
    </>
  );
}
