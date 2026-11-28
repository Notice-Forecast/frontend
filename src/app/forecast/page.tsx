import Link from "next/link";
import TabBar from "@/components/TabBar";
import { forecastItems } from "@/lib/mock";
import ForecastList from "./ForecastList";

export const metadata = { title: "예보" };

export default function ForecastsPage() {
  return (
    <main className="mx-auto max-w-content px-5 pb-32">
      <header className="pt-6">
        <h1 className="text-title-1 tracking-[-0.01em]">예보</h1>
        <p className="mt-1.5 mb-4 text-callout text-ink-muted">
          매 학기 반복되는 공지가 언제쯤 올라올지 알려드려요.
        </p>
      </header>

      <ForecastList items={forecastItems} />

      <p className="mt-3 text-footnote leading-5 text-ink-muted">
        예측은 지난 공지의 게시 날짜로 계산해요.{" "}
        <Link href="/forecast/backtest" className="font-semibold underline underline-offset-4">
          적중 기록 보기
        </Link>
      </p>
      <TabBar current="forecast" />
    </main>
  );
}
