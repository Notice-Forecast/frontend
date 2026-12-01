import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import PcHeader from "@/components/PcHeader";
import Today from "./Today";
import Logo from "@/components/Logo";
import Sky from "@/components/Sky";
import { NavTheme } from "@/components/TabBar";
import WeatherIcon, { WeatherDefs } from "@/components/WeatherIcon";
import { Alert as AlertIcon, Bell, Check, ChevronRight, Info, Rays } from "@/components/icons";
import { KIND_LABEL, SKY_OF, isUrgent } from "@/lib/kind";
import { LoadError, Spinner } from "@/components/states";
import type {
  AlertCard,
  Briefing,
  Clash,
  DoneItem,
  ForecastCard,
  News,
  WeekItem,
} from "@/types/briefing";

const cardHead = "mb-3.5 flex items-center gap-1.5 border-b border-line pb-3 text-module-label";

function TodayCard({ kind, title, body, meta, href }: AlertCard) {
  return (
    <Link href={href} className="glass block rounded-lg px-5 pt-4 pb-5 text-ink">
      <p className={`${cardHead} ${isUrgent(kind) ? "text-warning-text" : "text-(--news)"}`}>
        {isUrgent(kind) ? (
          <AlertIcon size={14} />
        ) : (
          <span className="size-2 rounded-full bg-(--news)" />
        )}
        {KIND_LABEL[kind]}
      </p>
      <h2 className="text-headline">{title}</h2>
      <p className="mt-1.5 text-callout">{body}</p>
      <p className="mt-3 text-footnote text-ink-muted">{meta}</p>
    </Link>
  );
}

function ForecastPreview({ category, range, body, meta, href }: ForecastCard) {
  return (
    <Link href={href} className="glass block rounded-lg px-5 pt-4 pb-5 text-ink">
      <p className={`${cardHead} text-brand-text`}>
        <Rays size={14} className="flex-none" />
        <span className="line-clamp-1">예보 · {category}</span>
      </p>
      <p className="text-[44px] leading-12 font-light tracking-[-0.03em] whitespace-nowrap tabular-nums lg:text-[clamp(30px,3.2vw,44px)]">
        {range}
      </p>
      <p className="mt-2 text-callout">{body}</p>
      <p className="mt-1.5 text-footnote text-ink-muted">{meta}</p>
    </Link>
  );
}

function RangeBar({ kind, bar: [start, width], hot }: WeekItem) {
  const fill =
    kind === "forecast"
      ? "ring-[1.5px] ring-ink/75 ring-inset"
      : hot
        ? "bg-linear-to-r from-caution to-warning"
        : "bg-ink/75";
  return (
    <span className="relative h-1.5 rounded-full bg-surface-200 shadow-(--shadow-inset)">
      <span
        className={`absolute inset-y-0 rounded-full ${fill}`}
        style={{ left: `${start}%`, width: `${width}%` }}
      />
      <span className="absolute -top-0.75 left-[6%] size-3 rounded-full bg-today shadow-[0_0_0_2px_var(--color-sky-bottom),0_1px_4px_rgba(0,0,0,0.35)]" />
    </span>
  );
}

function Week({ title, items }: { title: string; items: WeekItem[] }) {
  return (
    <article className="glass rounded-lg px-5 pt-4 pb-2">
      <p className="mb-0.5 border-b border-line pb-3 text-module-label text-ink-muted">{title}</p>
      {items.map((item) => (
        <Link
          key={item.title}
          href={item.href ?? "/notices"}
          className="grid min-h-14.5 grid-cols-[28px_34px_1fr_76px_44px] items-center border-b border-line text-callout text-ink last:border-0"
        >
          <span className="font-semibold">{item.day}</span>
          {item.kind ? <WeatherIcon kind={item.kind} /> : <span />}
          <span className="min-w-0">
            <span className="line-clamp-1 pr-2">{item.title}</span>
            <span className="mt-px block text-caption font-semibold text-ink-muted">
              {item.note ?? (item.kind && KIND_LABEL[item.kind])}
            </span>
          </span>
          <RangeBar {...item} />
          <span
            className={`text-right tabular-nums ${
              item.kind && isUrgent(item.kind)
                ? "font-semibold text-warning-text"
                : item.kind === "forecast"
                  ? "text-brand-text"
                  : ""
            } ${item.due === "오늘" ? "font-semibold" : ""}`}
          >
            {item.due}
          </span>
        </Link>
      ))}
    </article>
  );
}

