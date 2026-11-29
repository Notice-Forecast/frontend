import BackButton from "@/components/BackButton";
import OnboardingForm from "../../onboarding/OnboardingForm";
import PrivacyNote from "../../onboarding/PrivacyNote";

export const metadata = { title: "내 정보 수정" };

export default function EditProfilePage() {
  return (
    <main className="mx-auto max-w-content">
      <header className="flex h-14 items-center gap-1 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-headline font-bold">내 정보 수정</h1>
      </header>
      <OnboardingForm editing>
        <PrivacyNote />
      </OnboardingForm>
    </main>
  );
}
