import BackButton from "@/components/BackButton";
import Logo from "@/components/Logo";
import { Bell, Calendar, Clock, Info, Rays, Refresh } from "@/components/icons";
import { Section } from "@/components/ui";
import { PcBar, Step, pcTitle, split } from "../pc";
import NotifyActions from "./NotifyActions";

export const metadata = { title: "알림 허용" };

const IOS_STEPS = [
  ["Safari 아래쪽 공유 버튼 누르기", "네모에 위쪽 화살표가 있는 버튼이에요."],
  ["'홈 화면에 추가' 고르기", "홈 화면에 공지예보 아이콘이 생겨요."],
  ["홈 화면의 공지예보로 열기", "거기서 알림을 허용하면 푸시가 와요."],
];

const ALERTS = [
  [Clock, "text-warning-text", "마감 임박", "신청 예정 공지의 마감 24시간 전"],
  [Refresh, "text-brand-text", "공지 변경", "신청 예정 공지의 일정·자격·서류가 바뀌면"],
  [Bell, "text-ink", "새 신청 공지", "나에게 맞는 신청 공지가 올라오면 1번"],
  [Info, "text-ink", "새 안내 공지", "학생 대상 안내 공지가 올라오면 1번"],
  [Rays, "text-[#8a6500]", "준비 시작", "신청 예정 공지의 추천 시작일"],
  [Calendar, "text-ink", "예보 알림", "예보 탭에서 받아 둔 공지가 올라오면 바로"],
] as const;

export default function NotifyPage() {
  return (
    <main className="mx-auto max-w-content lg:flex lg:h-dvh lg:max-w-none lg:flex-col">
      <header className="flex h-14 items-center justify-between px-3 pt-3 lg:hidden">
        <BackButton />
        <span className="pr-2 text-label text-ink-muted">2 / 2</span>
      </header>
      <PcBar />

      <div className={split}>
        <section className="px-5 pt-4 lg:p-0 lg:pr-12 lg:[grid-area:intro]">
          <Step n={2} />
          <h1 className={`text-title-1 tracking-[-0.01em] ${pcTitle}`}>
            마감 임박·공지 변경을
            <br />
            바로 받아 보세요
          </h1>
          <p className="mt-2.5 text-body text-ink-muted">
            즉시 알림은 일주일에 3건 안팎이에요. 나머지는 홈에 모아 둘게요.
          </p>
        </section>

        <div className="hidden pt-8 pr-12 [grid-area:aside] lg:block">
          <div className="rounded-2xl bg-surface-200 p-5">
            <div className="rounded-[14px] bg-surface-000 px-3.5 py-3 shadow-[0_8px_24px_rgba(15,23,34,0.12),0_0_0_1px_rgba(15,23,34,0.06)]">
              <p className="flex items-center gap-2 text-[12px] text-ink-muted">
                <span className="text-ink [&>span]:gap-1.5 [&>span]:text-[12px] [&>span]:font-bold">
                  <Logo size={18} />
                </span>
                <span className="ml-auto">지금</span>
              </p>
              <p className="mt-1.5 text-[14px] leading-5 font-bold">
                공지 변경 · 계절학기 수강신청
              </p>
              <p className="mt-0.5 text-[13px] leading-[19px]">
                마감이 11/16 18:00에서 11/18 18:00로 바뀌었어요.
              </p>
            </div>
          </div>
        </div>

        <Section title="아이폰이라면" className="standalone:hidden lg:hidden">
          <ol>
            {IOS_STEPS.map(([title, desc], i) => (
              <li
                key={title}
                className="grid grid-cols-[32px_1fr] gap-3 border-b border-line py-4 last:border-0"
              >
                <span className="grid size-7 place-items-center rounded-full bg-ink text-label font-bold text-surface-000">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-body font-semibold">{title}</span>
                  <span className="mt-0.5 block text-footnote leading-5 text-ink-muted">
                    {desc}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="안드로이드·PC라면" className="standalone:hidden lg:hidden">
          <p className="text-callout text-ink-muted">
            아래 버튼을 누르고 브라우저 창에서 &apos;허용&apos;을 고르면 끝이에요.
          </p>
        </Section>

        <div className="hidden min-h-0 flex-col justify-center overflow-y-auto py-10 pl-12 [grid-area:main] lg:flex">
          <div className="max-w-140">
            <p className="mb-2 flex items-baseline justify-between text-[15px] font-bold">
              즉시 알림으로 받는 것
              <span className="text-label font-medium text-ink-muted">
                나중에 하나씩 끌 수 있어요
              </span>
            </p>
            {ALERTS.map(([Icon, tone, title, desc]) => (
              <div
                key={title}
                className="flex min-h-16 items-center gap-3.5 border-b border-line last:border-0"
              >
                <span
                  className={`grid size-10 flex-none place-items-center rounded-xl bg-surface-200 ${tone}`}
                >
                  <Icon size={20} />
                </span>
                <span className="flex-1">
                  <span className="block text-body leading-[22px] font-bold">{title}</span>
                  <span className="mt-0.5 block text-[14px] leading-5 text-ink-muted">{desc}</span>
                </span>
                <span className="flex-none text-label font-bold text-brand-text">즉시</span>
              </div>
            ))}
            <p className="mt-6 flex items-center gap-2.5 text-[14px] leading-[21px] text-ink-muted">
              <Info size={18} className="flex-none rotate-180" />
              <span>
                버튼을 누르면 브라우저 위쪽에 창이 떠요.{" "}
                <b className="font-bold text-ink">‘허용’</b>을 고르면 끝이에요.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2.5 border-t border-line px-5 pt-4 pb-7 lg:mt-0 lg:grid lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-x-3 lg:gap-y-0 lg:py-3.5 lg:pr-0 lg:pl-12 lg:[grid-area:foot]">
          <NotifyActions />
        </div>
      </div>
    </main>
  );
}
