import { c } from "./copy";
import type { PhotoItem, TimelineItem, TrainingItem } from "./portfolio-content";
import portrait from "@/assets/arthur-effa-portrait.png.asset.json";
import jciaPresentation from "@/assets/jcia-2025-presentation.jpg.asset.json";
import jciaPanel from "@/assets/jcia-2025-panel.jpg.asset.json";
import jciaGroupe from "@/assets/jcia-2025-groupe.jpg.asset.json";
import garouaGroupe from "@/assets/garoua-2026-groupe.jpg.asset.json";
import garouaCfpMbs from "@/assets/garoua-2026-cfp-mbs.jpg.asset.json";
import garouaSession from "@/assets/garoua-2026-session.jpg.asset.json";
import garouaAtelier from "@/assets/garoua-2026-atelier.jpg.asset.json";
import kribiAccompagnement from "@/assets/kribi-2024-accompagnement.jpg.asset.json";
import soutenance from "@/assets/soutenance-2026.jpg.asset.json";
import safewings from "@/assets/safewings-gestock.webp.asset.json";
import sentinelle from "@/assets/sentinelle-uptime.webp.asset.json";

export const jciaPhotos: PhotoItem[] = [
  {
    url: jciaPresentation.url,
    width: 965,
    height: 575,
    alt: c(
      "Arthur EFFA présentant sur scène lors des Journées Camerounaises de l’Intelligence Artificielle (JCIA 2025)",
      "Arthur EFFA presenting on stage at the Cameroonian Artificial Intelligence Days (JCIA 2025)",
    ),
    caption: c("Présentation sur scène · JCIA 2025", "Stage presentation · JCIA 2025"),
  },
  {
    url: jciaPanel.url,
    width: 1060,
    height: 570,
    alt: c(
      "Arthur EFFA à la table des panélistes lors des JCIA 2025 à l’ENSPY",
      "Arthur EFFA on the panellists table at JCIA 2025 at ENSPY",
    ),
    caption: c("Table ronde des panélistes · ENSPY", "Panellists roundtable · ENSPY"),
  },
  {
    url: jciaGroupe.url,
    width: 1020,
    height: 517,
    alt: c(
      "Photo de groupe des Journées Camerounaises de l’Intelligence Artificielle (JCIA 2025)",
      "Group photo at the Cameroonian Artificial Intelligence Days (JCIA 2025)",
    ),
    caption: c("Photo officielle · JCIA 2025", "Official group photo · JCIA 2025"),
  },
];

export const garouaPhotos: PhotoItem[] = [
  {
    url: garouaGroupe.url,
    width: 1600,
    height: 1000,
    alt: c(
      "Photo de groupe lors de la formation en intelligence artificielle de Garoua",
      "Group photo at the artificial intelligence training in Garoua",
    ),
    caption: c("Photo de groupe · Garoua", "Group photo · Garoua"),
  },
  {
    url: garouaCfpMbs.url,
    width: 1222,
    height: 1536,
    alt: c(
      "Arthur EFFA et un homme devant la bannière de la formation au CFP-MBS, à Garoua",
      "Arthur EFFA and another man by the training banner at CFP-MBS in Garoua",
    ),
    caption: c("Devant le CFP-MBS · Garoua", "At CFP-MBS · Garoua"),
  },
  {
    url: garouaSession.url,
    width: 1080,
    height: 608,
    alt: c(
      "Participants et intervenants réunis en salle pendant la formation de Garoua",
      "Participants and speakers gathered in the training room in Garoua",
    ),
    caption: c("Session de formation · Garoua", "Training session · Garoua"),
  },
  {
    url: garouaAtelier.url,
    width: 1600,
    height: 1000,
    alt: c(
      "Participants travaillant sur leurs ordinateurs pendant un atelier pratique à Garoua",
      "Participants working on their laptops during a practical workshop in Garoua",
    ),
    caption: c("Atelier pratique · Garoua", "Practical workshop · Garoua"),
  },
];

export const kribiPhoto: PhotoItem = {
  url: kribiAccompagnement.url,
  width: 1600,
  height: 1116,
  alt: c(
    "Accompagnement d'un collaborateur devant un ordinateur portable au Port Autonome de Kribi",
    "Supporting a colleague at a laptop at the Port Autonome de Kribi",
  ),
  caption: c(
    "Accompagnement d'un collaborateur · Port Autonome de Kribi",
    "Supporting a colleague · Port Autonome de Kribi",
  ),
};

export const soutenancePhoto: PhotoItem = {
  url: soutenance.url,
  width: 700,
  height: 1044,
  alt: c("Arthur EFFA en tenue de cérémonie à l’occasion de sa soutenance", "Arthur EFFA in ceremonial attire at his graduation defence"),
  caption: c("Soutenance · Diplôme d’ingénieur", "Graduation defence · Engineering degree"),
};

