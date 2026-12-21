import { useEffect, useRef } from "react";
import { playShahadIntro } from "./ShahadIntro.mjs";

// The home route stays mounted while this short, optional overlay is visible.
export function InitialLoader() {
  const cover = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = cover.current,
      canvas = artwork.current,
      button = skip.current;
    if (
      !el ||
      !canvas ||
      !button ||
      window.location.hash ||
      window.scrollY > 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    let stop: (() => void) | undefined;
    let timer: number | undefined;
    function dismiss() {
      if (el) el.hidden = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", dismiss);
      window.removeEventListener("keydown", handleTab);
    }
    function handleTab(event: KeyboardEvent) {
      if (event.key === "Tab") dismiss();
    }

    el.hidden = false;
    window.addEventListener("scroll", dismiss, { once: true, passive: true });
    window.addEventListener("keydown", handleTab);
    timer = window.setTimeout(dismiss, 1700);
    try {
      stop = playShahadIntro(canvas, {
        skipButton: button,
        removeOnFinish: true,
        onFinish: dismiss,
      });
    } catch {
      dismiss();
    }
    return () => {
      dismiss();
      stop?.();
    };
  }, []);

  return (
    <div ref={cover} className="sp-intro" hidden>
      <canvas aria-hidden="true" ref={artwork} />
      <span aria-hidden="true">SHAHAD.OS</span>
      <button type="button" ref={skip}>
        Skip intro
      </button>
    </div>
  );
}
