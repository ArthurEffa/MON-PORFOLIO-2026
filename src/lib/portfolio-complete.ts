import { c, type Copy } from "./copy";
import { isFeatured } from "./portfolio";
import { bcsJob, bcsTeam, currentJob, garoua, kribiPhoto, minervaScreens } from "./portfolio-career";
import { defaultProfile, defaultSettings } from "./portfolio-defaults";
import type { PortfolioContent, ProfileContent, Project, TimelineItem, TrainingItem } from "./portfolio-content";

// Starting values of the fields added after the content was stored. The first save in the administration
// writes them in the database, and the saved value is then the only one used.

const shortLines = new Map<string, Copy>([
  ["minerva-hq", c("SaaS de gestion financière", "Financial management SaaS")],
  ["safewings-gestock", c("Application web pour courtiers en assurance automobile", "Web application for motor insurance brokers")],
  ["droo-vtc", c("Application mobile de VTC", "Ride-hailing mobile app")],
  ["sentinelle-uptime", c("Supervision de sites en temps réel", "Real-time website monitoring")],
  ["garoua-2026", c("300 jeunes et environ 50 managers formés à l’IA générative", "300 young people and about 50 managers trained in generative AI")],
  ["enspy-jcia-2025", c("Panéliste aux Journées Camerounaises de l’IA", "Panellist at the Cameroon AI Days")],
  ["bcs-2025", c("Une équipe formée à l’IA générative", "A team trained in generative AI")],
  ["eisam-2026", c("Conférence sur l’IA et les mathématiques, 150 participants", "Talk on AI and mathematics, 150 attendees")],
]);

// The problem each product solves. It was never stored: the page shows a placeholder where it is missing.
const problems = new Map<string, Copy>([
  ["minerva-hq", c("Ces entreprises n’ont pas de service financier. Elles suivent souvent leurs projets dans Excel et découvrent trop tard qu’un projet coûte plus que prévu ou qu’un client n’a pas payé.", "These businesses have no finance department. They often track their projects in Excel and find out too late that a project costs more than planned or that a client has not paid.")],
]);

// Work done within a team: the share is named instead of the job title.
const contributions = new Map<string, Copy>([
  ["minerva-hq", c("Participation à l’agent IA et tests bêta internes", "Contribution to the AI agent and internal beta tests")],
]);

const roles = new Map<string, Copy>([
  ["droo-vtc", c("Conception et pilotage de l’équipe", "Product design and team lead")],
]);

const technologies = new Map<string, string[]>([
  ["minerva-hq", ["Supabase", "PostgreSQL", "LLM", "Copilot AI"]],
  ["safewings-gestock", ["Supabase", "PostgreSQL", "MySQL", "RAG", "LLM"]],
  ["droo-vtc", ["Flutter", "Supabase", "PostgreSQL"]],
  ["sentinelle-uptime", ["React", "TypeScript", "JavaScript", "Vite", "Supabase", "PostgreSQL"]],
]);

// Projects whose owner has no image to show: their page does not ask for one.
const withoutImage = new Set(["agents-business-plans"]);

// Support given to colleagues during the internship. It becomes a row of the database at the first change made to the trainings.
export const kribiTraining: TrainingItem = {
  id: "kribi-2024",
  title: "Port Autonome de Kribi · 2024",
  kind: c("Accompagnement", "Support"),
  text: c("Prise en main des assistants numériques", "Getting started with digital assistants"),
};

// Older texts hold a second part after a dot, which the site never shows.
const firstPart = (text: string) => text.split(" · ")[0] ?? text;
const firstParts = (text: Copy) => c(firstPart(text.fr), firstPart(text.en));

// Minerva's first screenshot gives way to the new ones. Photos added in the back office are kept.
const hasOldScreen = ({ id, photo, photos }: Project) => id === "minerva-hq" && !photos && (!photo || photo.url.endsWith("/minerva-hq.webp"));

const completeProject = (project: Project): Project => ({
  ...project,
  name: project.name === "Agents IA pour le consulting" ? "Assistant IA pour le consulting" : project.name,
  context: current(project.context),
  ...(!project.problem && problems.has(project.id) && { problem: problems.get(project.id) }),
  actions: project.actions.flatMap((action) => rewritten.get(action.fr) ?? [action]),
  short: project.short ?? shortLines.get(project.id) ?? project.subtitle,
  shownRole: project.shownRole ?? contributions.get(project.id) ?? roles.get(project.id) ?? firstParts(project.role),
  teamWork: project.teamWork ?? contributions.has(project.id),
  technologies: project.technologies ?? technologies.get(project.id) ?? project.tools,
  home: isFeatured(project),
  noImage: project.noImage ?? withoutImage.has(project.id),
  ...(hasOldScreen(project) && { photo: minervaScreens[0], photos: minervaScreens }),
});

const completeJob = (job: TimelineItem): TimelineItem => ({ ...job, desc: current(job.desc), shownRole: job.shownRole ?? firstParts(job.role) });

const completeTraining = (item: TrainingItem): TrainingItem => ({
  ...item,
  text: current(item.text),
  short: item.short ?? shortLines.get(item.id) ?? item.text,
  ...(item.id === kribiTraining.id && !item.photos ? { photos: [kribiPhoto] } : {}),
});

