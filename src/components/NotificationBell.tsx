import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NAV_ICON_BUTTON } from "@/lib/design/layout";
import { LINK_BRAND } from "@/lib/design/cta";
import { getBlogNotifications, type BlogNotification } from "@/lib/blog-notifications.functions";
import { useI18n } from "@/lib/i18n";
import { createLocalStorageStore } from "@/lib/local-storage-store";

const STORAGE_KEY = "mc.notif.read";
const STALE_MS = 1000 * 60 * 30; // 30 minutes

const EMPTY_IDS: ReadonlySet<string> = new Set();

// Read/unread state lives in localStorage; the store keeps it in sync across
// components and tabs, and renders "nothing read" on the server.
const readIdsStore = createLocalStorageStore<ReadonlySet<string>>(
  STORAGE_KEY,
  (raw) => {
    try {
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      /* noop */
    }
    return EMPTY_IDS;
  },
  (ids) => JSON.stringify([...ids]),
  EMPTY_IDS,
);

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export function NotificationBell() {
  const { t } = useI18n();
  const fetchNotifs = useServerFn(getBlogNotifications);
  const readIds = readIdsStore.useValue();
  const [open, setOpen] = useState(false);

  const {
    data: posts = [],
    isLoading,
    isError,
  } = useQuery<BlogNotification[]>({
    queryKey: ["blog-notifications"],
    queryFn: () => fetchNotifs(),
    staleTime: STALE_MS,
  });

  const unreadCount = posts.filter((p) => !readIds.has(p.id)).length;

  const markRead = useCallback((id: string) => {
    const next = new Set(readIdsStore.get());
    next.add(id);
    readIdsStore.set(next);
  }, []);

  const markAllRead = useCallback(() => {
    readIdsStore.set(new Set(posts.map((p) => p.id)));
  }, [posts]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          aria-label={unreadCount > 0 ? `${t("notif.label")} (${unreadCount})` : t("notif.label")}
          className={`${NAV_ICON_BUTTON} relative`}
        >
          <Bell aria-hidden />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold leading-none tabular-nums text-background ring-2 ring-paper"
            >
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className="paper-panel w-[min(26rem,calc(100vw-1.5rem))] p-0 overflow-hidden bg-paper"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-border">
          <span className="text-sm font-semibold tracking-[-0.01em] text-foreground">
            {t("notif.label")}
          </span>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="-mx-1 rounded-sm px-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {t("notif.mark_all")}
            </button>
          )}
        </div>

        <div className="divide-y divide-border max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <p role="status" className="px-4 py-8 text-sm text-muted-foreground text-center">
              {t("notif.loading")}
            </p>
          ) : isError ? (
            <p role="alert" className="px-4 py-8 text-sm text-muted-foreground text-center">
              {t("notif.error")}
            </p>
          ) : posts.length === 0 ? (
            <p className="px-4 py-8 text-sm text-muted-foreground text-center">
              {t("notif.empty")}
            </p>
          ) : (
            posts.map((post) => {
              const isUnread = !readIds.has(post.id);
              const follow = () => {
                markRead(post.id);
                setOpen(false);
              };
              return (
                <div
                  key={post.id}
                  data-unread={isUnread || undefined}
                  className={`flex items-start gap-3 px-4 py-3.5 ${isUnread ? "bg-muted/40" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-[7px] size-1.5 shrink-0 rounded-full ${isUnread ? "bg-brand" : ""}`}
                  />
                  <div className="min-w-0">
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={follow}
                      className={`rounded-sm text-sm leading-snug line-clamp-2 text-foreground hover:text-brand transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand ${isUnread ? "font-semibold" : "font-medium"}`}
                    >
                      {post.title}
                    </a>
                    {post.date && (
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {formatDate(post.date)}
                      </p>
                    )}
                    {post.excerpt && (
                      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={follow}
                      className={`inline-block mt-2 rounded-sm ${LINK_BRAND} outline-none focus-visible:ring-2 focus-visible:ring-brand`}
                    >
                      {t("notif.read_more")}
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
