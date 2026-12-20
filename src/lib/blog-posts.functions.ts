import { createServerFn } from "@tanstack/react-start";
import { fetchBlogFeedXml, parseBlogFeed, type BlogPost } from "./blog-feed";

export type { BlogPost } from "./blog-feed";

const MAX_POSTS = 5;

export const getBlogPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<BlogPost[]> => {
    try {
      return parseBlogFeed(await fetchBlogFeedXml(), { max: MAX_POSTS });
    } catch (err) {
      console.error("Blog posts fetch failed:", err);
      return [];
    }
  },
);
