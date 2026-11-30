import type { CSSProperties } from "react";
import type { Sky as SkyKind } from "@/lib/kind";

type Vars = CSSProperties & Record<`--${string}`, string>;

const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = random(42);
const between = (min: number, max: number) => min + r() * (max - min);

const drops = Array.from({ length: 128 }, (_, i) => {
  const back = i < 70;
  return {
    "--y": `${between(0, 100).toFixed(1)}lvh`,
    left: `${between(0, 145).toFixed(1)}%`,
    width: back ? 0.7 : 0.91,
    height: Math.round(back ? between(45, 68) : between(72, 90)),
    opacity: +(back ? between(0.12, 0.2) : between(0.22, 0.28)).toFixed(2),
    filter: back ? "blur(0.4px)" : undefined,
    animationDuration: `${(back ? between(3.5, 4.35) : between(2.8, 3.05)).toFixed(2)}s`,
    animationDelay: `-${between(0, 4.3).toFixed(2)}s`,
  } satisfies Vars;
});

type Cloud = [w: number, h: number, top: number, opacity: number, duration: number, delay: number];

const CLOUDS: Partial<Record<SkyKind, Cloud[]>> = {
  cloudy: [
    [220, 130, 4, 0.16, 70, 0],
    [180, 110, 70, 0.14, 70, 42],
    [250, 140, -6, 0.15, 70, 14],
    [200, 120, 92, 0.13, 70, 56],
    [230, 135, 36, 0.15, 70, 28],
    [300, 110, 380, 0.18, 90, 0],
    [240, 90, 560, 0.16, 90, 45],
    [320, 110, 720, 0.16, 90, 15],
    [260, 90, 880, 0.15, 90, 60],
    [300, 100, 1040, 0.15, 90, 30],
    [240, 90, 1190, 0.14, 90, 75],
  ],
  clear: [
    [280, 100, 560, 0.12, 110, 0],
    [240, 90, 900, 0.1, 110, 55],
  ],
  rainbow: [
    [260, 90, -30, 0.16, 100, 0],
    [280, 100, 540, 0.12, 100, 33.3],
    [240, 90, 880, 0.1, 100, 66.7],
  ],
};

const puff =
  "absolute rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.9),rgba(255,255,255,0))]";

function Clouds({ list }: { list: Cloud[] }) {
  return list.map(([w, h, top, opacity, duration, delay]) => (
    <span
      key={`${top}-${w}`}
      className="cloud"
      style={
        {
          "--w": `${w}px`,
          top,
          height: h,
          opacity,
          animationDuration: `${duration}s`,
          animationDelay: `-${delay}s`,
        } as Vars
      }
    >
      <span className={`${puff} top-1/4 left-0 h-3/4 w-full`} />
      <span className={`${puff} top-0 left-[18%] h-4/5 w-1/2`} />
      <span className={`${puff} top-[10%] left-[45%] h-[70%] w-[42%] opacity-95`} />
    </span>
  ));
}

const BANDS = ["#ff6b6b", "#ffa94d", "#ffe066", "#8ce99a", "#74c0fc", "#91a7ff", "#b197fc"];

const band = (base: number[], step: number[], k: number) => {
  const [l, m, r] = base.map((b, i) => b + step[i] * k);
  const [tl, tm, tr] = step.map((s) => s * 1.15);
  const ctrl = (a: number, b: number, c: number) => (2 * b - (a + c) / 2).toFixed(1);
  return `M-30 ${l}Q195 ${ctrl(l, m, r)} 420 ${r}L420 ${r + tr}Q195 ${ctrl(l + tl, m + tm, r + tr)} -30 ${l + tl}Z`;
};

