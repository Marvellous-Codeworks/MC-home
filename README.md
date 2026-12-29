<img src="src/assets/marvellous-logo.png" alt="Marvellous Codeworks" height="80" />

# Marvellous Codeworks Home

Official website of [Marvellous Codeworks](https://github.com/Marvellous-Codeworks), a small team building open-source software, available at **[marvellouscode.works](https://marvellouscode.works)**.

The site is built with [TanStack Start](https://tanstack.com/start), in English and Italian, and covers:

- **Projects**: [The Great-er Tab Discarder](https://marvellouscode.works/tgd), [The Marvellous Suspender](https://marvellouscode.works/tms), [logdrop](https://marvellouscode.works/logdrop) and [OAuth Proxy for Google](https://marvellouscode.works/tms-oauth-proxy), with live stats from GitHub and the extension stores.
- **Blog**: the latest posts from the [knowledge base](https://kb.marvellouscode.works/blog).
- **TMS reports**: a [bug and feature report form](https://marvellouscode.works/tms/report) for people without a GitHub account.

Documentation for every project lives in the knowledge base, at [kb.marvellouscode.works](https://kb.marvellouscode.works).

## Repository layout

| Path                | Content                                                                               | URL                                                 |
| ------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `src/routes/`       | File-based routes, see [`src/routes/README.md`](src/routes/README.md)                 | `/`, `/tgd`, `/tms`, `/logdrop`, `/tms-oauth-proxy` |
| `src/routes/tms_.*` | TMS privacy, terms and report pages                                                   | `/tms/privacy`, `/tms/terms`, `/tms/report`         |
| `src/routes/api/`   | Report endpoints                                                                      | `/api/report/...`                                   |
| `src/components/`   | Shared UI: navigation, footer, galleries, release notes, report form                  |                                                     |
| `src/lib/`          | Server functions (stats, releases, blog posts, reports) and translations (`i18n.tsx`) |                                                     |
| `src/assets/`       | Images                                                                                |                                                     |
| `public/`           | Static files                                                                          | `/...`                                              |

Do not edit `src/routeTree.gen.ts` by hand: it is generated from `src/routes/`.

## Stack

| Layer         | Technology                                                                                    |
| ------------- | --------------------------------------------------------------------------------------------- |
| Framework     | [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router) |
| UI            | React 19, [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives), Tailwind CSS v4          |
| Data fetching | TanStack Query, server functions                                                              |
| Markdown      | react-markdown + remark-gfm (GitHub release notes)                                            |
| Runtime       | [Bun](https://bun.sh/)                                                                        |
| Build         | Vite 8, Nitro                                                                                 |
| Language      | TypeScript                                                                                    |

## Local development

Requires [Bun](https://bun.sh/).

```bash
bun install        # install dependencies
bun run dev        # dev server with live reload
bun run build      # production build
bun run preview    # preview the production build locally
bun run typecheck  # TypeScript
bun run lint       # ESLint
bun test           # offline tests
bun run format     # Prettier
```

The site needs no configuration to start. For live stats and the report flow, copy `.env.example` to `.env.local`, which is git-ignored, and fill in the values:

| Variable              | Used for                                                          |
| --------------------- | ----------------------------------------------------------------- |
| `GITHUB_TOKEN`        | GitHub stats on the project pages (read-only, optional)           |
| `GITHUB_ISSUES_TOKEN` | Opening issues from the report form (fine-grained, Issues: write) |
| `RESEND_API_KEY`      | Report confirmation emails                                        |
| `REPORT_TOKEN_SECRET` | Signing the confirmation link                                     |
| `SITE_URL`            | Absolute links in emails                                          |

The [CI](.github/workflows/ci.yml) workflow runs the type check, the linter, the tests and the build on every pull request and on every push to `main`.

## Live data checks

The project pages show data from outside sources: Chrome Web Store users and ratings, GitHub stars and releases, and the blog RSS feed. The live checks in [`tests/live/`](tests/live/data-sources.live.ts) make real requests to each source and parse the responses with the site's own code. If the Web Store markup or an API changes, the checks fail and name the source and the field that broke.

A plain `bun test` skips them, so the regular tests stay offline. To run them:

```bash
bun run test:live
GITHUB_TOKEN=$(gh auth token) bun run test:live   # if GitHub rate-limits you
```

The [Live data checks](.github/workflows/live-data.yml) workflow runs them every day at 06:17 UTC, on demand, and on pull requests that touch the data fetchers or the checks. When a scheduled run fails, it opens an issue labeled `live-data`, or comments on the one already open.

## Report flow

The [report form](https://marvellouscode.works/tms/report) sends a confirmation email with a signed link. Once it is confirmed from that link, the report becomes an issue on [gioxx/MarvellousSuspender](https://github.com/gioxx/MarvellousSuspender) labeled `via-site-report`, and the reporter can follow it from a status page on the site.

## Deployment

The site runs on [Vercel](https://vercel.com/): every push to `main` goes to production, and every pull request gets a preview deployment. The build uses Nitro's `vercel` preset, see [`vite.config.ts`](vite.config.ts).

## Feedback

Found a mistake or have a suggestion? [Open an issue](https://github.com/Marvellous-Codeworks/MC-home/issues/new). For problems with the projects themselves, use their own repositories or the [report form](https://marvellouscode.works/tms/report).

## License

- **Code** (site source): [MIT](LICENSE).
- **Names and logos** (Marvellous Codeworks, TMS, TGD, logdrop, OAuth Proxy for Google, `src/assets/marvellous-logo*`, the `suspendy-guy` artwork): not covered by the license, all rights reserved. Third-party icons and images keep their own licenses.
- **The projects themselves** are not covered by this repository's license, see their own repositories.
