import type { ReactNode } from "react";
import { KIND_LABEL, type Kind } from "@/lib/kind";

const CLOUD = "M9 24h14.5a5.5 5.5 0 0 0 .9-10.93A7.5 7.5 0 0 0 10.1 12.6 5.75 5.75 0 0 0 9 24z";
const SHINE = "M12.34 11.66A6 6 0 0 1 19.3 9.46";

const Shine = ({ transform }: { transform: string }) => (
  <path
    d={SHINE}
    transform={transform}
    fill="none"
    stroke="#fff"
    strokeOpacity=".55"
    strokeWidth="1.1"
    strokeLinecap="round"
  />
);

const art: Record<Exclude<Kind, "forecast">, ReactNode> = {
  deadline: (
    <>
      <path d={CLOUD} transform="translate(0 -4)" fill="url(#wx-dark)" />
      <Shine transform="translate(0 -4)" />
      <path d="M17.6 19.5l-4.4 6.4h3.2l-1.6 5.1 5.4-7.2h-3.3l2.2-4.3z" fill="url(#wx-bolt)" />
    </>
  ),
  changed: (
    <>
      <path d={CLOUD} transform="translate(0 -4)" fill="url(#wx-cloud)" />
      <path
        d="M11.5 23.5l-1 4M16.5 23.5l-1 4M21.5 23.5l-1 4"
        className="stroke-wx-rain"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  ),
  new: (
    <>
      <path d={CLOUD} transform="translate(11 0) scale(.62)" fill="url(#wx-cloud)" opacity=".72" />
      <path d={CLOUD} transform="translate(-2 3)" fill="url(#wx-cloud)" />
      <Shine transform="translate(-2 3)" />
    </>
  ),
  prep: (
    <>
      <circle cx="16" cy="16" r="6" fill="url(#wx-sun)" />
      <path
        d="M25.5 16h3M22.7 22.7l2.1 2.1M16 25.5v3M9.3 22.7l-2.1 2.1M6.5 16h-3M9.3 9.3 7.2 7.2M16 6.5v-3M22.7 9.3l2.1-2.1"
        className="stroke-wx-sun"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  ),
  info: (
    <>
      <circle cx="16" cy="16" r="6" fill="url(#wx-sun)" />
      <path
        d="M25.5 16h3M22.7 22.7l2.1 2.1M16 25.5v3M9.3 22.7l-2.1 2.1M6.5 16h-3M9.3 9.3 7.2 7.2M16 6.5v-3M22.7 9.3l2.1-2.1"
        className="stroke-wx-sun"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  ),
  open: (
    <>
      <circle cx="21.5" cy="11" r="4.5" fill="url(#wx-sun)" />
      <path d={CLOUD} transform="translate(-1 2)" fill="url(#wx-cloud)" />
    </>
  ),
  none: (
    <g fill="none" strokeWidth="2.4" strokeLinecap="round">
      <path d="M5 24a11 11 0 0 1 22 0" className="stroke-warning" />
      <path d="M9 24a7 7 0 0 1 14 0" className="stroke-caution" />
      <path d="M13 24a3 3 0 0 1 6 0" className="stroke-wx-rain" />
    </g>
  ),
};

export default function WeatherIcon({ kind, size = 24 }: { kind: Kind; size?: number }) {
  if (kind === "forecast") {
    return (
      <span
        role="img"
        aria-label={KIND_LABEL.forecast}
        className="ml-0.75 block size-4.5 rounded-full border-2 border-dashed border-ink/75"
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label={KIND_LABEL[kind]}
      className="shrink-0 overflow-visible drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.2)]"
    >
      {art[kind]}
    </svg>
  );
}

export function WeatherDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <radialGradient id="wx-sun" cx="38%" cy="32%" r="75%">
          <stop offset="0" className="[stop-color:var(--color-wx-sun)]" />
          <stop offset=".45" className="[stop-color:var(--color-wx-sun)]" />
          <stop offset="1" className="[stop-color:var(--color-wx-sun-shade)]" />
        </radialGradient>
        <linearGradient id="wx-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".25" className="[stop-color:var(--color-wx-cloud)]" />
          <stop offset="1" className="[stop-color:var(--color-wx-cloud-shade)]" />
        </linearGradient>
        <linearGradient id="wx-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".15" className="[stop-color:var(--color-wx-cloud-dark)]" />
          <stop offset="1" className="[stop-color:var(--color-wx-cloud-dark-shade)]" />
        </linearGradient>
        <linearGradient id="wx-bolt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="[stop-color:var(--color-wx-bolt)]" />
          <stop offset="1" className="[stop-color:var(--color-wx-bolt-shade)]" />
        </linearGradient>
      </defs>
    </svg>
  );
}
