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

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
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
    if (!section) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      const count = items.length;
      // Map [0..1] across exactly `count` non-overlapping slots: [0, count).
      const cursor = Math.min(count - 0.0001, p * count);
      const activeIdx = Math.floor(cursor);
      const local = cursor - activeIdx; // 0 .. 1 within the single active logo's slot

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        if (i !== activeIdx) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }

        el.style.visibility = "visible";

        // Smooth keynote pacing inside the slot:
        //   0.00 – 0.18 : crisp fade + zoom in
        //   0.18 – 0.82 : sharp, dead-center spotlight hold
        //   0.82 – 1.00 : smooth fade + forward zoom out
        let opacity = 1;
        let scale = 1;
        let blur = 0;
        let yOffset = 0;

        if (local < 0.18) {
          const t = local / 0.18;
          const ease = 1 - Math.pow(1 - t, 3);
          opacity = ease;
          scale = 0.76 + 0.24 * ease;
          blur = (1 - ease) * 5;
          yOffset = (1 - ease) * 18;
        } else if (local > 0.82) {
          const t = (local - 0.82) / 0.18;
          const ease = t * t;
          opacity = 1 - ease;
          scale = 1.04 + 0.22 * ease;
          blur = ease * 5;
          yOffset = -ease * 16;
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

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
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
        {/* Subtle warm right vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-[520px] rounded-full opacity-50"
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

        {/* Centered Single-Logo Stage — mathematically impossible for two logos to overlap */}
        <div className="pointer-events-none relative z-10 flex flex-1 items-center justify-center px-5">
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
              className="absolute flex flex-col items-center justify-center gap-5 select-none"
            >
              <TechBrandIcon
                name={skill.name}
                fallbackIcon={skill.icon}
                className="size-24 sm:size-28 lg:size-32 drop-shadow-[0_16px_36px_rgba(0,0,0,0.45)]"
              />
              <span className="whitespace-nowrap font-display text-base font-bold tracking-[0.18em] text-foreground uppercase sm:text-lg">
                {skill.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
