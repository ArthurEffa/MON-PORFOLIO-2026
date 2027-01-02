import { c, type Copy } from "./copy";
import { isFeatured } from "./portfolio";
import { bcsJob, bcsTeam, currentJob, drooScreen, drooScreens, garoua, kribiPhoto, minervaScreens } from "./portfolio-career";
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

// What the AI of a product does, listed under the work of the owner.
const aiFunctions = new Map<string, Copy[]>([
  ["minerva-hq", [
    c("Analyse des budgets, des factures et de la trésorerie", "Analysis of budgets, invoices and cash flow"),
    c("Lecture des factures et des reçus", "Reading of invoices and receipts"),
    c("Préparation des dépenses, des factures et des relances, avec validation de l’utilisateur", "Preparation of expenses, invoices and reminders, with user approval"),
  ]],
]);

// Work done within a team: the share is named instead of the job title.
const contributions = new Map<string, Copy>([
  ["minerva-hq", c("Espace de travail IA et page de présentation", "AI workspace and landing page")],
]);

const roles = new Map<string, Copy>([
  ["droo-vtc", c("Conception et pilotage de l’équipe", "Product design and team lead")],
]);

const technologies = new Map<string, string[]>([
  ["minerva-hq", ["React", "TypeScript", "Supabase", "PostgreSQL", "Google Gemini"]],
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
// The screenshot of Droo's website gives way to the screens of the app.
const hasOldWebsite = ({ id, photo, photos }: Project) => id === "droo-vtc" && !photos && (!photo || photo.url.endsWith("/droo-mobility.webp"));

const completeProject = (project: Project): Project => ({
  ...project,
  name: project.name === "Agents IA pour le consulting" ? "Assistant IA pour le consulting" : project.name,
  context: current(project.context),
  ...(!project.problem && problems.has(project.id) && { problem: problems.get(project.id) }),
  actions: project.actions.flatMap((action) => rewritten.get(action.fr) ?? [action]),
  aiFunctions: project.aiFunctions ?? aiFunctions.get(project.id),
  result: current(project.result),
  short: project.short ?? shortLines.get(project.id) ?? project.subtitle,
  shownRole: project.shownRole ?? contributions.get(project.id) ?? roles.get(project.id) ?? firstParts(project.role),
  teamWork: project.teamWork ?? contributions.has(project.id),
  technologies: project.technologies ?? technologies.get(project.id) ?? project.tools,
  // The owner no longer presents the beta tests as part of the work on Minerva.
  tools: project.id === "minerva-hq" ? project.tools.filter((tool) => tool !== "Tests bêta") : project.tools,
  home: isFeatured(project),
  noImage: project.noImage ?? withoutImage.has(project.id),
  ...(hasOldScreen(project) && { photo: minervaScreens[0], photos: minervaScreens }),
  ...(hasOldWebsite(project) && { photo: drooScreen, photos: drooScreens }),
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
  ["Un workspace IA intégré aux opérations financières.", c("Minerva dispose d’une IA unique, disponible dans toute l’application. L’utilisateur y accède sans quitter sa page et poursuit la même discussion d’une page à l’autre.", "Minerva has a single AI, available throughout the application. Users open it without leaving their page and continue the same conversation from one page to another.")],
  ["Une plateforme SaaS multi-tenant pour la gestion opérationnelle des courtiers en assurance de la zone CIMA.", c("Une application web pour la gestion opérationnelle des courtiers en assurance automobile de la zone CIMA. Chaque courtier y a son propre espace.", "A web application for the operations of motor insurance brokers in the CIMA region. Each broker has their own space.")],
  ["Environ 50 managers et cadres formés à l’IA générative ; accompagnement des équipes sur plusieurs jours.", bcsTeam],
]);
// The same for the lines of a project, where one line may have become several, or none.
const rewritten = new Map<string, Copy[]>([
  ["J’ai participé à l’agent IA qui crée factures et écritures à partir de consignes ou de justificatifs, en calculant HT, TVA et retenues à la source.", [c("J’ai fusionné le chatbot et l’espace de travail IA de Minerva en une seule IA, accessible depuis toutes les pages de l’application. Cette IA identifie la page ouverte et les données affichées, afin de donner des réponses adaptées. En équipe, nous l’avons ensuite connectée à la base de données. Elle peut ainsi consulter les informations et préparer des opérations, que l’utilisateur valide. J’ai également travaillé sur une version de la page de présentation.", "I merged Minerva’s chatbot and AI workspace into a single AI, available from every page of the application. This AI identifies the open page and the data on display, in order to give relevant answers. As a team, we then connected it to the database. It can therefore read the information and prepare operations, which the user approves. I also worked on a version of the landing page.")]],
  // No longer part of what the owner says about Minerva.
  ["J’ai coordonné les tutoriels vidéo publiés sur YouTube.", []],
  ["J’ai mené les tests bêta internes, puis les corrections et évolutions issues des retours utilisateurs.", []],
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
