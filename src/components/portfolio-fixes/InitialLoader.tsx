import { useEffect, useRef, useState } from "react";
import { drawShahadFrame, duration } from "./drawSP.mjs";

/**
 * Full-screen SP particle intro overlay (1.45s).
 * Plays reliably on every homepage load and refresh (desktop & mobile).
 * Immune to React Strict Mode double-mounts, sessionStorage flags,
 * restored scroll positions, and dialog.showModal() quirks.
 */
export function InitialLoader() {
  const surface = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(false);
  const [phase, setPhase] = useState<"playing" | "exiting" | "done">("playing");

  useEffect(() => {
    // Prevent restarting after it has already finished within this mount cycle.
    if (doneRef.current) return;

    const canvas = surface.current;
    if (!canvas) return;

    // Respect OS reduced-motion preference gracefully.
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      doneRef.current = true;
      setPhase("done");
      return;
    }

    // Only skip if the user navigated straight to a section link (NOT on refresh).
    const navEntry = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === "reload";
    const hash = window.location.hash.toLowerCase();
    if (!isReload && hash && hash !== "#top" && hash !== "#home") {
      doneRef.current = true;
      setPhase("done");
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      doneRef.current = true;
      setPhase("done");
      return;
    }

    let frame = 0;
    let fadeTimer = 0;
    let failSafeTimer = 0;
    let started: number | undefined;
    let cancelled = false;
    let exiting = false;

    const startExit = () => {
      if (cancelled || exiting) return;
      exiting = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(failSafeTimer);
      setPhase("exiting");
      fadeTimer = window.setTimeout(() => {
        if (!cancelled) {
          doneRef.current = true;
          setPhase("done");
        }
      }, 280);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") startExit();
    };

    const paint = (now: number) => {
      if (cancelled || exiting) return;
      try {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.clientWidth || window.innerWidth;
        const cssH = canvas.clientHeight || window.innerHeight;
        const w = Math.round(cssW * ratio);
        const h = Math.round(cssH * ratio);

        if (w > 0 && h > 0) {
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          started ??= now;
          const elapsed = now - started;
          if (elapsed >= duration) {
            drawShahadFrame(context, w, h, duration);
            startExit();
            return;
          }
          drawShahadFrame(context, w, h, elapsed);
        }
        frame = requestAnimationFrame(paint);
      } catch {
        startExit();
      }
    };

    // Draw frame 0 immediately so the intro is visible on the very first paint.
    try {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round((canvas.clientWidth || window.innerWidth) * ratio);
      const h = Math.round((canvas.clientHeight || window.innerHeight) * ratio);
      if (w > 0 && h > 0) {
        canvas.width = w;
        canvas.height = h;
        drawShahadFrame(context, w, h, 0);
      }
    } catch {
      // Ignore and let rAF loop handle it.
    }

    const onSkipEvent = () => startExit();
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("sp-intro-skip", onSkipEvent);
    motion.addEventListener?.("change", startExit);
    frame = requestAnimationFrame(paint);
    failSafeTimer = window.setTimeout(startExit, duration + 550);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(failSafeTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("sp-intro-skip", onSkipEvent);
      motion.removeEventListener?.("change", startExit);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shahad Pathan introduction"
      className="fixed inset-0 z-[10000] h-dvh w-full overflow-hidden bg-[#090909] text-[#f5f5f5]"
      style={{
        backgroundImage: "radial-gradient(#262323 0.9px, transparent 1px)",
        backgroundSize: "32px 32px",
        backgroundPosition: "center",
        opacity: phase === "exiting" ? 0 : 1,
        pointerEvents: phase === "exiting" ? "none" : "auto",
        transition: "opacity 260ms ease-out",
      }}
    >
      <canvas
        ref={surface}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block size-full"
      />
      <div className="absolute inset-x-[6%] top-[max(18px,env(safe-area-inset-top))] flex items-center justify-between font-mono text-xs sm:text-sm">
        <span aria-hidden="true" className="inline-flex items-center gap-2.5">
          <span className="size-2 rounded-full bg-availability" />
          SHAHAD.OS
        </span>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("sp-intro-skip"))}
          className="min-h-11 cursor-pointer rounded-full border border-white/25 bg-[#141414] px-4 text-[#f5f5f5] transition-colors hover:border-[#ff7025] hover:text-[#ff7025] focus-visible:outline-primary"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
