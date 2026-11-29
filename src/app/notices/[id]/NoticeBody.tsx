import Link from "next/link";
import WeatherIcon from "@/components/WeatherIcon";
import { CalendarCheck, ExternalLink, ImageIcon, Info } from "@/components/icons";
import {
  CheckBadge,
  CheckItem,
  MatchBadge,
  Muted,
  NeutralBadge,
  Row,
  Section,
  primaryButton,
} from "@/components/ui";
import { KIND_LABEL, KIND_TEXT } from "@/lib/kind";
import type { NoticeDetail, ReadableDetail, UnreadableDetail } from "@/types/notice";
import Conditions from "./Conditions";
import PlanButtons from "./PlanButtons";
import Report from "./Report";

const dueTone = (due: string, done?: boolean) =>
  done
    ? "font-semibold text-ink-muted"
    : due === "오늘"
      ? "font-bold text-warning-text"
      : due.startsWith("오늘")
        ? "font-bold"
        : "font-semibold text-ink-muted";

function KindLabel({ kind }: Pick<NoticeDetail, "kind">) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 text-label font-bold ${KIND_TEXT[kind] ?? "text-ink-muted"}`}
    >
      <WeatherIcon kind={kind} size={20} />
      {KIND_LABEL[kind]}
    </span>
  );
}

function VerdictBadge({
  planned,
  info,
  verdict,
}: Pick<ReadableDetail, "planned" | "info" | "verdict">) {
  if (planned) return <MatchBadge icon={CalendarCheck}>신청 예정</MatchBadge>;
  if (info) return null;
  if (verdict === "conditional") return <CheckBadge>조건부</CheckBadge>;
  if (verdict === "ineligible") return <NeutralBadge>해당 안 됨</NeutralBadge>;
  return <MatchBadge />;
}

function Attachments({ attachments = [] }: Pick<NoticeDetail, "attachments">) {
  if (!attachments.length) return null;
  return (
    <Section title="첨부파일">
      <ul>
        {attachments.map((a) => (
          <li key={a.url} className="border-b border-line last:border-0">
            <a
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-13 items-center justify-between gap-3 text-body"
            >
              <span className="min-w-0 break-all">{a.name}</span>
              <ExternalLink size={18} className="flex-none text-ink-muted" />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Readable(n: ReadableDetail) {
  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-5 pb-7">
        <div className="flex items-center gap-2">
          <KindLabel kind={n.kind} />
          <VerdictBadge planned={n.planned} info={n.info} verdict={n.verdict} />
          {n.simulated && (
            <span className="rounded-full bg-surface-200 px-2.5 py-1 text-caption font-semibold text-ink-muted">
              가상
            </span>
          )}
          {n.due && (
            <span
              className={`ml-auto text-[22px] font-semibold tabular-nums ${n.kind === "deadline" ? "text-warning-text" : ""}`}
            >
              {n.due}
            </span>
          )}
        </div>
        <h1 className="mt-4 text-title-1 tracking-[-0.01em]">{n.title}</h1>
        <Muted className="mt-2">
          {n.dept} · {n.posted} 게시{n.revised && ` · ${n.revised} 수정`}
          {n.deadline && ` · 마감 ${n.deadline}`}
        </Muted>
        {n.summary && <p className="mt-3.5 text-body leading-6">{n.summary}</p>}
        {n.simulated && (
          <p className="mt-3.5 text-footnote text-ink-muted">
            시연을 위해 변경 내역을 가상으로 만든 공지예요.
          </p>
        )}
        <div className="mt-3.5 flex items-center gap-1.5 rounded-sm bg-surface-200 px-3 py-2.5 text-footnote text-ink-muted">
          <Info size={16} className="flex-none" />
          <span className="min-w-0 flex-1">AI가 정리한 정보예요. 신청 전에 원문을 꼭 확인하세요.</span>
          <Link
            href={`/notices/${n.id}/reading`}
            className="-my-2 inline-flex min-h-tap flex-none items-center pl-2 font-semibold whitespace-nowrap text-brand-text underline underline-offset-3"
          >
            AI가 읽은 과정
          </Link>
        </div>
      </section>

      <main>
        {n.changes && (
          <Section title="변경 내역">
            {n.changes.map((c) => (
              <div
                key={c.at + c.field}
                className="mb-2.5 rounded-md border-[1.5px] border-line p-4"
              >
                <p className="flex items-center gap-1.5 text-label font-bold text-brand-text">
                  <WeatherIcon kind="changed" size={18} />
                  공지 변경 · {c.at}
                  {c.simulated && (
                    <span className="rounded-full bg-surface-200 px-2.5 py-1 text-caption font-semibold text-ink-muted">
                      가상
                    </span>
                  )}
                </p>
                <p className="mt-2.5 text-body font-semibold">{c.summary}</p>
                <p className="mt-2.5 text-footnote text-ink-muted">{c.field}</p>
                <p className="mt-0.5 text-body">
                  <span className="text-ink-muted line-through">{c.before}</span> →{" "}
                  <strong className="font-bold">{c.after}</strong>
                </p>
                <p className="mt-2.5 text-footnote text-ink-muted">{c.note}</p>
              </div>
            ))}
            {n.changesBase && <Muted className="mt-2">{n.changesBase}</Muted>}
          </Section>
        )}

        {!n.info && (
          <Section
            title="조건 충족 여부"
            desc={
              n.conditions.some((c) => c.evidence)
                ? "조건을 누르면 원문 근거를 보여드려요."
                : undefined
            }
          >
            {n.conditions.length ? (
              <Conditions items={n.conditions} />
            ) : (
              <Muted className="py-3">따로 정해진 자격 조건이 없어요.</Muted>
            )}
            <Report id={n.id} />
          </Section>
        )}

        <Section title="추천 일정" desc="마감일만 원문 기준이고, 준비 일정은 AI가 제안했어요.">
          {n.schedule.length ? (
            <ol>
              {n.schedule.map(({ date, task, due, done }) => (
                <li
                  key={date + task}
                  className="grid min-h-13 grid-cols-[56px_1fr_auto] items-center gap-x-2 border-b border-line text-body last:border-0"
                >
                  <span className="font-semibold tabular-nums">{date}</span>
                  <span className={done ? "text-ink-muted line-through" : ""}>{task}</span>
                  <span className={`text-callout tabular-nums ${dueTone(due, done)}`}>{due}</span>
                </li>
              ))}
            </ol>
          ) : (
            <Muted className="py-3">원문에 마감이 없어서 추천 일정을 만들지 않았어요.</Muted>
          )}
        </Section>

        {n.checklist && (
          <Section title="준비물">
            {n.checklist.map((item) => (
              <CheckItem key={item.label} {...item} />
            ))}
          </Section>
        )}

        {n.howToApply && (
          <Section title="신청 방법">
            <p className="text-body leading-6">{n.howToApply}</p>
          </Section>
        )}

        {n.contact && (
          <Section title="문의처">
            <p className="text-body leading-6">{n.contact}</p>
          </Section>
        )}

        <Attachments attachments={n.attachments} />

        <section className="px-5 pt-7">
          <p className="text-footnote leading-5 text-ink-muted">
            출처: {n.source}
            <br />
            <a
              href={n.url}
              target="_blank"
              rel="noreferrer"
              className="text-callout font-semibold underline underline-offset-4"
            >
              원문 보기
            </a>
          </p>
        </section>
      </main>

      {n.info && (
        <section className="px-5 pt-4">
          <Report id={n.id} />
        </section>
      )}
      <div aria-hidden className="h-44" />
      <div className="fixed inset-x-0 bottom-0 z-10 bg-[linear-gradient(180deg,transparent,var(--color-surface-000)_24px)] px-4 pt-7 pb-[calc(28px+env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-phone">
        <PlanButtons
          id={n.id}
          title={n.title}
          deadlineAt={n.deadlineAt}
          url={n.url}
          info={n.info}
        />
      </div>
    </>
  );
}

function Unreadable(n: UnreadableDetail) {
  const reason = n.reason ?? {
    title: "본문이 이미지라 내용을 읽지 못했어요",
    body: "학교 홈페이지의 본문 이미지는 자동으로 가져올 수 없어요. 대상과 마감은 원문에서 직접 확인해 주세요.",
  };

  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-5 pb-7">
        <span className="inline-flex h-7 items-center gap-1.5 text-label font-bold text-ink-muted">
          <WeatherIcon kind={n.kind} size={20} />
          원문 확인 필요
        </span>
        <h1 className="mt-3 text-title-1 tracking-[-0.01em]">{n.title}</h1>
        <Muted className="mt-2">
          {n.dept} · {n.posted} 게시
        </Muted>
      </section>

      <section className="px-5 pt-7">
        <div className="grid gap-2.5 rounded-md bg-surface-200 p-5">
          <ImageIcon size={22} className="text-ink-muted" />
          <p className="text-headline font-bold">{reason.title}</p>
          <p className="text-callout text-ink-muted">{reason.body}</p>
        </div>
        <a href={n.url} target="_blank" rel="noreferrer" className={`${primaryButton} mt-4`}>
          원문에서 확인하기
        </a>
      </section>

      <Attachments attachments={n.attachments} />

      <Section title="알 수 있는 것">
        <Row label="게시 부서">
          <span className="font-semibold">{n.dept}</span>
        </Row>
        <Row label="게시일">
          <span className="font-semibold tabular-nums">{n.postedDay}</span>
        </Row>
        {n.deadline && (
          <Row label="마감 (제목 기준)">
            <span className="font-semibold tabular-nums">{n.deadline}</span>
          </Row>
        )}
        <Row label="판정">
          <CheckBadge>원문 확인 후 판단</CheckBadge>
        </Row>
      </Section>

      {n.similar.length > 0 && (
        <Section
          title="지난 비슷한 공지"
          desc="제목이 비슷한 지난 공지예요. 대상과 일정이 비슷했을 수 있어요."
        >
          {n.similar.map(({ title, date }) => (
            <Row key={title} label={title}>
              <span className="text-footnote text-ink-muted">{date}</span>
            </Row>
          ))}
        </Section>
      )}

      <section className="px-5 pt-6 pb-10">
        <Muted className="leading-5">출처: {n.source}</Muted>
      </section>
    </>
  );
}

export default function NoticeBody(n: NoticeDetail) {
  return n.unreadable ? <Unreadable {...n} /> : <Readable {...n} />;
}