// The screens of Minerva's public page, with its own example data. The first one is the cover.
export const minervaScreens: [PhotoItem, ...PhotoItem[]] = [
  {
    url: "/images/projets/minerva-budget.webp", width: 2880, height: 1800,
    alt: c("Minerva HQ : budget d’un projet, avec son coût, son prix de vente et sa marge", "Minerva HQ: budget of a project, with its cost, selling price and margin"),
    caption: c("Le budget et la marge d’un projet", "The budget and margin of a project"),
  },
  {
    url: "/images/projets/minerva-factures.webp", width: 2880, height: 1800,
    alt: c("Minerva HQ : liste des factures, avec les montants à encaisser et en retard", "Minerva HQ: list of invoices, with the amounts due and overdue"),
    caption: c("Les factures à encaisser et en retard", "The invoices due and overdue"),
  },
  {
    url: "/images/projets/minerva-tresorerie.webp", width: 2880, height: 1800,
    alt: c("Minerva HQ : revenus, dépenses et solde prévus pour le mois suivant", "Minerva HQ: expected income, expenses and balance for the next month"),
    caption: c("Les prévisions de trésorerie du mois suivant", "The cash flow forecast for the next month"),
  },
  {
    url: "/images/projets/minerva-relance.webp", width: 1784, height: 1116,
    alt: c("Minerva HQ : relance de facture préparée par l’IA, à vérifier avant l’envoi", "Minerva HQ: invoice reminder prepared by the AI, to check before sending"),
    caption: c("Une relance préparée par l’IA, à vérifier avant l’envoi", "A reminder prepared by the AI, to check before sending"),
  },
];
// The client's screens in the proportions of the home card, so the phones are not cut.
export const drooScreen: PhotoItem = {
  url: "/images/projets/droo-carte.webp", width: 2220, height: 1200,
  alt: c("Droo Mobility : fiche d’un véhicule, devis et suivi du chauffeur sur la carte", "Droo Mobility: vehicle details, quote and driver tracking on the map"),
  caption: c("L’espace client", "The client area"),
};
// Three screens of the app per image, with example data. They fill the project page.
export const drooScreens: PhotoItem[] = [
  {
    url: "/images/projets/droo-client.webp", width: 2880, height: 1800,
    alt: c("Droo Mobility, espace client : fiche d’un véhicule, devis et suivi du chauffeur sur la carte", "Droo Mobility, client area: vehicle details, quote and driver tracking on the map"),
    caption: c("L’espace client", "The client area"),
  },
  {
    url: "/images/projets/droo-chauffeur.webp", width: 2880, height: 1800,
    alt: c("Droo Mobility, espace chauffeur : nouvelle course, guidage et recharge du solde", "Droo Mobility, driver area: new ride, navigation and balance top-up"),
    caption: c("L’espace chauffeur", "The driver area"),
  },
  {
    url: "/images/projets/droo-proprietaire.webp", width: 2880, height: 1800,
    alt: c("Droo Mobility, espace propriétaire : photo du véhicule, relevé avant la remise et revenus", "Droo Mobility, owner area: vehicle photo, condition report before handover and income"),
    caption: c("L’espace propriétaire", "The owner area"),
  },
];
export const safewingsScreen: PhotoItem = {
  url: safewings.url, width: 1882, height: 918,
  alt: c("Page de connexion de Safewings Gestock", "Safewings Gestock sign-in page"),
  caption: c("Safewings Gestock · Connexion au SaaS", "Safewings Gestock · SaaS sign-in"),
};
// Client domains, dates and incident details are blurred out of this screenshot.
export const sentinelleScreen: PhotoItem = {
  url: sentinelle.url, width: 1899, height: 881,
  alt: c(
    "Tableau de supervision Sentinelle Uptime, noms de domaine et incidents masqués",
    "Sentinelle Uptime monitoring dashboard with domain names and incidents hidden",
  ),
  caption: c("Sentinelle Uptime · Tableau de supervision", "Sentinelle Uptime · Monitoring dashboard"),
};

export const portraitPhoto: PhotoItem = {
  url: portrait.url,
  width: 1538,
  height: 1022,
  alt: c("Portrait d’Arthur EFFA", "Portrait of Arthur EFFA"),
  caption: c("Portrait", "Portrait"),
};

export const garoua = c(
  "300 jeunes formés à l’IA générative pour créer, financer, développer et promouvoir leurs projets. Environ 50 managers et cadres ont aussi été formés.",
  "300 young people trained in generative AI to create, fund, develop and promote their projects. About 50 managers and executives were also trained.",
);
export const bcsTeam = c(
  "Une équipe formée à l’IA générative et accompagnée sur plusieurs jours.",
  "A team trained in generative AI and supported over several days.",
);

