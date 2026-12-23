import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { TechBrandIcon } from "@/components/TechBrandIcon";
import { allSkillsList, type Skill } from "@/data/skills";

// Curated sequence of iconic official brand logos displayed strictly ONE AT A TIME.
const FEATURED_ORDER = [
  "Python",
  "PostgreSQL",
  "React.js",
  "Git",
  "TypeScript",
  "Docker",
  "FastAPI",
  "Supabase",
  "Pandas",
  "NumPy",
  "Scikit-Learn",
  "Computer Vision",
  "Next.js",
  "Tailwind CSS",
  "MongoDB",
  "Linux",
];

// Authentic RGB aura tint matching each technology's official brand identity
const BRAND_GLOW_RGB: Record<string, string> = {
  Python: "55, 118, 171",
  PostgreSQL: "65, 105, 225",
  "React.js": "97, 218, 251",
  Git: "240, 80, 50",
  TypeScript: "49, 120, 198",
  Docker: "36, 150, 237",
  FastAPI: "0, 150, 136",
  Supabase: "62, 207, 142",
  Pandas: "255, 112, 37",
  NumPy: "77, 171, 207",
  "Scikit-Learn": "247, 147, 30",
  "Computer Vision": "92, 62, 229",
  "Next.js": "255, 112, 37",
  "Tailwind CSS": "6, 182, 212",
  MongoDB: "71, 162, 72",
  Linux: "252, 198, 36",
};

const RING_RADIUS = 138;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

type BurstParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  rgb: string;
  white: boolean;
};

