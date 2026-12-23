import { useEffect, useState } from "react";
import { ArrowUp, Compass, Terminal, Heart } from "lucide-react";
import { Container } from "@/components/ui/container";
import { BrandLogo } from "@/components/BrandLogo";
import { SocialLinks } from "@/components/SocialLinks";
import { profile } from "@/data/profile";
import { navItems } from "@/data/navigation";
import { useVisitorCount } from "@/hooks/useVisitorCount";
import { openPrivacyNotice } from "@/lib/analytics";

export function Footer() {
  const [time, setTime] = useState<string>("");
  const { count: views } = useVisitorCount();

  useEffect(() => {
    // 1. Real-time Indian Standard Time (IST) Clock
    const updateTime = () => {
      const now = new Date();
      const istString = now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Kolkata",
        hour12: true,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setTime(`${istString} IST`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-background">
      <Container className="relative z-10 py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_auto] lg:gap-16">
          {/* Column 1: Brand & Bio */}
          <div>
            <BrandLogo size="lg" showStatus={false} showSubtitle={false} />

            <p className="mt-4 max-w-md text-xs font-normal leading-[1.6] text-muted-foreground sm:text-sm">
              Computer Engineering undergraduate (GTU &apos;28) focused on AI modeling, computer vision, data systems, and responsive web architecture.
            </p>

            {/* Live Traffic & IST Time */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {/* Minimal Clean Live Traffic Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-meta">
                <span className="relative flex size-1.5">
                  <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                </span>
                <span>Live Visits: <strong className="font-semibold text-foreground">{views}</strong></span>
              </div>

              {/* Live IST Clock */}
              {time ? (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] text-meta">
                  <Terminal className="size-3 text-muted-foreground" />
                  <span>{time}</span>
                </div>
              ) : null}
            </div>

            {/* Social Links */}
            <div className="mt-6">
              <SocialLinks />
            </div>
          </div>

          {/* Column 2: Fast Navigation */}
          <nav aria-label="Footer" className="lg:justify-self-center">
            <p className="mb-4 text-xs font-semibold text-heading-secondary flex items-center gap-1.5">
              <Compass className="size-3.5 text-muted-foreground" />
              Quick Directory
            </p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary sm:text-sm"
                  >
                    <span className="size-1 rounded-full bg-border-strong transition-colors group-hover:bg-primary" />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Scroll to Top Interactive Capsule */}
          <div className="flex flex-col items-start lg:items-end justify-start">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top of page"
              className="group inline-flex items-center gap-2.5 rounded-2xl border border-border bg-surface px-4 py-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2 hover:text-primary active:scale-95"
            >
              <span>Back to Top</span>
              <span className="flex size-7 items-center justify-center rounded-xl border border-border bg-surface-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:text-primary">
                <ArrowUp className="size-3.5" />
              </span>
            </button>
          </div>
        </div>

        {/* Clean Bottom Credits Bar */}
        <div className="mt-12 flex flex-col gap-3 pt-6 text-xs text-meta sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© 2026 {profile.name}. All rights reserved.</span>
            <button
              type="button"
              onClick={openPrivacyNotice}
              className="text-meta transition-colors hover:text-primary"
            >
              Privacy
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 font-normal text-muted-foreground">
            Crafted with{" "}
            <Heart
              className="size-3.5 text-primary fill-primary animate-pulse inline-block"
              aria-hidden="true"
            />{" "}
            by <span className="font-medium text-foreground">{profile.name}</span>
          </span>
        </div>
      </Container>
    </footer>
  );
}
