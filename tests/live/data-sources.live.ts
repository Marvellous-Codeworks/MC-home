/**
 * Live data checks: real requests against every external source the site
 * reads, parsed by the production code. Not picked up by a plain `bun test`
 * (the file name does not match `*.test.ts`); run with `bun run test:live`.
 *
 * Every failure message names the source and the field that broke, so the
 * scheduled workflow can turn it into a readable issue.
 */
import { describe, test } from "bun:test";
import { fetchBlogFeedXml, parseBlogFeed, type BlogPost } from "../../src/lib/blog-feed";
import { fetchExtensionStats } from "../../src/lib/extension-stats.functions";
import { fetchGithubStats } from "../../src/lib/github-stats.functions";
import {
  BLOG_ANNOUNCEMENT_TAG,
  BLOG_RSS_URL,
  LOGDROP_REPO,
  OAUTH_PROXY_REPO,
  TGD_BLOG_TAG,
  TGD_REPO,
  TGD_STORE_URL,
  TMS_BLOG_TAG,
  TMS_REPO,
  TMS_STORE_URL,
} from "../../src/lib/links";
import { getIssueWithComments } from "../../src/lib/report-github";

// Generous per-test timeout plus one retry, to ride out network hiccups.
const OPTS = { timeout: 30_000, retry: 1 };

/** Collects field problems for one source and throws them all at once. */
class SourceCheck {
  private problems: string[] = [];
  constructor(private readonly source: string) {}

  expect(field: string, ok: boolean, expected: string, actual: unknown): this {
    if (!ok) this.problems.push(`${field}: expected ${expected}, got ${JSON.stringify(actual)}`);
    return this;
  }

  done(): void {
    if (this.problems.length > 0) {
      throw new Error(`${this.source} broke: ${this.problems.join("; ")}`);
    }
  }
}

const isDate = (v: unknown) => typeof v === "string" && Number.isFinite(Date.parse(v));
const isHttpUrl = (v: unknown) => {
  if (typeof v !== "string") return false;
  try {
    return /^https?:$/.test(new URL(v).protocol);
  } catch {
    return false;
  }
};

async function run<T>(source: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    throw new Error(`${source} broke: request failed: ${(err as Error).message}`, { cause: err });
  }
}

describe("Chrome Web Store", () => {
  const listings = [
    { name: "The Marvellous Suspender", url: TMS_STORE_URL },
    { name: "The Great-er Tab Discarder", url: TGD_STORE_URL },
  ];

  for (const { name, url } of listings) {
    test(
      name,
      async () => {
        const source = `Chrome Web Store (${name}, ${url})`;
        const s = await run(source, () => fetchExtensionStats(url));
        new SourceCheck(source)
          .expect("users", typeof s.users === "number" && s.users > 0, "> 0", s.users)
          .expect(
            "rating",
            typeof s.rating === "number" && s.rating >= 1 && s.rating <= 5,
            "within 1-5",
            s.rating,
          )
          .expect(
            "ratingCount",
            typeof s.ratingCount === "number" && s.ratingCount > 0,
            "> 0",
            s.ratingCount,
          )
          .done();
      },
      OPTS,
    );
  }
});

describe("GitHub repositories", () => {
  // releaseNotes: the page renders the latest release body as Markdown (ToolPage).
  const repos = [
    { name: "The Marvellous Suspender", repo: TMS_REPO, releaseNotes: false },
    { name: "The Great-er Tab Discarder", repo: TGD_REPO, releaseNotes: false },
    { name: "logdrop", repo: LOGDROP_REPO, releaseNotes: true },
    { name: "OAuth Proxy for Google", repo: OAUTH_PROXY_REPO, releaseNotes: true },
  ];

  for (const { name, repo, releaseNotes } of repos) {
    test(
      `${name} (${repo.owner}/${repo.repo})`,
      async () => {
        const source = `GitHub ${repo.owner}/${repo.repo}`;
        const s = await fetchGithubStats(repo.owner, repo.repo);
        // A failed request leaves every field null: report just the cause.
        if (s.error) throw new Error(`${source} broke: request failed: ${s.error}`);
        const check = new SourceCheck(source)
          .expect("stars", typeof s.stars === "number" && s.stars >= 0, ">= 0", s.stars)
          .expect("forks", typeof s.forks === "number" && s.forks >= 0, ">= 0", s.forks)
          .expect(
            "openIssues",
            typeof s.openIssues === "number" && s.openIssues >= 0,
            ">= 0",
            s.openIssues,
          )
          .expect("pushedAt", isDate(s.pushedAt), "an ISO date", s.pushedAt)
          .expect("latestRelease", !!s.latestRelease, "a release tag", s.latestRelease)
          .expect("latestReleaseAt", isDate(s.latestReleaseAt), "an ISO date", s.latestReleaseAt)
          .expect("latestReleaseUrl", isHttpUrl(s.latestReleaseUrl), "a URL", s.latestReleaseUrl);
        if (releaseNotes) {
          check.expect(
            "latestReleaseBody",
            typeof s.latestReleaseBody === "string" && s.latestReleaseBody.length > 0,
            "non-empty release notes Markdown",
            s.latestReleaseBody && `${s.latestReleaseBody.slice(0, 40)}…`,
          );
        }
        check.done();
      },
      OPTS,
    );
  }
});

