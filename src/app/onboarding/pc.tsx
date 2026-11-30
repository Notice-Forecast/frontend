import Logo from "@/components/Logo";

export const split =
  "lg:mx-auto lg:grid lg:min-h-0 lg:w-full lg:max-w-[min(75rem,calc(100%-4rem))] lg:flex-1 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:grid-rows-[1fr_auto_auto_1fr_auto] lg:bg-[linear-gradient(var(--color-line),var(--color-line))] lg:bg-[length:1px_100%] lg:bg-[position:45%_0] lg:bg-no-repeat lg:[grid-template-areas:'._main'_'intro_main'_'aside_main'_'._main'_'._foot']";

export function PcBar() {
  return (
    <header className="hidden h-16 flex-none items-center border-b border-line px-10 lg:flex">
      <Logo size={32} tile />
    </header>
  );
}

export function Step({ n }: { n: 1 | 2 }) {
  return (
    <p className="mb-4.5 hidden items-center gap-2.5 text-label font-bold text-brand-text tabular-nums lg:flex">
      {n} / 2
      <span className="flex gap-1">
        {[1, 2].map((i) => (
          <i key={i} className={`h-1 w-7 rounded-full ${i <= n ? "bg-brand" : "bg-line"}`} />
        ))}
      </span>
    </p>
  );
}

export const pcTitle = "lg:text-[34px] lg:leading-11 lg:tracking-[-0.02em]";
