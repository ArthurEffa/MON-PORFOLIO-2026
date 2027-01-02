import { c, type Copy } from "./copy";

// What the guide knows about each project, taken from the texts of the site. It speaks for the owner, never judges him,
// and says so when the site does not give an answer.

// "to" is where the guide offers to go after the answer (see guide-places); an answer about a project leads to that project.
// A detail of the capture, in percent of the picture as it is shown.
export type Spot = { x: number; y: number; w: number; h: number };
export type Topic = { question: Copy; answer: Copy; words: string[]; spot?: Spot; isHidden?: boolean; places?: readonly string[]; to?: string };
export type Guide = { topics: Topic[]; keep: Copy };

const purpose = c("À quoi ça sert ?", "What is it for?");
const role = c("Son rôle ?", "His role?");
const ai = c("Et l’IA ?", "And the AI?");
const technical = c("Technique", "Technical");

const react = c("React ?", "React?");
const reactWords = ["react", "reactjs", "typescript", "nextjs", "frontend"];

const purposeWords = ["quoi", "sert", "servir", "utile", "but", "objectif", "produit", "fonction", "probleme", "resultat", "client", "utilisateur", "what", "purpose", "use", "product", "problem", "result", "user"];
const roleWords = ["role", "arthur", "fait", "travail", "seul", "equipe", "developpe", "cree", "responsab", "mission", "poste", "who", "did", "team", "alone", "work", "built", "job"];
const aiWords = ["ia", "ai", "agent", "intelligence", "llm", "automat", "assistant", "chatbot"];
const technicalWords = ["techni", "techno", "stack", "langage", "code", "base", "donnee", "securite", "react", "typescript", "supabase", "postgres", "mysql", "flutter", "architecture", "framework", "language", "database", "security"];

// Questions about the owner himself, in the opening and wherever the star is. The hidden ones are only answered when asked.
export const ownerGuide: Guide = {
  topics: [
    { question: c("Il forme qui ?", "Who does he train?"), isHidden: true, to: "training", places: ["training"], words: ["forme", "formation", "eleve", "participant", "train", "teach"], answer: c("300 jeunes en 2026, et environ 50 managers et cadres en 2025. Il a aussi donné une conférence devant 150 personnes.", "300 young people in 2026, and about 50 managers and executives in 2025. He also gave a conference to 150 people.") },
    { question: c("Sur quoi ?", "On what?"), isHidden: true, to: "training", places: ["training"], words: ["sujet", "theme", "programme", "generative", "topic", "subject"], answer: c("Sur l’IA générative. Les jeunes s’en servent pour créer, financer et promouvoir leurs projets. Les équipes sont accompagnées sur plusieurs jours.", "On generative AI. Young people use it to create, fund and promote their projects. Teams are supported over several days.") },
    { question: c("Qui est Arthur ?", "Who is Arthur?"), to: "experience", places: ["contact"], words: ["qui", "presente", "profil", "parcours", "metier", "who", "about", "profile", "background"], answer: c("Un ingénieur logiciel spécialisé en IA. Il intègre des agents IA dans les logiciels de gestion des entreprises.", "A software engineer specialising in AI. He builds AI agents into business management software.") },
    { question: ai, to: "safewings-gestock", places: ["projects", "others"], words: aiWords, answer: c("Il a intégré des agents IA à Safewings Gestock et participé à celui de Minerva HQ. Il forme aussi les équipes à l’IA.", "He integrated AI agents into Safewings Gestock and contributed to the one in Minerva HQ. He also trains teams in AI.") },
    { question: c("Ses points forts ?", "His strengths?"), places: ["experience"], words: ["fort", "force", "qualite", "atout", "pourquoi", "strength", "quality", "why"], answer: c("L’écoute des utilisateurs, la rigueur et la pédagogie. Il relie les besoins d’un métier aux choix techniques.", "Listening to users, rigour and teaching. He connects business needs with technical choices.") },
    { question: c("Ses projets ?", "His projects?"), isHidden: true, to: "projects", places: ["projects", "others"], words: ["projet", "realis", "project", "minerva", "safewings", "gestock", "droo", "sentinelle"], answer: c("Quatre projets sont présentés en détail : Minerva HQ, Safewings Gestock, Droo Mobility et Sentinelle Uptime.", "Four projects are shown in detail: Minerva HQ, Safewings Gestock, Droo Mobility and Sentinelle Uptime.") },
    { question: c("Son poste ?", "His job?"), isHidden: true, to: "experience", places: ["experience"], words: ["poste", "travail", "emploi", "experience", "entreprise", "job", "work", "company"], answer: c("Il est responsable des systèmes d’information chez IPS Engineering Africa. Il y cadre les projets et coordonne l’équipe.", "He is head of information systems at IPS Engineering Africa. He scopes projects and coordinates the team there.") },
    { question: technical, isHidden: true, to: "skills", places: ["skills"], words: technicalWords, answer: c("Agents IA, RAG, automatisation avec n8n, PostgreSQL et Supabase.", "AI agents, RAG, automation with n8n, PostgreSQL and Supabase.") },
    { question: c("Ses études ?", "His education?"), isHidden: true, to: "skills", places: ["skills"], words: ["etude", "diplome", "ecole", "langue", "anglais", "degree", "education", "school", "english", "language"], answer: c("Il est ingénieur en génie logiciel. Il parle français, et anglais au niveau B2.", "He has a degree in software engineering. He speaks French, and English at B2 level.") },
    { question: c("Le contacter ?", "Contact him?"), isHidden: true, to: "contact", places: ["contact"], words: ["contact", "joindre", "ecrire", "appeler", "mail", "telephone", "whatsapp", "linkedin", "reach", "call", "phone"], answer: c("Par e-mail, téléphone, WhatsApp ou LinkedIn. Tout est en bas de cette page.", "By e-mail, phone, WhatsApp or LinkedIn. Everything is at the bottom of this page.") },
    { question: react, isHidden: true, to: "sentinelle-uptime", words: reactWords, answer: c("Oui. L’interface de Sentinelle Uptime est en React et TypeScript. Next.js fait aussi partie de ses compétences.", "Yes. The interface of Sentinelle Uptime uses React and TypeScript. Next.js is also among his skills.") },
  ],
  keep: c("Arthur EFFA, ingénieur logiciel spécialisé en IA.", "Arthur EFFA, software engineer specialising in AI."),
};

