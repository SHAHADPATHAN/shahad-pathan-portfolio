import { useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Code2,
  HeartHandshake,
  Rocket,
  Users,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TechBrandIcon } from "@/components/TechBrandIcon";
import { experienceList, type ExperienceItem } from "@/data/experience";
import { cn } from "@/lib/utils";

const experienceIconMap: Record<string, typeof Briefcase> = {
  "oasis-web-intern": Code2,
  "internshala-isp": Users,
  "agnirva-space-intern": Rocket,
  "rotary-intern": HeartHandshake,
};

const shortLabelMap: Record<string, string> = {
  "oasis-web-intern": "Oasis Infobyte",
  "internshala-isp": "Internshala",
  "agnirva-space-intern": "Agnirva Space",
  "rotary-intern": "Rotary Intl.",
};

const yearBadgeMap: Record<string, string> = {
  "oasis-web-intern": "2025",
  "internshala-isp": "2025",
  "agnirva-space-intern": "2024–25",
  "rotary-intern": "2026",
};

const TECH_LOGO_SKILLS = new Set([
  "React.js",
  "React",
  "Vite",
  "JavaScript",
  "TypeScript",
  "Python",
  "Git",
  "GitHub",
  "HTML5 / CSS3",
  "Docker",
  "PostgreSQL",
  "MongoDB",
  "Linux",
]);

function getShortName(item: ExperienceItem) {
  return shortLabelMap[item.id] ?? item.organization;
}

function getYearBadge(item: ExperienceItem) {
  return yearBadgeMap[item.id] ?? item.period.match(/\d{4}/)?.[0] ?? "";
}

function getShortRole(role: string) {
  return role.replace(/\s*\(.*?\)\s*/g, "").trim();
}