// Texts the owner has replaced since they were stored. A text changed in the administration is left as it is.
const replaced = new Map<string, Copy>([
  ["J’intègre l’IA dans les logiciels de gestion des entreprises.", defaultProfile.intro],
  ["Ingénieur logiciel : agents IA intégrés aux logiciels de gestion, applications métier et pilotage de projets IT.", defaultSettings.seoDescription],
  ["Pilotage d’une équipe, produits IA, supervision et accompagnement des collaborateurs.", currentJob],
  ["Agents GPT spécialisés et automatisation de la production des business plans.", bcsJob],
  ["300 jeunes formés à l’IA générative pour créer, financer, développer et promouvoir leurs projets.", garoua],
  ["Développement du workspace IA et de la page de présentation d’un SaaS de gestion financière.", c("Minerva HQ est une application web de gestion financière pour les petites entreprises de services, comme les agences et les cabinets de conseil. Elle suit le budget, les factures et la trésorerie de chaque projet. Une IA répond aux questions sur les chiffres et alerte quand un budget dérape.", "Minerva HQ is a financial management web application for small service businesses, such as agencies and consulting firms. It tracks the budget, invoices and cash flow of each project. An AI answers questions about the figures and sends an alert when a budget drifts.")],
  ["Une plateforme SaaS multi-tenant pour la gestion opérationnelle des courtiers en assurance de la zone CIMA.", c("Une application web pour la gestion opérationnelle des courtiers en assurance automobile de la zone CIMA. Chaque courtier y a son propre espace.", "A web application for the operations of motor insurance brokers in the CIMA region. Each broker has their own space.")],
  ["Environ 50 managers et cadres formés à l’IA générative ; accompagnement des équipes sur plusieurs jours.", bcsTeam],
]);
// The same for the lines of a project, where one line may have become several.
const rewritten = new Map<string, Copy[]>([
  ["J’ai participé à l’agent IA qui crée factures et écritures à partir de consignes ou de justificatifs, en calculant HT, TVA et retenues à la source.", [c("J’ai participé, en équipe, à l’IA de Minerva. Elle répond aux questions sur les finances de l’entreprise et lit les factures et les reçus. Elle prépare aussi des dépenses, des factures et des relances, que l’utilisateur vérifie et valide.", "As part of a team, I contributed to Minerva’s AI. It answers questions about the company’s finances and reads invoices and receipts. It also prepares expenses, invoices and reminders, which the user checks and approves.")]],
  ["J’ai intégré un agent conversationnel et un agent assistant qui vérifient les ventes, les créent après validation humaine et aident à l’analyse et au support, le tout testé en bêta interne.", [
    c("J’ai intégré un import assisté par l’IA. L’utilisateur envoie son fichier Excel, l’IA trie les données, propose les catégories manquantes et associe celles qui se ressemblent. Il vérifie, puis il valide.", "I integrated an AI-assisted import. The user sends an Excel file, the AI sorts the data, suggests the missing categories and matches the similar ones. The user checks, then approves."),
    c("J’ai intégré un agent qui vérifie les ventes d’assurance et les crée après validation humaine. Il fournit aussi des analyses et des recommandations.", "I integrated an agent that checks insurance sales and creates them after human approval. It also provides analyses and recommendations."),
    c("J’ai intégré un assistant IA qui répond aux utilisateurs. L’agent et l’assistant ont été testés en bêta interne.", "I integrated an AI assistant that answers users. The agent and the assistant were tested in an internal beta."),
  ]],
  ["J’ai créé des agents GPT spécialisés (RAG) sur le droit camerounais et le Code général des impôts.", [c("J’ai créé un assistant IA (Custom GPT) qui s’appuie sur le Code général des impôts 2025. Il répond aux questions fiscales et juridiques des consultants, selon leur cas, et cite les articles utilisés.", "I created an AI assistant (Custom GPT) that relies on the 2025 General Tax Code. It answers the consultants’ tax and legal questions, case by case, and quotes the articles used.")]],
  ["J’ai automatisé la production des business plans.", [c("L’assistant aide aussi à rédiger des business plans à partir de modèles fournis par l’équipe.", "The assistant also helps write business plans from templates provided by the team.")]],
  ["J’ai formé les équipes à ces outils pendant plusieurs jours.", [c("J’ai formé l’équipe à cet outil pendant plusieurs jours.", "I trained the team on this tool over several days.")]],
]);
const current = (text: Copy) => replaced.get(text.fr) ?? text;

const heroText = c(
  "Arthur EFFA, ingénieur logiciel spécialisé en IA. Je conçois et développe des applications, je pilote des projets IT et je forme les équipes à l’IA.",
  "Arthur EFFA, software engineer specialising in AI. I design and develop applications, lead IT projects and train teams in AI.",
);

const completeProfile = (profile: ProfileContent): ProfileContent => ({
  ...profile,
  intro: current(profile.intro),
  heroText: profile.heroText ?? heroText,
});

export function completeContent(content: PortfolioContent): PortfolioContent {
  const kribiMissing = !content.settings.trainingStored && !content.training.some((item) => item.id === kribiTraining.id);
  const training = kribiMissing ? [...content.training, { ...kribiTraining, position: content.training.length, published: true }] : content.training;
  return {
    ...content,
    profile: completeProfile(content.profile),
    settings: { ...content.settings, seoDescription: current(content.settings.seoDescription) },
    projects: content.projects.map(completeProject),
    timeline: content.timeline.map(completeJob),
    training: training.map(completeTraining),
  };
}