export const guides: Partial<Record<string, Guide>> = {
  "sentinelle-uptime": {
    topics: [
      { question: purpose, words: [...purposeWords, "panne", "alerte", "surveill", "outage", "monitor"], spot: { x: 36.5, y: 32.5, w: 37.5, h: 20.5 }, answer: c("Sentinelle Uptime sert à voir les pannes avant les utilisateurs. L’outil surveille les sites, les adresses e-mail, les noms de domaine et le débit internet.", "Sentinelle Uptime is for seeing outages before users do. It monitors websites, e-mail addresses, domain names and internet speed.") },
      { question: role, words: roleWords, answer: c("Arthur a créé cet outil. Il a aussi rédigé les procédures de maintenance et assure le support de premier niveau.", "Arthur created this tool. He also wrote the maintenance procedures and provides first-level support.") },
      { question: technical, words: technicalWords, answer: c("L’interface est en React et TypeScript, avec Vite. Les données sont dans Supabase et PostgreSQL.", "The interface uses React and TypeScript, with Vite. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a créé l’outil qui détecte les pannes avant que les utilisateurs ne les subissent.", "Arthur created the tool that detects outages before users are affected."),
  },
  "minerva-hq": {
    topics: [
      { question: purpose, words: [...purposeWords, "finance", "tresorerie", "depense", "cash", "expense"], spot: { x: 26, y: 37, w: 62, h: 13 }, answer: c("Minerva HQ sert à suivre l’argent d’une entreprise : ses revenus, ses dépenses et ses prévisions.", "Minerva HQ is for following a company’s money: its income, its expenses and its forecasts.") },
      { question: role, words: roleWords, answer: c("C’est un travail d’équipe. Arthur a participé à l’agent IA, mené les tests bêta internes et suivi les corrections demandées par les utilisateurs.", "This is teamwork. Arthur contributed to the AI agent, ran the internal beta tests and followed up on the fixes users asked for.") },
      { question: ai, words: [...aiWords, "facture", "tva", "invoice", "vat"], spot: { x: 12, y: 51.6, w: 13.5, h: 4.2 }, answer: c("À partir d’une consigne ou d’un justificatif, l’agent crée les factures et les écritures, et calcule la TVA.", "From an instruction or a receipt, the agent creates invoices and entries, and calculates VAT.") },
      { question: technical, words: technicalWords, answer: c("Le produit s’appuie sur Supabase, PostgreSQL et des modèles de langage.", "The product relies on Supabase, PostgreSQL and language models.") },
    ],
    keep: c("En équipe, Arthur a participé à l’agent IA qui crée les factures et les écritures comptables.", "As part of a team, Arthur contributed to the AI agent that creates invoices and accounting entries."),
  },
  "droo-vtc": {
    topics: [
      { question: purpose, words: [...purposeWords, "voiture", "vehicule", "chauffeur", "vtc", "car", "driver", "ride"], spot: { x: 3, y: 47, w: 79, h: 33 }, answer: c("Droo Mobility sert à réserver un véhicule avec chauffeur depuis son téléphone, à l’heure ou pour un trajet précis.", "Droo Mobility is for booking a car with a driver from a phone, by the hour or for a set trip.") },
      { question: role, words: roleWords, answer: c("Arthur a rédigé le cahier des charges, conçu les maquettes et coordonné l’équipe, dont deux stagiaires qu’il a encadrés.", "Arthur wrote the specifications, designed the mock-ups and coordinated the team, including two interns he supervised.") },
      { question: ai, words: aiWords, answer: c("Un agent IA est prévu dans la version 2, pour le support, la réservation et la recherche de véhicules.", "An AI agent is planned for version 2, for support, booking and vehicle search.") },
      { question: technical, words: technicalWords, answer: c("L’application est en Flutter. Les données sont dans Supabase et PostgreSQL.", "The app is built with Flutter. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a conçu cette application de VTC et coordonné l’équipe jusqu’aux tests bêta.", "Arthur designed this ride-hailing app and coordinated the team through to beta testing."),
  },
  "safewings-gestock": {
    topics: [
      { question: purpose, words: [...purposeWords, "assurance", "courtier", "vente", "insurance", "broker", "sale"], spot: { x: 10, y: 25, w: 30, h: 16 }, answer: c("Safewings Gestock sert à gérer les ventes des courtiers en assurance, avec moins de saisies à la main et moins d’erreurs.", "Safewings Gestock is for managing the sales of insurance brokers, with less manual input and fewer errors.") },
      { question: role, words: roleWords, answer: c("Arthur a conçu la base de données, développé le module de vente d’assurances et intégré les agents IA.", "Arthur designed the database, built the insurance sales module and integrated the AI agents.") },
      { question: ai, words: aiWords, answer: c("Les agents vérifient les ventes et les créent seulement après l’accord d’une personne. Ils aident aussi à l’analyse et au support.", "The agents check sales and create them only once a person agrees. They also help with analysis and support.") },
      { question: technical, words: technicalWords, answer: c("Chaque courtier ne voit que ses données. Elles sont isolées avec RLS et RBAC, sur PostgreSQL et Supabase.", "Each broker only sees their own data. It is isolated with RLS and RBAC, on PostgreSQL and Supabase.") },
    ],
    keep: c("Arthur a intégré des agents IA qui vérifient les ventes d’assurance et ne les créent qu’avec l’accord d’une personne.", "Arthur integrated AI agents that check insurance sales and only create them once a person agrees."),
  },
};

// Lower case, without accents, cut into words.
const wordsOf = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// The place of the topic with the most words in common with the question, or -1. Short words must match exactly.
export function answerTo(guide: Guide, question: string): number {
  const asked = wordsOf(question);
  let best = -1;
  let most = 0;
  for (const [index, topic] of guide.topics.entries()) {
    const found = asked.filter((word) => topic.words.some((known) => (known.length < 4 ? word === known : word.startsWith(known)))).length;
    if (found > most) { best = index; most = found; }
  }
  return best;
}

export const owner = "arthur";
export const guideOf = (about: string): Guide | undefined => (about === owner ? ownerGuide : guides[about]);

const names: Record<string, string[]> = { "minerva-hq": ["minerva"], "safewings-gestock": ["safewings", "gestock"], "droo-vtc": ["droo"], "sentinelle-uptime": ["sentinelle"] };

// A question typed anywhere: about the project it names, else about what is being looked at, else about the owner.
export function findAnswer(about: string, question: string): { about: string; topic: number } {
  const asked = wordsOf(question);
  const named = Object.keys(names).filter((id) => names[id]?.some((name) => asked.includes(name)));
  const [id] = named;
  const guide = id === undefined ? undefined : guides[id];
  // The name alone asks what the project is.
  if (id !== undefined && guide && named.length === 1) return { about: id, topic: Math.max(0, answerTo(guide, question)) };
  // Without the name of a project, a technology is asked about him. React Native is another one, that the site does not mention.
  if (asked.some((word) => reactWords.includes(word))) return { about: owner, topic: asked.includes("native") ? -1 : ownerGuide.topics.findIndex(({ question: known }) => known === react) };
  const here = guideOf(about);
  const topic = here ? answerTo(here, question) : -1;
  return topic >= 0 ? { about, topic } : { about: owner, topic: answerTo(ownerGuide, question) };
}
