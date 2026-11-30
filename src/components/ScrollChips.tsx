"use client";

import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from "react";

export interface Chip<K extends string> {
  key: K;
  label: string;
  count: number;
}

export default function ScrollChips<K extends string>({
  label,
  chips,
  value,
  onChange,
}: {
  label: string;
  chips: Chip<K>[];
  value: K;
  onChange: (key: K) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; id: number } | null>(null);
  const moved = useRef(false);
  const [fade, setFade] = useState({ left: false, right: false });

  const measure = () => {
    const el = row.current;
    if (!el) return;
    setFade({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };

  useEffect(() => {
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [chips.length]);

  const down = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !row.current) return;
    drag.current = { x: e.clientX, left: row.current.scrollLeft, id: e.pointerId };
    moved.current = false;
  };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    const el = row.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!moved.current && Math.abs(dx) < 5) return;
    if (!moved.current) el.setPointerCapture(d.id);
    moved.current = true;
    el.scrollLeft = d.left - dx;
  };

  const up = () => {
    drag.current = null;
  };

  const wheel = (e: WheelEvent) => {
    const el = row.current;
    if (el && Math.abs(e.deltaY) > Math.abs(e.deltaX)) el.scrollLeft += e.deltaY;
  };

  return (
    <div className="relative mx-5 lg:mx-0 lg:min-w-0 lg:flex-1">
      <div
        ref={row}
        role="radiogroup"
        aria-label={label}
        onScroll={measure}
        onWheel={wheel}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="flex cursor-grab touch-pan-x gap-2 overflow-x-auto overscroll-x-contain select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {chips
          .filter((chip, i) => i === 0 || chip.count > 0 || chip.key === value)
          .map((chip) => {
            const on = chip.key === value;
            return (
              <button
                key={chip.key}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  if (moved.current) moved.current = false;
                  else onChange(chip.key);
                }}
                className="flex h-tap flex-none items-center text-callout"
              >
                <span
                  className={`flex h-8.5 items-center rounded-full border-[1.5px] px-3.5 whitespace-nowrap ${
                    on
                      ? "border-brand bg-brand-soft font-bold text-brand-text"
                      : "border-line-strong font-semibold"
                  }`}
                >
                  {chip.label} {chip.count}
                </span>
              </button>
            );
          })}
      </div>
      {fade.left && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-linear-to-r from-surface-000 from-15% to-transparent"
        />
      )}
      {fade.right && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-linear-to-l from-surface-000 from-15% to-transparent"
        />
      )}
    </div>
  );
}
