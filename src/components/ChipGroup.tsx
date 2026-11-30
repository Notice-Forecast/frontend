"use client";

import { useState } from "react";

interface Props {
  label: string;
  onChange?: (value: string[]) => void;
  options: string[];
  defaultValue?: string[];
  multiple?: boolean;
  required?: boolean;
}

export default function ChipGroup({
  label,
  options,
  defaultValue = [],
  multiple,
  required,
  onChange,
}: Props) {
  const [selected, setSelected] = useState(defaultValue);

  const toggle = (v: string) => {
    if (required && !multiple && selected.includes(v)) return;
    const next = selected.includes(v)
      ? selected.filter((x) => x !== v)
      : multiple
        ? [...selected, v]
        : [v];
    setSelected(next);
    onChange?.(next);
  };

  return (
    <div
      role={multiple ? "group" : "radiogroup"}
      aria-label={label}
      className="flex flex-wrap gap-x-2"
    >
      {options.map((v) => {
        const on = selected.includes(v);
        return (
          <button
            key={v}
            type="button"
            role={multiple ? undefined : "radio"}
            aria-pressed={multiple ? on : undefined}
            aria-checked={multiple ? undefined : on}
            onClick={() => toggle(v)}
            className="flex h-tap items-center text-callout"
          >
            <span
              className={`flex h-8.5 items-center rounded-full border-[1.5px] px-3.5 ${
                on
                  ? "border-brand bg-brand-soft font-bold text-brand-text"
                  : "border-line-strong font-semibold"
              }`}
            >
              {v}
            </span>
          </button>
        );
      })}
    </div>
  );
}