describe("Report status page (GitHub issues API)", () => {
  // The status page reads an issue and its comments with GITHUB_ISSUES_TOKEN.
  // In CI the workflow token stands in for it (read-only use).
  const token = process.env.GITHUB_ISSUES_TOKEN || process.env.GITHUB_TOKEN;
  const ISSUE = 1; // a long-lived public issue in the TMS repository

  test.skipIf(!token)(
    `issue #${ISSUE} with comments (${TMS_REPO.owner}/${TMS_REPO.repo})`,
    async () => {
      process.env.GITHUB_ISSUES_TOKEN ||= token;
      const source = `GitHub issues ${TMS_REPO.owner}/${TMS_REPO.repo}#${ISSUE}`;
      const r = await run(source, () => getIssueWithComments(TMS_REPO.owner, TMS_REPO.repo, ISSUE));
      const check = new SourceCheck(source).expect("issue", r !== null, "found", r);
      if (r) {
        check
          .expect("issue.number", r.issue.number === ISSUE, String(ISSUE), r.issue.number)
          .expect("issue.title", r.issue.title.length > 0, "non-empty", r.issue.title)
          .expect(
            "issue.state",
            r.issue.state === "open" || r.issue.state === "closed",
            "open or closed",
            r.issue.state,
          )
          .expect("issue.htmlUrl", isHttpUrl(r.issue.htmlUrl), "a URL", r.issue.htmlUrl)
          .expect("comments", Array.isArray(r.comments), "an array", typeof r.comments);
        for (const c of r.comments.slice(0, 3)) {
          check
            .expect(`comments[${c.id}].bodyHtml`, c.bodyHtml.length > 0, "non-empty", c.bodyHtml)
            .expect(`comments[${c.id}].createdAt`, isDate(c.createdAt), "an ISO date", c.createdAt);
        }
      }
      check.done();
    },
    OPTS,
  );
});

describe("Blog RSS feed", () => {
  function checkPosts(source: string, posts: BlogPost[], minItems: number): void {
    const check = new SourceCheck(source).expect(
      "items",
      posts.length >= minItems,
      `at least ${minItems}`,
      posts.length,
    );
    posts.forEach((p, i) => {
      check
        .expect(`items[${i}].title`, p.title.length > 0, "non-empty", p.title)
        .expect(`items[${i}].url`, isHttpUrl(p.url), "a URL", p.url)
        .expect(`items[${i}].date`, isDate(p.date), "a parseable date", p.date);
    });
    check.done();
  }

  // One download, parsed the way each widget parses it.
  let xml: Promise<string> | undefined;
  const feed = () => (xml ??= fetchBlogFeedXml());

  const views: { name: string; tag?: string; minItems: number }[] = [
    { name: "latest posts (home)", minItems: 1 },
    {
      name: `announcements (notification bell, tag "${BLOG_ANNOUNCEMENT_TAG}")`,
      tag: BLOG_ANNOUNCEMENT_TAG,
      minItems: 1,
    },
    { name: `TMS posts (tag "${TMS_BLOG_TAG}")`, tag: TMS_BLOG_TAG, minItems: 1 },
    // No TGD-tagged posts in the feed today: only check the shape of any that appear.
    { name: `TGD posts (tag "${TGD_BLOG_TAG}")`, tag: TGD_BLOG_TAG, minItems: 0 },
  ];

  for (const { name, tag, minItems } of views) {
    test(
      name,
      async () => {
        const source = `Blog RSS ${BLOG_RSS_URL} [${name}]`;
        const text = await run(source, async () => {
          try {
            return await feed();
          } catch (err) {
            xml = undefined; // let the retry download again
            throw err;
          }
        });
        checkPosts(source, parseBlogFeed(text, { tag, max: 5 }), minItems);
      },
      OPTS,
    );
  }
});
