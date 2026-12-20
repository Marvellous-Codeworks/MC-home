/** Single source for the products' repositories, store pages and the blog. */

export const TMS_REPO = { owner: "gioxx", repo: "MarvellousSuspender" } as const;
export const TGD_REPO = { owner: "rkodey", repo: "the-great-er-discarder-er" } as const;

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
