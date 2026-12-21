import { useCallback, useEffect, useRef, useState } from "react";
import {
  GraduationCap,
  Calendar,
  MapPin,
  CheckCircle2,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { educationList } from "@/data/experience";
import { cn } from "@/lib/utils";

export function Education() {
  const gtuDegree = educationList.find((item) => item.id === "gtu-be-ce") ?? educationList[0]!;
  const highSchool = educationList.find((item) => item.id === "hsc-ssc-school") ?? educationList[1]!;
  const totalSlides = highSchool ? 2 : 1;

  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const updateSlide = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setActiveSlide(0);
      return;
    }
    const idx = Math.round((el.scrollLeft / maxScroll) * (totalSlides - 1));
    setActiveSlide(Math.min(Math.max(idx, 0), totalSlides - 1));
  }, [totalSlides]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateSlide, { passive: true });
    updateSlide();
    return () => el.removeEventListener("scroll", updateSlide);
  }, [updateSlide]);

  const goToSlide = (index: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const clamped = Math.min(Math.max(index, 0), totalSlides - 1);
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
    }
    setActiveSlide(clamped);
  };

  return (
    <section
      id="education"
      className="relative scroll-mt-24 border-t border-border py-14 lg:py-20 overflow-hidden"
    >
      <Container>
        {/* Clean Editorial Header */}
        <SectionHeading
          eyebrow="Academic Foundation"
          title="Education & Academics"
          description="Computer engineering degree at Gujarat Technological University (Class of 2028) and prior STEM foundation."
        />

        {/* Mobile Horizontal Slider / Desktop Equal-Height 2-Column Grid */}
        <div
          ref={sliderRef}
          aria-label="Education cards"
          className="scrollbar-portfolio mt-8 flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth lg:grid lg:grid-cols-2 lg:gap-6 lg:overflow-visible lg:pb-0"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {/* CARD 1: GTU B.E. Degree */}
          <ScrollReveal
            delay={0.04}
            className="h-full w-[88vw] max-w-[440px] shrink-0 snap-start snap-always lg:w-auto lg:max-w-none lg:shrink"
          >
            <article className="surface-panel group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 sm:p-6 transition-colors duration-200 hover:border-border-strong">
              <div>
                {/* Meta Row */}
                <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-border">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-availability" />
                    <span>In Progress</span>
                  </div>
                  <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                    Class of 2028
                  </span>
                </div>

                {/* Title Block — aligned across cards on desktop */}
                <div className="mt-4 flex items-start gap-3.5 lg:min-h-[92px]">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground transition-colors group-hover:text-primary">
                    <GraduationCap className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base sm:text-[1.125rem] font-semibold text-foreground leading-snug">
                      {gtuDegree.role}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-heading-secondary">
                      {gtuDegree.organization}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-meta">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
                        {gtuDegree.period}
                      </span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <MapPin className="size-3.5 text-muted-foreground" aria-hidden="true" />
                        {gtuDegree.location}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Highlights */}
                <ul className="mt-4 space-y-2 border-t border-border pt-4 text-xs sm:text-[13px] text-body">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="leading-[1.55]">
                      <strong className="font-medium text-foreground">Core Track:</strong> AI &amp; ML, Computer Vision, DSA, OOP, SQL &amp; Linux.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="leading-[1.55]">
                      <strong className="font-medium text-foreground">IIT Guwahati TechExpo:</strong> Represented GTU exhibiting intelligent systems.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="leading-[1.55]">
                      <strong className="font-medium text-foreground">NHAI Hackathon &amp; Capstones:</strong> Safety telemetry, AegisAI &amp; PRISM.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Coursework Chips */}
              {gtuDegree.skills && gtuDegree.skills.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
                  {gtuDegree.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-body"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </ScrollReveal>

          {/* CARD 2: High School & Higher Secondary */}
          {highSchool && (
            <ScrollReveal
              delay={0.08}
              className="h-full w-[88vw] max-w-[440px] shrink-0 snap-start snap-always lg:w-auto lg:max-w-none lg:shrink"
            >
              <article className="surface-panel group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 sm:p-6 transition-colors duration-200 hover:border-border-strong">
                <div>
                  {/* Meta Row */}
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-border">
                    <span className="text-xs font-medium text-muted-foreground">
                      Science &amp; Mathematics
                    </span>
                    <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                      {highSchool.badgeLabel ?? "STEM Foundation"}
                    </span>
                  </div>

                  {/* Title Block — aligned across cards on desktop */}
                  <div className="mt-4 flex items-start gap-3.5 lg:min-h-[92px]">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground transition-colors group-hover:text-primary">
                      <BookOpen className="size-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base sm:text-[1.125rem] font-semibold text-foreground leading-snug">
                        {highSchool.role}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-heading-secondary">
                        {highSchool.organization}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-meta">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
                          {highSchool.period}
                        </span>
                        {highSchool.location && (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <MapPin className="size-3.5 text-muted-foreground" aria-hidden="true" />
                            {highSchool.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Highlights */}
                  <ul className="mt-4 space-y-2 border-t border-border pt-4 text-xs sm:text-[13px] text-body">
                    {highSchool.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="leading-[1.55]">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Subject Chips */}
                {highSchool.skills && highSchool.skills.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
                    {highSchool.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-body"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </ScrollReveal>
          )}
        </div>

        {/* Mobile Slider Controls */}
        {totalSlides > 1 && (
          <div className="mt-3 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalSlides }, (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Go to education card ${idx + 1}`}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-200",
                      activeSlide === idx ? "w-5 bg-primary" : "w-1.5 bg-border-strong",
                    )}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-meta">
                {activeSlide + 1} / {totalSlides}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                aria-label="Previous education card"
                className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-border-strong hover:text-primary disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => goToSlide(activeSlide + 1)}
                disabled={activeSlide === totalSlides - 1}
                aria-label="Next education card"
                className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-border-strong hover:text-primary disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
