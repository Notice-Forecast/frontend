import Link from "next/link";
import PcHeader from "@/components/PcHeader";
import ForecastList from "./ForecastList";

export const metadata = { title: "예보" };

export default function ForecastsPage() {
  return (
    <main className="mx-auto max-w-content px-5 pb-32 lg:flex lg:h-dvh lg:max-w-none lg:flex-col lg:px-0 lg:pb-0">
      <PcHeader />
      <div className="lg:mx-auto lg:grid lg:min-h-0 lg:w-full lg:max-w-[min(75rem,calc(100%-4rem))] lg:flex-1 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:grid-rows-[auto_auto_minmax(0,1fr)] lg:[grid-template-areas:'head_detail'_'search_detail'_'list_detail']">
        <header className="pt-6 lg:border-r lg:border-line lg:pt-5 lg:pr-6 lg:[grid-area:head]">
          <h1 className="text-title-1 tracking-[-0.01em] lg:text-[28px] lg:leading-9">예보</h1>
          <p className="mt-1.5 mb-4 text-callout text-ink-muted lg:mt-1 lg:mb-0 lg:text-[15px]">
            매 학기 반복되는 공지가 언제쯤 올라올지 알려드려요.
          </p>
        </header>

        <ForecastList
          footer={
            <p className="mt-3 text-footnote leading-5 text-ink-muted lg:hidden">
              예측은 지난 공지의 게시 날짜로 계산해요.{" "}
              <Link
                href="/forecast/backtest"
                className="font-semibold underline underline-offset-4"
              >
                적중 기록 보기
              </Link>
            </p>
          }
        />
      </div>
    </main>
  );
}
