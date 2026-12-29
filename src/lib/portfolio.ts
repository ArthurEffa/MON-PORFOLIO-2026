import type { SiteSettings, Project, TimelineItem } from "./portfolio-content";
export type { Project } from "./portfolio-content";
import { projects } from "./portfolio-projects";
export { projects };
import { c, type Copy, type Lang } from "./copy";
export { c, type Copy, type Lang } from "./copy";
export {
  training,
  timeline,
  jciaPhotos,
  garouaPhotos,
  kribiPhoto,
  soutenancePhoto,
  portraitPhoto,
} from "./portfolio-career";
export type { PhotoItem } from "./portfolio-content";

// The one LinkedIn address, shared by every page that points to it.
export const linkedinUrl = "https://www.linkedin.com/in/arthur-effa/";
const expertiseSource = [
  {
    id: "pilotage",
    title: c("Pilotage de projets IT", "IT project leadership"),
    desc: c(
      "Du besoin métier à la livraison : cadrage, priorisation et coordination d’une équipe de cinq personnes.",
      "From business needs to delivery: requirements, prioritisation and coordination of a five-person team.",
    ),
    tools: ["Cahiers des charges", "Recette", "Microsoft 365"],
  },
  {
    id: "logiciel",
    title: c("Ingénierie logicielle", "Software engineering"),
    desc: c(
      "Applications Full Stack, API REST et SaaS multi-tenant, conçus pour les réalités des métiers.",
      "Full-stack applications, REST APIs and multi-tenant SaaS designed around real business needs.",
    ),
    tools: ["Python", "Django REST Framework", "Next.js", "PHP", "SQL"],
  },
  {
    id: "ia",
    title: c("Intelligence artificielle", "Artificial intelligence"),
    desc: c(
      "Des agents qui comprennent, assistent et agissent, avec validation humaine des opérations sensibles.",
      "Agents that understand, assist and act, with human approval for sensitive operations.",
    ),
    tools: ["OpenAI API", "Claude", "LangChain", "Hugging Face", "RAG"],
  },
  {
    id: "automatisation",
    title: c("Automatisation métier", "Business automation"),
    desc: c(
      "Observer les processus, repérer les tâches répétitives et construire des flux de travail plus efficaces.",
      "Observe processes, identify repetitive tasks and build more efficient workflows.",
    ),
    tools: ["n8n", "Make", "Custom GPTs", "OCR / NLP"],
  },
  {
    id: "si",
    title: c("Systèmes d’information", "Information systems"),
    desc: c(
      "Déploiement, supervision, support et protection des données : faire durer les solutions après la livraison.",
      "Deployment, monitoring, support and data protection: keeping solutions reliable after delivery.",
    ),
    tools: ["PostgreSQL", "Supabase", "RLS / RBAC", "GitHub Actions", "Google Cloud Run"],
  },
  {
    id: "formation",
    title: c("Formation & transmission", "Training & adoption"),
    desc: c(
      "Rendre l’IA accessible, accompagner les équipes et mesurer les gains dans leur quotidien.",
      "Make AI accessible, support teams and measure improvements in their daily work.",
    ),
    tools: ["IA générative", "Conduite du changement", "Power BI"],
  },
];
// AI comes first among the skill areas.
function inOrder<T extends { id: string }>(items: T[], ids: string[]): T[] {
  const rank = (item: T) => (ids.includes(item.id) ? ids.indexOf(item.id) : ids.length);
  return items.toSorted((a, b) => rank(a) - rank(b));
}
export const expertise = inOrder(expertiseSource, [
  "ia",
  "automatisation",
  "logiciel",
  "pilotage",
  "si",
  "formation",
]);
export const isAI = (project: Project) => project.tags.includes("ia");
// The consulting agents have no image to show and give their place to Sentinelle Uptime.
export const isFeatured = (project: Project) =>
  project.id === "sentinelle-uptime" || (project.featured === true && project.id !== "agents-business-plans");
// The filters of the projects page, in display order.
export const projectFilters = [
  { id: "ia", label: c("IA", "AI") },
  { id: "logiciel", label: c("Logiciel", "Software") },
  { id: "pilotage", label: c("Pilotage", "Leadership") },
  { id: "si", label: c("Systèmes d’information", "Information systems") },
];
export function filterProjects(items: Project[], filter: string | undefined): Project[] {
  return projectFilters.some((entry) => entry.id === filter)
    ? items.filter((project) => filter !== undefined && project.tags.includes(filter))
    : items;
}
// The main visual of a project. A row without a linked image uses the screenshot kept in the code.
export const projectCover = (project: Project) =>
  project.photo ?? project.photos?.[0] ?? projects.find((item) => item.id === project.id)?.photo;
// Each date is shown in the language of the page only.
export const timelineDate = (item: TimelineItem, lang: Lang) =>
  lang === "en" && item.dateEn ? item.dateEn : item.date;
// Placeholder for a text the owner has not supplied yet.
export const toComplete = "[À COMPLÉTER]";
export const siteUrl = "https://arthureffa.lovable.app";
export const ogImageUrl = `${siteUrl}/og-share.jpg`;
export const langOf = (search: { lang?: string }): Lang => (search.lang === "en" ? "en" : "fr");
// Page title, description and share tags, in the language of the page.
export function meta(title: Copy, description: Copy, lang: Lang, settings?: SiteSettings) {
  const fullTitle = title[lang].includes("Arthur EFFA") ? title[lang] : `${title[lang]} | Arthur EFFA`;
  const publicUrl = settings?.siteUrl ?? siteUrl;
  const shareImage = settings?.ogImageUrl ?? ogImageUrl;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description[lang] },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description[lang] },
      { property: "og:type", content: "website" },
      { property: "og:url", content: publicUrl },
      { property: "og:image", content: shareImage },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: lang === "fr" ? "Arthur EFFA | Ingénieur logiciel, IA et projets IT" : "Arthur EFFA | Software engineer, AI and IT projects",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: shareImage },
    ],
  };
}
