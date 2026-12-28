// The page's motion. tokens.css holds the CSS side of the same values; under reduced motion every change is instant.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode, Ref, RefObject } from "react";
import { glyphsOf, unitOf } from "./digits";
import { cn } from "@/lib/utils";

const MOVE_MS = 420;
/** Row details opening and closing (--cu-fold). */
export const FOLD_MS = 260;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const scrollBehavior = (): ScrollBehavior => (reducedMotion() ? "auto" : "smooth");
/** The nth of a group to arrive (tokens.css turns --i into its delay). */
export const nth = (i: number) => ({ "--i": i }) as CSSProperties;

/** cubic-bezier(x1, y1, x2, y2) as a function of progress, solved by Newton steps. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  return (t) => {
    let u = t;
    for (let i = 0; i < 8; i++) {
      const err = ((ax * u + bx) * u + cx) * u - t;
      const slope = (3 * ax * u + 2 * bx) * u + cx;
      if (Math.abs(err) < 1e-5 || Math.abs(slope) < 1e-6) break;
      u -= err / slope;
    }
    u = Math.min(1, Math.max(0, u));
    return ((ay * u + by) * u + cy) * u;
  };
}
const moveEase = cubicBezier(0.2, 0, 0, 1);

/**
 * Numbers that move from their previous values to `target` on the move curve.
 * The first render shows `target` as is; a change of length (or `snapKey`) jumps.
 */
export function useTween(target: number[], snapKey = ""): number[] {
  const [shown, setShown] = useState(target);
  const live = useRef(target);
  const key = useRef(snapKey);
  const signature = target.join(",");
  useEffect(() => {
    const from = live.current;
    if (reducedMotion() || from.length !== target.length || key.current !== snapKey) {
      key.current = snapKey;
      live.current = target;
      setShown(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = moveEase(Math.min(1, (now - start) / MOVE_MS));
      const next = target.map((v, i) => from[i]! + (v - from[i]!) * k);
      live.current = next;
      setShown(next);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, snapKey]);
  return shown;
}

const COLUMN = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";

/** A figure whose digits roll in their own columns. Another unit ($ to tokens, M to B) swaps the whole figure instead. */
export function Digits({ text }: { text: string }) {
  return (
    <span className="cu-digits">
      <span className="sr-only">{text}</span>
      <span key={unitOf(text)} className="cu-swap" aria-hidden>
        {glyphsOf(text).map(({ key, char, digit }, i) =>
          digit === null ? (
            <span key={key}>{char}</span>
          ) : (
            <span key={key} className="cu-digit">
              {/* Holds the column's width and baseline; the strip rolls over it. */}
              <span className="invisible">{char}</span>
              <span className="cu-strip" style={{ "--d": digit, "--i": i } as CSSProperties}>
                {COLUMN}
              </span>
            </span>
          ),
        )}
      </span>
    </span>
  );
}

/** Keeps a closing element mounted for its exit animation; `exitMs` 0 removes it at once. */
export function usePresence(open: boolean, exitMs: number): { mounted: boolean; closing: boolean } {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    if (exitMs === 0 || reducedMotion()) {
      setMounted(false);
      return;
    }
    const timer = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const closing = !open && mounted && exitMs > 0;
  return { mounted: open || closing, closing };
}

/**
 * Rows marked `data-glide="<id>"` travel to their new place when `rows` changes. Only rows near the
 * screen move, and one that comes from far away fades in over a short way instead of flying past.
 */
export function useGlide<T extends HTMLElement>(rows: unknown) {
  const ref = useRef<T>(null);
  const places = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) {
      places.current = new Map();
      return;
    }
    const items = () => Array.from(list.querySelectorAll<HTMLElement>("[data-glide]"));
    // offsetTop leaves out transforms, so a row already on its way counts as arrived.
    const record = () => (places.current = new Map(items().map((el) => [el.dataset.glide!, el.offsetTop])));
    const before = places.current;
    const after = record();
    if (before.size > 0 && !reducedMotion()) {
      const top = list.getBoundingClientRect().top;
      for (const el of items()) {
        const now = after.get(el.dataset.glide!)!;
        if (top + now < -200 || top + now > innerHeight + 200) continue;
        const was = before.get(el.dataset.glide!);
        const dy = was === undefined ? 16 : was - now;
        if (Math.abs(dy) < 1) continue;
        const far = was === undefined || Math.abs(dy) > 240;
        el.animate([{ transform: `translateY(${Math.max(-240, Math.min(240, dy))}px)`, ...(far ? { opacity: 0 } : {}) }, {}], { duration: 380, easing: EASE });
      }
    }
    // A row opening moves the ones below it without a new `rows`.
    const sizes = new ResizeObserver(record);
    sizes.observe(list);
    return () => sizes.disconnect();
  }, [rows]);
  return ref;
}

/** A page section whose entrances (tokens.css: cu-in, cu-grow, cu-pop, cu-draw) wait until it is scrolled into view. */
export function Section({ label, className, ref, children }: { label: string; className?: string; ref?: RefObject<HTMLElement | null>; children: ReactNode }) {
  const own = useRef<HTMLElement>(null);
  const el = ref ?? own;
  useLayoutEffect(() => {
    const section = el.current;
    if (!section || reducedMotion()) return;
    section.dataset.wait = "";
    // 48px is the page's bottom padding: the last section always gets that far, however short it is.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        delete section.dataset.wait;
        seen.disconnect();
      },
      { root: section.closest(".cu-scroll"), rootMargin: "0px 0px -47px 0px" },
    );
    seen.observe(section);
    return () => seen.disconnect();
  }, [el]);
  return (
    <section ref={el as Ref<HTMLElement>} aria-label={label} className={className}>
      {children}
    </section>
  );
}

/** Sticks the page's bar while it fits on one row. --cu-bar tells everything below how much of the top it covers. */
export function useStickyBar(scroller: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = bar.current;
    const root = scroller.current;
    if (!el || !root) return;
    const measure = () => {
      const oneRow = el.offsetHeight < 90;
      el.toggleAttribute("data-sticky", oneRow);
      // Its `top` is negative: that much of the padding slides out of view.
      root.style.setProperty("--cu-bar", oneRow ? `${el.offsetHeight + (parseFloat(getComputedStyle(el).top) || 0)}px` : "0px");
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [scroller, bar]);
}

// ---- what the pointer is on -------------------------------------------------------
// Shared by the chart, the calendar and the provider names, without re-rendering the page.

type Pointed = { day: string | null; agent: string | null };
let pointed: Pointed = { day: null, agent: null };
const watchers = new Set<() => void>();
export function point(next: Partial<Pointed>) {
  pointed = { ...pointed, ...next };
  watchers.forEach((tell) => tell());
}
const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => void watchers.delete(tell);
};
export const usePointed = <K extends keyof Pointed>(key: K) => useSyncExternalStore(watch, () => pointed[key]);

/** A provider's name on the page: pointing at it dims the other providers, here and in the chart. */
export function Provider({ agent, as: As, className, style, children }: { agent: string; as: "li" | "span"; className?: string; style?: CSSProperties; children: ReactNode }) {
  const now = usePointed("agent");
  // Gone from the page while pointed at: nobody would let go of it.
  useEffect(() => () => void (pointed.agent === agent && point({ agent: null })), [agent]);
  return (
    <As className={cn("cu-dim", className)} style={style} data-dim={now !== null && now !== agent ? "" : undefined} onPointerEnter={() => point({ agent })} onPointerLeave={() => point({ agent: null })}>
      {children}
    </As>
  );
}
