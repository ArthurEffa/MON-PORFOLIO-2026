import type { Project } from "./portfolio-content";
import { kribiPhoto, minervaScreens, drooScreen, drooScreens, safewingsScreen, sentinelleScreen } from "./portfolio-career";

// Projects in display order: the four featured ones first, then the others.
export const projects: Project[] = [
{
  "id": "minerva-hq",
  "org": "IPS Engineering Africa",
  "name": "Minerva HQ",
  "role": {
    "en": "Head of information systems",
    "fr": "Responsable des systèmes d’information"
  },
  "tags": [
    "ia",
    "logiciel",
    "pilotage"
  ],
  "year": "2026",
  "media": {
    "en": "AI workspace screenshot",
    "fr": "Capture du workspace IA"
  },
  "tools": [
    "Agents IA",
    "LLM",
    "Tests bêta"
  ],
  "metric": {
    "en": "Integrated AI agent",
    "fr": "Agent IA intégré"
  },
  "result": {
    "en": "Minerva has a single AI, available throughout the application. Users open it without leaving their page and continue the same conversation from one page to another.",
    "fr": "Minerva dispose d’une IA unique, disponible dans toute l’application. L’utilisateur y accède sans quitter sa page et poursuit la même discussion d’une page à l’autre."
  },
  "actions": [
    {
      "en": "I merged Minerva’s chatbot and AI workspace into a single AI, available from every page of the application. This AI identifies the open page and the data on display, in order to give relevant answers. As a team, we then connected it to the database. It can therefore read the information and prepare operations, which the user approves. I also worked on a version of the landing page.",
      "fr": "J’ai fusionné le chatbot et l’espace de travail IA de Minerva en une seule IA, accessible depuis toutes les pages de l’application. Cette IA identifie la page ouverte et les données affichées, afin de donner des réponses adaptées. En équipe, nous l’avons ensuite connectée à la base de données. Elle peut ainsi consulter les informations et préparer des opérations, que l’utilisateur valide. J’ai également travaillé sur une version de la page de présentation."
    }
  ],
  "aiFunctions": [
    {
      "en": "Analysis of budgets, invoices and cash flow",
      "fr": "Analyse des budgets, des factures et de la trésorerie"
    },
    {
      "en": "Reading of invoices and receipts",
      "fr": "Lecture des factures et des reçus"
    },
    {
      "en": "Preparation of expenses, invoices and reminders, with user approval",
      "fr": "Préparation des dépenses, des factures et des relances, avec validation de l’utilisateur"
    }
  ],
  "context": {
    "en": "Minerva HQ is a financial management web application for small service businesses, such as agencies and consulting firms. It tracks the budget, invoices and cash flow of each project. An AI answers questions about the figures and sends an alert when a budget drifts.",
    "fr": "Minerva HQ est une application web de gestion financière pour les petites entreprises de services, comme les agences et les cabinets de conseil. Elle suit le budget, les factures et la trésorerie de chaque projet. Une IA répond aux questions sur les chiffres et alerte quand un budget dérape."
  },
  "liveUrl": "https://hq.minervax.co",
  "featured": true,
  "subtitle": {
    "en": "AI workspace for a financial management SaaS.",
    "fr": "Workspace IA d’un SaaS de gestion financière."
  },
  "photo": minervaScreens[0],
  "photos": minervaScreens
},
{
  "id": "safewings-gestock",
  "org": "IPS Engineering Africa",
  "name": "Safewings Gestock",
  "role": {
    "en": "Software engineering intern · Graduation project",
    "fr": "Stagiaire, Ingénieur logiciel · Projet de fin d’études"
  },
  "tags": [
    "ia",
    "logiciel",
    "si"
  ],
  "year": "2026",
  "media": {
    "en": "Insurance sales module screenshot",
    "fr": "Capture du module de vente d’assurances"
  },
  "tools": [
    "PostgreSQL",
    "Supabase",
    "RLS",
    "RBAC",
    "MySQL"
  ],
  "metric": {
    "en": "Multi-tenant SaaS",
    "fr": "SaaS multi-tenant"
  },
  "result": {
    "en": "Less manual input and fewer errors, traceable operations and isolated broker data.",
    "fr": "Saisies manuelles et erreurs réduites, opérations traçables et données des courtiers isolées."
  },
  "actions": [
    {
      "en": "I designed the multi-tenant data architecture, migrated the database from MySQL to PostgreSQL with versioned Supabase migrations, and secured access with RLS and RBAC.",
      "fr": "J’ai conçu l’architecture de données multi-tenant, migré la base de MySQL vers PostgreSQL avec des migrations versionnées sous Supabase, et sécurisé les accès par RLS et RBAC."
    },
    {
      "en": "I built the insurance sales module: suppliers, pricing agreements, revenue, automated remittances and traceability of certificates and pink cards.",
      "fr": "J’ai développé le module de vente d’assurances : fournisseurs, conventions tarifaires, chiffre d’affaires, reversements automatisés et traçabilité des attestations et cartes roses."
    },
    {
      "en": "I integrated an AI-assisted import. The user sends an Excel file, the AI sorts the data, suggests the missing categories and matches the similar ones. The user checks, then approves.",
      "fr": "J’ai intégré un import assisté par l’IA. L’utilisateur envoie son fichier Excel, l’IA trie les données, propose les catégories manquantes et associe celles qui se ressemblent. Il vérifie, puis il valide."
    },
    {
      "en": "I integrated an agent that checks insurance sales and creates them after human approval. It also provides analyses and recommendations.",
      "fr": "J’ai intégré un agent qui vérifie les ventes d’assurance et les crée après validation humaine. Il fournit aussi des analyses et des recommandations."
    },
    {
      "en": "I integrated an AI assistant that answers users. The agent and the assistant were tested in an internal beta.",
      "fr": "J’ai intégré un assistant IA qui répond aux utilisateurs. L’agent et l’assistant ont été testés en bêta interne."
    }
  ],
  "context": {
      "en": "A web application for the operations of motor insurance brokers in the CIMA region. Each broker has their own space.",
      "fr": "Une application web pour la gestion opérationnelle des courtiers en assurance automobile de la zone CIMA. Chaque courtier y a son propre espace."
    },
  "liveUrl": "https://gestock.saas.safewings-insur.cm/login",
  "featured": true,
  "subtitle": {
    "en": "Multi-tenant SaaS for insurance brokers in the CIMA region, with AI agents.",
    "fr": "SaaS multi-tenant pour courtiers en assurance de la zone CIMA, avec agents IA."
  },
  "photo": safewingsScreen
},
{
  "id": "agents-business-plans",
  "org": "Business Consulting and Services",
  "name": "Assistant IA pour le consulting",
  "role": {
    "en": "AI consultant and trainer · December 2025",
    "fr": "Consultant IA et formateur · Décembre 2025"
  },
  "tags": [
    "ia",
    "automatisation"
  ],
  "year": "2025",
  "media": {
    "en": "Anonymised business plan example",
    "fr": "Exemple anonymisé de business plan"
  },
  "tools": [
    "Custom GPTs",
    "RAG",
    "IA générative"
  ],
  "metric": {
    "en": "3 days → ½ day",
    "fr": "3 jours → ½ journée"
  },
  "result": {
    "en": "Business plan production reduced from 3 days to half a day.",
    "fr": "Production des business plans ramenée de 3 jours à une demi-journée."
  },
  "actions": [
    {
      "en": "I created an AI assistant (Custom GPT) that relies on the 2025 General Tax Code. It answers the consultants’ tax and legal questions, case by case, and quotes the articles used.",
      "fr": "J’ai créé un assistant IA (Custom GPT) qui s’appuie sur le Code général des impôts 2025. Il répond aux questions fiscales et juridiques des consultants, selon leur cas, et cite les articles utilisés."
    },
    {
      "en": "The assistant also helps write business plans from templates provided by the team.",
      "fr": "L’assistant aide aussi à rédiger des business plans à partir de modèles fournis par l’équipe."
    },
    {
      "en": "I trained the team on this tool over several days.",
      "fr": "J’ai formé l’équipe à cet outil pendant plusieurs jours."
    }
  ],
  "context": {
    "en": "Integrating generative AI into BCS consulting tasks.",
    "fr": "Intégration de l’IA générative dans les tâches de consulting de BCS."
  },
  "featured": true,
  "subtitle": {
    "en": "Three days of work, half a day of production.",
    "fr": "Trois jours de travail, une demi-journée de production."
  }
},
{
  "id": "droo-vtc",
  "org": "IPS Engineering Africa",
  "name": "Droo Mobility",
  "role": {
    "en": "Product design and five-person team leadership",
    "fr": "Conception et pilotage d’une équipe de cinq personnes"
  },
  "tags": [
    "pilotage"
  ],
  "year": "2026",
  "media": {
    "en": "Mobile application screenshots",
    "fr": "Captures de l’application mobile"
  },
  "tools": [
    "Cadrage produit",
    "Maquettes",
    "Recette"
  ],
  "metric": {
    "en": "Design & leadership",
    "fr": "Conception & pilotage"
  },
  "result": {
    "en": "Product scoped and delivery coordinated. The AI agent is planned for V2.",
    "fr": "Produit cadré et réalisation coordonnée. L’agent IA est prévu pour la V2."
  },
  "actions": [
    {
      "en": "I wrote the requirements, designed the mockups, planned the work and coordinated the team, including two interns I supervised.",
      "fr": "J’ai rédigé le cahier des charges, conçu les maquettes, planifié le travail et coordonné l’équipe, dont deux stagiaires que j’ai encadrés."
    },
    {
      "en": "I led acceptance and internal beta testing with colleagues, then the fixes before delivery.",
      "fr": "J’ai conduit la recette et les tests bêta internes avec les collaborateurs, puis les corrections avant livraison."
    },
    {
      "en": "I prepared V2, which plans an AI agent for support, bookings and vehicle search.",
      "fr": "J’ai préparé la V2, qui prévoit un agent IA pour le support, la réservation et la recherche de véhicules."
    }
  ],
  "context": {
    "en": "Design of a ride-hailing mobile application and launch of its implementation.",
    "fr": "Conception d’une application mobile de VTC et lancement de son implémentation."
  },
  "liveUrl": "https://droomobility.co",
  "featured": true,
  "subtitle": {
    "en": "Ride-hailing mobile app: design and leadership of a five-person team.",
    "fr": "Application mobile de VTC : conception et pilotage d’une équipe de cinq personnes."
  },
  "photo": drooScreen,
  "photos": drooScreens
},
{
  "id": "sentinelle-uptime",
  "org": "IPS Engineering Africa",
  "name": "Sentinelle Uptime",
  "role": {
    "en": "Creator of the internal monitoring tool",
    "fr": "Créateur de l’outil de supervision interne"
  },
  "tags": [
    "si",
    "logiciel"
  ],
  "year": "2026",
  "media": {
    "en": "Monitoring dashboard screenshot",
    "fr": "Capture du tableau de supervision"
  },
  "tools": [
    "Monitoring",
    "Support",
    "Documentation"
  ],
  "metric": {
    "en": "Proactive monitoring",
    "fr": "Supervision proactive"
  },
  "result": {
    "en": "Outages are detected before users are affected.",
    "fr": "Les pannes sont détectées avant que les utilisateurs ne les subissent."
  },
  "actions": [
    {
      "en": "I created a tool that monitors websites, email addresses, domain names and internet bandwidth.",
      "fr": "J’ai créé un outil qui surveille les sites, les adresses e-mail, les noms de domaine et le débit internet."
    },
    {
      "en": "I wrote the application maintenance procedures and provide daily first-line support.",
      "fr": "J’ai rédigé les procédures de maintenance des applications et j’assure le support quotidien de premier niveau."
    }
  ],
  "context": {
    "en": "Monitoring digital services for IPS and another group company.",
    "fr": "Supervision des services numériques d’IPS et d’une société du groupe."
  },
  "liveUrl": "https://sentinelleuptime.lovable.app",
  "featured": false,
  "subtitle": {
    "en": "Detect before users are affected.",
    "fr": "Détecter avant que les utilisateurs ne subissent."
  },
  "photo": sentinelleScreen
},
{
  "id": "pakazure",
  "org": "Port Autonome de Kribi · PAKAZURE",
  "name": "Digital Twin Assistant",
  "role": {
    "en": "Digital integration intern · July–August 2024",
    "fr": "Stagiaire, Intégration numérique · Juillet–août 2024"
  },
  "tags": [
    "ia",
    "automatisation",
    "si"
  ],
  "year": "2024",
  "media": {
    "en": "Approved report generation workflow diagram",
    "fr": "Schéma validé du flux de génération des rapports"
  },
  "tools": [
    "n8n",
    "Custom GPTs"
  ],
  "metric": {
    "en": "Automated reports",
    "fr": "Rapports automatisés"
  },
  "result": {
    "en": "Reduced report production time and errors.",
    "fr": "Temps de production des rapports et erreurs réduits."
  },
  "actions": [
    {
      "en": "I contributed to the assistants of the Digital Twin Assistant project.",
      "fr": "J’ai contribué au développement des assistants du projet Digital Twin Assistant."
    },
    {
      "en": "I automated report generation with n8n and Custom GPTs.",
      "fr": "J’ai automatisé la génération des rapports avec n8n et des Custom GPTs."
    },
    {
      "en": "I supported a department of about fifteen colleagues and helped them use AI in their day-to-day tasks.",
      "fr": "J’ai assuré le support d’un service d’une quinzaine de collaborateurs et les ai accompagnés dans leur usage de l’IA au quotidien."
    }
  ],
  "context": {
    "en": "Immersion in port departments to understand their operational needs.",
    "fr": "Immersion dans les services du port pour comprendre leurs besoins opérationnels."
  },
  "featured": false,
  "subtitle": {
    "en": "Assistants serving port operations.",
    "fr": "Des assistants au service des opérations portuaires."
  },
  "photo": kribiPhoto
},
{
  "id": "ova-recettes",
  "org": "OVA Consulting",
  "name": "Collecte & ventilation des recettes",
  "role": {
    "en": "Junior backend developer intern · July–September 2025",
    "fr": "Stagiaire, Développeur backend junior · Juillet–septembre 2025"
  },
  "tags": [
    "logiciel",
    "si"
  ],
  "year": "2025",
  "media": {
    "en": "Anonymised revenue management screenshot",
    "fr": "Capture anonymisée de la gestion des recettes"
  },
  "tools": [
    "Django REST Framework",
    "UML",
    "Swagger",
    "RBAC"
  ],
  "metric": {
    "en": "Documented REST API",
    "fr": "API REST documentée"
  },
  "result": {
    "en": "A revenue collection and allocation application, with tested and documented APIs.",
    "fr": "Une application de collecte et de ventilation des recettes, avec des API testées et documentées."
  },
  "actions": [
    {
      "en": "I modelled the processes and entities in UML.",
      "fr": "J’ai modélisé les processus et les entités en UML."
    },
    {
      "en": "I built the endpoints with Django REST Framework and managed role-based access.",
      "fr": "J’ai créé les endpoints avec Django REST Framework et géré les accès par rôles."
    },
    {
      "en": "I tested and documented the APIs with Swagger.",
      "fr": "J’ai testé et documenté les API avec Swagger."
    }
  ],
  "context": {
    "en": "Web application facilitating revenue collection and allocation.",
    "fr": "Application web facilitant la collecte et la ventilation des recettes."
  },
  "featured": false,
  "subtitle": {
    "en": "Structured revenue collection, controlled access.",
    "fr": "Des recettes mieux structurées, des accès maîtrisés."
  }
},
{
  "id": "parlym-stocks",
  "org": "Parlym Cameroun · IPS Engineering Africa",
  "name": "Stocks de matériel & gasoil",
  "role": {
    "en": "Product design and functional scoping",
    "fr": "Conception et cadrage fonctionnel"
  },
  "tags": [
    "pilotage"
  ],
  "year": "2026",
  "media": {
    "en": "Approved stock management mockups",
    "fr": "Maquettes validées de la gestion des stocks"
  },
  "tools": [
    "Cahier des charges",
    "Maquettes"
  ],
  "metric": {
    "en": "Scoping & mockups",
    "fr": "Cadrage & maquettes"
  },
  "result": {
    "en": "A specification and the application mockups.",
    "fr": "Un cahier des charges et les maquettes de l’application."
  },
  "actions": [
    {
      "en": "I gathered and scoped the requirements, then wrote the specification.",
      "fr": "J’ai recueilli et cadré les besoins, puis rédigé le cahier des charges."
    },
    {
      "en": "I designed the application mockups.",
      "fr": "J’ai conçu les maquettes de l’application."
    }
  ],
  "context": {
    "en": "Equipment and diesel stock management application for Parlym Cameroon.",
    "fr": "Application de gestion des stocks de matériel et de gasoil pour Parlym Cameroun."
  },
  "featured": false,
  "subtitle": {
    "en": "Scope the solution before building it.",
    "fr": "Cadrer la solution avant de la construire."
  }
},
{
  "id": "seavantis",
  "org": "Projet de commerce maritime",
  "name": "SEAVANTIS",
  "role": {
    "en": "Design and co-development of a prototype",
    "fr": "Conception et co-développement d’un prototype"
  },
  "tags": [
    "logiciel",
    "ia",
    "automatisation"
  ],
  "year": "2025",
  "media": {
    "en": "SEAVANTIS prototype screenshot",
    "fr": "Capture du prototype SEAVANTIS"
  },
  "tools": [
    "OCR",
    "NLP",
    "Automatisation"
  ],
  "metric": {
    "en": "Functional prototype",
    "fr": "Prototype fonctionnel"
  },
  "result": {
    "en": "A functional prototype designed to reduce costs and errors and improve transparency.",
    "fr": "Un prototype fonctionnel, pensé pour réduire les coûts et les erreurs et améliorer la transparence."
  },
  "actions": [
    {
      "en": "I designed and co-developed the automatic extraction of Bills of Lading data using OCR and NLP.",
      "fr": "J’ai conçu et co-développé l’extraction automatique des données des Bills of Lading par OCR et NLP."
    },
    {
      "en": "I worked on shipment tracking and automatic invoice generation.",
      "fr": "J’ai travaillé sur le suivi des expéditions et la génération automatique de factures."
    },
    {
      "en": "I took part in building a functional prototype.",
      "fr": "J’ai participé à la création d’un prototype fonctionnel."
    }
  ],
  "context": {
    "en": "A platform aiming to improve maritime trade logistics management.",
    "fr": "Plateforme visant à optimiser la gestion logistique dans le commerce maritime."
  },
  "featured": false,
  "subtitle": {
    "en": "Simplifying maritime trade documents.",
    "fr": "Simplifier les documents du commerce maritime."
  }
},
];
