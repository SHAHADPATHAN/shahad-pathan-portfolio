import { useEffect, useState } from "react";
import { Github } from "lucide-react";
import { profile } from "@/data/profile";
import { getGitHubActivity, type LiveGitHubActivityData } from "@/lib/githubActivity";
import { trackEvent } from "@/lib/analytics";
import { days as fallbackDays, summary as fallbackSummary, caption as fallbackCaption } from "./activity";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

interface ActivityDayCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
}

const staticCells: ActivityDayCell[] = fallbackDays.map((d) => ({
  date: d.date,
  count: d.count,
  level:
    d.count <= 0
      ? 0
      : ((Math.min(4, Math.max(1, Math.ceil(Math.min(1, d.count / 7) * 4)))) as 1 | 2 | 3 | 4),
  label: d.label,
}));

function formatLiveData(live: LiveGitHubActivityData): {
  cells: ActivityDayCell[];
  summary: string;
  caption: string;
} {
  const cells: ActivityDayCell[] = live.days.map((d) => {
    const time = Date.parse(d.date + "T00:00:00Z");
    const unit = d.count === 1 ? "contribution" : "contributions";
    return {
      date: d.date,
      count: d.count,
      level: d.level,
      label: `${dateFormat.format(time)} · ${d.count} ${unit}`,
    };
  });

  const startMs = Date.parse(live.startDate + "T00:00:00Z");
  const endMs = Date.parse(live.endDate + "T00:00:00Z");
  const unit = live.total === 1 ? "contribution" : "contributions";
  return {
    cells,
    summary: `${live.total} ${unit} in the last year`,
    caption: `Live from GitHub · ${monthFormat.format(startMs)} – ${monthFormat.format(endMs)}`,
  };
}

const intensityByLevel: Record<0 | 1 | 2 | 3 | 4, number> = {
  0: 0,
  1: 38,
  2: 58,
  3: 78,
  4: 100,
};

export function GitHubActivity() {
  const [day, setDay] = useState("");
  const [cells, setCells] = useState<ActivityDayCell[]>(staticCells);
  const [summaryText, setSummaryText] = useState(fallbackSummary);
  const [captionText, setCaptionText] = useState(fallbackCaption);

  useEffect(() => {
    let cancelled = false;
    getGitHubActivity()
      .then((live) => {
        if (cancelled || !live) return;
        const formatted = formatLiveData(live);
        setCells(formatted.cells);
        setSummaryText(formatted.summary);
        setCaptionText(formatted.caption);
      })
      .catch(() => {
        // Silently keep the deterministic fallback snapshot.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="sp-activity" aria-label="GitHub activity">
      <div className="sp-github-card">
        <div>
          <h2>
            <Github aria-hidden="true" />
            <span>
              GitHub <span style={{ color: "var(--sp-orange)" }}>activity</span>
            </span>
          </h2>
          <p>{summaryText}</p>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("github_click", { location: "github_activity" })}
          >
            Visit GitHub profile
          </a>
        </div>
        <div className="sp-chart">
          <div className="sp-heat" role="group" aria-label={captionText}>
            {cells.map(({ date, count, level, label }) =>
              count > 0 ? (
                <button
                  key={date}
                  type="button"
                  aria-label={label}
                  title={label}
                  style={{
                    backgroundColor: `color-mix(in srgb, var(--sp-orange) ${intensityByLevel[level]}%, var(--sp-edge))`,
                  }}
                  onMouseEnter={() => setDay(label)}
                  onFocus={() => setDay(label)}
                  onClick={() => setDay(label)}
                  onMouseLeave={() => setDay("")}
                  onBlur={() => setDay("")}
                />
              ) : (
                <span key={date} aria-hidden="true" />
              ),
            )}
          </div>
          <small aria-live="polite">{day || captionText}</small>
        </div>
      </div>
    </section>
  );
}
