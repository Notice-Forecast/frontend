export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-[19px] font-extrabold tracking-[-0.01em]">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <circle cx="22" cy="10" r="5.5" className="fill-wx-sun" />
        <path
          d="M8 25.5h15a6 6 0 0 0 .6-11.97A8 8 0 0 0 8.7 13.4 6 6 0 0 0 8 25.5z"
          className="fill-ink"
        />
        <rect x="14.6" y="13.2" width="2.8" height="6.4" rx="1.4" className="fill-sky-top" />
        <circle cx="16" cy="22.4" r="1.5" className="fill-sky-top" />
      </svg>
      공지예보
    </span>
  );
}
