import { createFileRoute } from "@tanstack/react-router";
import { getPublicPortfolio } from "@/lib/portfolio-content.functions";

const escapeXml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

// The home page and the published projects, once per language. French is the default language.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { projects, settings } = await getPublicPortfolio();
        const root = settings.siteUrl.replace(/\/+$/, "");
        const published = projects.filter((project) => project.published !== false);
        const paths = ["/", ...published.map((project) => `/realisations/${encodeURIComponent(project.id)}`)];
        const urls = paths.flatMap((path) => {
          const fr = escapeXml(`${root}${path}`);
          const en = `${fr}?lang=en`;
          const alternates = [["fr", fr], ["en", en], ["x-default", fr]]
            .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
            .join("\n");
          return [fr, en].map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`);
        });
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
