import Link from "next/link";
import WeatherIcon from "@/components/WeatherIcon";
import { CalendarCheck } from "@/components/icons";
import { CheckBadge, MatchBadge, NeutralBadge } from "@/components/ui";
import { KIND_LABEL, KIND_TEXT } from "@/lib/kind";
import type { Match, NoticeRow } from "@/types/notice";

function MatchLabel({ match }: { match: Match }) {
  if (!match) return null;
  if (typeof match === "object") return <CheckBadge>조건부 · {match.conditional}</CheckBadge>;
  if (match === "needsOriginal") return <CheckBadge>원문 확인 필요</CheckBadge>;
  if (match === "pending") return <NeutralBadge>AI 정리 중</NeutralBadge>;
  if (match === "eligible") return <MatchBadge small />;
  return (
    <MatchBadge small icon={CalendarCheck}>
      신청 예정
    </MatchBadge>
  );
}

export default function NoticeItem({
  kind,
  title,
  dept,
  deadline,
  posted,
  due,
  match,
  href,
  active,
}: NoticeRow & { active?: boolean }) {
  const tone = (kind && KIND_TEXT[kind]) ?? "text-ink-muted";
  return (
    <Link
      href={href}
      scroll={false}
      className={`block border-b border-line py-4 text-ink last:border-0 lg:rounded-[14px] lg:px-4 ${
        active ? "lg:border-transparent lg:bg-surface-200" : ""
      }`}
    >
      {(kind || due) && (
        <span className="mb-1.5 flex items-center justify-between text-label font-bold">
          {kind ? (
            <span className={`inline-flex items-center gap-1.5 ${tone}`}>
              <WeatherIcon kind={kind} size={20} />
              {KIND_LABEL[kind]}
            </span>
          ) : (
            <span />
          )}
          <span className={`tabular-nums ${kind === "deadline" ? tone : ""}`}>{due}</span>
        </span>
      )}
      <span className="line-clamp-2 text-headline">{title}</span>
      <span className="mt-2 flex items-center justify-between gap-2">
        <span className="min-w-0 text-footnote text-ink-muted">
          {dept} · {deadline ? `마감 ${deadline}` : `${posted} 게시`}
        </span>
        <span className="flex-none">
          <MatchLabel match={match} />
        </span>
      </span>
    </Link>
  );
}
