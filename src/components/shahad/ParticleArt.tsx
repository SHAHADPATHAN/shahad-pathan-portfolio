import { useEffect, useRef, useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import { attachParticles } from "./particles.mjs";

const shapes = ["Neural knot", "Infinity loop", "Signal ring"] as const;

export function ParticleArt() {
  const [shape, setShape] = useState(0);
  const [manualPause, setManualPause] = useState<boolean | null>(null);
  const [reduce, setReduce] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paused = manualPause ?? reduce;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduce(preference.matches);
      setManualPause(null);
    };
    sync();
    preference.addEventListener?.("change", sync);
    return () => preference.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    if (!stage.current || !canvas.current || paused) return;
    if (
      manualPause === null &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    return attachParticles(stage.current, canvas.current, shape);
  }, [paused, shape, manualPause]);

  return (
    <div
      className="sp-art"
      role="group"
      aria-label="Interactive particle sculpture"
    >
      <div className="sp-shape" ref={stage}>
        <img
          src={"/shahad/art" + shape + ".webp"}
          width="1536"
          height="1536"
          alt={shapes[shape] + " formed by glowing orange points"}
          fetchPriority="high"
          draggable={false}
        />
        <canvas ref={canvas} width={1152} height={1152} aria-hidden="true" />
      </div>
      <div className="sp-art-controls">
        <button
          type="button"
          aria-label={"Change shape. Current shape: " + shapes[shape]}
          title="Change shape"
          onClick={() => setShape((i) => (i + 1) % shapes.length)}
        >
          <Shuffle aria-hidden="true" />
          <span aria-live="polite">{shapes[shape]}</span>
        </button>
        <span className="sp-rule" aria-hidden="true" />
        <button
          type="button"
          aria-label={paused ? "Play motion" : "Pause motion"}
          title={paused ? "Play motion" : "Pause motion"}
          onClick={() => setManualPause(!paused)}
        >
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