type ShockRing = {
  life: number;
  maxLife: number;
  startR: number;
  endR: number;
  rgb: string;
};

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tiltRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const progressArcRef = useRef<SVGCircleElement>(null);
  const dashedRingRef = useRef<SVGCircleElement>(null);
  const tipDotRef = useRef<SVGGElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const reduced = useReducedMotion();

  const items = useMemo<Skill[]>(() => {
    const byName = new Map(allSkillsList.map((s) => [s.name, s]));
    const selected: Skill[] = [];
    for (const name of FEATURED_ORDER) {
      const found = byName.get(name);
      if (found) selected.push(found);
    }
    return selected.length > 0 ? selected : allSkillsList;
  }, []);

  useEffect(() => {
    if (reduced) return;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafScroll = 0;
    let rafFx = 0;
    let lastActiveIdx = -1;
    let canvasW = 0;
    let canvasH = 0;
    let lastScrollP = 0;
    let mouseTargetX = 0;
    let mouseTargetY = 0;
    let mouseCurrX = 0;
    let mouseCurrY = 0;
    let lastFxTime = performance.now();

    const particles: BurstParticle[] = [];
    const rings: ShockRing[] = [];

    const resizeCanvas = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasW = Math.max(1, rect.width);
      canvasH = Math.max(1, rect.height);
      canvas.width = Math.round(canvasW * dpr);
      canvas.height = Math.round(canvasH * dpr);
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnTransitionFx = (rgb: string, velocityDir: number) => {
      const cx = canvasW * 0.5;
      const cy = canvasH * 0.5;

      // 1 crisp shockwave ring tinted in the active brand color
      rings.push({
        life: 0,
        maxLife: 560,
        startR: 62,
        endR: Math.min(canvasW, canvasH) * 0.42,
        rgb,
      });

      // 18 radial spark / data particles fanning out on every transition
      const count = 18;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 2.4;
        particles.push({
          x: cx + Math.cos(angle) * 44,
          y: cy + Math.sin(angle) * 44,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + velocityDir * 0.35,
          r: 1.2 + Math.random() * 2.0,
          life: 0,
          maxLife: 420 + Math.random() * 260,
          rgb,
          white: Math.random() < 0.3,
        });
      }

      if (!rafFx) {
        lastFxTime = performance.now();
        rafFx = requestAnimationFrame(renderFx);
      }
    };

    const renderFx = (now: number) => {
      const dt = Math.min(32, now - lastFxTime);
      lastFxTime = now;

      const isLight = document.documentElement.classList.contains("light");
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";

      const cx = canvasW * 0.5;
      const cy = canvasH * 0.5;

      // Draw expanding shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        if (!ring) continue;
        ring.life += dt;
        if (ring.life >= ring.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const t = ring.life / ring.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        const radius = ring.startR + (ring.endR - ring.startR) * ease;
        const alpha = (1 - t) * (1 - t) * (isLight ? 0.38 : 0.48);

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ring.rgb}, ${alpha})`;
        ctx.lineWidth = Math.max(0.6, 2.2 * (1 - t));
        ctx.stroke();
      }

      // Draw scattering radial sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!p) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);
        p.vx *= 0.94;
        p.vy *= 0.94;

        const fade = 1 - p.life / p.maxLife;
        const radius = Math.max(0.4, p.r * fade);
        ctx.fillStyle = p.white
          ? isLight
            ? `rgba(194, 75, 10, ${fade * 0.75})`
            : `rgba(255, 255, 255, ${fade * 0.85})`
          : `rgba(${p.rgb}, ${fade * (isLight ? 0.65 : 0.85)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smoothly damp mouse 3D tilt even between scroll events
      const tiltEl = tiltRef.current;
      const needsTilt =
        Math.abs(mouseTargetX - mouseCurrX) > 0.002 ||
        Math.abs(mouseTargetY - mouseCurrY) > 0.002;
      if (tiltEl && needsTilt) {
        mouseCurrX += (mouseTargetX - mouseCurrX) * 0.1;
        mouseCurrY += (mouseTargetY - mouseCurrY) * 0.1;
        tiltEl.style.transform = `perspective(900px) rotateX(${(-mouseCurrY * 9).toFixed(2)}deg) rotateY(${(mouseCurrX * 9).toFixed(2)}deg)`;
      }

      if (rings.length > 0 || particles.length > 0 || needsTilt) {
        rafFx = requestAnimationFrame(renderFx);
      } else {
        ctx.clearRect(0, 0, canvasW, canvasH);
        rafFx = 0;
      }
    };

    const update = () => {
      rafScroll = 0;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      const count = items.length;
      const cursor = Math.min(count - 0.0001, p * count);
      const activeIdx = Math.floor(cursor);
      const local = cursor - activeIdx;
      const activeSkill = items[activeIdx];
      const glowRgb = (activeSkill && BRAND_GLOW_RGB[activeSkill.name]) || "255, 112, 37";

      // Trigger shockwave + radial sparks when switching tech
      if (activeIdx !== lastActiveIdx) {
        const dir = p >= lastScrollP ? 1 : -1;
        if (lastActiveIdx !== -1 && rect.top <= window.innerHeight * 0.3 && rect.bottom >= window.innerHeight * 0.5) {
          spawnTransitionFx(glowRgb, dir);
        }
        lastActiveIdx = activeIdx;

        // Cross-fade dynamic brand aura glow
        if (auraRef.current) {
          auraRef.current.style.background = `radial-gradient(circle, rgba(${glowRgb}, 0.24) 0%, rgba(${glowRgb}, 0.07) 42%, transparent 72%)`;
        }

        // Update crisp monospace index counter
        if (counterRef.current) {
          counterRef.current.textContent = `${String(activeIdx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
        }
      }
      lastScrollP = p;

      // Drive SVG orbital progress ring & counter-rotating dashed reticle
      if (progressArcRef.current) {
        const offset = RING_CIRCUMFERENCE * (1 - p);
        progressArcRef.current.style.strokeDashoffset = offset.toFixed(2);
      }
      if (dashedRingRef.current) {
        dashedRingRef.current.style.transform = `rotate(${(-p * 420).toFixed(1)}deg)`;
      }
      if (tipDotRef.current) {
        tipDotRef.current.style.transform = `rotate(${(p * 360).toFixed(1)}deg)`;
      }

      // Strictly show ONE logo at a time with keynote zoom/blur pacing
      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        if (i !== activeIdx) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }

        el.style.visibility = "visible";

        let opacity = 1;
        let scale = 1;
        let blur = 0;
        let yOffset = 0;

        if (local < 0.18) {
          const t = local / 0.18;
          const ease = 1 - Math.pow(1 - t, 3);
          opacity = ease;
          scale = 0.72 + 0.28 * ease;
          blur = (1 - ease) * 6;
          yOffset = (1 - ease) * 20;
        } else if (local > 0.82) {
          const t = (local - 0.82) / 0.18;
          const ease = t * t;
          opacity = 1 - ease;
          scale = 1.04 + 0.24 * ease;
          blur = ease * 6;
          yOffset = -ease * 18;
        } else {
          const mid = (local - 0.18) / 0.64;
          opacity = 1;
          scale = 1 + mid * 0.04;
          blur = 0;
          yOffset = 0;
        }

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none";
      }
    };

    const scheduleScroll = () => {
      if (!rafScroll) rafScroll = requestAnimationFrame(update);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouseTargetX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      mouseTargetY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      if (!rafFx) {
        lastFxTime = performance.now();
        rafFx = requestAnimationFrame(renderFx);
      }
    };

    const handleMouseLeave = () => {
      mouseTargetX = 0;
      mouseTargetY = 0;
      if (!rafFx) {
        lastFxTime = performance.now();
        rafFx = requestAnimationFrame(renderFx);
      }
    };

    resizeCanvas();
    update();

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("resize", scheduleScroll, { passive: true });
    stage.addEventListener("mousemove", handleMouseMove, { passive: true });
    stage.addEventListener("mouseleave", handleMouseLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafScroll);
      cancelAnimationFrame(rafFx);
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("resize", scheduleScroll);
      stage.removeEventListener("mousemove", handleMouseMove);
      stage.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [reduced, items]);

  if (reduced) {
    return (
      <section
        id="skills"
        className="relative scroll-mt-24 bg-background py-16 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="text-center">
            <h2 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Technical <span className="text-primary">Arsenal</span>
            </h2>
            <p className="mt-2.5 text-sm text-muted-foreground">
              Core languages, AI frameworks, databases, and engineering tools.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6 sm:grid-cols-5 lg:grid-cols-6">
            {items.map((skill) => (
              <div
                key={skill.name}
                className="flex flex-col items-center gap-2.5 p-4 text-center"
              >
                <TechBrandIcon name={skill.name} fallbackIcon={skill.icon} className="size-11" />
                <span className="font-display text-xs font-bold tracking-wider text-foreground uppercase">
                  {skill.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-label="Technical Arsenal"
      className="relative h-[340vh] md:h-[420vh] bg-background"
    >
      <ul className="sr-only">
        {allSkillsList.map((s) => (
          <li key={s.name}>{s.name}</li>
        ))}
      </ul>

      <div className="sticky top-0 flex h-dvh w-full flex-col overflow-hidden bg-background pt-24 pb-10 sm:pt-28">
        {/* Subtle warm corner vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-[520px] rounded-full opacity-45"
          style={{
            background: "radial-gradient(circle, rgba(255, 112, 37, 0.14) 0%, transparent 68%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_94%)]"
        />

        {/* Pinned Header — guaranteed clear of fixed navbar */}
        <div className="pointer-events-none relative z-20 shrink-0 px-5 text-center">
          <h2 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Technical <span className="text-primary">Arsenal</span>
          </h2>
          <p className="mt-2.5 text-sm text-muted-foreground sm:text-[15px]">
            Scroll down to traverse the stack.
          </p>
        </div>

        {/* Centered Single-Logo Orbital Reactor Stage */}
        <div
          ref={stageRef}
          className="relative z-10 flex flex-1 items-center justify-center px-5"
        >
          {/* Dynamic Brand-Color Radial Aura Glow */}
          <div
            ref={auraRef}
            aria-hidden="true"
            className="pointer-events-none absolute size-[340px] sm:size-[460px] rounded-full transition-[background] duration-500 ease-out"
            style={{
              background:
                "radial-gradient(circle, rgba(55, 118, 171, 0.24) 0%, rgba(55, 118, 171, 0.07) 42%, transparent 72%)",
            }}
          />

          {/* Shockwave Ring & Radial Particle Burst Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
          />

          {/* Precision Orbital Reticle + Live 3D Tilt Wrapper */}
          <div
            ref={tiltRef}
            className="pointer-events-none relative flex size-[268px] sm:size-[324px] lg:size-[352px] items-center justify-center will-change-transform"
          >
            {/* Orbital Progress SVG Rings */}
            <svg
              aria-hidden="true"
              viewBox="0 0 320 320"
              className="absolute inset-0 size-full overflow-visible"
            >
              {/* Faint base track */}
              <circle
                cx="160"
                cy="160"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                className="text-border/80"
              />

              {/* Counter-rotating inner dashed telemetry ring */}
              <circle
                ref={dashedRingRef}
                cx="160"
                cy="160"
                r="116"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 10"
                className="text-border-strong/70"
                style={{ transformOrigin: "160px 160px" }}
              />

              {/* Cardinal crosshair ticks */}
              <g className="text-border-strong">
                <line x1="160" y1="12" x2="160" y2="21" stroke="currentColor" strokeWidth="1.2" />
                <line x1="160" y1="299" x2="160" y2="308" stroke="currentColor" strokeWidth="1.2" />
                <line x1="12" y1="160" x2="21" y2="160" stroke="currentColor" strokeWidth="1.2" />
                <line x1="299" y1="160" x2="308" y2="160" stroke="currentColor" strokeWidth="1.2" />
              </g>

              {/* Smooth orange scroll-progress arc */}
              <circle
                ref={progressArcRef}
                cx="160"
                cy="160"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE}
                style={{
                  transform: "rotate(-90deg)",
                  transformOrigin: "160px 160px",
                }}
              />

              {/* Glowing orbiting spark at progress tip */}
              <g ref={tipDotRef} style={{ transformOrigin: "160px 160px" }}>
                <circle
                  cx="160"
                  cy={160 - RING_RADIUS}
                  r="5.5"
                  fill="var(--primary)"
                  opacity="0.32"
                />
                <circle
                  cx="160"
                  cy={160 - RING_RADIUS}
                  r="2.6"
                  fill="var(--primary)"
                />
              </g>
            </svg>

            {/* Centered Single Brand Logo + Name */}
            {items.map((skill, i) => (
              <div
                key={skill.name}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                aria-hidden="true"
                style={{
                  opacity: 0,
                  visibility: "hidden",
                  willChange: "transform, opacity, filter",
                }}
                className="absolute flex flex-col items-center justify-center gap-4 sm:gap-5 select-none"
              >
                <TechBrandIcon
                  name={skill.name}
                  fallbackIcon={skill.icon}
                  className="size-20 sm:size-24 lg:size-28 drop-shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                />
                <span className="whitespace-nowrap font-display text-sm font-bold tracking-[0.2em] text-foreground uppercase sm:text-base lg:text-lg">
                  {skill.name}
                </span>
              </div>
            ))}

            {/* Minimal index readout docked just beneath the orbital reticle */}
            <div className="absolute -bottom-8 sm:-bottom-9 flex items-center gap-2 font-mono text-[11px] font-medium tracking-widest text-meta tabular-nums">
              <span className="size-1.5 rounded-full bg-primary" />
              <span ref={counterRef}>01 / {String(items.length).padStart(2, "0")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
