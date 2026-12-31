import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { AuthSessionProvider } from "@lovable.dev/lovable-auth-js";
import { lovable } from "@/integrations/lovable-client";
import { loadSession } from "@/integrations/auth/session";

import { Header, Footer, SkipLink } from "@/components/portfolio";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { useLang, useReveal } from "@/components/portfolio-hooks";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function RootError(props: ErrorComponentProps) {
  const { error } = props;
  console.error(error);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return <div className="site"><PublicError {...props} /></div>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  headers: () => ({ "Cache-Control": "private, no-store" }),
  beforeLoad: async () => ({ session: await loadSession() }),
  validateSearch: (s: Record<string, unknown>): { lang?: string } =>
    typeof s["lang"] === "string" ? { lang: s["lang"] } : {},
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Arthur EFFA | Ingénieur logiciel, IA et projets IT" },
      {
        name: "description",
        content:
          "Ingénieur logiciel à Douala : agents IA intégrés aux logiciels de gestion, applications métier et pilotage de projets IT.",
      },
      { name: "author", content: "Arthur Junior EFFA Mekinda" },
      { property: "og:title", content: "Arthur EFFA | Ingénieur logiciel, IA et projets IT" },
      {
        property: "og:description",
        content:
          "Ingénieur logiciel à Douala : agents IA intégrés aux logiciels de gestion, applications métier et pilotage de projets IT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&family=Sora:wght@600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: PublicNotFound,
  errorComponent: RootError,
});

const isAdminSurface = (pathname: string) =>
  pathname === "/connexion-admin" || pathname === "/acces-refuse" || pathname.startsWith("/admin");

// The administration is in French only.
function RootShell({ children }: { children: ReactNode }) {
  const l = useLang();
  const adminSurface = useLocation({ select: (location) => isAdminSurface(location.pathname) });
  return (
    <html lang={adminSurface ? "fr" : l}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient, session } = Route.useRouteContext();
  const adminSurface = useLocation({ select: (location) => isAdminSurface(location.pathname) });
  useReveal();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthSessionProvider client={lovable.auth} session={session}>
        {adminSurface ? (
          <Outlet />
        ) : (
          <div className="site">
            <SkipLink />
            <Header />
            <Outlet />
            <Footer />
          </div>
        )}
      </AuthSessionProvider>
    </QueryClientProvider>
  );
}
