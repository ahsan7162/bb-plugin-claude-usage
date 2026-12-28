// The page's motion. tokens.css holds the CSS side of the same values; under reduced motion every change is instant.
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { glyphsOf, unitOf } from "./digits";

const MOVE_MS = 420;
export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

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
