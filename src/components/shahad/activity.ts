// Snapshot of selected repositories, deliberately limited to the 52 weeks shown in the demo.
// One [local ISO date, repository, commit count] entry per repository and active day.
// To refresh, update the Sunday and rows together. All labels and totals are derived.
const firstSunday = "2025-10-05";
const entries: ReadonlyArray<readonly [string, string, number]> = [
  ["2026-07-09", "wriper-ai-background-remover", 1],
  ["2026-07-10", "wriper-ai-background-remover", 2],
  ["2026-07-11", "wriper-ai-background-remover", 5],
  ["2026-07-12", "wriper-ai-background-remover", 3],
  ["2026-07-14", "wriper-ai-background-remover", 2],
  ["2026-07-17", "wriper-ai-background-remover", 2],
  ["2026-07-23", "wriper-ai-background-remover", 1],
  ["2026-08-09", "VidsnapAi", 1],
  ["2026-08-12", "PDS-PRACTICAL", 2],
  ["2026-08-15", "shahad-pathan-portfolio", 11],
  ["2026-08-16", "shahad-pathan-portfolio", 6],
  ["2026-09-12", "shahad-pathan-portfolio", 11],
  ["2026-09-13", "shahad-pathan-portfolio", 1],
  ["2026-09-28", "PDS-PRACTICAL", 2],
];
const start = Date.parse(firstSunday + "T00:00:00Z");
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
const timeAt = (day: number) => start + day * 86400000;
export const caption =
  "Selected repositories · " +
  monthFormat.format(start) +
  " – " +
  monthFormat.format(timeAt(363));
const repos = new Set<string>();
export const days = Array.from({ length: 52 * 7 }, (_, i) => {
  const time = timeAt(i),
    date = new Date(time).toISOString().slice(0, 10);
  const records = entries.filter(([key]) => key === date);
  const count = records.reduce((sum, [, repo, n]) => {
    repos.add(repo);
    return sum + n;
  }, 0);
  const label =
    dateFormat.format(time) +
    " · " +
    count +
    (count === 1 ? " commit" : " commits") +
    " · " +
    records.map(([, name]) => name).join(", ");
  return { date, count, label };
});
export const summary =
  days.reduce((sum, d) => sum + d.count, 0) +
  " commits across " +
  repos.size +
  " repositories";