function NewsCard({ count, items }: News) {
  const more = count - items.length;
  return (
    <article className="glass rounded-lg px-5 pt-4 text-ink">
      <p className={`${cardHead} mb-0! text-(--news)`}>
        <Info size={14} />새 안내 {count}건
      </p>
      {items.map((n) => (
        <Link key={n.href} href={n.href} className="block border-b border-line py-3 text-ink">
          <span className="line-clamp-1 text-callout font-semibold">{n.title}</span>
          <span className="mt-0.5 block text-footnote text-ink-muted">{n.meta}</span>
        </Link>
      ))}
      <Link
        href="/notices?kind=info"
        className="flex min-h-13 items-center justify-between text-callout text-ink-muted"
      >
        {more > 0 ? `외 ${more}건 더 보기` : "안내 공지 모두 보기"}
        <ChevronRight size={18} />
      </Link>
    </article>
  );
}

function ClashCard({ label, items }: Clash) {
  const more = items.length - 4;
  return (
    <article className="glass rounded-lg px-5 pt-4 pb-5">
      <p className={`${cardHead} text-caution`}>
        <AlertIcon size={14} />
        마감 충돌
      </p>
      <h2 className="text-headline">
        {label} 마감이 {items.length}건 겹쳐요
      </h2>
      <p className="mt-1.5 text-callout">한꺼번에 몰리지 않게 서류를 미리 준비해 두세요.</p>
      <ul className="mt-3 grid gap-1 text-footnote text-ink-muted">
        {items.slice(0, 4).map((n) => (
          <li key={n.href}>
            <Link href={n.href} className="flex items-center gap-1 text-ink-muted">
              <span className="line-clamp-1 flex-1">· {n.title}</span>
              <ChevronRight size={14} className="flex-none" />
            </Link>
          </li>
        ))}
        {more > 0 && (
          <li>
            <Link href="/notices" className="flex items-center gap-1 text-ink-muted">
              <span className="flex-1">외 {more}건 더 보기</span>
              <ChevronRight size={14} className="flex-none" />
            </Link>
          </li>
        )}
      </ul>
    </article>
  );
}

const Loading = () => <Spinner label="오늘의 예보를 불러오고 있어요" sky />;

function Done({ items }: { items: DoneItem[] }) {
  return (
    <article className="glass rounded-lg px-5 pt-4 pb-2">
      <p className="mb-0.5 border-b border-line pb-3 text-module-label text-ink-muted">
        이번 주 끝낸 신청
      </p>
      {items.map(({ title, date }) => (
        <div
          key={title}
          className="grid min-h-13 grid-cols-[28px_1fr_auto] items-center gap-2 border-b border-line text-callout last:border-0"
        >
          <span className="grid size-4.5 place-items-center rounded-full border-[1.5px] border-white text-white">
            <Check size={10} strokeWidth={3.5} />
          </span>
          <span className="line-clamp-2">{title}</span>
          <span className="text-footnote text-ink-muted tabular-nums">{date} 완료</span>
        </div>
      ))}
    </article>
  );
}

interface Props {
  briefing?: Briefing;
  failed?: boolean;
  onRetry?: () => void;
}

export default function HomeScreen({ briefing, failed, onRetry }: Props) {
  const sky = (briefing && SKY_OF[briefing.status]) ?? "clear";

  return (
    <div data-theme={sky} className="relative min-h-dvh pb-32 text-ink lg:flex lg:flex-col lg:pb-0">
      <Sky sky={sky} />
      <WeatherDefs />
      <PcHeader sky />
      <div className="relative mx-auto max-w-content lg:flex lg:w-full lg:max-w-[min(75rem,calc(100%-4rem))] lg:flex-1 lg:flex-col lg:pb-8">
        <header className="flex h-14 items-center justify-between pt-3 pr-4 pl-5 lg:hidden">
          <Logo />
          <Link
            href="/notifications"
            aria-label="알림 내역"
            className="grid size-tap place-items-center rounded-md bg-surface-200 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          >
            <Bell />
          </Link>
        </header>

        {failed ? (
          <LoadError what="오늘의 예보" onRetry={onRetry ?? (() => location.reload())} />
        ) : briefing ? (
          <BriefingView {...briefing} />
        ) : (
          <Loading />
        )}
      </div>
      <NavTheme sky={sky} />
    </div>
  );
}

// PC 배치: 위 줄 큰 카드·예보, 아래 줄 마감 충돌·새 안내, 오른쪽에 7일 안에 마감
const repeat = (name: string, n: number) => Array(n).fill(name).join(" ");

const PC_GRID = {
  "--areas": `'${repeat("top", 6)} ${repeat("fc", 4)} week' '${repeat("clash", 5)} ${repeat("news", 5)} week'`,
  "--cols": "repeat(10, minmax(0, 1fr)) 35%",
} as CSSProperties;

const PC_GRID_DONE = {
  "--areas": `'${repeat("top", 6)} ${repeat("fc", 4)}' '${repeat("news", 10)}'`,
  "--cols": "repeat(10, minmax(0, 1fr))",
} as CSSProperties;

