import { c, type Copy, type Lang } from "../copy";
import { practicalKeys, type PortfolioContent, type PracticalKey, type Project } from "../portfolio-content";

// All the assistant is allowed to say, written from the published content each time it is asked: nothing is kept, so that a
// project removed, renamed or added is right at the next question.
export type Sheet = { id: string; title: string; lines: string[] };

const isShown = ({ published }: { published?: boolean }) => published !== false;
const practicalNames: Record<PracticalKey, Copy> = {
  availability: c("Disponibilité", "Availability"),
  contracts: c("Contrats acceptés", "Contracts accepted"),
  remote: c("Télétravail", "Remote work"),
  mobility: c("Mobilité", "Mobility"),
  salary: c("Salaire", "Salary"),
};

// A text without its translation is still a fact.
const textOf = (text: Copy | undefined, l: Lang) => (text?.[l].trim() || text?.fr.trim()) ?? "";
const line = (label: Copy, text: string, l: Lang) => (text ? [`${label[l]}${l === "fr" ? " " : ""}: ${text}`] : []);

function projectSheet(project: Project, l: Lang): Sheet {
  const say = (label: Copy, text: Copy | undefined) => line(label, textOf(text, l), l);
  return {
    id: `project/${project.id}`,
    title: project.name,
    lines: [
      ...say(c("En bref", "In short"), project.short ?? project.subtitle),
      ...line(c("Entreprise", "Company"), project.org, l),
      ...line(c("Année", "Year"), project.year, l),
      ...say(c("Rôle d’Arthur", "Arthur’s role"), project.shownRole ?? project.role),
      ...(project.teamWork ? [c("Travail d’équipe : ne jamais dire qu’Arthur l’a fait seul.", "Teamwork: never say that Arthur did it alone.")[l]] : []),
      ...say(c("Contexte", "Context"), project.context),
      ...say(c("Problème", "Problem"), project.problem),
      ...project.actions.flatMap((action) => say(c("Arthur écrit", "Arthur writes"), action)),
      ...(project.aiFunctions ?? []).flatMap((item) => say(c("Fonction de l’IA du produit", "What the product’s AI does"), item)),
      ...say(c("Résultat", "Result"), project.result),
      ...line(c("Technologies et méthodes", "Technologies and methods"), [...new Set([...(project.technologies ?? []), ...project.tools])].join(", "), l),
      ...(project.liveUrl ? [c("Le produit est en ligne, le lien est sur sa page.", "The product is online, the link is on its page.")[l]] : []),
    ],
  };
}

export function factSheets({ profile, settings: { sections }, projects, expertise, timeline, training, education, complementary }: PortfolioContent, l: Lang): Sheet[] {
  const missing = practicalKeys.filter((key) => !textOf(profile.practical?.[key], l));
  const sheets: Sheet[] = [
    {
      id: "owner",
      title: "Arthur EFFA",
      lines: [
        textOf(profile.intro, l),
        textOf(profile.heroText, l),
        ...line(c("Pays", "Country"), textOf(profile.location, l), l),
        ...line(c("Langues", "Languages"), textOf(profile.languages, l), l),
        ...profile.principles.flatMap((principle) => line(c("Point fort", "Strength"), textOf(principle, l), l)),
      ],
    },
    {
      id: "practical",
      title: c("Infos pratiques", "Practical information")[l],
      lines: [
        ...practicalKeys.flatMap((key) => line(practicalNames[key], textOf(profile.practical?.[key], l), l)),
        ...line(c("Le site ne le précise pas, Arthur répondra", "The site does not say, Arthur will answer"), missing.map((key) => practicalNames[key][l]).join(", "), l),
      ],
    },
    {
      id: "contact",
      title: "Contact",
      lines: [c("E-mail, téléphone, WhatsApp et LinkedIn, dans la section Contact.", "E-mail, phone, WhatsApp and LinkedIn, in the Contact section.")[l]],
    },
    {
      id: "jobs",
      title: c("Expérience", "Experience")[l],
      lines: sections.experiences ? timeline.filter(isShown).map((job) => `${(l === "en" && job.dateEn) || job.date}, ${job.company}, ${textOf(job.shownRole ?? job.role, l)}. ${textOf(job.desc, l)}`) : [],
    },
    {
      id: "trainings",
      title: c("Formations données à l’IA", "AI training given")[l],
      lines: sections.training ? training.filter(isShown).map((item) => `${item.title}, ${textOf(item.kind, l)}. ${textOf(item.text, l)}`) : [],
    },
    {
      id: "skills",
      title: c("Compétences", "Skills")[l],
      lines: sections.skills ? expertise.filter(isShown).map((skill) => `${textOf(skill.title, l)}${l === "fr" ? " " : ""}: ${textOf(skill.desc, l)} ${skill.tools.join(", ")}.`) : [],
    },
    { id: "education", title: c("Diplômes", "Degrees")[l], lines: education.filter(isShown).map((degree) => `${degree.year}, ${textOf(degree.title, l)}, ${degree.school}`) },
    {
      id: "more",
      title: c("Témoignages, références et publications", "Testimonials, references and publications")[l],
      lines: sections.complementary ? complementary.filter(isShown).map((item) => `${textOf(item.title, l)}. ${textOf(item.text, l)} (${item.source})`) : [],
    },
    // For an answer that names several of them.
    { id: "projects", title: c("Ses projets", "His projects")[l], lines: sections.projects ? projects.filter(isShown).map((project) => `${project.name}${l === "fr" ? " " : ""}: ${textOf(project.short ?? project.subtitle, l)}${project.teamWork ? c(" (en équipe)", " (as a team)")[l] : ""}`) : [] },
    ...(sections.projects ? projects.filter(isShown).map((project) => projectSheet(project, l)) : []),
  ];
  return sheets.map((sheet) => ({ ...sheet, lines: sheet.lines.filter(Boolean) })).filter(({ lines }) => lines.length > 0);
}
