import Link from "next/link";
import WeatherIcon from "@/components/WeatherIcon";
import {
  Alert,
  CalendarCheck,
  Check,
  Clock,
  ExternalLink,
  ImageIcon,
  Info,
  List,
  Minus,
  Paperclip,
} from "@/components/icons";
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
import type {
  ChangeGroup,
  NoticeDetail,
  PreviousRound,
  ReadableDetail,
  ReasonIcon,
  UnreadableDetail,
} from "@/types/notice";
import type { MyStatus } from "@/types/api";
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

function KindLabel({ kind }: { kind: NonNullable<NoticeDetail["kind"]> }) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 text-label font-bold ${KIND_TEXT[kind] ?? "text-ink-muted"}`}
    >
      <WeatherIcon kind={kind} size={20} />
      {KIND_LABEL[kind]}
    </span>
  );
}

const REASON_ICON: Record<ReasonIcon, typeof Info> = {
  image: ImageIcon,
  attachment: Paperclip,
  roster: List,
  mismatch: Alert,
  pending: Clock,
  info: Info,
};

function VerdictBadge({
  planned,
  applied,
  info,
  verdict,
}: Pick<ReadableDetail, "planned" | "applied" | "info" | "verdict">) {
  if (applied)
    return (
      <span className="inline-flex h-7 items-center gap-1 rounded-full border-[1.5px] border-line-strong px-3 text-label font-bold text-ink-muted">
        <Check size={14} strokeWidth={2.6} />
        <span className="pt-px">신청 완료</span>
      </span>
    );
  if (planned) return <MatchBadge icon={CalendarCheck}>신청 예정</MatchBadge>;
  if (info)
    return (
      <span className="inline-flex h-7 items-center rounded-full bg-surface-200 px-3 pt-px text-label font-bold text-ink-muted">
        안내
      </span>
    );
  if (verdict === "conditional") return <CheckBadge icon>조건부</CheckBadge>;
  if (verdict === "ineligible") return <NeutralBadge icon={Minus}>해당 안 됨</NeutralBadge>;
  return <MatchBadge />;
}

const Simulated = () => (
  <span className="rounded-full bg-surface-200 px-2.5 py-1 text-caption font-semibold text-ink-muted">
    가상
  </span>
);

function Change({ item }: { item: ChangeGroup["items"][number] }) {
  if (item.text)
    return (
      <>
        <p className="mt-3.5 text-footnote text-ink-muted">{item.field}</p>
        <p className="mt-0.5 text-body">{item.text}</p>
      </>
    );
  if (item.added || item.removed)
    return (
      <>
        <p className="mt-3.5 mb-1 text-footnote text-ink-muted">{item.field}</p>
        {item.added?.map((d) => (
          <p key={d} className="flex min-h-8 items-center gap-2 text-body">
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-caption font-bold text-brand-text">
              추가
            </span>
            <strong className="font-bold">{d}</strong>
          </p>
        ))}
        {item.removed?.map((d) => (
          <p key={d} className="flex min-h-8 items-center gap-2 text-body">
            <span className="rounded-full bg-surface-200 px-2 py-0.5 text-caption font-bold text-ink-muted">
              빠짐
            </span>
            <span className="text-ink-muted line-through">{d}</span>
          </p>
        ))}
      </>
    );
  return (
    <>
      <p className="mt-3.5 text-footnote text-ink-muted">{item.field}</p>
      <p className="mt-0.5 text-body">
        <span className="text-ink-muted line-through">{item.before}</span> →{" "}
        <strong className="font-bold">{item.after}</strong>
      </p>
    </>
  );
}

const briefChange = (item: ChangeGroup["items"][number]) =>
  item.text ??
  (item.added || item.removed
    ? [
        ...(item.added ?? []).map((d) => `+ ${d}`),
        ...(item.removed ?? []).map((d) => `- ${d}`),
      ].join(", ")
    : null);

function Previous({ previous }: { previous?: PreviousRound }) {
  if (!previous) return null;
  return (
    <Section title="지난 회차와 비교">
      <p className="text-body font-semibold">{previous.summary}</p>
      {previous.differences.map((d) => (
        <div key={d.field}>
          <p className="mt-3 text-footnote text-ink-muted">{d.field}</p>
          <p className="mt-0.5 text-body">
            <span className="text-ink-muted line-through">{d.before}</span> →{" "}
            <strong className="font-bold">{d.after}</strong>
          </p>
        </div>
      ))}
      <Link
        href={previous.href}
        className="mt-1 inline-flex min-h-tap items-center text-callout font-semibold underline underline-offset-4"
      >
        지난 공지 보기
      </Link>
    </Section>
  );
}

function Changes({
  changes,
  base,
  note,
  simulated,
}: {
  changes: ChangeGroup[];
  base?: string;
  note?: string;
  simulated?: boolean;
}) {
  const [latest, ...older] = changes;
  const many = changes.length > 1;
  return (
    <Section title={many ? `변경 내역 ${changes.length}건` : "변경 내역"}>
      <div className={`rounded-md border-[1.5px] p-4 ${many ? "border-brand" : "border-line"}`}>
        <p className="flex items-center gap-1.5 text-label font-bold text-brand-text">
          <WeatherIcon kind="changed" size={18} />
          {many ? "최근 변경" : "공지 변경"} · {latest.at}
          {simulated && <Simulated />}
        </p>
        {latest.summary && <p className="mt-2.5 text-body font-semibold">{latest.summary}</p>}
        {latest.items.map((item) => (
          <Change key={item.field} item={item} />
        ))}
        {latest.regrade && (
          <p className="mt-3 rounded-sm bg-brand-soft px-3 py-2.5 text-footnote font-semibold text-brand-text">
            {latest.regrade}
          </p>
        )}
        {note && <p className="mt-2.5 text-footnote text-ink-muted">{note}</p>}
      </div>
      {older.map((group) => (
        <div key={group.at} className="mt-2 rounded-md border border-line px-4 py-3.5">
          <p className="text-label font-bold text-ink-muted">
            {group.at} · {group.items.map((i) => i.field).join(" · ")}
          </p>
          {group.items.map((item) => (
            <p key={item.field} className="mt-1 text-callout">
              {briefChange(item) ?? (
                <>
                  <span className="text-ink-muted line-through">{item.before}</span> →{" "}
                  <strong className="font-bold">{item.after}</strong>
                </>
              )}
            </p>
          ))}
        </div>
      ))}
      {base && <Muted className="mt-2">{base}</Muted>}
    </Section>
  );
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

type StatusHandler = { onStatus?: (status: MyStatus | null) => void };

function Readable(n: ReadableDetail & StatusHandler) {
  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-5 pb-7 lg:border-b lg:border-line lg:pt-7.5">
        <div className="flex items-center gap-2">
          {!n.applied && n.myStatus !== "DISMISSED" && n.kind && <KindLabel kind={n.kind} />}
          <VerdictBadge planned={n.planned} applied={n.applied} info={n.info} verdict={n.verdict} />
          {n.simulated && <Simulated />}
          {n.due ? (
            <span
              className={`ml-auto text-[22px] font-semibold tabular-nums ${
                n.applied ? "text-ink-muted" : n.kind === "deadline" ? "text-warning-text" : ""
              }`}
            >
              {n.applied && n.due === "오늘" ? "오늘 마감" : n.due}
            </span>
          ) : (
            n.info && (
              <span className="ml-auto text-[15px] font-semibold text-ink-muted">마감 없음</span>
            )
          )}
        </div>
        <h1 className="mt-4 text-title-1 tracking-[-0.01em] lg:mt-3.5 lg:text-[26px] lg:leading-[35px]">
          {n.title}
        </h1>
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
          <span className="min-w-0 flex-1">
            {n.info
              ? "AI가 정리한 정보예요. 자세한 내용은 원문에서 확인하세요."
              : "AI가 정리한 정보예요. 신청 전에 원문을 꼭 확인하세요."}
          </span>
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
          <Changes
            changes={n.changes}
            base={n.changesBase}
            note={n.changesNote}
            simulated={n.simulated}
          />
        )}

        <Previous previous={n.previous} />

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

        {n.info ? (
          <Section title="핵심 내용">
            {n.schedule.map(({ when, task }) => (
              <Row key={when + task} label={task}>
                <span className="font-semibold tabular-nums">{when}</span>
              </Row>
            ))}
            <Muted className="mt-3">안내만 하는 공지라 자격 판정과 추천 일정이 없어요.</Muted>
          </Section>
        ) : (
          <Section title="추천 일정" desc="마감일만 원문 기준이고, 준비 일정은 AI가 제안했어요.">
            {n.schedule.length ? (
              <ol>
                {n.schedule.map(({ date, task, due, done, deadline }) => {
                  const signed = n.applied && deadline;
                  return (
                    <li
                      key={date + task}
                      className="grid min-h-13 grid-cols-[56px_1fr_auto] items-center gap-x-2 border-b border-line text-body last:border-0"
                    >
                      <span className="font-semibold tabular-nums">{date}</span>
                      <span className={done ? "text-ink-muted line-through" : ""}>{task}</span>
                      <span
                        className={`text-callout tabular-nums ${
                          signed ? "font-semibold text-ink-muted" : dueTone(due, done)
                        }`}
                      >
                        {signed ? "신청함" : due}
                      </span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <Muted className="py-3">원문에 마감이 없어서 추천 일정을 만들지 않았어요.</Muted>
            )}
          </Section>
        )}

        {n.checklist && (
          <Section title="준비물">
            {n.checklist.map((item) => (
              <CheckItem key={item.label} {...item} />
            ))}
          </Section>
        )}

        {(n.steps || n.contact) && (
          <Section title={n.steps ? "신청 방법" : "문의"}>
            {n.steps &&
              (n.steps.length > 1 ? (
                <ol>
                  {n.steps.map((step, i) => (
                    <li
                      key={step}
                      className="grid grid-cols-[36px_1fr] items-start border-b border-line py-3 text-body leading-6 [overflow-wrap:anywhere] last:border-0"
                    >
                      <span
                        aria-hidden
                        className="grid size-6 place-items-center rounded-full bg-surface-200 text-footnote font-bold"
                      >
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-body leading-6">{n.steps[0]}</p>
              ))}
            {n.contact && (
              <p
                className={`rounded-sm bg-surface-200 px-3.5 py-3 text-footnote text-ink-muted ${
                  n.steps ? "mt-2" : ""
                }`}
              >
                {n.steps && "문의 · "}
                {n.contact}
              </p>
            )}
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
          <Report id={n.id} info />
        </section>
      )}
      <div aria-hidden className="h-44 lg:h-6" />
      <div className="fixed inset-x-0 bottom-0 z-10 bg-[linear-gradient(180deg,transparent,var(--color-surface-000)_24px)] px-4 pt-7 pb-[calc(28px+env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-phone lg:sticky lg:mx-0 lg:mt-auto lg:flex lg:max-w-none lg:items-center lg:gap-4 lg:border-t lg:border-line lg:bg-none lg:bg-surface-000 lg:px-5 lg:pt-3.5 lg:pb-4.5">
        <a
          href={n.url}
          target="_blank"
          rel="noreferrer"
          className="hidden min-h-tap flex-none items-center text-[15px] font-semibold text-brand-text underline underline-offset-4 lg:inline-flex"
        >
          원문 보기
        </a>
        <PlanButtons
          key={`${n.id}-${n.myStatus}`}
          id={n.id}
          title={n.title}
          deadlineAt={n.deadlineAt}
          url={n.url}
          info={n.info}
          initial={n.myStatus}
          onSaved={n.onStatus}
        />
      </div>
    </>
  );
}

function ReasonGlyph({ icon }: { icon: ReasonIcon }) {
  const Icon = REASON_ICON[icon];
  return <Icon size={22} className="text-ink-muted" />;
}

function Unreadable(n: UnreadableDetail) {
  const { reason } = n;

  return (
    <>
      <section className="border-b-8 border-surface-200 px-5 pt-5 pb-7 lg:border-b lg:border-line lg:pt-7.5">
        <span className="inline-flex h-7 items-center text-label font-bold text-ink-muted">
          원문 확인 필요
        </span>
        <h1 className="mt-3 text-title-1 tracking-[-0.01em] lg:text-[26px] lg:leading-[35px]">
          {n.title}
        </h1>
        <Muted className="mt-2">
          {n.dept} · {n.posted} 게시
        </Muted>
      </section>

      <section className="px-5 pt-7">
        <div className="grid gap-2.5 rounded-md bg-surface-200 p-5">
          <ReasonGlyph icon={reason.icon} />
          <p className="text-headline font-bold">{reason.title}</p>
          <p className="text-callout text-ink-muted">{reason.body}</p>
        </div>
        <a href={n.url} target="_blank" rel="noreferrer" className={`${primaryButton} mt-4`}>
          원문에서 확인하기
        </a>
      </section>

      <Attachments attachments={n.attachments} />

      <Previous previous={n.previous} />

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
          {n.similar.map(({ title, date, href }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-13 items-center justify-between gap-3 border-b border-line text-body text-ink last:border-0"
            >
              <span className="min-w-0">{title}</span>
              <span className="flex-none text-footnote text-ink-muted">{date}</span>
            </Link>
          ))}
        </Section>
      )}

      <section className="px-5 pt-6 pb-10">
        <Muted className="leading-5">출처: {n.source}</Muted>
      </section>
    </>
  );
}

export default function NoticeBody(n: NoticeDetail & StatusHandler) {
  return n.unreadable ? <Unreadable {...n} /> : <Readable {...n} />;
}
