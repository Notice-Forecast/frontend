import Logo from "@/components/Logo";
import { Lock } from "@/components/icons";
import OnboardingForm from "./OnboardingForm";

export const metadata = { title: "시작하기" };

export default function OnboardingPage() {
  return (
    <main className="mx-auto max-w-content">
      <header className="flex h-14 items-center justify-between px-5 pt-3">
        <Logo size={26} />
        <span className="text-label text-ink-muted">1 / 2</span>
      </header>

      <section className="px-5 pt-6">
        <h1 className="text-title-1 tracking-[-0.01em]">
          나에게 맞는 공지만
          <br />
          골라 드릴게요
        </h1>
        <p className="mt-2.5 text-body text-ink-muted">학과·학년·학적 세 가지만 알려 주세요. 30초면 끝나요.</p>
      </section>

      <OnboardingForm>
        <p className="mx-5 mt-5 flex items-start gap-2.5 rounded-md bg-surface-200 px-4 py-3.5 text-footnote leading-5">
          <Lock size={18} className="mt-px flex-none" />
          <span>
            학과·추가 전공·학년·학적은 맞는 공지를 고르려고 익명으로 서버에 저장해요.{" "}
            <strong>평점·유학생 정보와 기숙사 공지 보기 설정은 이 브라우저에만 저장돼요.</strong> 이름·학번은 받지
            않아요.
          </span>
        </p>
      </OnboardingForm>
    </main>
  );
}
