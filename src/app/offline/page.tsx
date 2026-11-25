export const metadata = { title: "오프라인" };

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-title-3 font-bold">오프라인 상태예요</h1>
      <p className="text-callout text-ink-muted">인터넷에 다시 연결되면 최신 공지를 불러올게요.</p>
    </main>
  );
}
