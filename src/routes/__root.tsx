import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { ThemeProvider } from "../lib/theme";
import { I18nProvider } from "../lib/i18n";
import { bootScript } from "../lib/boot-script";
import { ErrorPage, NotFoundPage } from "../components/page/StatusPages";
import { defaultSocialMeta } from "../lib/seo";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Marvellous Codeworks" },
      {
        name: "description",
        content:
          "Marvellous Codeworks — open-source software for the professional web, from Chromium extensions to self-hostable utilities.",
      },
      { name: "author", content: "Marvellous Codeworks" },
      { property: "og:title", content: "Marvellous Codeworks" },
      {
        property: "og:description",
        content:
          "Open-source software for the professional web, from Chromium extensions to self-hostable utilities.",
      },
      { property: "og:type", content: "website" },
      ...defaultSocialMeta,
    ],
    links: [
      {
        rel: "icon",
        type: "image/png",
        href: "/favicon-opt.png",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

function RootShell({ children }: { children: ReactNode }) {
  // The bundle is running (any route, error pages too): cancel the head script's
  // failsafe (see lib/boot-script).
  useEffect(() => {
    document.documentElement.classList.add("sketch-ready");
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {children}
        <Scripts />
        <SpeedInsights />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
