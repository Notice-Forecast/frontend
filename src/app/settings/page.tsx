import TabBar from "@/components/TabBar";
import { Section } from "@/components/ui";
import AlertSettings from "./AlertSettings";
import IcsButton from "./IcsButton";
import ProfileRows from "./ProfileRows";

export const metadata = { title: "내 정보·알림" };

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-content pb-32">
      <header className="px-5 pt-6">
        <h1 className="text-title-1 tracking-[-0.01em]">내 정보·알림</h1>
        <p className="mt-1.5 text-callout text-ink-muted">지난주 즉시 알림 2건 · 새 공지 41건 중</p>
      </header>

      <AlertSettings />

      <Section title="캘린더">
        <IcsButton />
      </Section>

      <Section title="내 정보">
        <ProfileRows />
      </Section>

      <TabBar current="me" />
    </main>
  );
}
