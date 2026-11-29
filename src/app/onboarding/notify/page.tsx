import Link from "next/link";
import BackButton from "@/components/BackButton";
import { Section, secondaryButton } from "@/components/ui";
import AllowButton from "./AllowButton";

export const metadata = { title: "알림 허용" };

const IOS_STEPS = [
  ["Safari 아래쪽 공유 버튼 누르기", "네모에 위쪽 화살표가 있는 버튼이에요."],
  ["'홈 화면에 추가' 고르기", "홈 화면에 공지예보 아이콘이 생겨요."],
  ["홈 화면의 공지예보로 열기", "거기서 알림을 허용하면 푸시가 와요."],
];

export default function NotifyPage() {
  return (
    <main className="mx-auto max-w-content">
      <header className="flex h-14 items-center justify-between px-3 pt-3">
        <BackButton />
        <span className="pr-2 text-label text-ink-muted">2 / 2</span>
      </header>

      <section className="px-5 pt-4">
        <h1 className="text-title-1 tracking-[-0.01em]">
          마감 임박·공지 변경을
          <br />
          바로 받아 보세요
        </h1>
        <p className="mt-2.5 text-body text-ink-muted">
          즉시 알림은 일주일에 3건 안팎이에요. 나머지는 홈에 모아 둘게요.
        </p>
      </section>

      <Section title="아이폰이라면" className="standalone:hidden">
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
                <span className="mt-0.5 block text-footnote leading-5 text-ink-muted">{desc}</span>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="안드로이드·PC라면" className="standalone:hidden">
        <p className="text-callout text-ink-muted">
          아래 버튼을 누르고 브라우저 창에서 &apos;허용&apos;을 고르면 끝이에요.
        </p>
      </Section>

      <div className="mt-7 flex flex-col gap-2.5 border-t border-line px-5 pt-4 pb-7">
        <AllowButton />
        <Link href="/" className={secondaryButton}>
          나중에 할게요
        </Link>
      </div>
    </main>
  );
}
