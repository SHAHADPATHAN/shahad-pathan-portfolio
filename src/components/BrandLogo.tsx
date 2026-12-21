import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showIcon?: boolean;
  showStatus?: boolean;
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({
  className,
  showIcon = false,
  showStatus = true,
  showSubtitle = false,
  size = "md",
}: BrandLogoProps) {
  const iconSizes = {
    sm: "size-7 text-xs",
    md: "size-9 text-sm",
    lg: "size-11 text-base",
  };

  return (
    <div className={cn("group flex items-center gap-2.5 select-none", className)}>
      {/* Optional Monogram Emblem */}
      {showIcon && (
        <div
          className={cn(
            "relative flex shrink-0 items-center justify-center rounded-xl border border-border bg-surface transition-all duration-300 group-hover:border-primary",
            iconSizes[size],
          )}
        >
          <span className="font-display font-bold tracking-tight text-foreground">
            SP
          </span>
        </div>
      )}

      {/* Name and Optional Role */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-display text-base font-bold tracking-[0.06em] uppercase text-foreground transition-colors group-hover:text-primary sm:text-lg">
            Shahad<span className="text-primary">.</span>Pathan
          </span>

          {/* Live Status Radar Beacon */}
          {showStatus && (
            <span
              title="Status: Available for Internships & Projects"
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-muted-foreground xl:inline-flex"
            >
              <span className="relative flex size-1.5">
                <span className="relative inline-flex size-1.5 rounded-full bg-availability" />
              </span>
              <span>Available</span>
            </span>
          )}
        </div>

        {showSubtitle && (
          <span className="text-xs font-normal text-meta transition-colors">
            Computer Engineer • AI &amp; Software
          </span>
        )}
      </div>
    </div>
  );
}
