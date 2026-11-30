import PcHeader from "@/components/PcHeader";
import PushPreview from "@/components/PushPreview";
import { Section } from "@/components/ui";
import AlertSettings from "./AlertSettings";
import AlertVolume from "./AlertVolume";
import DeviceId from "./DeviceId";
import IcsButton from "./IcsButton";
import ProfileRows from "./ProfileRows";
import ResetButton from "./ResetButton";

export const metadata = { title: "내 정보·알림" };

const MENU = [
  ["#profile", "내 정보"],
  ["#alerts", "알림"],
  ["#calendar", "캘린더"],
  ["#data", "개인정보·데이터"],
];

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-content pb-32 lg:max-w-none lg:pb-16">
      <PcHeader />
      <div className="lg:mx-auto lg:grid lg:w-full lg:max-w-[min(75rem,calc(100%-4rem))] lg:grid-cols-[180px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:pt-7 xl:grid-cols-[220px_minmax(0,1fr)_300px] xl:gap-12">
        <nav aria-label="설정 메뉴" className="sticky top-7 hidden flex-col gap-1 lg:flex">
          <p className="mb-3.5 px-3.5 text-[28px] leading-9 font-bold tracking-[-0.01em]">
            내 정보
          </p>
          {MENU.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="flex h-11 items-center rounded-xl px-3.5 text-[16px] font-semibold text-ink-muted hover:bg-surface-200 hover:text-ink"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="min-w-0 lg:[&_section]:mx-0 lg:[&_section]:px-0">
          <header className="px-5 pt-6 lg:px-0 lg:pt-0">
            <h1 className="text-title-1 tracking-[-0.01em] lg:text-[22px] lg:leading-[30px]">
              내 정보·알림
            </h1>
            <AlertVolume />
          </header>

          <div id="profile" className="scroll-mt-7">
            <Section title="내 정보">
              <ProfileRows />
            </Section>
          </div>

          <div id="alerts" className="scroll-mt-7">
            <AlertSettings />
          </div>

          <div id="calendar" className="scroll-mt-7">
            <Section title="캘린더">
              <IcsButton />
            </Section>
          </div>

          <div id="data" className="scroll-mt-7 lg:[&>button]:mx-0">
            <ResetButton />
            <DeviceId />
          </div>
        </div>

        <aside className="sticky top-7 hidden pt-15 xl:block">
          <p className="mb-2.5 text-[13px] font-bold text-ink-muted">이렇게 알려드려요</p>
          <PushPreview
            title="마감 임박 · 계절학기 수강신청"
            body="오늘 18:00에 마감돼요. 신청 예정으로 둔 공지예요."
          />
          <p className="mt-3 text-[13px] leading-[19px] text-ink-muted">
            웹 푸시는 이 브라우저에서만 받아요. 다른 기기에서도 받으려면 그 기기에서 켜 주세요.
          </p>
        </aside>
      </div>
    </main>
  );
}
