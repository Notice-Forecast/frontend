import DismissedList from "./DismissedList";

export const metadata = { title: "관심 없음" };

export default function DismissedNoticesPage() {
  return (
    <section className="px-5 pt-1">
      <p className="mt-3 rounded-sm bg-surface-200 px-3 py-2.5 text-footnote text-ink-muted">
        직접 &apos;관심 없음&apos;으로 둔 공지예요. 알림을 보내지 않고 목록에서도 빼 둬요.
      </p>
      <DismissedList />
      <p className="mt-3 text-footnote leading-5 text-ink-muted">
        되돌리면 &apos;내 공지&apos; 또는 &apos;숨긴 공지&apos;로 다시 돌아가요.
      </p>
    </section>
  );
}
