import { c, type Copy } from "./copy";

// The fixed texts of the site: titles, buttons, labels and key figures. The owner rewrites them in the
// administration ("Textes du site"); a text that was never saved keeps the value below.
export const defaultTexts = {
  "nav.projects": c("Projets", "Projects"),
  "nav.experience": c("Expérience", "Experience"),
  "nav.skills": c("Compétences", "Skills"),
  "nav.contact": c("Contact", "Contact"),
  "nav.home": c("Accueil", "Home"),
  "home.button": c("Voir mes projets", "View my projects"),
  "figure1.value": c("+300", "300+"),
  "figure1.label": c("personnes formées à l’IA générative", "people trained in generative AI"),
  "figure2.value": c("9", "9"),
  "figure2.label": c("projets conçus ou développés, dont 5 avec de l’IA", "projects designed or built, 5 of them with AI"),
  "figure3.value": c("3", "3"),
  "figure3.label": c("logiciels menés jusqu’aux tests bêta", "software products taken through to beta testing"),
  "projects.title": c("Projets", "Projects"),
  "projects.others": c("Autres projets", "Other projects"),
  "experience.title": c("Expérience", "Experience"),
  "training.title": c("Je forme aussi les équipes à l’IA", "I also train teams in AI"),
  "skills.title": c("Compétences", "Skills"),
  "education.title": c("Diplômes et langues", "Education and languages"),
  "languages.title": c("Langues", "Languages"),
  "more.title": c("À lire aussi", "Further reading"),
  "case.company": c("Entreprise", "Company"),
  "case.year": c("Année", "Year"),
  "case.role": c("Mon rôle", "My role"),
  "case.contribution": c("Contribution", "Contribution"),
  "case.technologies": c("Technologies", "Technologies"),
  "case.context": c("Le contexte", "Context"),
  "case.problem": c("Le problème", "The problem"),
  "case.actions": c("Ce que j’ai fait", "What I did"),
  "case.aiFunctions": c("Fonctions de l’IA", "AI functions"),
  "case.result": c("Résultat", "Result"),
  "case.live": c("Voir le produit en ligne", "View the live product"),
  "case.next": c("Projet suivant", "Next project"),
  "case.open": c("Voir ce projet", "View this project"),
  "case.all": c("Tous les projets", "All projects"),
  "contact.title": c("Contact", "Contact"),
  "contact.question": c("Vous recrutez un ingénieur logiciel spécialisé en IA ?", "Hiring a software engineer who specialises in AI?"),
  "contact.invite": c("Écrivez-moi ou appelez-moi directement.", "Write to me or call me directly."),
  "contact.email": c("E-mail", "E-mail"),
  "contact.phone": c("Téléphone", "Phone"),
  "contact.whatsapp": c("M’envoyer un message", "Send me a message"),
  "cv.button": c("Télécharger mon CV", "Download my CV"),
  "cv.title": c("Choisissez le CV selon le poste", "Pick the CV for the role"),
  "footer.top": c("Haut de page", "Back to top"),
} satisfies Record<string, Copy>;

export type TextKey = keyof typeof defaultTexts;
type TextField = { key: TextKey; label: string; optional?: boolean };

// The fields of the administration page, in the order of the site.
export const textGroups: { title: string; help?: string; fields: TextField[] }[] = [
  {
    title: "Accueil",
    help: "Le grand titre et la phrase qui le suit se changent dans Profil.",
    fields: [{ key: "home.button", label: "Bouton principal" }],
  },
  {
    title: "Les 3 chiffres",
    help: "Videz un chiffre pour le retirer du site.",
    fields: [
      { key: "figure1.value", label: "Chiffre 1", optional: true },
      { key: "figure1.label", label: "Texte du chiffre 1", optional: true },
      { key: "figure2.value", label: "Chiffre 2", optional: true },
      { key: "figure2.label", label: "Texte du chiffre 2", optional: true },
      { key: "figure3.value", label: "Chiffre 3", optional: true },
      { key: "figure3.label", label: "Texte du chiffre 3", optional: true },
    ],
  },
  {
    title: "Titres des sections",
    fields: [
      { key: "projects.title", label: "Projets" },
      { key: "projects.others", label: "Autres projets" },
      { key: "experience.title", label: "Expérience" },
      { key: "training.title", label: "Formations données" },
      { key: "skills.title", label: "Compétences" },
      { key: "education.title", label: "Diplômes et langues" },
      { key: "languages.title", label: "Langues" },
      { key: "more.title", label: "Compléments" },
    ],
  },
  {
    title: "Contact",
    fields: [
      { key: "contact.title", label: "Titre" },
      { key: "contact.question", label: "Première phrase" },
      { key: "contact.invite", label: "Deuxième phrase" },
      { key: "contact.email", label: "E-mail" },
      { key: "contact.phone", label: "Téléphone" },
      { key: "contact.whatsapp", label: "Lien WhatsApp" },
      { key: "cv.button", label: "Bouton du CV" },
      { key: "cv.title", label: "Titre de la liste des CV" },
    ],
  },
  {
    title: "Pages de projet",
    fields: [
      { key: "case.company", label: "Entreprise" },
      { key: "case.year", label: "Année" },
      { key: "case.role", label: "Rôle" },
      { key: "case.contribution", label: "Rôle, pour un travail d’équipe" },
      { key: "case.technologies", label: "Technologies" },
      { key: "case.context", label: "Contexte" },
      { key: "case.problem", label: "Problème" },
      { key: "case.actions", label: "Ce que j’ai fait" },
      { key: "case.aiFunctions", label: "Fonctions de l’IA" },
      { key: "case.result", label: "Résultat" },
      { key: "case.live", label: "Bouton vers le produit" },
      { key: "case.next", label: "Projet suivant" },
      { key: "case.open", label: "Bouton du projet suivant" },
      { key: "case.all", label: "Retour aux projets" },
    ],
  },
  {
    title: "Menu et pied de page",
    help: "Le lieu du pied de page se change dans Profil.",
    fields: [
      { key: "nav.home", label: "Accueil" },
      { key: "nav.projects", label: "Projets" },
      { key: "nav.experience", label: "Expérience" },
      { key: "nav.skills", label: "Compétences" },
      { key: "nav.contact", label: "Contact" },
      { key: "footer.top", label: "Haut de page" },
    ],
  },
];

// A saved text always wins. Without its English version, the French one is shown.
export function siteText(texts: Record<string, Copy> | undefined, key: TextKey, lang: keyof Copy): string {
  const copy: Copy = texts?.[key] ?? defaultTexts[key];
  return copy[lang].trim() || copy.fr;
}
