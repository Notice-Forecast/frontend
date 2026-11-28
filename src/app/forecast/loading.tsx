import TabBar from "@/components/TabBar";
import { ForecastListSkeleton } from "@/components/states";

export default function Loading() {
  return (
    <main className="mx-auto max-w-content px-5 pb-32">
      <header className="pt-6">
        <h1 className="text-title-1 tracking-[-0.01em]">예보</h1>
        <p className="mt-1.5 mb-4 text-callout text-ink-muted">
          매 학기 반복되는 공지가 언제쯤 올라올지 알려드려요.
        </p>
      </header>
      <div className="field h-12 rounded-md" />
      <ForecastListSkeleton />
      <TabBar current="forecast" />
    </main>
  );
}
