import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getBlogPosts, type BlogPost } from "@/lib/blog-posts.functions";
import { useI18n } from "@/lib/i18n";

const STALE_MS = 1000 * 60 * 30;
const POSTS_SHOWN = 3;

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

/** The three most recent posts, side by side. */
export function BlogGrid() {
  const { t } = useI18n();
  const fetchPosts = useServerFn(getBlogPosts);

  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: () => fetchPosts(),
    staleTime: STALE_MS,
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground py-8">{t("blog.loading")}</p>;
  }

  if (posts.length === 0) {
    return <p className="text-sm text-muted-foreground py-8">{t("blog.empty")}</p>;
  }

  const time = (p: BlogPost) => new Date(p.date).getTime() || 0;
  const recent = [...posts].sort((a, b) => time(b) - time(a)).slice(0, POSTS_SHOWN);

  return (
    <div className="grid md:grid-cols-3 gap-10 md:gap-8">
      {recent.map((post) => (
        <a
          key={post.id}
          href={post.url}
          target="_blank"
          rel="noreferrer"
          className="group flex flex-col gap-3 border-t border-border pt-6"
        >
          {post.date && (
            <span className="text-xs text-muted-foreground">{formatDate(post.date)}</span>
          )}
          <h3 className="text-base font-semibold tracking-[-0.01em] leading-snug text-foreground line-clamp-3 group-hover:underline underline-offset-4">
            {post.title}
          </h3>
          {post.excerpt && (
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">
              {post.excerpt}
            </p>
          )}
          <span className="mt-auto pt-2 text-sm font-medium text-brand">{t("blog.cta.read")}</span>
        </a>
      ))}
    </div>
  );
}