export const training: TrainingItem[] = [
  {
    id: "garoua-2026",
    title: "Garoua · 2026",
    kind: c("Formation IA", "AI training"),
    text: garoua,
    photos: garouaPhotos,
  },
  {
    id: "bcs-2025",
    title: "BCS · 2025",
    kind: c("Formation IA", "AI training"),
    text: bcsTeam,
  },
  {
    id: "eisam-2026",
    title: "EISAM · 2026",
    kind: c("Conférence", "Conference"),
    text: c(
      "Conférence sur l’IA et les mathématiques, devant 150 participants.",
      "Conference on AI and mathematics, attended by 150 participants.",
    ),
  },
  {
    id: "enspy-jcia-2025",
    title: "ENSPY · JCIA 2025",
    kind: c("Panel", "Panel"),
    text: c(
      "Panéliste aux Journées Camerounaises de l’Intelligence Artificielle.",
      "Panellist at the Cameroonian Artificial Intelligence Days.",
    ),
    photos: jciaPhotos,
  },
];
export const bcsJob = c(
  "Assistant IA (Custom GPT) pour les questions fiscales et la rédaction des business plans.",
  "AI assistant (Custom GPT) for tax questions and for writing business plans.",
);
export const currentJob = c(
  "Pilotage de l’équipe, travail sur des produits IA, surveillance des services informatiques et accompagnement des collaborateurs.",
  "Leading the team, working on AI products, monitoring IT services and supporting colleagues.",
);
export const timeline: TimelineItem[] = [
  {
    "id": "exp-01",
    "date": "Depuis juillet 2026",
    "desc": currentJob,
    "role": {
      "en": "Head of information systems",
      "fr": "Responsable des systèmes d’information"
    },
    "dateEn": "Since July 2026",
    "company": "IPS Engineering Africa"
  },
  {
    "id": "exp-02",
    "date": "Janvier – Juillet 2026",
    "desc": {
      "en": "Safewings Gestock: multi-tenant SaaS for insurance brokers, AI agents and data security.",
      "fr": "Safewings Gestock : SaaS multi-tenant pour courtiers en assurance, agents IA et sécurité des données."
    },
    "role": {
      "en": "Software engineering internship · Graduation project",
      "fr": "Stage ingénieur logiciel · Projet de fin d’études"
    },
    "dateEn": "January – July 2026",
    "company": "IPS Engineering Africa",
    "projectId": "safewings-gestock"
  },
  {
    "id": "exp-04",
    "date": "Décembre 2025",
    "desc": bcsJob,
    "role": {
      "en": "AI consultant and trainer",
      "fr": "Consultant IA et formateur"
    },
    "dateEn": "December 2025",
    "company": "Business Consulting and Services",
    "projectId": "agents-business-plans"
  },
  {
    "id": "exp-05",
    "date": "Juillet – Septembre 2025",
    "desc": {
      "en": "Revenue collection and allocation application; tested and documented REST APIs.",
      "fr": "Application de collecte et ventilation des recettes ; API REST testées et documentées."
    },
    "role": {
      "en": "Junior backend developer intern",
      "fr": "Stagiaire développeur backend junior"
    },
    "dateEn": "July – September 2025",
    "company": "OVA Consulting",
    "projectId": "ova-recettes"
  },
  {
    "id": "exp-06",
    "date": "2025",
    "desc": {
      "en": "Maritime logistics prototype integrating OCR and NLP.",
      "fr": "Prototype de gestion logistique maritime intégrant OCR et NLP."
    },
    "role": {
      "en": "Design and co-development",
      "fr": "Conception et co-développement"
    },
    "dateEn": "2025",
    "company": "SEAVANTIS",
    "projectId": "seavantis"
  },
  {
    "id": "exp-07",
    "date": "2024 – 2025",
    "desc": {
      "en": "Accounting, administrative task and agency workflow analysis; automation and optimisation.",
      "fr": "Analyse des tâches comptables, administratives et des flux de l’agence ; automatisations et optimisation."
    },
    "role": {
      "en": "Process analyst",
      "fr": "Analyste des processus"
    },
    "dateEn": "2024 – 2025",
    "company": "BCS · Publicity and Design"
  },
  {
    "id": "exp-08",
    "date": "Juillet – Août 2024",
    "desc": {
      "en": "PAKAZURE digital assistants, automated reports and colleague support.",
      "fr": "Assistants numériques PAKAZURE, rapports automatisés et support aux collaborateurs."
    },
    "role": {
      "en": "Digital integration intern",
      "fr": "Stagiaire en intégration numérique"
    },
    "dateEn": "July – August 2024",
    "company": "Port Autonome de Kribi",
    "projectId": "pakazure"
  }
];
