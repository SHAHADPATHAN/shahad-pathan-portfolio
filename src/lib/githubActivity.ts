import { createServerFn } from "@tanstack/react-start";
import { profile } from "@/data/profile";

export interface LiveContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LiveGitHubActivityData {
  source: "graphql" | "public";
  total: number;
  startDate: string;
  endDate: string;
  days: LiveContributionDay[];
}

const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedResult: { data: LiveGitHubActivityData; expiresAt: number } | null = null;

function getGitHubUsername(): string {
  try {
    const url = new URL(profile.github);
    const segment = url.pathname.split("/").filter(Boolean)[0];
    return segment || "SHAHADPATHAN";
  } catch {
    return "SHAHADPATHAN";
  }
}

function levelFromCount(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (maxCount <= 1) return 2;
  const ratio = count / maxCount;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function toLevel(value: unknown, count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (typeof value === "number" && value >= 0 && value <= 4) {
    return Math.round(value) as 0 | 1 | 2 | 3 | 4;
  }
  return levelFromCount(count, maxCount);
}

function alignToSundayWeeks(rawDays: LiveContributionDay[]): LiveContributionDay[] {
  const first = rawDays[0];
  if (!first) return rawDays;
  const startUtc = new Date(first.date + "T00:00:00Z");
  const leadingEmptyCount = startUtc.getUTCDay(); // 0 = Sun ... 6 = Sat
  if (leadingEmptyCount === 0) return rawDays;

  const leading: LiveContributionDay[] = Array.from({ length: leadingEmptyCount }, (_, idx) => {
    const d = new Date(startUtc.getTime() - (leadingEmptyCount - idx) * 86400000);
    return {
      date: d.toISOString().slice(0, 10),
      count: 0,
      level: 0,
    };
  });
  return [...leading, ...rawDays];
}

async function fetchViaGraphQL(
  username: string,
  token: string,
): Promise<LiveGitHubActivityData | null> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "shahad-pathan-portfolio",
    },
    body: JSON.stringify({ query, variables: { login: username } }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) return null;

  const json = (await response.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions?: number;
            weeks?: Array<{
              contributionDays?: Array<{
                date: string;
                contributionCount: number;
                contributionLevel?: string;
              }>;
            }>;
          };
        };
      };
    };
  };

  const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
  const weeks = calendar?.weeks;
  if (!calendar || !Array.isArray(weeks) || weeks.length === 0) return null;

  const levelMap: Record<string, 0 | 1 | 2 | 3 | 4> = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const rawDays: LiveContributionDay[] = [];
  for (const week of weeks) {
    for (const day of week.contributionDays ?? []) {
      const mappedLevel = day.contributionLevel ? levelMap[day.contributionLevel] : undefined;
      rawDays.push({
        date: day.date,
        count: day.contributionCount,
        level: mappedLevel ?? (day.contributionCount > 0 ? 1 : 0),
      });
    }
  }

  if (rawDays.length === 0) return null;
  const firstDay = rawDays[0];
  const lastDay = rawDays[rawDays.length - 1];
  if (!firstDay || !lastDay) return null;

  return {
    source: "graphql",
    total:
      typeof calendar.totalContributions === "number"
        ? calendar.totalContributions
        : rawDays.reduce((sum, d) => sum + d.count, 0),
    startDate: firstDay.date,
    endDate: lastDay.date,
    days: alignToSundayWeeks(rawDays),
  };
}

async function fetchViaPublicApi(username: string): Promise<LiveGitHubActivityData | null> {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) return null;

  const json = (await response.json()) as {
    total?: Record<string, number>;
    contributions?: Array<{ date: string; count: number; level?: number }>;
  };

  const list = json.contributions;
  if (!Array.isArray(list) || list.length === 0) return null;

  const maxCount = list.reduce((m, item) => Math.max(m, item.count), 0);
  const rawDays: LiveContributionDay[] = list.map((item) => ({
    date: item.date,
    count: item.count,
    level: toLevel(item.level, item.count, maxCount),
  }));

  const firstDay = rawDays[0];
  const lastDay = rawDays[rawDays.length - 1];
  if (!firstDay || !lastDay) return null;

  const totalFromApi = json.total?.["lastYear"];
  const total =
    typeof totalFromApi === "number"
      ? totalFromApi
      : rawDays.reduce((sum, d) => sum + d.count, 0);

  return {
    source: "public",
    total,
    startDate: firstDay.date,
    endDate: lastDay.date,
    days: alignToSundayWeeks(rawDays),
  };
}

export const getGitHubActivity = createServerFn({ method: "GET" }).handler(
  async (): Promise<LiveGitHubActivityData | null> => {
    if (cachedResult && Date.now() < cachedResult.expiresAt) {
      return cachedResult.data;
    }

    const username = getGitHubUsername();
    const token = process.env["GITHUB_TOKEN"]?.trim();

    let data: LiveGitHubActivityData | null = null;
    try {
      if (token) {
        data = await fetchViaGraphQL(username, token);
      }
      if (!data) {
        data = await fetchViaPublicApi(username);
      }
    } catch {
      return null;
    }

    if (data) {
      cachedResult = { data, expiresAt: Date.now() + CACHE_TTL_MS };
    }
    return data;
  },
);
