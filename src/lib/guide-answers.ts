import { c, type Copy } from "./copy";

// What the guide knows about each project, taken from the texts of the site. It speaks for the owner, never judges him,
// and says so when the site does not give an answer.

// A detail of the capture, in percent of the picture as it is shown.
export type Spot = { x: number; y: number; w: number; h: number };
export type Topic = { question: Copy; answer: Copy; words: string[]; spot?: Spot };
export type Guide = { topics: Topic[]; keep: Copy };

const purpose = c("À quoi ça sert ?", "What is it for?");
const role = c("Son rôle ?", "His role?");
const ai = c("Et l’IA ?", "And the AI?");
const technical = c("Technique", "Technical");

const purposeWords = ["quoi", "sert", "servir", "utile", "but", "objectif", "produit", "fonction", "probleme", "resultat", "client", "utilisateur", "what", "purpose", "use", "product", "problem", "result", "user"];
const roleWords = ["role", "arthur", "fait", "travail", "seul", "equipe", "developpe", "cree", "responsab", "mission", "poste", "who", "did", "team", "alone", "work", "built", "job"];
const aiWords = ["ia", "ai", "agent", "intelligence", "llm", "automat", "assistant", "chatbot"];
const technicalWords = ["techni", "techno", "stack", "langage", "code", "base", "donnee", "securite", "react", "typescript", "supabase", "postgres", "mysql", "flutter", "architecture", "framework", "language", "database", "security"];

export const guides: Partial<Record<string, Guide>> = {
  "sentinelle-uptime": {
    topics: [
      { question: purpose, words: [...purposeWords, "panne", "alerte", "surveill", "outage", "monitor"], spot: { x: 36.5, y: 32.5, w: 37.5, h: 20.5 }, answer: c("À voir les pannes avant les utilisateurs. Il surveille les sites, les adresses e-mail, les noms de domaine et le débit internet.", "To see outages before users do. It monitors websites, e-mail addresses, domain names and internet speed.") },
      { question: role, words: roleWords, answer: c("Arthur a créé cet outil. Il a aussi rédigé les procédures de maintenance et assure le support de premier niveau.", "Arthur created this tool. He also wrote the maintenance procedures and provides first-level support.") },
      { question: technical, words: technicalWords, answer: c("L’interface est en React et TypeScript, avec Vite. Les données sont dans Supabase et PostgreSQL.", "The interface uses React and TypeScript, with Vite. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a créé l’outil qui détecte les pannes avant que les utilisateurs ne les subissent.", "Arthur created the tool that detects outages before users are affected."),
  },
  "minerva-hq": {
    topics: [
      { question: purpose, words: [...purposeWords, "finance", "tresorerie", "depense", "cash", "expense"], spot: { x: 26, y: 37, w: 62, h: 13 }, answer: c("À suivre l’argent d’une entreprise : ses revenus, ses dépenses et ses prévisions.", "To follow a company’s money: its income, its expenses and its forecasts.") },
      { question: role, words: roleWords, answer: c("C’est un travail d’équipe. Arthur a participé à l’agent IA, mené les tests bêta internes et suivi les corrections demandées par les utilisateurs.", "This is teamwork. Arthur contributed to the AI agent, ran the internal beta tests and followed up on the fixes users asked for.") },
      { question: ai, words: [...aiWords, "facture", "tva", "invoice", "vat"], spot: { x: 12, y: 51.6, w: 13.5, h: 4.2 }, answer: c("À partir d’une consigne ou d’un justificatif, l’agent crée les factures et les écritures, et calcule la TVA.", "From an instruction or a receipt, the agent creates invoices and entries, and calculates VAT.") },
      { question: technical, words: technicalWords, answer: c("Le produit s’appuie sur Supabase, PostgreSQL et des modèles de langage.", "The product relies on Supabase, PostgreSQL and language models.") },
    ],
    keep: c("En équipe, Arthur a participé à l’agent IA qui crée les factures et les écritures comptables.", "As part of a team, Arthur contributed to the AI agent that creates invoices and accounting entries."),
  },
  "droo-vtc": {
    topics: [
      { question: purpose, words: [...purposeWords, "voiture", "vehicule", "chauffeur", "vtc", "car", "driver", "ride"], spot: { x: 3, y: 47, w: 79, h: 33 }, answer: c("À réserver un véhicule avec chauffeur depuis son téléphone, à l’heure ou pour un trajet précis.", "To book a car with a driver from a phone, by the hour or for a set trip.") },
      { question: role, words: roleWords, answer: c("Arthur a rédigé le cahier des charges, conçu les maquettes et coordonné l’équipe, dont deux stagiaires qu’il a encadrés.", "Arthur wrote the specifications, designed the mock-ups and coordinated the team, including two interns he supervised.") },
      { question: ai, words: aiWords, answer: c("Un agent IA est prévu dans la version 2, pour le support, la réservation et la recherche de véhicules.", "An AI agent is planned for version 2, for support, booking and vehicle search.") },
      { question: technical, words: technicalWords, answer: c("L’application est en Flutter. Les données sont dans Supabase et PostgreSQL.", "The app is built with Flutter. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a conçu cette application de VTC et coordonné l’équipe jusqu’aux tests bêta.", "Arthur designed this ride-hailing app and coordinated the team through to beta testing."),
  },
  "safewings-gestock": {
    topics: [
      { question: purpose, words: [...purposeWords, "assurance", "courtier", "vente", "insurance", "broker", "sale"], spot: { x: 10, y: 25, w: 30, h: 16 }, answer: c("À gérer les ventes des courtiers en assurance, avec moins de saisies à la main et moins d’erreurs.", "To manage the sales of insurance brokers, with less manual input and fewer errors.") },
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
