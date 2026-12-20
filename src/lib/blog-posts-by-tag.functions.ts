import { createServerFn } from "@tanstack/react-start";
import { fetchBlogFeedXml, parseBlogFeed, type BlogPost } from "./blog-feed";

export type { BlogPost } from "./blog-feed";

const MAX_POSTS = 3;

export const getBlogPostsByTag = createServerFn({ method: "GET" })
  .inputValidator((data: { tag: string }) => data)
  .handler(async ({ data }): Promise<BlogPost[]> => {
    try {
      return parseBlogFeed(await fetchBlogFeedXml(), { tag: data.tag, max: MAX_POSTS });
    } catch (err) {
      console.error("Blog posts by tag fetch failed:", err);
      return [];
    }
  });
