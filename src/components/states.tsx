import { Refresh } from "./icons";
import type { ReactNode } from "react";
import { eulReul } from "@/lib/josa";

const sunPaths = (
  <path
    d="M25.5 16L28.5 16M22.7 22.7L24.8 24.8M16 25.5L16 28.5M9.3 22.7L7.2 24.8M6.5 16L3.5 16M9.3 9.3L7.2 7.2M16 6.5L16 3.5M22.7 9.3L24.8 7.2"
    stroke="#f2b01e"
    strokeWidth="2.2"
    strokeLinecap="round"
    fill="none"
  />
);
const cloud = "M9 24h14.5a5.5 5.5 0 0 0 .9-10.93A7.5 7.5 0 0 0 10.1 12.6 5.75 5.75 0 0 0 9 24z";
const shine = (move: string) => (
  <path
    d="M12.34 11.66A6 6 0 0 1 19.3 9.46"
    transform={move}
    fill="none"
    stroke="#fff"
    strokeOpacity=".55"
    strokeWidth="1.1"
    strokeLinecap="round"
  />
);

const ART = {
  sun: (
    <>
      <circle cx="16" cy="16" r="6" fill="url(#es)" />
      {sunPaths}
    </>
  ),
  sunCloud: (
    <>
      <g transform="translate(5 -4) scale(.72)">
        <circle cx="16" cy="16" r="6" fill="url(#es)" />
        {sunPaths}
      </g>
      <path d={cloud} transform="translate(-3 4)" fill="url(#ec)" />
      {shine("translate(-3 4)")}
    </>
  ),
  clouds: (
    <>
      <path d={cloud} transform="translate(11 0) scale(.62)" fill="url(#ec)" opacity=".6" />
      <path d={cloud} transform="translate(-2 3)" fill="url(#ec)" />
      {shine("translate(-2 3)")}
    </>
  ),
  rain: (
    <>
      <path d={cloud} transform="translate(-1 -3)" fill="url(#ec)" />
      <path
        d="M12 24.5l-1.4 3.6M17 24.5l-1.4 3.6M22 24.5l-1.4 3.6"
        stroke="#1c5fd4"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  offline: (
    <>
      <path d={cloud} transform="translate(-1 -1)" fill="url(#ec)" />
      <path d="M5 5 27 27" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M5 5 27 27" stroke="#6b7480" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  bell: (
    <g transform="scale(1.3333)">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" fill="url(#es)" />
      <path
        d="M10.3 21a1.94 1.94 0 0 0 3.4 0"
        fill="none"
        stroke="#d68400"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  ),
  search: (
    <g
      transform="scale(1.3333)"
      fill="none"
      stroke="#6b7480"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
      <path d="M8.5 11h5" strokeOpacity=".6" />
    </g>
  ),
};

export type ArtName = keyof typeof ART;

export function EmptyArt({ name }: { name: ArtName }) {
  return (
    <svg
      width={name === "search" ? 48 : 56}
      height={name === "search" ? 48 : 56}
      viewBox="0 0 32 32"
      aria-hidden
      className="overflow-visible"
    >
      <defs>
        <radialGradient id="es" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ffcc4d" />
          <stop offset=".45" stopColor="#f2b01e" />
          <stop offset="1" stopColor="#d68400" />
        </radialGradient>
        <linearGradient id="ec" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".2" stopColor="#8994a3" />
          <stop offset="1" stopColor="#5f6a79" />
        </linearGradient>
      </defs>
      {ART[name]}
    </svg>
  );
}

export const emptyLink =
  "mt-1 inline-flex min-h-tap items-center px-2 text-[15px] font-semibold text-brand-text underline underline-offset-3";

export const pillButton =
  "inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-soft px-5 text-[15px] font-bold text-brand-text transition-colors hover:bg-brand/15 active:bg-brand/25";

export function EmptyState({
  art,
  title,
  children,
  action,
  large,
}: {
  art: ArtName;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  large?: boolean;
}) {
  return (
    <div className="flex min-h-[55dvh] flex-col items-center justify-center px-8 pb-10 text-center">
      <span
        className={`float grid size-26 place-items-center rounded-full bg-brand-soft ${large ? "lg:size-32" : ""}`}
      >
        <EmptyArt name={art} />
      </span>
      <h2
        className={`mt-5 max-w-75 text-[20px] leading-7 font-bold tracking-[-0.01em] text-balance ${large ? "lg:mt-6 lg:max-w-none lg:text-[26px] lg:leading-[34px]" : ""}`}
      >
        {title}
      </h2>
      {children && (
        <p
          className={`mt-1.5 max-w-75 text-[15px] leading-[22px] text-ink-muted text-balance ${large ? "lg:mt-2 lg:max-w-105 lg:text-[16px] lg:leading-6" : ""}`}
        >
          {children}
        </p>
      )}
      {action}
    </div>
  );
}

export function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <button type="button" onClick={onRetry} className={`${pillButton} mt-5`}>
      <Refresh size={18} strokeWidth={2.2} />
      다시 시도
    </button>
  );
}

export function Spinner({
  label,
  sky,
  compact,
}: {
  label: string;
  sky?: boolean;
  compact?: boolean;
}) {
  const size = sky ? 44 : 36;
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center ${sky ? "gap-4" : "gap-3.5"} ${
        compact ? "py-12" : "min-h-[55dvh] pb-10"
      }`}
    >
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="spin">
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          strokeWidth="4"
          className={sky ? "stroke-white/22" : "stroke-line"}
        />
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="28 100.5"
          transform="rotate(-90 20 20)"
          className={sky ? "stroke-white" : "stroke-brand"}
        />
      </svg>
      <p
        className={
          sky
            ? "text-[17px] leading-6 font-medium text-[#eef2f7]"
            : "text-[15px] leading-[22px] text-ink-muted"
        }
      >
        {label}
      </p>
    </div>
  );
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState
        art="rain"
        title={`${what}${eulReul(what)} 불러오지 못했어요`}
        action={<RetryButton onRetry={onRetry} />}
      >
        인터넷 연결을 확인하고 다시 시도해 주세요.
      </EmptyState>
    </div>
  );
}
