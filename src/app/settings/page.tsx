import { Section } from "@/components/ui";
import AlertSettings from "./AlertSettings";
import AlertVolume from "./AlertVolume";
import DeviceId from "./DeviceId";
import IcsButton from "./IcsButton";
import ProfileRows from "./ProfileRows";
import ResetButton from "./ResetButton";

export const metadata = { title: "내 정보·알림" };

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-content pb-32">
      <header className="px-5 pt-6">
        <h1 className="text-title-1 tracking-[-0.01em]">내 정보·알림</h1>
        <AlertVolume />
      </header>

      <Section title="내 정보">
        <ProfileRows />
      </Section>

      <AlertSettings />

      <Section title="캘린더">
        <IcsButton />
      </Section>

      <ResetButton />
      <DeviceId />
    </main>
  );
}
