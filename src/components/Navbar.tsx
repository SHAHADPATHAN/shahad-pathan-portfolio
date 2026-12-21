import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Menu, X, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";
import { navItems, isRouteHref } from "@/data/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const isClickingRef = useRef(false);
  const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();
  const routerState = useRouterState();
  const isHomepage = routerState.location.pathname === "/";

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

      const sectionIds = ["about", "skills", "projects", "experience", "education", "awards", "resume", "contact"];
      let bestSection = "";
      let minDistance = Infinity;

      for (const id of sectionIds) {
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

      if (bestSection) {
        setActive(bestSection);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomepage]);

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
      }, 750);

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
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="shrink-0 whitespace-nowrap transition-opacity hover:opacity-90"
        >
          <BrandLogo size="sm" showStatus={false} showSubtitle={false} />
        </a>

        {/* Desktop Links with Sliding Orange Active Pill */}
        <nav aria-label="Main" className="hidden shrink-0 lg:block">
          <ul className="flex items-center gap-0.5">
            {navItems.map((item) => {
              const isActive = item.sectionId ? active === item.sectionId : false;
              const isRoute = isRouteHref(item.href);
              const linkClass = cn(
                "relative inline-flex items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              );

              const content = (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  <span>{item.label}</span>
                </>
              );

              return (
                <li key={item.href} className="flex items-center">
                  {isRoute ? (
                    <Link to={item.href as "/"} className={linkClass}>
                      {content}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href, item.sectionId)}
                      aria-current={isActive ? "true" : undefined}
                      className={linkClass}
                    >
                      {content}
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
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = item.sectionId ? active === item.sectionId : false;
                const isRoute = isRouteHref(item.href);
                const itemClass = cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                );

                return isRoute ? (
                  <Link
                    key={item.href}
                    to={item.href as "/"}
                    onClick={() => setOpen(false)}
                    className={itemClass}
                  >
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href, item.sectionId)}
                    className={itemClass}
                  >
                    <span>{item.label}</span>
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