function Area({ name, pcOnly, children }: { name: string; pcOnly?: boolean; children: ReactNode }) {
  return (
    <div
      style={{ gridArea: name }}
      className={`lg:flex lg:flex-col lg:*:flex-1 ${pcOnly ? "hidden" : ""}`}
    >
      {children}
    </div>
  );
}

function EmptyCard({
  name,
  head,
  title,
  body,
}: {
  name: string;
  head: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <Area name={name} pcOnly>
      <article className="glass rounded-lg px-5 pt-4 pb-5 text-ink">
        {head}
        <p className="text-headline">{title}</p>
        <p className="mt-1.5 text-callout text-ink-muted">{body}</p>
      </article>
    </Area>
  );
}

function BriefingView({
  status,
  label,
  statusCount,
  alert,
  done,
  forecast,
  week,
  clash,
  news,
  filtered,
}: Briefing) {
  const newsCard = news ? (
    <Area name="news">
      <NewsCard {...news} />
    </Area>
  ) : (
    <EmptyCard
      name="news"
      head={
        <p className={`${cardHead} text-(--news)`}>
          <Info size={14} />새 안내
        </p>
      }
      title="새 안내 공지가 없어요"
      body="학생 대상 안내 공지가 올라오면 여기에 모아 둘게요."
    />
  );
  return (
    <>
      <section className="px-4 pt-10 pb-8 text-center lg:pt-8 lg:pb-7">
        <p className="inline-flex items-center gap-2 text-hero-condition font-semibold">
          <WeatherIcon kind={status} size={30} />
          {label ?? KIND_LABEL[status]}
        </p>
        <p className="mt-2 text-hero-number tabular-nums [text-shadow:0_4px_24px_rgba(0,0,0,0.18)] lg:text-[112px] lg:leading-28">
          {statusCount ?? 0}
        </p>
        <Today />
      </section>

      <main
        style={status === "none" ? PC_GRID_DONE : PC_GRID}
        className="flex flex-col gap-4 px-4 lg:grid lg:grid-cols-(--cols) lg:grid-rows-[minmax(190px,auto)_minmax(284px,auto)] lg:gap-5.5 lg:px-0 lg:[grid-template-areas:var(--areas)]"
      >
        {alert ? (
          <Area name="top">
            <TodayCard {...alert} />
          </Area>
        ) : done ? (
          <Area name="top">
            <Done items={done} />
          </Area>
        ) : status === "none" ? (
          <EmptyCard
            name="top"
            head={<p className={`${cardHead} text-ink-muted`}>이번 주 끝낸 신청</p>}
            title="이번 주에 끝낸 신청이 아직 없어요"
            body="신청을 마치고 '신청 완료'로 표시하면 여기에 모여요."
          />
        ) : (
          <EmptyCard
            name="top"
            head={<p className={`${cardHead} text-ink-muted`}>오늘</p>}
            title="오늘 새로 챙길 공지가 없어요"
            body="새 공지나 마감이 생기면 여기에 먼저 보여 드릴게요."
          />
        )}
        {clash ? (
          <Area name="clash">
            <ClashCard {...clash} />
          </Area>
        ) : (
          status !== "none" && (
            <EmptyCard
              name="clash"
              head={
                <p className={`${cardHead} text-caution`}>
                  <AlertIcon size={14} />
                  마감 충돌
                </p>
              }
              title="겹치는 마감이 없어요"
              body="신청 예정 공지의 마감이 한 주에 3건 이상 몰리면 알려 드릴게요."
            />
          )
        )}
        {status !== "none" && newsCard}
        {forecast ? (
          <Area name="fc">
            <ForecastPreview {...forecast} />
          </Area>
        ) : (
          <EmptyCard
            name="fc"
            head={
              <p className={`${cardHead} text-brand-text`}>
                <Rays size={14} className="flex-none" />
                예보
              </p>
            }
            title="곧 올라올 예보가 없어요"
            body="예보 탭에서 반복 공지를 받아 두면 올라올 때쯤 여기에 보여요."
          />
        )}
        {status === "none" && newsCard}
        {week ? (
          <Area name="week">
            <Week {...week} />
          </Area>
        ) : (
          status !== "none" && (
            <EmptyCard
              name="week"
              head={<p className={`${cardHead} text-ink-muted`}>7일 안에 마감</p>}
              title="7일 안에 마감되는 공지가 없어요"
              body="마감이 가까워지면 날짜 순서대로 보여 드릴게요."
            />
          )
        )}
      </main>
      {filtered?.hidden ? (
        <Link
          href="/notices/hidden"
          className="mt-2 hidden min-h-tap items-center justify-center gap-1 text-[13px] leading-[18px] text-ink/82 lg:flex"
        >
          이번 주 새 공지 {filtered.total}건 중 {filtered.hidden}건은 대상이 아니라 숨겼어요
          <ChevronRight size={14} />
        </Link>
      ) : null}
    </>
  );
}
