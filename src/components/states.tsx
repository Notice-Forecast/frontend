import { Refresh } from "./icons";
import type { ReactNode } from "react";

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
}: {
  art: ArtName;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[55dvh] flex-col items-center justify-center px-8 pb-10 text-center">
      <span className="float grid size-26 place-items-center rounded-full bg-brand-soft">
        <EmptyArt name={art} />
      </span>
      <h2 className="mt-5 max-w-75 text-[20px] leading-7 font-bold tracking-[-0.01em] text-balance">
        {title}
      </h2>
      {children && (
        <p className="mt-1.5 max-w-75 text-[15px] leading-[22px] text-ink-muted text-balance">
          {children}
        </p>
      )}
      {action}
    </div>
  );
}

const josa = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 ? "을" : "를";
};

export function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <button type="button" onClick={onRetry} className={`${pillButton} mt-5`}>
      <Refresh size={18} strokeWidth={2.2} />
      다시 시도
    </button>
  );
}

export const Bone = ({ className = "" }: { className?: string }) => (
  <span className={`skeleton block ${className}`} />
);

function Loading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy className={className}>
      <span className="sr-only">불러오는 중</span>
      {children}
    </div>
  );
}

export function NoticeListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Loading className="px-5 pt-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="border-b border-line py-4 last:border-0">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Bone className="size-5 rounded-full" />
              <Bone className="h-3.5 w-14" />
            </span>
            <Bone className="h-3.5 w-10" />
          </div>
          <Bone className={`mt-3 h-4.5 ${i % 2 ? "w-3/5" : "w-4/5"}`} />
          <div className="mt-3 flex items-center justify-between">
            <Bone className="h-3 w-36" />
            <Bone className="h-6.5 w-14 rounded-full" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function ForecastListSkeleton() {
  return (
    <Loading className="pt-7">
      <Bone className="h-5 w-20" />
      <Bone className="mt-2 h-3 w-48" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 border-b border-line py-4 last:border-0">
          <span className="flex-1">
            <Bone className={`h-4 ${i % 2 ? "w-1/2" : "w-2/3"}`} />
            <Bone className="mt-2.5 h-3 w-28" />
            <Bone className="mt-2 h-3 w-40" />
          </span>
          <Bone className="h-8.5 w-20 rounded-full" />
        </div>
      ))}
    </Loading>
  );
}

function SectionBones({ rows }: { rows: number }) {
  return (
    <div className="px-5 pt-7">
      <Bone className="h-5 w-28" />
      <div className="mt-2">
        {Array.from({ length: rows }, (_, i) => (
          <div
            key={i}
            className="flex min-h-13 items-center justify-between border-b border-line last:border-0"
          >
            <Bone className={`h-4 ${i % 2 ? "w-28" : "w-40"}`} />
            <Bone className="h-6.5 w-12 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function NoticeDetailSkeleton() {
  return (
    <Loading>
      <div className="border-b-8 border-surface-200 px-5 pt-5 pb-7">
        <div className="flex items-center gap-2">
          <Bone className="size-5 rounded-full" />
          <Bone className="h-3.5 w-14" />
          <Bone className="h-7 w-14 rounded-full" />
          <Bone className="ml-auto h-6 w-12" />
        </div>
        <Bone className="mt-5 h-6 w-11/12" />
        <Bone className="mt-2.5 h-6 w-2/3" />
        <Bone className="mt-4 h-3 w-52" />
        <Bone className="mt-4 h-10 w-full rounded-sm" />
      </div>
      <SectionBones rows={3} />
      <SectionBones rows={2} />
    </Loading>
  );
}

export function ForecastDetailSkeleton() {
  return (
    <Loading>
      <div className="border-b-8 border-surface-200 px-5 pt-7 pb-8">
        <Bone className="h-4.5 w-1/2" />
        <Bone className="mt-5 h-14 w-40" />
        <Bone className="mt-4 h-4 w-44" />
      </div>
      <div className="px-5 pt-7">
        <Bone className="h-5 w-28" />
        <Bone className="mt-4 h-1.5 w-full rounded-full" />
        <div className="mt-3 flex justify-between">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-3 w-8" />
          ))}
        </div>
      </div>
      <SectionBones rows={3} />
    </Loading>
  );
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState
        art="rain"
        title={`${what}${josa(what)} 불러오지 못했어요`}
        action={<RetryButton onRetry={onRetry} />}
      >
        인터넷 연결을 확인하고 다시 시도해 주세요.
      </EmptyState>
    </div>
  );
}
