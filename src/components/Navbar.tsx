import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Menu, X, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { navItems, isRouteHref } from "@/data/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const SCROLL_SECTION_IDS = ["about", "skills", "projects", "experience", "awards", "contact"];

type PillStyle = {
  x: number;
  width: number;
  visible: boolean;
  instant: boolean;
};

type CometJump = {
  id: number;
  fromX: number;
  toX: number;
  toWidth: number;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  white: boolean;
};

const PAD_X = 28;
const PAD_TOP = 38;
const PAD_BOTTOM = 18;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function quadPoint(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p2x: number,
  p2y: number,
  t: number,
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0x + 2 * mt * t * cx + t * t * p2x,
    y: mt * mt * p0y + 2 * mt * t * cy + t * t * p2y,
  };
}

/**
 * Unique parabolic ember-comet & particle arc effect that leaps above the
 * floating glass navbar whenever the active section changes.
 */
function NavCometCanvas({
  jump,
  listRef,
  reduced,
}: {
  jump: CometJump | null;
  listRef: React.RefObject<HTMLUListElement | null>;
  reduced: boolean | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!jump || reduced) return;
    const canvas = canvasRef.current;
    const listEl = listRef.current;
    if (!canvas || !listEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const listW = listEl.offsetWidth;
    const listH = listEl.offsetHeight;
    const width = listW + PAD_X * 2;
    const height = listH + PAD_TOP + PAD_BOTTOM;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isLight = document.documentElement.classList.contains("light");
    const orangeRgb = isLight ? "194, 75, 10" : "255, 112, 37";
    const hotRgb = isLight ? "255, 138, 76" : "255, 224, 198";

    const startX = PAD_X + jump.fromX;
    const endX = PAD_X + jump.toX;
    const baseY = PAD_TOP + listH * 0.5;
    const distance = Math.abs(endX - startX);
    const arcHeight = Math.min(30, Math.max(14, distance * 0.13));
    const ctrlX = (startX + endX) * 0.5;
    const ctrlY = baseY - arcHeight;
    const duration = Math.min(560, Math.max(420, 360 + distance * 0.35));

    const sparks: Spark[] = [];
    const spawnBurst = (x: number, y: number, count: number, spread: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.35 + Math.random() * 0.95) * spread;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          radius: 1.0 + Math.random() * 1.9,
          life: 0,
          maxLife: 240 + Math.random() * 240,
          white: Math.random() < 0.32,
        });
      }
    };

    // Initial launch sparks
    spawnBurst(startX, baseY, 7, 1.3);

    let impactSpawned = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    const frame = (now: number) => {
      const dt = Math.min(32, now - lastTime);
      lastTime = now;
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      const u = easeInOutCubic(rawT);

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";

      const head = quadPoint(startX, baseY, ctrlX, ctrlY, endX, baseY, u);

      // Emit delicate ember trail particles while flying
      if (rawT < 0.96) {
        const emitCount = rawT > 0.15 && rawT < 0.85 ? 2 : 1;
        for (let i = 0; i < emitCount; i++) {
          sparks.push({
            x: head.x + (Math.random() - 0.5) * 4,
            y: head.y + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.45,
            vy: -0.15 - Math.random() * 0.55,
            radius: 0.9 + Math.random() * 1.5,
            life: 0,
            maxLife: 210 + Math.random() * 190,
            white: Math.random() < 0.25,
          });
        }
      }

      // Draw curved luminous comet ribbon
      if (rawT < 0.98) {
        const trailLen = 0.36;
        const segments = 20;
        const headFade = rawT > 0.82 ? (1 - rawT) / 0.18 : 1;

        for (let i = 0; i < segments; i++) {
          const s0 = Math.max(0, u - trailLen * (1 - i / segments));
          const s1 = Math.max(0, u - trailLen * (1 - (i + 1) / segments));
          if (s1 <= s0) continue;

          const p0 = quadPoint(startX, baseY, ctrlX, ctrlY, endX, baseY, s0);
          const p1 = quadPoint(startX, baseY, ctrlX, ctrlY, endX, baseY, s1);
          const frac = (i + 1) / segments;

          // Outer soft glow ribbon
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${orangeRgb}, ${0.42 * frac * frac * headFade})`;
          ctx.lineWidth = (2.5 + 8.5 * frac) * (0.65 + 0.35 * headFade);
          ctx.lineCap = "round";
          ctx.stroke();

          // Inner bright hot core ribbon
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${hotRgb}, ${0.75 * frac * frac * headFade})`;
          ctx.lineWidth = 1.2 + 2.8 * frac;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Leading bright orb spark
        const orbAlpha = 0.92 * headFade;
        const grad = ctx.createRadialGradient(head.x, head.y, 0.5, head.x, head.y, 14);
        grad.addColorStop(0, `rgba(255, 255, 255, ${orbAlpha})`);
        grad.addColorStop(0.28, `rgba(${hotRgb}, ${orbAlpha * 0.85})`);
        grad.addColorStop(0.62, `rgba(${orangeRgb}, ${orbAlpha * 0.45})`);
        grad.addColorStop(1, `rgba(${orangeRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Landing impact burst + expanding elliptical pulse ring
      if (rawT >= 0.78 && !impactSpawned) {
        impactSpawned = true;
        spawnBurst(endX, baseY, 10, 1.5);
      }
      if (rawT >= 0.74) {
        const ringP = Math.min(1, (elapsed - duration * 0.74) / 360);
        const rx = jump.toWidth * (0.34 + ringP * 0.34);
        const ry = listH * (0.42 + ringP * 0.36);
        const ringAlpha = (1 - ringP) * (1 - ringP) * 0.55;
        if (ringAlpha > 0.01) {
          ctx.beginPath();
          ctx.ellipse(endX, baseY, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${orangeRgb}, ${ringAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Update & draw drifting data/ember sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (!s) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * (dt / 16);
        s.y += s.vy * (dt / 16);
        s.vx *= 0.965;
        s.vy = s.vy * 0.965 + 0.018;

        const lifeFade = 1 - s.life / s.maxLife;
        const r = Math.max(0.4, s.radius * lifeFade);
        ctx.fillStyle = s.white
          ? `rgba(255, 255, 255, ${lifeFade * 0.9})`
          : `rgba(${orangeRgb}, ${lifeFade * 0.85})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (elapsed < duration + 440 || sparks.length > 0) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [jump, listRef, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute z-20"
      style={{
        left: `-${PAD_X}px`,
        top: `-${PAD_TOP}px`,
      }}
    />
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [pill, setPill] = useState<PillStyle>({
    x: 0,
    width: 0,
    visible: false,
    instant: true,
  });
  const [cometJump, setCometJump] = useState<CometJump | null>(null);
  const [shimmerKey, setShimmerKey] = useState(0);

  const navListRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const lastCenterRef = useRef<{ id: string; centerX: number } | null>(null);
  const wasVisibleRef = useRef(false);
  const isClickingRef = useRef(false);
  const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const jumpCounterRef = useRef(0);

  const reduced = useReducedMotion();
  const routerState = useRouterState();
  const isHomepage = routerState.location.pathname === "/";

  // Scroll-spy tracking visible sections so the pill never disappears mid-scroll
  useEffect(() => {
    if (!isHomepage) {
      setActive("");
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 12);

      if (isClickingRef.current) return;

      const docHeight = document.documentElement.scrollHeight;
      const windowHeight = window.innerHeight;

      if (windowHeight + scrollY >= docHeight - 120) {
        setActive("contact");
        return;
      }

      if (scrollY < 120) {
        setActive("");
        return;
      }

      let bestSection = "";
      let minDistance = Infinity;

      for (const id of SCROLL_SECTION_IDS) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= windowHeight * 0.45 && rect.bottom >= 100) {
            const distance = Math.abs(rect.top - 80);
            if (distance < minDistance) {
              minDistance = distance;
              bestSection = id;
            }
          }
        }
      }

      // If scrolling through Resume (between Certificates and Contact), keep Certificates lit
      if (!bestSection) {
        const resumeEl = document.getElementById("resume");
        if (resumeEl) {
          const rRect = resumeEl.getBoundingClientRect();
          if (rRect.top <= windowHeight * 0.45 && rRect.bottom >= 100) {
            bestSection = "awards";
          }
        }
      }

      if (bestSection) {
        setActive(bestSection);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomepage]);

  // Measure active link position + launch the parabolic particle comet arc when switching tabs
  const updatePill = useCallback(
    (forceInstant = false) => {
      const listEl = navListRef.current;
      const targetEl = active ? itemRefs.current[active] : null;

      if (!listEl || !targetEl) {
        wasVisibleRef.current = false;
        lastCenterRef.current = null;
        setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }

      const listRect = listEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const nextX = targetRect.left - listRect.left;
      const nextWidth = targetRect.width;
      const nextCenterX = nextX + nextWidth * 0.5;

      const prev = lastCenterRef.current;
      const shouldLaunchComet =
        !forceInstant &&
        !reduced &&
        wasVisibleRef.current &&
        prev !== null &&
        prev.id !== active &&
        Math.abs(nextCenterX - prev.centerX) > 12;

      const instant = forceInstant || !wasVisibleRef.current || Boolean(reduced);
      wasVisibleRef.current = true;
      lastCenterRef.current = { id: active, centerX: nextCenterX };

      setPill({
        x: nextX,
        width: nextWidth,
        visible: true,
        instant,
      });

      if (shouldLaunchComet && prev) {
        jumpCounterRef.current += 1;
        setCometJump({
          id: jumpCounterRef.current,
          fromX: prev.centerX,
          toX: nextCenterX,
          toWidth: nextWidth,
        });
        setShimmerKey((k) => k + 1);
      }
    },
    [active, reduced],
  );

  useEffect(() => {
    updatePill(false);
  }, [updatePill]);

  useEffect(() => {
    const listEl = navListRef.current;
    if (!listEl) return;

    const handleResize = () => updatePill(true);
    const ro = new ResizeObserver(handleResize);
    ro.observe(listEl);
    window.addEventListener("resize", handleResize, { passive: true });

    let mounted = true;
    document.fonts?.ready.then(() => {
      if (mounted) updatePill(true);
    });

    return () => {
      mounted = false;
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [updatePill]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string, sectionId?: string) => {
    if (sectionId && isHomepage) {
      e.preventDefault();
      setActive(sectionId);

      isClickingRef.current = true;
      if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = setTimeout(() => {
        isClickingRef.current = false;
      }, 850);

      const el = document.getElementById(sectionId);
      if (el) {
        const yOffset = -80;
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }
    setOpen(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3.5 sm:top-4 z-50 px-3 sm:px-6">
      {/* Floating Frosted Glass Pill */}
      <div
        className={cn(
          "pointer-events-auto mx-auto flex h-14 w-full max-w-[1160px] items-center justify-between gap-3 rounded-full border border-border-strong dark:border-white/12 bg-surface/72 px-4 sm:px-5 backdrop-blur-xl transition-shadow duration-200 lg:h-[58px] lg:w-fit lg:max-w-full lg:gap-5",
          scrolled
            ? "shadow-[0_14px_42px_rgba(0,0,0,0.45)]"
            : "shadow-[0_8px_28px_rgba(0,0,0,0.28)]",
        )}
        style={{ WebkitBackdropFilter: "blur(20px)" }}
      >
        {/* Brand */}
        <a
          href="/#top"
          onClick={(e) => {
            if (isHomepage) {
              e.preventDefault();
              setActive("");
              isClickingRef.current = true;
              if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
              clickTimeoutRef.current = setTimeout(() => {
                isClickingRef.current = false;
              }, 850);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="shrink-0 whitespace-nowrap transition-opacity hover:opacity-90"
        >
          <BrandLogo size="sm" showStatus={false} showSubtitle={false} />
        </a>

        {/* Desktop Links with Sliding Pill + Parabolic Ember-Comet Arc */}
        <nav aria-label="Main" className="hidden shrink-0 lg:block">
          <ul ref={navListRef} className="relative isolate flex items-center gap-0.5">
            {/* Orbital Particle Comet Canvas */}
            <NavCometCanvas jump={cometJump} listRef={navListRef} reduced={reduced} />

            {/* GPU-accelerated sliding pill indicator with landing shimmer */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 -z-10 h-full overflow-hidden rounded-full bg-primary shadow-[0_6px_22px_-4px_rgba(255,112,37,0.65)] will-change-[transform,width,opacity]"
              style={{
                width: `${pill.width}px`,
                transform: `translate3d(${pill.x}px, 0, 0) scale(${pill.visible ? 1 : 0.9})`,
                opacity: pill.visible ? 1 : 0,
                transition: pill.instant
                  ? "opacity 220ms ease, transform 220ms ease"
                  : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1), width 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
              }}
            >
              {/* Soft inner top-edge glass highlight */}
              <span className="absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />

              {/* Specular light sweep on landing */}
              {shimmerKey > 0 && !reduced && (
                <motion.span
                  key={shimmerKey}
                  initial={{ x: "-130%", opacity: 0 }}
                  animate={{ x: "180%", opacity: [0, 0.85, 0] }}
                  transition={{ duration: 0.65, delay: 0.16, ease: "easeOut" }}
                  className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              )}
            </span>

            {navItems.map((item) => {
              const isActive = item.sectionId ? active === item.sectionId : false;
              const isRoute = isRouteHref(item.href);
              const linkClass = cn(
                "relative inline-flex items-center justify-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-300",
                isActive
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
              );

              return (
                <li
                  key={item.href}
                  ref={(el) => {
                    if (item.sectionId) itemRefs.current[item.sectionId] = el;
                  }}
                  className="flex items-center"
                >
                  {isRoute ? (
                    <Link to={item.href as "/"} className={linkClass}>
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href, item.sectionId)}
                      aria-current={isActive ? "true" : undefined}
                      className={linkClass}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Desktop Controls */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <ThemeToggle className="size-9 rounded-full" />
          <a
            href={profile.resumeAvailable ? profile.resumePath : "#resume"}
            target={profile.resumeAvailable ? "_blank" : undefined}
            rel="noreferrer noopener"
            aria-label="Open Resume PDF"
            title="Resume"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background/40 text-muted-foreground transition-colors hover:border-border-strong hover:text-primary"
          >
            <FileText className="size-4" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <ThemeToggle className="size-9 rounded-full" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-9 items-center justify-center rounded-full border border-border bg-background/40 text-foreground transition-colors hover:border-border-strong"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Glass Menu Dropdown */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-auto mx-auto mt-2.5 max-w-md overflow-hidden rounded-2xl border border-border-strong dark:border-white/12 bg-surface/85 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:hidden"
            style={{ WebkitBackdropFilter: "blur(24px)" }}
          >
            <div className="relative isolate flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = item.sectionId ? active === item.sectionId : false;
                const isRoute = isRouteHref(item.href);
                const itemClass = cn(
                  "relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-300",
                  isActive
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                );

                const content = (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="mobile-navbar-active-pill"
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 32 }
                        }
                        className="absolute inset-0 -z-10 overflow-hidden rounded-xl bg-primary shadow-[0_4px_14px_-4px_rgba(255,112,37,0.5)]"
                      >
                        <motion.span
                          initial={{ x: "-120%", opacity: 0 }}
                          animate={{ x: "180%", opacity: [0, 0.75, 0] }}
                          transition={{ duration: 0.55, ease: "easeOut" }}
                          className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                        />
                      </motion.span>
                    )}
                    <span>{item.label}</span>
                  </>
                );

                return isRoute ? (
                  <Link
                    key={item.href}
                    to={item.href as "/"}
                    onClick={() => setOpen(false)}
                    className={itemClass}
                  >
                    {content}
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href, item.sectionId)}
                    className={itemClass}
                  >
                    {content}
                  </a>
                );
              })}

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-2.5">
                <a
                  href={profile.resumeAvailable ? profile.resumePath : "#resume"}
                  target={profile.resumeAvailable ? "_blank" : undefined}
                  rel="noreferrer noopener"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background/40 px-3 py-2.5 text-xs font-medium text-foreground"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  Resume
                </a>
                <a
                  href="/#contact"
                  onClick={(e) => handleNavClick(e, "/#contact", "contact")}
                  className="inline-flex items-center justify-center rounded-xl bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground"
                >
                  Let&apos;s Talk
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
