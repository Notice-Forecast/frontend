"use client";

import { useEffect, useRef } from "react";

const spring = (k: number, c: number) => ({
  x: 0,
  v: 0,
  to: 0,
  step(dt: number) {
    const a = -k * (this.x - this.to) - c * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  },
});

export default function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
}) {
  const pill = useRef<HTMLSpanElement>(null);
  const motion = useRef<{ X: ReturnType<typeof spring>; P: ReturnType<typeof spring> }>(null);
  const frame = useRef(0);

  useEffect(() => {
    const el = pill.current;
    if (!el) return;
    if (!motion.current) {
      const X = spring(260, 24);
      const P = spring(320, 30);
      X.x = X.to = value;
      motion.current = { X, P };
    }
    const { X, P } = motion.current;
    const render = () => {
      const p = Math.max(0, Math.min(1, P.x));
      el.style.transform = `translateX(${X.x * 100}%) scale(${1 + p * 0.06}, ${1 + p * 0.12})`;
      el.style.boxShadow = `0 ${1 + p * 5}px ${2 + p * 14}px rgba(15,23,34,${0.1 + p * 0.06}), 0 2px 6px rgba(15,23,34,0.06)`;
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches || X.to === value) {
      X.x = X.to = value;
      render();
      return;
    }

    X.to = value;
    P.to = 1;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 1 / 30);
      last = t;
      for (let i = 0; i < 4; i++) {
        X.step(dt / 4);
        P.step(dt / 4);
      }
      if (Math.abs(X.x - X.to) < 0.06 && Math.abs(X.v) < 1.6) P.to = 0;
      render();
      const done =
        Math.abs(X.x - X.to) < 0.002 && Math.abs(X.v) < 0.01 && P.x < 0.002 && Math.abs(P.v) < 0.01;
      if (done) {
        X.x = X.to;
        P.x = 0;
        render();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [value]);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="relative grid grid-cols-2 rounded-[21px] bg-surface-200 p-1.5"
    >
      <span
        ref={pill}
        aria-hidden
        className="absolute inset-y-1.5 left-1.5 w-[calc((100%-12px)/2)] rounded-[15px] bg-surface-000 will-change-transform"
      />
      {options.map((option, i) => {
        const on = i === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(i)}
            className={`relative h-11 rounded-[15px] text-[15px] transition-colors duration-200 ${
              on ? "font-bold text-ink" : "font-semibold text-ink-muted"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
