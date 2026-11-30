import Link from "next/link";
import BackButton from "@/components/BackButton";
import PcHeader from "@/components/PcHeader";
import { ChevronLeft } from "@/components/icons";
import OnboardingForm from "../../onboarding/OnboardingForm";
import PrivacyNote, { PrivacyCard } from "../../onboarding/PrivacyNote";
import SettingsNav from "../SettingsNav";

export const metadata = { title: "내 정보 수정" };

export default function EditProfilePage() {
  return (
    <main className="mx-auto max-w-content lg:max-w-none lg:pb-16">
      <PcHeader />
      <div className="lg:mx-auto lg:grid lg:w-full lg:max-w-[min(75rem,calc(100%-4rem))] lg:grid-cols-[180px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:pt-7 xl:grid-cols-[220px_minmax(0,1fr)_300px] xl:gap-12">
        <SettingsNav base="/settings" current="#profile" />
        <div className="min-w-0">
          <header className="flex h-14 items-center gap-1 px-2 pt-2 lg:hidden">
            <BackButton fallback="/settings" />
            <h1 className="text-headline font-bold">내 정보 수정</h1>
          </header>
          <div className="hidden lg:block">
            <Link
              href="/settings"
              className="-ml-1 inline-flex min-h-7 items-center gap-1 text-[14px] font-semibold text-ink-muted"
            >
              <ChevronLeft size={18} />내 정보
            </Link>
            <h1 className="mt-1 text-[22px] leading-[30px] font-bold">내 정보 수정</h1>
          </div>
          <OnboardingForm editing>
            <PrivacyNote edit />
          </OnboardingForm>
        </div>
        <PrivacyCard />
      </div>
    </main>
  );
}
