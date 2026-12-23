import { useState } from "react";
import {
  Download,
  ExternalLink,
  Copy,
  Check,
  FileCheck,
} from "lucide-react";
import { ResumeViewer } from "@/components/portfolio-fixes/ResumeViewer";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { profile } from "@/data/profile";
import { trackEvent } from "@/lib/analytics";

export function ResumeSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${profile.resumePath}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="resume" className="relative scroll-mt-24 py-12 lg:py-16 overflow-hidden">
      <Container className="max-w-5xl">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          {/* Left: Compact Heading, Metadata & Actions */}
          <ScrollReveal>
            <SectionHeading
              eyebrow="Resume"
              title="Official Resume"
              description="View, expand, or download Shahad Pathan's verified curriculum vitae."
              className="max-w-lg"
            />

            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-meta">
              <FileCheck className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="font-mono font-medium text-foreground">resume.pdf</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={profile.resumePath}
                download="shahad-pathan-resume.pdf"
                onClick={() => trackEvent("resume_download", { source: "resume_section" })}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Download className="size-4" aria-hidden="true" />
                Download PDF
              </a>

              <a
                href={profile.resumePath}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackEvent("resume_view", { source: "resume_section_tab" })}
                className="inline-flex items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Open in Tab
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
                aria-label="Copy resume link"
              >
                {copied ? (
                  <>
                    <Check className="size-4 text-availability" aria-hidden="true" />
                    <span className="font-medium text-foreground">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </ScrollReveal>

          {/* Right: Compact Full-Page Visible Resume Preview */}
          <ScrollReveal delay={0.06}>
            <ResumeViewer pdf={profile.resumePath} compact />
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
