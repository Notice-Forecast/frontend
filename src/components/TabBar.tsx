"use client";

import { isWideRoute } from "./AppFrame";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { Calendar, Cloud, List, User } from "./icons";

const TABS = [
  { href: "/", label: "오늘", Icon: Cloud },
  { href: "/notices", label: "공지", Icon: List },
  { href: "/forecast", label: "예보", Icon: Calendar },
  { href: "/settings", label: "내 정보", Icon: User },
] as const;

const LAST = TABS.length - 1;
const PILL = 52;
const RADIUS = 18;

const tabOf = (path: string) =>
  path === "/" || path.startsWith("/home/")
    ? 0
    : ["/notices", "/notices/hidden", "/notices/dismissed"].includes(path)
      ? 1
      : path === "/forecast"
        ? 2
        : path === "/settings"
          ? 3
          : -1;

let theme: string | undefined;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const setTheme = (next?: string) => {
  theme = next;
  listeners.forEach((fn) => fn());
};

export function NavTheme({ sky }: { sky: string }) {
  useEffect(() => {
    setTheme(sky);
    return () => setTheme(undefined);
  }, [sky]);
  return null;
}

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

function refractMap() {
  const W = 200;
  const H = 64;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  const img = g.createImageData(W, H);
  const r = (H * RADIUS) / PILL;
  const band = 11;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - Math.min(Math.max(x + 0.5, r), W - r);
      const dy = y + 0.5 - Math.min(Math.max(y + 0.5, r), H - r);
      const d = Math.hypot(dx, dy) || 1;
      const edge = r - d;
      const s = edge < band && (dx || dy) ? Math.pow(1 - Math.max(edge, 0) / band, 2) : 0;
      const k = (y * W + x) * 4;
      img.data[k] = 128 + (dx / d) * s * 127;
      img.data[k + 1] = 128 + (dy / d) * s * 127;
      img.data[k + 2] = 128;
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

const LensTabs = () =>
  TABS.map(({ href, label, Icon }) => (
    <span
      key={href}
      className="flex flex-col items-center justify-center gap-0.5 text-caption font-bold text-brand-text"
    >
      <Icon size={22} strokeWidth={2.2} />
      {label}
    </span>
  ));

export default function TabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const index = tabOf(pathname);
  const sky = useSyncExternalStore(
    subscribe,
    () => theme,
    () => undefined
  );
  const [shown, setShown] = useState(index);

  const navRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensRowRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<SVGFEImageElement>(null);
  const motion = useRef<{ goTo: (i: number, jump?: boolean) => void }>(null);
  const indexRef = useRef(index);
  const visible = index >= 0;

  useEffect(() => {
    const nav = navRef.current;
    const row = rowRef.current;
    const pill = pillRef.current;
    const lens = lensRef.current;
    const lensRow = lensRowRef.current;
    const map = mapRef.current;
    if (!nav || !row || !pill || !lens || !lensRow || !map) return;

    map.setAttribute("href", refractMap());
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const X = spring(260, 24);
    const P = spring(320, 30);
    let current = indexRef.current;
    let holding = false;
    let dragX: number | null = null;
    let last = 0;
    let frameId = 0;

    const width = () => row.getBoundingClientRect().width / TABS.length;
    const clamp = (i: number) => Math.max(0, Math.min(LAST, i));

    const select = (i: number) => {
      if (i === current) return;
      current = i;
      setShown(i);
    };

    const render = () => {
      const w = width();
      const p = Math.max(0, Math.min(1.05, P.x));
      pill.style.width = `${w}px`;
      pill.style.transform = `translateX(${X.x}px) scale(${1 + p * 0.04})`;
      pill.style.opacity = String(Math.max(0, 1 - p * 3));
      const sp = Math.abs(X.v);
      const stretch = Math.min(sp * 0.045, 30);
      const squash = Math.min(sp * 0.011, 7);
      const lw = w * (1 + 0.16 * p) + stretch;
      const lh = 52 + 8 * p - squash * p;
      const lx = 6 + X.x + w / 2 - lw / 2;
      const ly = 6 + 26 - lh / 2;
      lens.style.width = `${lw}px`;
      lens.style.height = `${lh}px`;
      lens.style.borderRadius = `${(RADIUS * lh) / PILL}px`;
      lens.style.transform = `translate(${lx}px, ${ly}px)`;
      lens.style.opacity = String(Math.min(1, p * 4));
      lensRow.style.width = `${row.getBoundingClientRect().width}px`;
      lensRow.style.transform = `translate(${6 - lx}px, ${6 - ly}px)`;
      map.setAttribute("width", String(lw));
      map.setAttribute("height", String(lh));
      select(clamp(Math.round(X.x / w)));
    };

    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000, 1 / 30);
      last = t;
      for (let i = 0; i < 4; i++) {
        X.step(dt / 4);
        P.step(dt / 4);
      }
      if (!holding && dragX === null && Math.abs(X.x - X.to) < 6 && Math.abs(X.v) < 160) P.to = 0;
      render();
      const done =
        !holding &&
        dragX === null &&
        Math.abs(X.x - X.to) < 0.3 &&
        Math.abs(X.v) < 1 &&
        P.x < 0.002 &&
        Math.abs(P.v) < 0.01;
      if (done) {
        X.x = X.to;
        P.x = 0;
        render();
        frameId = 0;
        return;
      }
      frameId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (frameId) return;
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    };

    const goTo = (i: number, jump = false) => {
      const x = i * width();
      if (reduce || jump) {
        X.x = X.to = x;
        X.v = 0;
        P.x = P.to = 0;
        render();
        return;
      }
      X.to = x;
      P.to = 1;
      kick();
    };

    const navigate = (i: number) => {
      goTo(i);
      if (i !== indexRef.current) router.push(TABS[i].href);
    };

    const down = (e: globalThis.PointerEvent) => {
      if (e.button !== 0) return;
      const w = width();
      const left = row.getBoundingClientRect().left;
      const idx = clamp(Math.floor((e.clientX - left) / w));
      holding = true;
      nav.setPointerCapture(e.pointerId);
      if (!reduce) {
        P.to = 1;
        kick();
      }
      let moved = false;
      const sx = e.clientX;
      const move = (ev: globalThis.PointerEvent) => {
        if (!moved && Math.abs(ev.clientX - sx) < 6) return;
        moved = true;
        dragX = Math.max(0, Math.min(ev.clientX - left - w / 2, LAST * w));
        X.to = dragX;
        kick();
      };
      const up = () => {
        nav.removeEventListener("pointermove", move);
        nav.removeEventListener("pointerup", up);
        nav.removeEventListener("pointercancel", up);
        holding = false;
        const target = moved && dragX !== null ? Math.round(dragX / w) : idx;
        dragX = null;
        navigate(clamp(target));
      };
      nav.addEventListener("pointermove", move);
      nav.addEventListener("pointerup", up);
      nav.addEventListener("pointercancel", up);
    };

    const key = (e: KeyboardEvent) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const i = clamp(current + d);
      navigate(i);
      row.querySelectorAll("a")[i]?.focus();
    };

    const resize = () => goTo(current, true);

    nav.addEventListener("pointerdown", down);
    row.addEventListener("keydown", key);
    addEventListener("resize", resize);
    motion.current = { goTo };
    goTo(Math.max(indexRef.current, 0), true);

    return () => {
      cancelAnimationFrame(frameId);
      nav.removeEventListener("pointerdown", down);
      row.removeEventListener("keydown", key);
      removeEventListener("resize", resize);
      motion.current = null;
    };
  }, [router, visible]);

  useEffect(() => {
    const was = indexRef.current;
    indexRef.current = index;
    if (index >= 0) motion.current?.goTo(index, was < 0);
  }, [index]);

  if (!visible) return null;

  const keepKeyboard = (e: MouseEvent) => {
    if (e.detail) e.preventDefault();
  };

  return (
    <div
      data-theme={sky}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-(--nav-fade) from-60% to-transparent px-4 pt-10 pb-[max(20px,calc(env(safe-area-inset-bottom)-12px))] sm:mx-auto sm:max-w-phone ${
        isWideRoute(pathname) ? "lg:hidden" : ""
      }`}
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter
          id="nav-refract"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            ref={mapRef}
            x="0"
            y="0"
            width="100"
            height="64"
            preserveAspectRatio="none"
            result="map"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <nav
        ref={navRef}
        aria-label="주요 메뉴"
        className="pointer-events-auto relative mx-auto h-16 touch-none rounded-xl bg-(--nav) shadow-(--shadow-pop) backdrop-blur-xl backdrop-saturate-150 select-none sm:max-w-[calc(var(--container-phone)-32px)]"
      >
        <div
          ref={pillRef}
          className="pointer-events-none absolute top-1.5 left-1.5 h-13 rounded-lg bg-(--nav-active) will-change-transform"
        />
        <div ref={rowRef} className="absolute inset-1.5 grid grid-cols-4">
          {TABS.map(({ href, label, Icon }, i) => (
            <Link
              key={href}
              href={href}
              onClick={keepKeyboard}
              draggable={false}
              aria-current={i === index ? "page" : undefined}
              tabIndex={i === shown ? 0 : -1}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg text-caption [-webkit-tap-highlight-color:transparent] ${
                i === shown ? "font-bold text-brand-text" : "font-semibold text-ink-muted"
              }`}
            >
              <Icon size={22} strokeWidth={i === shown ? 2.4 : 2} />
              {label}
            </Link>
          ))}
        </div>
        <div
          ref={lensRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 opacity-0 will-change-transform"
        >
          <div className="absolute inset-0 rounded-[inherit] bg-(--nav-lens) shadow-[0_6px_18px_rgba(15,23,34,0.14),0_1px_3px_rgba(15,23,34,0.10),inset_0_0_0_1px_rgba(255,255,255,0.9),inset_0_1.5px_1px_rgba(255,255,255,1),inset_0_-1px_2px_rgba(15,23,34,0.06)]" />
          <div className="absolute inset-0 overflow-hidden rounded-[inherit] [filter:url(#nav-refract)]">
            <div ref={lensRowRef} className="absolute top-0 grid h-13 grid-cols-4">
              <LensTabs />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.9)]" />
        </div>
      </nav>
    </div>
  );
}
