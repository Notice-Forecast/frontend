import { useId } from "react";

function Tile({ size }: { size: number }) {
  const id = `logo${useId().replace(/\W/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#4380F0" />
          <stop offset="1" stopColor="#2D62D9" />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ffcc4d" />
          <stop offset=".5" stopColor="#f2b01e" />
          <stop offset="1" stopColor="#d68400" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#${id}t)`} />
      <g transform="translate(3.84 3.84) scale(0.88)">
        <circle cx="44" cy="24" r="12" fill={`url(#${id}s)`} />
        <g transform="translate(2.7 3) scale(1.9)">
          <path
            d="M8 25.5h15a6 6 0 0 0 .6-11.97A8 8 0 0 0 8.7 13.4 6 6 0 0 0 8 25.5z"
            fill="#fff"
          />
          <rect x="14.3" y="11.7" width="3.4" height="7" rx="1.7" fill="#346EEB" />
          <circle cx="16" cy="21.7" r="1.8" fill="#346EEB" />
        </g>
      </g>
    </svg>
  );
}

export default function Logo({ size = 28, tile = false }: { size?: number; tile?: boolean }) {
  return (
    <span
      className={`inline-flex items-center text-[19px] font-extrabold tracking-[-0.01em] ${tile ? "gap-2.5" : "gap-2"}`}
    >
      {tile ? (
        <Tile size={size} />
      ) : (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
          <circle cx="22" cy="10" r="5.5" className="fill-wx-sun" />
          <path
            d="M8 25.5h15a6 6 0 0 0 .6-11.97A8 8 0 0 0 8.7 13.4 6 6 0 0 0 8 25.5z"
            className="fill-ink"
          />
          <rect x="14.6" y="13.2" width="2.8" height="6.4" rx="1.4" className="fill-sky-top" />
          <circle cx="16" cy="22.4" r="1.5" className="fill-sky-top" />
        </svg>
      )}
      공지예보
    </span>
  );
}
