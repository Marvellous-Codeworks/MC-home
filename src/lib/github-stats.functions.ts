import { createServerFn } from "@tanstack/react-start";

export interface GithubStats {
  stars: number | null;
  forks: number | null;
  openIssues: number | null;
  latestRelease: string | null;
  latestReleaseAt: string | null;
  latestReleaseBody: string | null; // release notes, GitHub-flavored Markdown
  latestReleaseUrl: string | null;
  pushedAt: string | null;
  repoUrl: string;
  error?: string;
}

const HEADERS: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "User-Agent": "marvellous-codeworks-site",
  "X-GitHub-Api-Version": "2022-11-28",
};

if (process.env.GITHUB_TOKEN) {
  HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

// Cheap process-local cache: GitHub's unauthenticated rate limit (60 req/hr) is shared
// across every visitor, since these calls run server-side from Vercel's IP. This won't
// survive a cold start, but on a warm lambda it cuts repeat calls dramatically.
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { data: GithubStats; expires: number }>();

/**
 * Fetch repo metadata and the latest release from the GitHub API, uncached.
 * Never throws: failures come back as an `error` with every field null.
 * Also used by the live data checks in `tests/live/`.
 */
export async function fetchGithubStats(owner: string, repo: string): Promise<GithubStats> {
  const repoUrl = `https://github.com/${owner}/${repo}`;
  const empty: GithubStats = {
    stars: null,
    forks: null,
    openIssues: null,
    latestRelease: null,
    latestReleaseAt: null,
    latestReleaseBody: null,
    latestReleaseUrl: null,
    pushedAt: null,
    repoUrl,
  };
  try {
    const [repoRes, relRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: HEADERS,
      }),
      fetch(`https://api.github.com/repos/${owner}/${repo}/releases/latest`, {
        headers: HEADERS,
      }),
    ]);

    if (!repoRes.ok) {
      console.error(`GitHub repo fetch ${repoRes.status} for ${repoUrl}`);
      return { ...empty, error: `GitHub API error ${repoRes.status}` };
    }
    const repoData = (await repoRes.json()) as {
      stargazers_count?: number;
      forks_count?: number;
      open_issues_count?: number;
      pushed_at?: string;
    };

    let latestRelease: string | null = null;
    let latestReleaseAt: string | null = null;
    let latestReleaseBody: string | null = null;
    let latestReleaseUrl: string | null = null;
    if (relRes.ok) {
      const rel = (await relRes.json()) as {
        tag_name?: string;
        name?: string;
        published_at?: string;
        body?: string;
        html_url?: string;
      };
      latestRelease = rel.tag_name ?? rel.name ?? null;
      latestReleaseAt = rel.published_at ?? null;
      latestReleaseBody = rel.body?.trim() || null;
      latestReleaseUrl = rel.html_url ?? null;
    }

    return {
      stars: repoData.stargazers_count ?? null,
      forks: repoData.forks_count ?? null,
      openIssues: repoData.open_issues_count ?? null,
      latestRelease,
      latestReleaseAt,
      latestReleaseBody,
      latestReleaseUrl,
      pushedAt: repoData.pushed_at ?? null,
      repoUrl,
    };
  } catch (err) {
    console.error("GitHub fetch failed:", err);
    return { ...empty, error: "Could not reach GitHub" };
  }
}

export const getGithubStats = createServerFn({ method: "GET" })
  .inputValidator((data: { owner: string; repo: string }) => {
    const ok = /^[a-zA-Z0-9._-]+$/;
    if (!ok.test(data.owner) || !ok.test(data.repo)) {
      throw new Error("Invalid repo coordinates");
    }
    return data;
  })
  .handler(async ({ data }): Promise<GithubStats> => {
    const cacheKey = `${data.owner}/${data.repo}`;
    const cached = cache.get(cacheKey);
    if (cached && cached.expires > Date.now()) return cached.data;

    const result = await fetchGithubStats(data.owner, data.repo);
    // Only successful lookups are cached, as before.
    if (!result.error) cache.set(cacheKey, { data: result, expires: Date.now() + CACHE_TTL_MS });
    return result;
  });
