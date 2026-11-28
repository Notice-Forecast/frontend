import WeatherIcon from "./WeatherIcon";
import type { ReactNode } from "react";

export function EmptyState({
  art,
  title,
  children,
  action,
}: {
  art: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 pt-12 pb-10 text-center">
      <span className="relative grid size-28 place-items-center">
        <span className="absolute inset-0 rounded-full bg-radial from-brand/14 from-20% to-transparent to-68%" />
        <span className="absolute inset-x-4 bottom-4 h-px bg-linear-to-r from-transparent via-line-strong to-transparent" />
        <span className="float relative">{art}</span>
      </span>
      <p className="mt-4 text-headline">{title}</p>
      {children && <p className="mt-1.5 text-callout text-ink-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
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
    <EmptyState
      art={<WeatherIcon kind="changed" size={60} />}
      title={`${what}을 불러오지 못했어요`}
      action={
        <button
          type="button"
          onClick={onRetry}
          className="flex h-11 items-center rounded-full bg-brand-soft px-5 text-callout font-semibold text-brand-text transition-colors hover:bg-brand/15 active:bg-brand/25"
        >
          다시 시도
        </button>
      }
    >
      인터넷 연결을 확인하고 다시 눌러 주세요.
    </EmptyState>
  );
}
