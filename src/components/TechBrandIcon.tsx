import {
  siC,
  siCplusplus,
  siDocker,
  siFastapi,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siLinux,
  siMongodb,
  siMysql,
  siN8n,
  siNextdotjs,
  siNumpy,
  siOpencv,
  siPandas,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siScikitlearn,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
  type SimpleIcon,
} from "simple-icons";
import { Bot, Brain, Code2, Database, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandEntry {
  icon: SimpleIcon;
  /** Override color when official brand hex is too dark on #0A0A0A */
  color?: string;
  /** Adapt dark monochrome marks (e.g. GitHub, Vercel, Next.js) to theme text color */
  themeAdaptive?: boolean;
}

const BRAND_MAP: Record<string, BrandEntry> = {
  Python: { icon: siPython },
  TypeScript: { icon: siTypescript },
  JavaScript: { icon: siJavascript },
  "C++": { icon: siCplusplus },
  C: { icon: siC },
  Pandas: { icon: siPandas, themeAdaptive: true },
  NumPy: { icon: siNumpy, color: "#4DABCF" },
  "Scikit-Learn": { icon: siScikitlearn },
  "Computer Vision": { icon: siOpencv },
  "React.js": { icon: siReact },
  React: { icon: siReact },
  "Next.js": { icon: siNextdotjs, themeAdaptive: true },
  Vite: { icon: siVite },
  "Tailwind CSS": { icon: siTailwindcss },
  "HTML5 / CSS3": { icon: siHtml5 },
  PostgreSQL: { icon: siPostgresql },
  Supabase: { icon: siSupabase },
  MySQL: { icon: siMysql },
  MongoDB: { icon: siMongodb },
  FastAPI: { icon: siFastapi },
  Docker: { icon: siDocker },
  Git: { icon: siGit },
  GitHub: { icon: siGithub, themeAdaptive: true },
  Linux: { icon: siLinux },
  "Linux / POSIX": { icon: siLinux },
  Vercel: { icon: siVercel, themeAdaptive: true },
  Postman: { icon: siPostman },
  "n8n Automation": { icon: siN8n },
  "n8n / Automation": { icon: siN8n },
};

const FALLBACK_ICONS: Record<string, LucideIcon> = {
  "Machine Learning": Brain,
  "Generative AI": Bot,
  SQL: Database,
  "VS Code": Code2,
};

export function TechBrandIcon({
  name,
  fallbackIcon,
  className,
}: {
  name: string;
  fallbackIcon?: LucideIcon;
  className?: string;
}) {
  // Custom authentic VS Code vector mark (simple-icons removed VS Code)
  if (name === "VS Code") {
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cn("shrink-0", className)}
      >
        <path
          fill="#007ACC"
          d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z"
        />
      </svg>
    );
  }

  const brand = BRAND_MAP[name];
  if (brand) {
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cn(
          "shrink-0",
          brand.themeAdaptive ? "fill-foreground" : "",
          className,
        )}
        style={brand.themeAdaptive ? undefined : { fill: brand.color ?? `#${brand.icon.hex}` }}
      >
        <path d={brand.icon.path} />
      </svg>
    );
  }

  const Fallback = FALLBACK_ICONS[name] ?? fallbackIcon ?? Code2;
  return <Fallback className={cn("shrink-0 text-muted-foreground", className)} aria-hidden="true" />;
}
