import { createServerFn } from "@tanstack/react-start";
import { fetchBlogFeedXml, parseBlogFeed, type BlogPost } from "./blog-feed";
import { BLOG_ANNOUNCEMENT_TAG } from "./links";

export type BlogNotification = BlogPost;

const MAX_POSTS = 5;

export const getBlogNotifications = createServerFn({ method: "GET" }).handler(
  async (): Promise<BlogNotification[]> => {
    try {
      return parseBlogFeed(await fetchBlogFeedXml(), {
        tag: BLOG_ANNOUNCEMENT_TAG,
        max: MAX_POSTS,
      });
    } catch (err) {
      console.error("Blog notifications fetch failed:", err);
      return [];
    }
  },
);
