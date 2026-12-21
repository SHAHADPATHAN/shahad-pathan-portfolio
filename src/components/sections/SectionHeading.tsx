import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { cn } from "@/lib/utils";

function renderDualToneTitle(title: string, accent?: string | false) {
  if (accent === false) return title;

  if (accent) {
    const idx = title.toLowerCase().lastIndexOf(accent.toLowerCase());
    if (idx !== -1) {
      return (
        <>
          {title.slice(0, idx)}
          <span className="text-primary">{title.slice(idx, idx + accent.length)}</span>
          {title.slice(idx + accent.length)}
        </>
      );
    }
  }

  const trimmed = title.trim();
  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace === -1) return title;

  return (
    <>
      {trimmed.slice(0, lastSpace)}{" "}
      <span className="text-primary">{trimmed.slice(lastSpace + 1)}</span>
    </>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  accent?: string | false;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <ScrollReveal
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}
    >
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
        {renderDualToneTitle(title, accent)}
      </h2>
      {description ? (
        <p className="mt-4 text-base font-normal leading-[1.65] text-muted-foreground">{description}</p>
      ) : null}
    </ScrollReveal>
  );
}
