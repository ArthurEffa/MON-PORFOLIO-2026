import type { Project } from "./portfolio-content";
import { kribiPhoto, minervaScreen, drooScreen, safewingsScreen, sentinelleScreen } from "./portfolio-career";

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
    "en": "An AI workspace integrated into financial operations.",
    "fr": "Un workspace IA intégré aux opérations financières."
  },
  "actions": [
    {
      "en": "I contributed to the AI agent that creates invoices and accounting entries from instructions or supporting documents, calculating net amounts, VAT and withholding tax.",
      "fr": "J’ai participé à l’agent IA qui crée factures et écritures à partir de consignes ou de justificatifs, en calculant HT, TVA et retenues à la source."
    },
    {
      "en": "I coordinated the video tutorials published on YouTube.",
      "fr": "J’ai coordonné les tutoriels vidéo publiés sur YouTube."
    },
    {
      "en": "I ran the internal beta tests, then the fixes and improvements drawn from user feedback.",
      "fr": "J’ai mené les tests bêta internes, puis les corrections et évolutions issues des retours utilisateurs."
    }
  ],
  "context": {
    "en": "Development of the AI workspace and landing page of a financial management SaaS.",
    "fr": "Développement du workspace IA et de la page de présentation d’un SaaS de gestion financière."
  },
  "liveUrl": "https://hq.minervax.co",
  "featured": true,
  "subtitle": {
    "en": "AI workspace for a financial management SaaS.",
    "fr": "Workspace IA d’un SaaS de gestion financière."
  },
  "photo": minervaScreen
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
      "en": "I integrated a conversational agent and an assistant agent that verify sales, create them after human approval and help with analysis and support, all tested in an internal beta.",
      "fr": "J’ai intégré un agent conversationnel et un agent assistant qui vérifient les ventes, les créent après validation humaine et aident à l’analyse et au support, le tout testé en bêta interne."
    }
  ],
  "context": {
    "en": "A multi-tenant SaaS platform for insurance broker operations in the CIMA region.",
    "fr": "Une plateforme SaaS multi-tenant pour la gestion opérationnelle des courtiers en assurance de la zone CIMA."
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
  "name": "Agents IA pour le consulting",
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
      "en": "I created specialised GPT agents (RAG) on Cameroonian law and the General Tax Code.",
      "fr": "J’ai créé des agents GPT spécialisés (RAG) sur le droit camerounais et le Code général des impôts."
    },
    {
      "en": "I automated business plan production.",
      "fr": "J’ai automatisé la production des business plans."
    },
    {
      "en": "I trained the teams on these tools over several days.",
      "fr": "J’ai formé les équipes à ces outils pendant plusieurs jours."
    }
  ],
  "context": {
    "en": "Integrating generative AI into BCS consulting tasks in Douala.",
    "fr": "Intégration de l’IA générative dans les tâches de consulting de BCS à Douala."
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
  "photo": drooScreen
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