export function Experience() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="experience"
      className="relative scroll-mt-24 bg-background py-12 lg:py-16 overflow-hidden"
    >
      {/* Subtle warm ambient vignette matching the reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]"
      />

      <Container className="relative z-10">
        {/* Compact Section Header */}
        <ScrollReveal>
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-wide text-meta">
                Career &amp; Industry Experience
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Professional <span className="text-primary">Experience</span>
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-[1.6] text-muted-foreground">
                Engineering internships, ISRO-affiliated space research, web development, and
                campus leadership.
              </p>
            </div>
            <p className="hidden text-xs font-medium text-meta lg:block">
              Hover a card to expand · {experienceList.length} roles
            </p>
          </div>
        </ScrollReveal>

        {/* Desktop Interactive Hover Accordion */}
        <ScrollReveal delay={0.06}>
          <div className="hidden lg:flex lg:items-stretch lg:gap-4 lg:min-h-[390px]">
            {experienceList.map((item, idx) => {
              const isActive = idx === activeIndex;
              const Icon = experienceIconMap[item.id] ?? Briefcase;
              const shortName = getShortName(item);
              const year = getYearBadge(item);
              const shortRole = getShortRole(item.role);

              return (
                <article
                  key={item.id}
                  tabIndex={0}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  aria-expanded={isActive}
                  className={cn(
                    "group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border outline-none transition-[flex-grow,flex-basis,border-color,box-shadow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-primary/50",
                    isActive
                      ? "flex-[3.8] min-w-0 border-primary/55 bg-surface shadow-[0_0_32px_-14px_rgba(255,112,37,0.45)]"
                      : "flex-1 min-w-[125px] max-w-[190px] border-border bg-surface/85 hover:border-border-strong hover:bg-surface-2/80",
                  )}
                >
                  {/* Top glowing orange accent edge on active card */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-500",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />

                  {isActive ? (
                    /* Expanded Active Card View */
                    <div className="flex flex-1 flex-col justify-between p-6 xl:p-7 animate-in fade-in duration-300">
                      <div>
                        {/* Header Row: Title + Year Pill + Icon Box */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h3 className="font-display text-2xl font-bold tracking-tight text-foreground xl:text-[1.85rem] leading-tight">
                              {shortName}
                            </h3>
                            <p className="mt-1 text-sm font-semibold text-primary">
                              {item.role}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-meta tabular-nums">
                              {year}
                            </span>
                            <div
                              className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface-2 text-foreground"
                              title={item.workType ?? item.location}
                            >
                              <Icon className="size-4" aria-hidden="true" />
                            </div>
                          </div>
                        </div>

                        {/* Concise Meta Line */}
                        <p className="mt-1.5 text-xs text-meta">
                          {item.period}
                          {item.workType ? ` · ${item.workType}` : ""}
                          {item.location ? ` · ${item.location}` : ""}
                        </p>

                        {/* Description */}
                        <p className="mt-3.5 max-w-2xl text-[13.5px] leading-[1.6] text-body">
                          {item.description}
                        </p>

                        {/* Orange-dot Highlights */}
                        <ul className="mt-3.5 space-y-2 text-[13.5px] text-heading-secondary">
                          {item.highlights.slice(0, 2).map((highlight, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 size-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(255,112,37,0.75)]"
                              />
                              <span className="leading-snug">{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Bottom Skills Row with Divider */}
                      {item.skills && item.skills.length > 0 && (
                        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-border pt-3.5">
                          {item.skills.slice(0, 5).map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium text-body"
                            >
                              {TECH_LOGO_SKILLS.has(skill) && (
                                <TechBrandIcon name={skill} className="size-3.5" />
                              )}
                              <span>{skill}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Collapsed Rail Card View */
                    <div className="flex flex-1 flex-col items-center justify-between px-3 py-6 text-center">
                      <span className="text-[11px] font-medium text-meta tabular-nums">
                        {year}
                      </span>

                      <div className="flex flex-col items-center gap-2.5 px-1">
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full bg-primary shadow-[0_0_12px_rgba(255,112,37,0.85)] transition-transform duration-300 group-hover:scale-125"
                        />
                        <p className="font-display text-sm font-bold uppercase tracking-wider text-muted-foreground transition-colors group-hover:text-foreground">
                          {shortName}
                        </p>
                        <p className="line-clamp-2 text-[11px] leading-snug text-meta">
                          {shortRole}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                        <span>Hover</span>
                        <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Mobile / Tablet Compact Vertical Accordion */}
          <div className="flex flex-col gap-3 lg:hidden">
            {experienceList.map((item, idx) => {
              const isActive = idx === activeIndex;
              const Icon = experienceIconMap[item.id] ?? Briefcase;
              const shortName = getShortName(item);
              const year = getYearBadge(item);
              const shortRole = getShortRole(item.role);

              return (
                <article
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  aria-expanded={isActive}
                  className={cn(
                    "relative overflow-hidden rounded-2xl border transition-colors duration-300 cursor-pointer",
                    isActive
                      ? "border-primary/55 bg-surface shadow-[0_0_24px_-14px_rgba(255,112,37,0.45)]"
                      : "border-border bg-surface/85 hover:border-border-strong",
                  )}
                >
                  {isActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"
                    />
                  )}

                  {isActive ? (
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
                            {shortName}
                          </h3>
                          <p className="mt-0.5 text-xs font-semibold text-primary">
                            {item.role}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="rounded-md border border-border bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-meta tabular-nums">
                            {year}
                          </span>
                          <div className="flex size-7 items-center justify-center rounded-md border border-border bg-surface-2 text-foreground">
                            <Icon className="size-3.5" aria-hidden="true" />
                          </div>
                        </div>
                      </div>

                      <p className="mt-1.5 text-[11px] text-meta">
                        {item.period}
                        {item.workType ? ` · ${item.workType}` : ""}
                      </p>

                      <p className="mt-3 text-xs leading-[1.6] text-body">
                        {item.description}
                      </p>

                      <ul className="mt-3 space-y-1.5 text-xs text-heading-secondary">
                        {item.highlights.slice(0, 2).map((highlight, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(255,112,37,0.75)]"
                            />
                            <span className="leading-snug">{highlight}</span>
                          </li>
                        ))}
                      </ul>

                      {item.skills && item.skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
                          {item.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-body"
                            >
                              {TECH_LOGO_SKILLS.has(skill) && (
                                <TechBrandIcon name={skill} className="size-3" />
                              )}
                              <span>{skill}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-primary shadow-[0_0_10px_rgba(255,112,37,0.85)]"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold uppercase tracking-wider text-foreground">
                            {shortName}
                          </p>
                          <p className="truncate text-[11px] text-meta">{shortRole}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="text-[11px] font-medium text-meta tabular-nums">
                          {year}
                        </span>
                        <ArrowRight className="size-3.5 text-primary" aria-hidden="true" />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
