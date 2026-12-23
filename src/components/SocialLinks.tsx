import { socialLinks, resolveHref } from "@/data/social";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function trackSocialClick(id: string) {
  if (id === "github") {
    trackEvent("github_click", { location: "footer" });
  } else if (id === "linkedin") {
    trackEvent("linkedin_click", { location: "footer" });
  } else if (id === "email") {
    trackEvent("email_click", { location: "footer" });
  } else {
    trackEvent("social_click", { platform: id, location: "footer" });
  }
}

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {socialLinks.map((link) => {
        const href = resolveHref(link);
        const Icon = link.icon;
        const isExternalWeb = link.href.startsWith("http://") || link.href.startsWith("https://");
        return (
          <li key={link.id}>
            {href ? (
              <a
                href={href}
                target={isExternalWeb ? "_blank" : undefined}
                rel={isExternalWeb ? "noreferrer noopener" : undefined}
                onClick={() => trackSocialClick(link.id)}
                aria-label={link.label}
                title={link.label}
                className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-border-strong hover:bg-surface-2 hover:text-primary"
              >
                <Icon className="size-[18px]" aria-hidden="true" />
              </a>
            ) : (
              <span
                title={`${link.label} link not added yet`}
                aria-label={`${link.label} link not added yet`}
                className="flex size-10 cursor-not-allowed items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground/50"
              >
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
