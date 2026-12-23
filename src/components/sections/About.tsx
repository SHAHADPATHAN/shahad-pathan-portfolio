import { ArrowRight, FileText, Github, Linkedin } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { profile } from "@/data/profile";
import { trackEvent } from "@/lib/analytics";

export function About() {
  return (
    <section
      id="about"
      aria-label="About Shahad Pathan"
      className="relative scroll-mt-24 overflow-hidden bg-background pt-16 sm:pt-20 lg:pt-24"
    >
      {/* Subtle warm ambient glow behind the portrait side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-[8%] h-[420px] w-[520px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 112, 37, 0.16) 0%, transparent 68%)",
        }}
      />

      {/* Giant translucent orange background wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 sm:top-4 lg:top-2 z-0 flex justify-center overflow-hidden select-none"
      >
        <span
          className="font-display font-bold uppercase whitespace-nowrap leading-[0.82] tracking-[-0.04em] text-[clamp(4.8rem,19.5vw,16.5rem)] bg-clip-text text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255, 112, 37, 0.30) 0%, rgba(255, 112, 37, 0.12) 60%, rgba(255, 112, 37, 0.02) 100%)",
          }}
        >
          ENGINEER
        </span>
      </div>

      <Container className="relative z-10">
        <div className="grid items-end gap-10 lg:grid-cols-[1.22fr_0.78fr] lg:gap-12">
          {/* LEFT: Bold Editorial Introduction */}
          <ScrollReveal className="pb-4 sm:pb-10 lg:pb-16">
            <p className="font-sans text-lg sm:text-xl italic font-normal text-primary">
              Hello, I&apos;m
            </p>

            <h2 className="mt-1.5 font-display text-[clamp(3rem,6.5vw,5.25rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em] text-foreground">
              Shahad
              <br />
              Pathan
            </h2>

            <p className="mt-4 font-display text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-primary">
              AI &amp; Data Science Engineer
            </p>

            <div className="mt-6 max-w-xl space-y-4 text-sm sm:text-[15px] font-normal leading-[1.7] text-body">
              <p>
                I&apos;m a Computer Engineering undergraduate at Gujarat Technological
                University (GTU, &apos;28) focused on building scalable AI, data-driven,
                and full-stack software systems. I enjoy designing clean architectures,
                solving real-world problems, and shipping tools that perform reliably.
              </p>
              <p>
                Alongside 4 internships — including ISRO-affiliated space telemetry —
                I build applied AI products like Wriper AI, Vidsnap AI, PRISM (SIH &apos;26),
                and AegisAI. I&apos;m actively open to AI/ML and Software Engineering
                internships where I can contribute to production systems.
              </p>
            </div>

            {/* Minimal, Recruiter-Friendly Quick Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-4 text-xs sm:text-sm font-medium">
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground transition-colors hover:bg-primary-bright"
              >
                <span>Get in Touch</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>

              <a
                href={profile.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("resume_view", { source: "about" })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-foreground transition-colors hover:border-border-strong hover:text-primary"
              >
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <span>Resume</span>
              </a>

              <div className="flex items-center gap-3 pl-1 text-muted-foreground">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("github_click", { location: "about" })}
                  aria-label="GitHub"
                  title="GitHub"
                  className="transition-colors hover:text-primary"
                >
                  <Github className="size-4.5" aria-hidden="true" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("linkedin_click", { location: "about" })}
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="transition-colors hover:text-primary"
                >
                  <Linkedin className="size-4.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* RIGHT: Transparent Cutout Portrait Blending Seamlessly Into Background */}
          <ScrollReveal
            delay={0.08}
            className="relative flex items-end justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[420px]">
              <img
                src="/shahad-profile.png"
                alt="Shahad Pathan, Computer Engineering student at GTU"
                width={640}
                height={640}
                loading="eager"
                decoding="async"
                className="block h-auto w-full object-contain object-bottom select-none"
              />
              {/* Seamless bottom fade into section background */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/70 to-transparent"
              />
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
