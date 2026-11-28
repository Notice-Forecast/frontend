import Link from "next/link";
import WeatherIcon from "@/components/WeatherIcon";
import { CalendarCheck } from "@/components/icons";
import { CheckBadge, MatchBadge, NeutralBadge } from "@/components/ui";
import { KIND_LABEL, KIND_TEXT } from "@/lib/kind";
import type { Match, NoticeRow } from "@/types/notice";

function MatchLabel({ match }: { match: Match }) {
  if (typeof match === "object") {
    return "conditional" in match ? (
      <CheckBadge>조건부 · {match.conditional}</CheckBadge>
    ) : (
      <NeutralBadge>참고 · {match.reference}</NeutralBadge>
    );
  }
  if (match === "needsOriginal") return <CheckBadge>참고 · 원문 확인 필요</CheckBadge>;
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
}: NoticeRow) {
  const tone = KIND_TEXT[kind] ?? "text-ink-muted";
  return (
    <Link href={href} className="block border-b border-line py-4 text-ink last:border-0">
      <span className="flex items-center justify-between text-label font-bold">
        <span className={`inline-flex items-center gap-1.5 ${tone}`}>
          <WeatherIcon kind={kind} size={20} />
          {KIND_LABEL[kind]}
        </span>
        <span className={`tabular-nums ${kind === "deadline" ? tone : ""}`}>{due}</span>
      </span>
      <span className="mt-1.5 block text-headline">{title}</span>
      <span className="mt-2 flex items-center justify-between">
        <span className="text-footnote text-ink-muted">
          {dept} · {deadline ? `마감 ${deadline}` : `${posted} 게시`}
        </span>
        <MatchLabel match={match} />
      </span>
    </Link>
  );
}
