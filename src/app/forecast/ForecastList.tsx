"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import WeatherIcon from "@/components/WeatherIcon";
import { Search } from "@/components/icons";
import { EmptyState } from "@/components/states";
import { MatchBadge } from "@/components/ui";
import { useFollows } from "@/lib/subscriptions";
import type { ForecastItem } from "@/types/forecast";

function Item({ item, meta, action }: { item: ForecastItem; meta: string; action: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-3.5 last:border-0">
      <Link href={`/forecast/${item.id}`} className="min-w-0 flex-1 text-ink">
        <span className="block text-body leading-[22px] font-semibold">{item.title}</span>
        <span className="mt-1 block text-footnote">{item.when}</span>
        <span className="mt-0.5 block text-footnote text-ink-muted">{meta}</span>
      </Link>
      {action}
    </li>
  );
}

export default function ForecastList({ items }: { items: ForecastItem[] }) {
  const [query, setQuery] = useState("");
  const {
    follows: subs,
    change,
    failed,
  } = useFollows(Object.fromEntries(items.map((f) => [f.id, f.subscribed ? "IMMEDIATE" : null])));

  const shown = items.filter((f) => f.title.includes(query.trim()));
  const subscribed = shown.filter((f) => subs[f.id]);
  const recommended = shown.filter((f) => !subs[f.id]);
  const meta = (f: ForecastItem) =>
    subs[f.id] && !f.subscribed ? `${f.meta} · 직접 구독` : f.meta;

  return (
    <>
      <label className="field flex h-12 items-center gap-2 rounded-md px-3.5 focus-within:border-brand">
        <Search size={20} className="flex-none text-ink-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="반복 공지 찾기 (예: 직무인턴)"
          className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-ink-muted"
        />
      </label>

      {failed && (
        <p role="alert" className="mt-3 text-footnote text-warning-text">
          구독 상태를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}

      {!shown.length ? (
        <EmptyState
          art={<Search size={48} strokeWidth={1.8} className="text-brand-text" />}
          title={`'${query.trim()}'와 맞는 예보가 없어요`}
        >
          공지 제목에 들어가는 단어로 찾아보세요.
          <br />
          예: 장학, 인턴, 기숙사
        </EmptyState>
      ) : (
        <>
          <section className="pt-7">
            <h2 className="text-title-3 font-bold tracking-[-0.01em]">
              구독 중 {subscribed.length}
            </h2>
            <p className="mt-0.5 mb-1 text-footnote text-ink-muted">
              공지가 올라오면 알림을 보내요.
            </p>
            {subscribed.length ? (
              <ul>
                {subscribed.map((f) => (
                  <Item
                    key={f.id}
                    item={f}
                    meta={meta(f)}
                    action={<MatchBadge small>구독 중</MatchBadge>}
                  />
                ))}
              </ul>
            ) : (
              <div className="mt-3 mb-5 flex items-center gap-3.5 rounded-md border-[1.5px] border-dashed border-line-strong px-4 py-4">
                <WeatherIcon kind="forecast" />
                <p className="text-footnote text-ink-muted">
                  <span className="block text-callout font-semibold text-ink">
                    {query ? "검색어와 맞는 구독이 없어요" : "아직 구독한 예보가 없어요"}
                  </span>
                  아래 추천에서 &apos;예보 받기&apos;를 누르면 공지가 올라올 때 알려드려요.
                </p>
              </div>
            )}
          </section>

          <section className="-mx-5 mt-2 border-t-8 border-surface-200 px-5 pt-7">
            <h2 className="text-title-3 font-bold tracking-[-0.01em]">추천 {recommended.length}</h2>
            <p className="mt-0.5 mb-1 text-footnote text-ink-muted">
              내 정보·관심 영역과 맞는 반복 공지예요. 구독하기 전에는 알림을 보내지 않아요.
            </p>
            <ul>
              {recommended.map((f) => (
                <Item
                  key={f.id}
                  item={f}
                  meta={meta(f)}
                  action={
                    <button
                      type="button"
                      onClick={() => change(f.id, "IMMEDIATE")}
                      className="group flex h-tap flex-none items-center"
                    >
                      <span className="inline-flex h-8.5 items-center rounded-full bg-brand-soft px-3.5 text-label font-semibold whitespace-nowrap text-brand-text transition-colors group-hover:bg-brand/15 group-active:bg-brand/25">
                        예보 받기
                      </span>
                    </button>
                  }
                />
              ))}
            </ul>
            {!recommended.length && (
              <p className="py-6 text-center text-callout text-ink-muted">
                추천한 예보를 모두 구독하고 있어요.
              </p>
            )}
          </section>
        </>
      )}
    </>
  );
}
