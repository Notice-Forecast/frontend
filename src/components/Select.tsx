"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "./icons";

interface Props {
  label: string;
  options: string[];
  placeholder?: string;
  rows?: number;
  className?: string;
  value?: string | null;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

export default function Select({
  label,
  options,
  placeholder = "선택",
  rows = 5.5,
  className = "",
  value: controlled,
  disabled,
  onChange,
}: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [inner, setInner] = useState<string | null>(null);
  const value = controlled === undefined ? inner : controlled;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const show = () => {
    setActive(Math.max(0, options.indexOf(value ?? "")));
    setOpen(true);
  };

  const pick = (v: string) => {
    setInner(v);
    onChange?.(v);
    setOpen(false);
    button.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (e.key in moves) setActive(moves[e.key]);
    else if (e.key === "Enter" || e.key === " ") pick(options[active]);
    else if (e.key === "Escape") {
      setOpen(false);
      button.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className={`field flex w-full items-center justify-between gap-2 px-3.5 text-left disabled:cursor-default disabled:bg-surface-200 ${open ? "border-brand" : ""}`}
      >
        <span className={value ? "" : "text-ink-muted"}>{value ?? placeholder}</span>
        <ChevronDown
          size={18}
          className={`flex-none text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onKeyDown}
          style={{ maxHeight: rows * 44 + 2 }}
          className="absolute inset-x-0 top-full z-20 mt-1.5 min-w-max overflow-y-auto overscroll-contain [scrollbar-width:thin] rounded-md border border-line bg-surface-000 shadow-(--shadow-pop) outline-none"
        >
          {options.map((v, i) => (
            <li
              key={v}
              id={`${id}-${i}`}
              role="option"
              aria-selected={v === value}
              onClick={() => pick(v)}
              onPointerEnter={() => setActive(i)}
              className={`flex min-h-tap cursor-pointer items-center px-3.5 ${
                v === value
                  ? "bg-brand-soft font-semibold text-brand-text"
                  : i === active
                    ? "bg-surface-200"
                    : ""
              }`}
            >
              {v}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
