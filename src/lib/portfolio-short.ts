import type { Copy } from "@/lib/portfolio";

// One line per project or training on the home page. The full text stays on the project page.
const lines = new Map<string, Copy>([
  ["minerva-hq", { fr: "SaaS de gestion financière", en: "Financial management SaaS" }],
  ["safewings-gestock", { fr: "Logiciel pour courtiers en assurance", en: "Software for insurance brokers" }],
  ["droo-vtc", { fr: "Application mobile de VTC", en: "Ride-hailing mobile app" }],
  ["sentinelle-uptime", { fr: "Supervision de sites en temps réel", en: "Real-time website monitoring" }],
  ["garoua-2026", { fr: "300 jeunes formés à l’IA générative", en: "300 young people trained in generative AI" }],
  ["enspy-jcia-2025", { fr: "Panéliste aux Journées Camerounaises de l’IA", en: "Panellist at the Cameroon AI Days" }],
  ["bcs-2025", { fr: "Environ 50 managers et cadres formés à l’IA générative", en: "About 50 managers and executives trained in generative AI" }],
  ["eisam-2026", { fr: "Conférence sur l’IA et les mathématiques, 150 participants", en: "Talk on AI and mathematics, 150 attendees" }],
]);

export function shortLine(id: string, full: Copy): Copy {
  return lines.get(id) ?? full;
}

// Work done within a team: the share is named instead of the job title.
export const contributions = new Map<string, Copy>([
  ["minerva-hq", { fr: "Participation à l’agent IA et tests bêta internes", en: "Contribution to the AI agent and internal beta tests" }],
]);

// Roles written differently from the database on the project page.
export const roles = new Map<string, Copy>([
  ["droo-vtc", { fr: "Conception et pilotage de l’équipe", en: "Product design and team lead" }],
]);

// Projects whose owner has no image to show: their page does not ask for one.
export const noCapture = new Set(["agents-business-plans"]);
