import { c } from "./copy";
import type { EducationItem, ProfileContent, SiteSettings } from "./portfolio-content";
import cvProject from "@/assets/cv-project.asset.json";
import cvProduct from "@/assets/cv-product.asset.json";
import cvSupport from "@/assets/cv-support.asset.json";

export const defaultProfile: ProfileContent = {
  name: "Arthur Effa",
  fullName: "Arthur Junior Effa Mekinda",
  "title": {
    "en": "Software engineer · AI",
    "fr": "Ingénieur logiciel · IA"
  },
  "role": {
    "en": "Software engineer · Douala",
    "fr": "Ingénieur logiciel · Douala"
  },
  "intro": {
    "en": "I build AI into business management software.",
    "fr": "J’intègre l’IA dans les logiciels de gestion des entreprises."
  },
  "proof": {
    "en": "AI agents built into financial management and insurance SaaS · ≈ 350 people trained in generative AI.",
    "fr": "Agents IA intégrés à des SaaS de gestion financière et d’assurance · ≈ 350 personnes formées à l’IA générative."
  },
  "aboutIntro": {
    "en": "I am a software engineer and head of information systems at IPS Engineering Africa in Douala.",
    "fr": "Je suis ingénieur en génie logiciel et responsable des systèmes d’information d’IPS Engineering Africa, à Douala."
  },
  "aboutWork": [
    {
      "en": "My full-stack background connects business needs with technical decisions. I scope projects, coordinate a five-person multidisciplinary team and report to management every week.",
      "fr": "Mon socle Full Stack me permet de faire le lien entre les besoins métiers et les choix techniques. Je cadre les projets, coordonne une équipe pluridisciplinaire de cinq personnes et rends compte chaque semaine à la direction."
    },
    {
      "en": "Testing with colleagues, systematic documentation, human approval for sensitive AI actions and user support are part of my working practice.",
      "fr": "Tests avec les collaborateurs, documentation systématique, validation humaine des actions IA sensibles et accompagnement des utilisateurs font partie de ma pratique."
    }
  ],
  "contactIntro": {
    "en": "Open to opportunities in software engineering and AI.",
    "fr": "Ouvert aux opportunités en ingénierie logicielle et IA."
  },
  "contactContext": {
    "en": "Artificial intelligence · Automation · Software engineering · IT project leadership · Training",
    "fr": "Intelligence artificielle · Automatisation · Ingénierie logicielle · Pilotage de projets IT · Formation"
  },
  "email": "effajunior237@gmail.com",
  "phone": "+237 6 90 90 30 45",
  "location": {
    "en": "Douala, Cameroon",
    "fr": "Douala, Cameroun"
  },
  "linkedinUrl": "https://www.linkedin.com/in/arthur-effa/",
  "languages": {
    "en": "French · English B2",
    "fr": "Français · Anglais B2"
  },
  "principles": [
    {
      "en": "User listening and product thinking",
      "fr": "Écoute des utilisateurs et sens du produit"
    },
    {
      "en": "Analysis, rigour and prioritisation",
      "fr": "Analyse, rigueur et priorisation"
    },
    {
      "en": "Teaching and change management",
      "fr": "Pédagogie et conduite du changement"
    }
  ],
  "facts": [
    {
      "label": {
        "en": "Current role",
        "fr": "Poste actuel"
      },
      "value": {
        "en": "Head of information systems, IPS Engineering Africa",
        "fr": "Responsable des systèmes d’information, IPS Engineering Africa"
      }
    },
    {
      "label": {
        "en": "AI practice",
        "fr": "Pratique de l’IA"
      },
      "value": {
        "en": "AI agents, RAG, Custom GPTs, automation with n8n",
        "fr": "Agents IA, RAG, Custom GPTs, automatisation avec n8n"
      }
    },
    {
      "label": {
        "en": "Education",
        "fr": "Formation"
      },
      "value": {
        "en": "Engineering degree in software engineering — École Nationale Supérieure Polytechnique de Douala, 2023–2026",
        "fr": "Diplôme d’ingénieur en génie logiciel — École Nationale Supérieure Polytechnique de Douala, 2023–2026"
      }
    },
    {
      "label": {
        "en": "Languages",
        "fr": "Langues"
      },
      "value": {
        "en": "French · English B2",
        "fr": "Français · Anglais B2"
      }
    },
    {
      "label": {
        "en": "Location",
        "fr": "Lieu"
      },
      "value": {
        "en": "Douala, Cameroon",
        "fr": "Douala, Cameroun"
      }
    }
  ],
  "results": [
    {
      "label": {
        "en": "Business plan production with GPT agents",
        "fr": "Production des business plans avec des agents GPT"
      },
      "value": {
        "en": "3 days → ½ day",
        "fr": "3 jours → ½ journée"
      }
    },
    {
      "label": {
        "en": "People trained in generative AI",
        "fr": "Personnes formées à l’IA générative"
      },
      "value": {
        "en": "≈ 350",
        "fr": "≈ 350"
      }
    },
    {
      "label": {
        "en": "Internal tasks handled faster after training",
        "fr": "Tâches internes traitées plus vite après formation"
      },
      "value": {
        "en": "1.5×",
        "fr": "1,5×"
      }
    }
  ],
  cvs: [
    { url: cvProduct.url, label: c("Développement de produits IA", "AI product development") },
    { url: cvProject.url, label: c("Pilotage de projets Data & IA", "Data & AI project leadership") },
    { url: cvSupport.url, label: c("Déploiement & support Data / IA", "Data / AI deployment & support") },
  ],
};

export const defaultEducation: EducationItem[] = [
  {
    id: "enspy-2023-2026",
    year: "2023–2026",
    title: c("Diplôme d’ingénieur en génie logiciel", "Engineering degree in software engineering"),
    school: "École Nationale Supérieure Polytechnique de Douala",
  },
  {
    id: "udouala-2019-2023",
    year: "2019–2023",
    title: c("Licence en informatique", "Bachelor’s degree in computer science"),
    school: "Université de Douala · Faculté des sciences",
  },
  {
    id: "vogt-2018",
    year: "2018",
    title: c("Baccalauréat D", "Baccalauréat D"),
    school: "Collège François-Xavier Vogt",
  },
];

export const defaultSettings: SiteSettings = {
  siteUrl: "https://arthureffa.lovable.app",
  ogImageUrl: "https://arthureffa.lovable.app/og-share.jpg",
  seoTitle: c(
    "Arthur Effa | Ingénieur logiciel, IA et projets IT",
    "Arthur Effa | Software engineering, AI and IT projects",
  ),
  seoDescription: c(
    "Ingénieur logiciel à Douala : agents IA intégrés aux logiciels de gestion, applications métier et pilotage de projets IT.",
    "Software engineer in Douala: AI agents built into management software, business applications and IT project leadership.",
  ),
  sections: {
    projects: true,
    training: true,
    skills: true,
    experiences: true,
    complementary: true,
    gallery: true,
  },
};
