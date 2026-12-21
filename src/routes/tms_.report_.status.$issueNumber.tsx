import { useState } from "react";
import { createFileRoute, useParams, useSearch } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { useI18n } from "@/lib/i18n";
import { postReportComment } from "@/lib/report-comment.functions";
import { TMS_REPO } from "@/lib/links";
import type { IssueComment, IssueSummary } from "@/lib/report-github";
import { BackLink } from "@/components/design/BackLink";
import { SectionHeading } from "@/components/design/SectionHeading";
import { SketchButton } from "@/components/sketch/SketchButton";
import { LINK_BRAND } from "@/lib/design/cta";
import { ALERT_ERROR, NOTICE_CARD, TEXTAREA } from "@/lib/design/form";
import { SITE_CONTAINER, SPLIT_SECTION, TAG, TAG_NEUTRAL } from "@/lib/design/layout";
import { socialMeta } from "@/lib/seo";
const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;

export const Route = createFileRoute("/tms_/report_/status/$issueNumber")({
  validateSearch: (search: Record<string, unknown>) => ({
    rt: typeof search.rt === "string" ? search.rt : undefined,
  }),
  // The URL never includes ?rt=: the reply token must not end up in a canonical or a preview.
  head: ({ params }) => {
    const social = socialMeta({
      path: `/tms/report/status/${encodeURIComponent(params.issueNumber)}`,
      image: "tms",
    });
    return { meta: social.meta, links: social.links };
  },
  component: TmsReportStatusPage,
});

function isWithinWindow(issue: IssueSummary): boolean {
  if (issue.state === "open") return true;
  if (!issue.closedAt) return false;
  return Date.now() - new Date(issue.closedAt).getTime() < FIFTEEN_DAYS_MS;
}

function TmsReportStatusPage() {
  const { t } = useI18n();
  const { issueNumber } = useParams({
    from: "/tms_/report_/status/$issueNumber",
  });
  const { rt } = useSearch({ from: "/tms_/report_/status/$issueNumber" });
  const queryClient = useQueryClient();
  const postComment = useServerFn(postReportComment);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState(false);

  const query = useQuery({
    queryKey: ["report-status", issueNumber, rt],
    queryFn: async () => {
      const url = rt
        ? `/api/report/status/${issueNumber}?rt=${encodeURIComponent(rt)}`
        : `/api/report/status/${issueNumber}`;
      const res = await fetch(url);
      if (!res.ok) {
        const error = new Error(`Status fetch failed: ${res.status}`) as Error & {
          status: number;
        };
        error.status = res.status;
        throw error;
      }
      return (await res.json()) as {
        issue: IssueSummary;
        comments: IssueComment[];
      };
    },
    staleTime: 1000 * 30,
    retry: (failureCount, error) => {
      const status = (error as Error & { status?: number }).status;
      // A 4xx (not found / bad request) won't change on retry — fail fast
      // instead of leaving the user staring at a loading state.
      if (status !== undefined && status >= 400 && status < 500) return false;
      return failureCount < 2;
    },
  });

  async function submitComment() {
    setPosting(true);
    setError(false);
    try {
      await postComment({
        data: {
          owner: TMS_REPO.owner,
          repo: TMS_REPO.repo,
          issueNumber: Number(issueNumber),
          body: draft,
          reporterToken: rt ?? "",
        },
      });
      setDraft("");
      await queryClient.invalidateQueries({
        queryKey: ["report-status", issueNumber],
      });
    } catch {
      setError(true);
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />
      <main className={`${SITE_CONTAINER} pt-8 md:pt-10 pb-16 md:pb-20`}>
        <BackLink href="/tms">{t("product.back.tms")}</BackLink>

        <div className="mt-8">
          {query.isLoading && (
            <p role="status" className="text-sm text-muted-foreground">
              <span aria-hidden="true">…</span>
              <span className="sr-only">{t("notif.loading")}</span>
            </p>
          )}
          {query.isError && !query.data && (
            <p role="alert" className={`${ALERT_ERROR} max-w-2xl`}>
              {t("report.status.error")}
            </p>
          )}
          {query.data && (
            /* Issue title and link beside the thread from lg up, so the page uses its width */
            <div className={`${SPLIT_SECTION} lg:items-start`}>
              <div className="lg:sticky lg:top-24">
                {query.data.issue.state === "open" ? (
                  <span className={TAG}>
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
                    {t("report.status.badge.open")}
                  </span>
                ) : (
                  <span className={TAG_NEUTRAL}>{t("report.status.badge.closed")}</span>
                )}
                <h1 className="mt-4 text-3xl md:text-4xl font-semibold tracking-[-0.025em] text-balance leading-tight">
                  {query.data.issue.title}
                </h1>
                <div className="mt-6">
                  <SketchButton href={query.data.issue.htmlUrl} external>
                    {t("report.status.viewOnGithub")}
                  </SketchButton>
                </div>
              </div>

              <div className="max-w-[70ch] space-y-10">
                <section className="space-y-4 border-t border-border pt-10 lg:border-t-0 lg:pt-0">
                  <SectionHeading title={t("report.status.comments.heading")} />
                  {query.data.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-border bg-card p-4 md:p-5 text-sm leading-relaxed"
                    >
                      {/* GitHub-rendered markdown: links in brand, inline code in mono */}
                      <div
                        // design-allow-mono: only code elements of the comment body
                        className="[&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-sm [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-brand/40 [&_a:hover]:decoration-brand [&_code]:font-mono [&_code]:text-[0.9em] [&_pre]:overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: c.bodyHtml }}
                      />
                    </div>
                  ))}
                </section>

                {isWithinWindow(query.data.issue) ? (
                  <div className="space-y-4">
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={t("report.status.comment.placeholder")}
                      aria-label={t("report.status.comment.placeholder")}
                      rows={4}
                      className={TEXTAREA}
                    />
                    {error && (
                      <p role="alert" className={ALERT_ERROR}>
                        {t("report.status.comment.error")}
                      </p>
                    )}
                    <SketchButton
                      variant="primary"
                      onClick={submitComment}
                      disabled={posting || draft.trim().length === 0}
                    >
                      {posting
                        ? t("report.status.comment.submitting")
                        : t("report.status.comment.submit")}
                    </SketchButton>
                  </div>
                ) : (
                  <div className={`${NOTICE_CARD} space-y-2`}>
                    <p className="text-base font-semibold tracking-[-0.01em]">
                      {t("report.status.readonly.title")}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {t("report.status.readonly.body")}
                    </p>
                    <a href="/tms/report" className={`inline-block pt-2 ${LINK_BRAND}`}>
                      {t("report.status.readonly.cta")}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
