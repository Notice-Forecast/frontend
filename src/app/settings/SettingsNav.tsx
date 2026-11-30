const MENU = [
  ["#profile", "내 정보"],
  ["#alerts", "알림"],
  ["#calendar", "캘린더"],
  ["#data", "개인정보·데이터"],
];

export default function SettingsNav({ base = "", current }: { base?: string; current?: string }) {
  return (
    <nav aria-label="설정 메뉴" className="sticky top-7 hidden flex-col gap-1 lg:flex">
      <p className="mb-3.5 px-3.5 text-[28px] leading-9 font-bold tracking-[-0.01em]">내 정보</p>
      {MENU.map(([hash, label]) => (
        <a
          key={hash}
          href={base + hash}
          aria-current={hash === current ? "page" : undefined}
          className="flex h-11 items-center rounded-xl px-3.5 text-[16px] font-semibold text-ink-muted hover:bg-surface-200 hover:text-ink aria-[current=page]:bg-surface-200 aria-[current=page]:font-bold aria-[current=page]:text-ink"
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
