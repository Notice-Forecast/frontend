import Logo from "@/components/Logo";
import OnboardingForm from "./OnboardingForm";
import PrivacyNote from "./PrivacyNote";
import { PcBar, Step, pcTitle, split } from "./pc";

export const metadata = { title: "시작하기" };

export default function OnboardingPage() {
  return (
    <main className="mx-auto max-w-content lg:flex lg:h-dvh lg:max-w-none lg:flex-col">
      <header className="flex h-14 items-center justify-between px-5 pt-3 lg:hidden">
        <Logo size={26} />
        <span className="text-label text-ink-muted">1 / 2</span>
      </header>
      <PcBar />

      <div className={split}>
        <section className="px-5 pt-6 lg:p-0 lg:pr-12 lg:[grid-area:intro]">
          <Step n={1} />
          <h1 className={`text-title-1 tracking-[-0.01em] ${pcTitle}`}>
            나에게 맞는 공지만
            <br />
            골라 드릴게요
          </h1>
          <p className="mt-2.5 text-body text-ink-muted">
            학과·학년·학적 세 가지만 알려 주세요. 30초면 끝나요.
          </p>
        </section>

        <OnboardingForm wide>
          <PrivacyNote wide />
        </OnboardingForm>
      </div>
    </main>
  );
}
