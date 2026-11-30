import Logo from "@/components/Logo";

export default function PushPreview({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-surface-200 p-5">
      <div className="rounded-[14px] bg-surface-000 px-3.5 py-3 shadow-[0_8px_24px_rgba(15,23,34,0.12),0_0_0_1px_rgba(15,23,34,0.06)]">
        <p className="flex items-center gap-2 text-[12px] text-ink-muted">
          <span className="text-ink [&>span]:gap-1.5 [&>span]:text-[12px] [&>span]:font-bold">
            <Logo size={18} tile />
          </span>
          <span className="ml-auto">지금</span>
        </p>
        <p className="mt-1.5 text-[14px] leading-5 font-bold">{title}</p>
        <p className="mt-0.5 text-[13px] leading-[19px]">{body}</p>
      </div>
    </div>
  );
}
