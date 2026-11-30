import PcHeader from "@/components/PcHeader";
import BacktestView from "./BacktestView";

export const metadata = { title: "예보 적중 기록" };

export default function BacktestPage() {
  return (
    <main className="lg:flex lg:h-dvh lg:flex-col">
      <PcHeader />
      <BacktestView />
    </main>
  );
}
