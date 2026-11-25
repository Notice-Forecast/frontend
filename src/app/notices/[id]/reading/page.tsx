import { Suspense, type CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchBadge, Muted, PageHeader, primaryButton } from "@/components/ui";
import { splitMarks } from "@/lib/marks";
import { readings } from "@/lib/mock";

export const metadata = { title: "새 공지" };

const at = (step: number) => 1.68 + step * 1.44;
const delay = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;

export const generateStaticParams = () => Object.keys(readings).map((id) => ({ id }));

export default function ReadingPage({ params }: PageProps<"/notices/[id]/reading">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/notices/[id]/reading">, "params">) {
  const reading = readings[Number((await params).id)];
  if (!reading) notFound();
  const { dept, title, lines, fields, href } = reading;
  let mark = 0;

  return (
    <div className="mx-auto max-w-content pb-10">
      <PageHeader title="새 공지" />

      <section className="px-5 pt-5">
        <Muted>{dept} · 방금 게시</Muted>
        <h1 className="mt-1.5 text-title-2">{title}</h1>
        <div className="relative mt-4 space-y-1.5 overflow-hidden rounded-md bg-surface-200 p-4 text-callout leading-6.5 shadow-(--shadow-inset)">
          <span
            aria-hidden
            className="read-scan absolute inset-x-0 h-0.5 bg-linear-to-r from-transparent via-brand to-transparent shadow-[0_0_12px_var(--color-brand)]"
          />
          {lines.map((line, i) => {
            const parts = splitMarks(line);
            return (
              <p key={i} className={parts.length > 1 ? "" : "text-ink-muted"}>
                {parts.map((part, j) =>
                  j % 2 ? (
                    <span key={j} className="read-hl" style={delay(at(mark++))}>
                      {part}
                    </span>
                  ) : (
                    part
                  )
                )}
              </p>
            );
          })}
        </div>
      </section>

      <section className="px-5 pt-7">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-title-3 font-bold tracking-[-0.01em]">행동 카드</h2>
          <span className="relative text-label text-ink-muted">
            <span className="read-reading absolute right-0 whitespace-nowrap">AI가 읽는 중…</span>
            <span className="read-done whitespace-nowrap">근거 {fields.length}문장 연결됨</span>
          </span>
        </div>
        {fields.map(([label, value], i) => (
          <div
            key={label}
            className="read-in grid min-h-13 grid-cols-[52px_1fr] items-center gap-3 border-b border-line last:border-0"
            style={delay(at(i) + 0.48)}
          >
            <span className="text-label text-ink-muted">{label}</span>
            <span className="text-body font-semibold">{value}</span>
          </div>
        ))}

        <div className="read-verdict mt-4 flex items-center justify-between rounded-md bg-caution-soft p-4">
          <span className="text-callout font-semibold text-caution-text">내 프로필과 대조</span>
          <span className="inline-flex items-center gap-2">
            <MatchBadge />
            <span className="text-label font-bold text-caution-text">새 공지 알림</span>
          </span>
        </div>
        <Muted className="mt-3">AI가 정리한 정보예요. 신청 전에 원문을 꼭 확인하세요.</Muted>
        <Link href={href} className={`${primaryButton} mt-4`}>
          카드 자세히 보기
        </Link>
      </section>
    </div>
  );
}
