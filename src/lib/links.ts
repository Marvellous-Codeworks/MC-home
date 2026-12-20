/** Single source for the products' repositories, store pages and the blog. */

export const TMS_REPO = { owner: "gioxx", repo: "MarvellousSuspender" } as const;
export const TGD_REPO = { owner: "rkodey", repo: "the-great-er-discarder-er" } as const;
export const LOGDROP_REPO = { owner: "Marvellous-Codeworks", repo: "logdrop" } as const;
export const OAUTH_PROXY_REPO = { owner: "Marvellous-Codeworks", repo: "tms-oauth-proxy" } as const;

export function githubRepoUrl(repo: { owner: string; repo: string }): string {
  return `https://github.com/${repo.owner}/${repo.repo}`;
}

export const TMS_STORE_URL =
  "https://chromewebstore.google.com/detail/the-marvellous-suspender/noogafoofpebimajpfpamcfhoaifemoa";
export const TGD_STORE_URL =
  "https://chromewebstore.google.com/detail/the-great-er-tab-discarder/plpkmjcnhhnpkblimgenmdhghfgghdpp";
export const TGD_EDGE_URL =
  "https://microsoftedge.microsoft.com/addons/detail/the-greater-tab-discarder/lieejiddoadedggjdkgeellgeeibbnai";

export const BLOG_URL = "https://kb.marvellouscode.works/blog";
export const BLOG_RSS_URL = "https://kb.marvellouscode.works/blog/rss.xml";

/** RSS `<category>` values the site filters the blog feed by (case-insensitive). */
export const BLOG_ANNOUNCEMENT_TAG = "announcement";
export const TMS_BLOG_TAG = "the marvellous suspender";
export const TGD_BLOG_TAG = "the great-er tab discarder";
