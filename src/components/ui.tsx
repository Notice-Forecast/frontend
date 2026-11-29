import type { ReactNode } from "react";
import BackButton from "./BackButton";
import { Check, Question } from "./icons";

export const primaryButton =
  "flex h-13 w-full items-center justify-center rounded-md bg-brand text-headline font-bold text-brand-ink transition-colors disabled:cursor-default disabled:bg-surface-200 disabled:text-ink-muted/60";
export const secondaryButton =
  "flex h-13 items-center justify-center rounded-md border-[1.5px] border-brand bg-surface-000 px-5 text-headline text-ink";
export const outlineButton =
  "inline-flex h-11 flex-none items-center gap-1.5 rounded-md border-[1.5px] border-brand bg-surface-000 pr-3.5 pl-3 text-[15px] font-bold whitespace-nowrap text-ink transition-colors hover:bg-brand-soft active:bg-brand/15 [&>*]:translate-y-px [&>span]:leading-5";

export function PageHeader({
  title,
  back,
  action,
}: {
  title?: string;
  back?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex h-14 items-center justify-between px-3 pt-3">
      <BackButton fallback={back} />
      {title && <span className="text-headline">{title}</span>}
      {action ?? <span className="w-tap" />}
    </header>
  );
}

export function Section({
  title,
  desc,
  children,
  className = "",
}: {
  title: ReactNode;
  desc?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`px-5 pt-7 ${className}`}>
      <h2 className="text-title-3 font-bold tracking-[-0.01em]">{title}</h2>
      {desc && <p className="mt-0.5 mb-1 text-footnote text-ink-muted">{desc}</p>}
      <div className={desc ? "" : "mt-2"}>{children}</div>
    </section>
  );
}

export function Row({ label, children }: { label: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-3 border-b border-line text-body last:border-0">
      <span>{label}</span>
      {children}
    </div>
  );
}

export function Muted({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-footnote text-ink-muted ${className}`}>{children}</p>;
}

export function MatchBadge({
  children = "해당",
  small,
  icon: Icon = Check,
}: {
  children?: ReactNode;
  small?: boolean;
  icon?: typeof Check;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-brand-soft font-bold text-brand-text ring-[1.5px] ring-brand ring-inset ${
        small ? "h-6.5 px-2.5 text-caption" : "h-7 px-3 text-label"
      }`}
    >
      <Icon size={small ? 13 : 14} strokeWidth={2.6} />
      <span className="pt-px">{children}</span>
    </span>
  );
}

export function CheckBadge({ children, icon }: { children: ReactNode; icon?: boolean }) {
  return (
    <span className="inline-flex h-6.5 items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] border-dashed border-brand px-2.5 text-label font-bold text-brand-text">
      {icon && <Question size={13} strokeWidth={2.6} />}
      <span className="pt-px">{children}</span>
    </span>
  );
}

export function CheckItem({ label, done }: { label: string; done?: boolean }) {
  return (
    <label className="flex min-h-13 items-center gap-3 border-b border-line text-body last:border-0">
      <input type="checkbox" defaultChecked={done} className="checkbox peer" />
      <span className="transition-colors peer-checked:text-ink-muted peer-checked:line-through peer-checked:decoration-ink-muted/60">
        {label}
      </span>
    </label>
  );
}

export function Toggle({
  label,
  desc,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  desc?: string;
  checked?: boolean;
  disabled?: boolean;
  onChange?: (on: boolean) => void;
}) {
  return (
    <label className="flex min-h-15 items-center justify-between gap-4 border-b border-line last:border-0">
      <span>
        <span className="block text-body">{label}</span>
        {desc && <span className="mt-0.5 block text-footnote text-ink-muted">{desc}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        disabled={disabled}
        onChange={onChange && ((e) => onChange(e.target.checked))}
      />
    </label>
  );
}

export function NeutralBadge({ children, icon: Icon }: { children: ReactNode; icon?: typeof Check }) {
  return (
    <span className="inline-flex h-6.5 items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] border-line-strong px-2.5 text-label font-semibold text-ink-muted">
      {Icon && <Icon size={13} strokeWidth={2.6} />}
      <span className="pt-px">{children}</span>
    </span>
  );
}