function Rainbow() {
  return (
    <svg
      className="arc absolute inset-x-0 top-0 h-105 w-full overflow-visible"
      viewBox="0 0 390 420"
      preserveAspectRatio="none"
    >
      <defs>
        <filter id="rb-blur" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <linearGradient id="rb-fade">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".25" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".9" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity=".7" />
        </linearGradient>
        <mask id="rb-mask" maskUnits="userSpaceOnUse" x="-20" y="0" width="430" height="420">
          <rect x="-20" width="430" height="420" fill="url(#rb-fade)" />
        </mask>
      </defs>
      <g mask="url(#rb-mask)" filter="url(#rb-blur)">
        <g opacity=".26">
          {BANDS.map((c, k) => (
            <path key={c} d={band([130.1, 80.9, 106.3], [6, 9, 12], k)} fill={c} />
          ))}
        </g>
        <g opacity=".09">
          {[...BANDS].reverse().map((c, k) => (
            <path key={c} d={band([75.1, -1.6, -3.7], [4, 6, 8], k)} fill={c} />
          ))}
        </g>
      </g>
    </svg>
  );
}

function Sun() {
  return (
    <>
      <span className="sunglow absolute -top-37.5 -right-37.5 size-95 rounded-full bg-[radial-gradient(closest-side,rgba(255,240,190,0.75),rgba(255,226,150,0.28)_45%,rgba(255,226,150,0))]" />
      <span className="absolute -top-6.5 -right-6.5 size-23 rounded-full bg-[radial-gradient(closest-side,#fff8dc,rgba(255,243,200,0.85)_60%,rgba(255,243,200,0))]" />
      <span className="flare top-17.5 right-17.5 size-11.5 bg-[radial-gradient(closest-side,rgba(255,255,255,0.22),rgba(255,255,255,0))] [animation-delay:-2s]" />
      <span className="flare top-30 right-32.5 size-5.5 bg-[radial-gradient(closest-side,rgba(255,236,170,0.28),rgba(255,236,170,0))] [animation-delay:-6s]" />
      <span className="flare top-10 right-42.5 size-17.5 bg-[radial-gradient(closest-side,rgba(170,210,255,0.16),rgba(170,210,255,0))] [animation-delay:-11s]" />
    </>
  );
}

const SPARKS = [
  [70, 60, 0.4],
  [40, 300, 1.6],
  [150, 24, 2.4],
  [120, 352, 3.1],
];

export default function Sky({ sky }: { sky: SkyKind }) {
  const rainy = sky === "storm" || sky === "caution";
  const clouds = CLOUDS[sky];

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 mx-auto overflow-hidden sm:max-w-phone lg:max-w-none bg-linear-to-b from-sky-top to-sky-bottom"
    >
      <span className="absolute inset-x-0 top-0 h-55 bg-linear-to-b from-[rgba(10,12,18,0.28)] to-transparent" />
      <span className="absolute inset-x-0 bottom-0 h-130 bg-linear-to-t from-[rgba(220,230,245,0.07)] to-transparent" />
      {rainy && drops.map((style, i) => <span key={i} className="drop" style={style} />)}
      {sky === "storm" && (
        <svg
          className="bolt absolute top-17.5 right-8.5 opacity-0 drop-shadow-[0_0_6px_rgba(255,236,170,0.7)]"
          width="60"
          height="150"
          viewBox="0 0 60 150"
        >
          <g fill="none" stroke="#fff4cc" strokeLinecap="round" strokeLinejoin="round">
            <path d="M38 0 26 46l10 2-18 50 10 2-18 50" strokeWidth="2" />
            <path d="m26 46-12 24" strokeWidth="1.2" />
          </g>
        </svg>
      )}
      {sky === "clear" && <Sun />}
      {sky === "rainbow" && (
        <>
          <Rainbow />
          {SPARKS.map(([top, left, delay]) => (
            <span
              key={left}
              className="spark"
              style={{ top, left, animationDelay: `-${delay}s` }}
            />
          ))}
        </>
      )}
      {clouds && <Clouds list={clouds} />}
    </div>
  );
}
