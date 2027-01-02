import { c, type Copy } from "./copy";

// What the guide knows about each project, taken from the texts of the site. It speaks for the owner, never judges him,
// and says so when the site does not give an answer.

// "to" is where the guide offers to go after the answer (see guide-places); an answer about a project leads to that project.
// "isDetailed": its page says more about it than the card of the home page.
// A detail of the capture, in percent of the picture as it is shown.
export type Spot = { x: number; y: number; w: number; h: number };
// "isModel": the owner approved these very words. The AI is shown them, to write like him, and can ask for one as it is.
// "items": the same answer, cut into cases to be read one by one.
export type Case = { name: Copy; text: Copy };
export type Topic = { question: Copy; answer: Copy; spot?: Spot; isHidden?: boolean; isModel?: boolean; items?: readonly Case[]; isDetailed?: boolean; places?: readonly string[]; to?: string };
export type Guide = { topics: Topic[]; keep: Copy };

const purpose = c("À quoi ça sert ?", "What is it for?");
const role = c("Son rôle ?", "His role?");
const ai = c("Et l’IA ?", "And the AI?");
const technical = c("Technique", "Technical");

// Two cases, each with the name of the project, so that they are read at a glance.
const aiCases: readonly Case[] = [
  {
    name: c("Safewings Gestock, application web pour les courtiers en assurance automobile", "Safewings Gestock, a web application for motor insurance brokers"),
    text: c("Importer des données y demandait plusieurs étapes et des contrôles à la main. Arthur EFFA a intégré une IA qui s’en charge. On dépose un fichier Excel, elle trie les données, crée les catégories manquantes et associe celles qui se ressemblent. L’utilisateur vérifie et valide. Un agent contrôle aussi les ventes, et un assistant répond aux utilisateurs.", "Importing data took several steps and manual checks. Arthur EFFA integrated an AI that takes care of it. You drop an Excel file, it sorts the data, creates the missing categories and matches the similar ones. The user checks and approves. An agent also checks sales, and an assistant answers users."),
  },
  {
    name: c("Business Consulting and Services, cabinet de conseil", "Business Consulting and Services, a consulting firm"),
    text: c("Arthur EFFA y a créé un assistant IA (Custom GPT) spécialisé dans le Code général des impôts 2025. Cet assistant répond à un problème fiscal précis et cite les articles qui justifient sa réponse. Il aide aussi à rédiger les business plans : une demi-journée au lieu de trois jours.", "Arthur EFFA created an AI assistant there (a Custom GPT), specialised in the 2025 General Tax Code. This assistant answers a specific tax problem and quotes the articles that support its answer. It also helps write business plans: half a day instead of three days."),
  },
];
const inOneText = (cases: readonly Case[]) => c(cases.map(({ name, text }) => `${name.fr} : ${text.fr}`).join(" "), cases.map(({ name, text }) => `${name.en}: ${text.en}`).join(" "));

// Questions about the owner himself, in the opening and wherever the star is. The hidden ones are only answered when asked.
export const ownerGuide: Guide = {
  topics: [
    { question: c("Il forme qui ?", "Who does he train?"), isHidden: true, isModel: true, to: "training", places: ["training"], answer: c("Arthur EFFA a formé 300 jeunes et environ 50 managers et cadres à Garoua, en 2026. Il a aussi formé une équipe chez BCS en 2025, et donné une conférence devant 150 personnes.", "Arthur EFFA trained 300 young people and about 50 managers and executives in Garoua, in 2026. He also trained a team at BCS in 2025, and gave a conference to 150 people.") },
    { question: c("Sur quoi ?", "On what?"), isHidden: true, to: "training", places: ["training"], answer: c("Les formations portent sur l’IA générative. Les jeunes l’utilisent pour créer, financer et promouvoir leurs projets. Les équipes apprennent à automatiser des tâches simples et à préparer des documents complexes.", "The training is about generative AI. Young people use it to create, fund and promote their projects. Teams learn to automate simple tasks and to prepare complex documents.") },
    { question: c("Qui est Arthur ?", "Who is Arthur?"), isModel: true, to: "experience", places: ["contact"], answer: c("Arthur EFFA est ingénieur logiciel, spécialisé en IA. Il a travaillé sur des projets dans l’assurance, la finance et le transport. Entré en stage chez IPS Engineering Africa en janvier 2026, il y est aujourd’hui responsable des systèmes d’information.", "Arthur EFFA is a software engineer specialising in AI. He has worked on projects in insurance, finance and transport. He joined IPS Engineering Africa as an intern in January 2026 and is now its head of information systems.") },
    { question: c("Son expérience en IA ?", "His AI experience?"), to: "safewings-gestock", places: ["projects", "others"], isModel: true, answer: inOneText(aiCases), items: aiCases },
    { question: c("Ses atouts ?", "His strengths?"), isModel: true, places: ["experience"], answer: c("Arthur EFFA suit un projet du besoin à la livraison : cahier des charges, maquettes, développement et tests. Il écoute les utilisateurs et coordonne l’équipe. Il forme ensuite les personnes qui utilisent les outils.", "Arthur EFFA follows a project from the need to the delivery: specifications, mock-ups, development and tests. He listens to users and coordinates the team. He then trains the people who use the tools.") },
    { question: c("Ses projets ?", "His projects?"), isHidden: true, isModel: true, to: "projects", places: ["projects", "others"], answer: c("Arthur EFFA a travaillé sur des logiciels de finance et d’assurance, une application de VTC et un outil qui surveille des sites web. Selon le projet, il a rédigé le cahier des charges, conçu les maquettes, développé ou coordonné l’équipe.", "Arthur EFFA has worked on finance and insurance software, a ride-hailing app and a tool that monitors websites. Depending on the project, he wrote the specifications, designed the mock-ups, developed or coordinated the team.") },
    { question: c("Son poste ?", "His job?"), isHidden: true, isModel: true, to: "experience", places: ["experience"], answer: c("Arthur EFFA est responsable des systèmes d’information chez IPS Engineering Africa depuis juillet 2026. Il pilote l’équipe, suit les services informatiques et accompagne les collaborateurs. Il travaille aussi sur des produits IA.", "Arthur EFFA has been head of information systems at IPS Engineering Africa since July 2026. He leads the team, monitors IT services and supports colleagues. He also works on AI products.") },
    { question: technical, isHidden: true, isModel: true, to: "skills", places: ["skills"], answer: c("Arthur EFFA conçoit des bases de données, développe des applications web et crée des API. Il utilise notamment Python, Next.js et PostgreSQL. Il y ajoute des agents IA et des automatisations quand le projet en a besoin.", "Arthur EFFA designs databases, develops web applications and builds APIs. He uses Python, Next.js and PostgreSQL, among others. He adds AI agents and automation when the project needs them.") },
    { question: c("Ses études ?", "His education?"), isHidden: true, isModel: true, to: "skills", places: ["skills"], answer: c("Arthur EFFA a obtenu son diplôme d’ingénieur en génie logiciel en 2026, après une licence en informatique. Il parle français, et anglais au niveau B2.", "Arthur EFFA completed his engineering degree in software engineering in 2026, after a bachelor’s degree in computer science. He speaks French, and English at B2 level.") },
    { question: c("Le contacter ?", "Contact him?"), isHidden: true, to: "contact", places: ["contact"], answer: c("Par e-mail, téléphone, WhatsApp ou LinkedIn. Tout est en bas de cette page.", "By e-mail, phone, WhatsApp or LinkedIn. Everything is at the bottom of this page.") },
  ],
  keep: c("Arthur EFFA, ingénieur logiciel spécialisé en IA.", "Arthur EFFA, software engineer specialising in AI."),
};

export const guides: Partial<Record<string, Guide>> = {
  "sentinelle-uptime": {
    topics: [
      { question: purpose, spot: { x: 36.5, y: 32.5, w: 37.5, h: 20.5 }, answer: c("Sentinelle Uptime sert à voir les pannes avant les utilisateurs. L’outil surveille les sites, les adresses e-mail, les noms de domaine et le débit internet.", "Sentinelle Uptime is for seeing outages before users do. It monitors websites, e-mail addresses, domain names and internet speed.") },
      { question: role, isDetailed: true, answer: c("Arthur a créé cet outil. Il a aussi rédigé les procédures de maintenance et assure le support de premier niveau.", "Arthur created this tool. He also wrote the maintenance procedures and provides first-level support.") },
      { question: technical, isDetailed: true, answer: c("L’interface est en React et TypeScript, avec Vite. Les données sont dans Supabase et PostgreSQL.", "The interface uses React and TypeScript, with Vite. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a créé l’outil qui détecte les pannes avant que les utilisateurs ne les subissent.", "Arthur created the tool that detects outages before users are affected."),
  },
  "minerva-hq": {
    topics: [
      { question: purpose, spot: { x: 20.5, y: 35.6, w: 76.8, h: 13.3 }, answer: c("Minerva HQ aide les petites entreprises de services à savoir si un projet est rentable. L’application suit le budget, les factures et la trésorerie de chaque projet. Avant, ces entreprises le faisaient souvent dans Excel et voyaient les problèmes trop tard. Arthur EFFA y a travaillé en équipe.", "Minerva HQ helps small service businesses know whether a project is profitable. The application tracks the budget, invoices and cash flow of each project. Before, these businesses often did it in Excel and saw problems too late. Arthur EFFA worked on it as part of a team.") },
      { question: role, isDetailed: true, answer: c("Arthur EFFA a fusionné le chatbot et l’espace de travail IA de Minerva en une seule IA, accessible dans toute l’application. Il a également travaillé sur une version de la page de présentation. Ce projet a été réalisé en équipe.", "Arthur EFFA merged Minerva’s chatbot and AI workspace into a single AI, available throughout the application. He also worked on a version of the landing page. This project was carried out as a team.") },
      { question: ai, spot: { x: 75, y: 18.4, w: 8.1, h: 4.9 }, answer: c("L’IA de Minerva répond aux questions avec les chiffres de l’entreprise, par exemple « Ce projet est-il rentable ? ». Elle lit les factures et les reçus, et signale les dépassements de budget. Elle prépare aussi des factures et des relances, que l’utilisateur valide. Arthur EFFA a fusionné les deux anciennes IA de Minerva en une seule, dans un projet d’équipe.", "Minerva’s AI answers questions with the company’s figures, such as “Is this project profitable?”. It reads invoices and receipts, and reports budget overruns. It also prepares invoices and reminders, which the user approves. Arthur EFFA merged Minerva’s two former AIs into one, as part of a team project.") },
      { question: technical, isDetailed: true, answer: c("L’application utilise React et TypeScript pour l’interface, Supabase et PostgreSQL pour les données. L’IA s’appuie sur Google Gemini, qui utilise des outils pour consulter les données et préparer des opérations.", "The application uses React and TypeScript for the interface, Supabase and PostgreSQL for the data. The AI relies on Google Gemini, which uses tools to read the data and prepare operations.") },
    ],
    keep: c("Dans un projet d’équipe, Arthur EFFA a fusionné le chatbot et l’espace de travail IA de Minerva en une seule IA.", "In a team project, Arthur EFFA merged Minerva’s chatbot and AI workspace into a single AI."),
  },
  "droo-vtc": {
    topics: [
      { question: purpose, spot: { x: 39.5, y: 16, w: 21, h: 20 }, answer: c("Droo Mobility sert à réserver un véhicule avec chauffeur depuis son téléphone, à l’heure ou pour un trajet précis.", "Droo Mobility is for booking a car with a driver from a phone, by the hour or for a set trip.") },
      { question: role, isDetailed: true, answer: c("Arthur a rédigé le cahier des charges, conçu les maquettes et coordonné l’équipe, dont deux stagiaires qu’il a encadrés.", "Arthur wrote the specifications, designed the mock-ups and coordinated the team, including two interns he supervised.") },
      { question: ai, answer: c("Un agent IA est prévu dans la version 2, pour le support, la réservation et la recherche de véhicules.", "An AI agent is planned for version 2, for support, booking and vehicle search.") },
      { question: technical, isDetailed: true, answer: c("L’application est en Flutter. Les données sont dans Supabase et PostgreSQL.", "The app is built with Flutter. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a conçu cette application de VTC et coordonné l’équipe jusqu’aux tests bêta.", "Arthur designed this ride-hailing app and coordinated the team through to beta testing."),
  },
  "safewings-gestock": {
    topics: [
      { question: purpose, spot: { x: 10, y: 25, w: 30, h: 16 }, answer: c("Safewings Gestock sert à gérer les ventes des courtiers en assurance, avec moins de saisies à la main et moins d’erreurs.", "Safewings Gestock is for managing the sales of insurance brokers, with less manual input and fewer errors.") },
      { question: role, isDetailed: true, answer: c("Arthur a conçu la base de données, développé le module de vente d’assurances, puis intégré l’IA.", "Arthur designed the database, built the insurance sales module, then integrated the AI.") },
      { question: ai, answer: c("L’IA trie les données d’un fichier Excel importé et propose les catégories manquantes. Un agent vérifie les ventes et les crée seulement après l’accord d’une personne. Un assistant répond aux utilisateurs.", "The AI sorts the data of an imported Excel file and suggests the missing categories. One agent checks sales and creates them only once a person agrees. An assistant answers users.") },
      { question: technical, isDetailed: true, answer: c("Chaque courtier ne voit que ses données. Elles sont isolées avec RLS et RBAC, sur PostgreSQL et Supabase.", "Each broker only sees their own data. It is isolated with RLS and RBAC, on PostgreSQL and Supabase.") },
    ],
    keep: c("Arthur a intégré un agent IA qui vérifie les ventes d’assurance et ne les crée qu’avec l’accord d’une personne.", "Arthur integrated an AI agent that checks insurance sales and only creates them once a person agrees."),
  },
  "agents-business-plans": {
    topics: [
      { question: purpose, answer: c("Cet assistant répond aux questions fiscales des consultants. Il aide aussi à rédiger les business plans : une demi-journée au lieu de trois jours.", "This assistant answers the consultants’ tax questions. It also helps write business plans: half a day instead of three days.") },
      { question: role, isDetailed: true, answer: c("Arthur a créé l’assistant, puis formé l’équipe pendant plusieurs jours.", "Arthur created the assistant, then trained the team over several days.") },
      { question: ai, answer: c("L’assistant s’appuie sur le Code général des impôts 2025. Il adapte sa réponse au problème posé et cite les articles utilisés.", "The assistant relies on the 2025 General Tax Code. It adapts its answer to the problem and quotes the articles used.") },
      { question: technical, isDetailed: true, answer: c("L’assistant est un Custom GPT avec du RAG : il s’appuie sur des documents pour répondre.", "The assistant is a Custom GPT with RAG: it relies on documents to answer.") },
    ],
    keep: c("Arthur a créé un assistant IA qui ramène la production d’un business plan de trois jours à une demi-journée.", "Arthur created an AI assistant that brings the production of a business plan from three days down to half a day."),
  },
  "seavantis": {
    topics: [
      { question: purpose, answer: c("SEAVANTIS sert à simplifier les documents et la logistique du commerce maritime. C’est un prototype fonctionnel.", "SEAVANTIS is for simplifying the documents and logistics of maritime trade. It is a functional prototype.") },
      { question: role, isDetailed: true, answer: c("Arthur a conçu et co-développé l’extraction des données. Il a aussi travaillé sur le suivi des expéditions et les factures automatiques.", "Arthur designed and co-developed the data extraction. He also worked on shipment tracking and automatic invoices.") },
      { question: ai, answer: c("L’outil lit les Bills of Lading par OCR et NLP, et en extrait les données automatiquement.", "The tool reads Bills of Lading with OCR and NLP, and extracts their data automatically.") },
      { question: technical, isDetailed: true, answer: c("Le prototype utilise l’OCR, le NLP et l’automatisation.", "The prototype uses OCR, NLP and automation.") },
    ],
    keep: c("Arthur a conçu et co-développé l’extraction automatique des données des documents du commerce maritime.", "Arthur designed and co-developed the automatic extraction of data from maritime trade documents."),
  },
  "parlym-stocks": {
    topics: [
      { question: purpose, answer: c("L’application est pensée pour gérer les stocks de matériel et de gasoil de Parlym Cameroun.", "The application is designed for managing the equipment and diesel stocks of Parlym Cameroun.") },
      { question: role, isDetailed: true, answer: c("Arthur a recueilli les besoins, rédigé le cahier des charges et conçu les maquettes de l’application.", "Arthur gathered the needs, wrote the specifications and designed the mock-ups of the application.") },
    ],
    keep: c("Arthur a cadré une application de gestion des stocks de matériel et de gasoil, du besoin jusqu’aux maquettes.", "Arthur scoped an application for managing equipment and diesel stocks, from the needs to the mock-ups."),
  },
  "ova-recettes": {
    topics: [
      { question: purpose, answer: c("Cette application web facilite la collecte et la ventilation des recettes.", "This web application makes it easier to collect and allocate revenue.") },
      { question: role, isDetailed: true, answer: c("Pendant son stage, Arthur a modélisé les processus, créé les API, géré les accès par rôles, puis tout testé et documenté.", "During his internship, Arthur modelled the processes, built the APIs, managed role-based access, then tested and documented it all.") },
      { question: technical, isDetailed: true, answer: c("Les API sont en Django REST Framework, avec des accès par rôles. Elles sont documentées avec Swagger.", "The APIs use Django REST Framework, with role-based access. They are documented with Swagger.") },
    ],
    keep: c("Arthur a créé, testé et documenté les API d’une application de collecte des recettes.", "Arthur built, tested and documented the APIs of a revenue collection application."),
  },
  "pakazure": {
    topics: [
      { question: purpose, answer: c("Ces assistants aident les services du port dans leurs opérations. Les rapports prennent moins de temps et contiennent moins d’erreurs.", "These assistants help the port departments in their operations. Reports take less time and contain fewer errors.") },
      { question: role, isDetailed: true, answer: c("Arthur a contribué aux assistants, automatisé les rapports et accompagné une quinzaine de collaborateurs dans leur usage de l’IA.", "Arthur contributed to the assistants, automated the reports and helped about fifteen colleagues use AI.") },
      { question: ai, answer: c("Des Custom GPTs, reliés à n8n, génèrent les rapports automatiquement.", "Custom GPTs, together with n8n, generate the reports automatically.") },
      { question: technical, isDetailed: true, answer: c("Le projet s’appuie sur n8n et des Custom GPTs.", "The project relies on n8n and Custom GPTs.") },
    ],
    keep: c("Arthur a contribué à des assistants pour les opérations portuaires et automatisé la production des rapports.", "Arthur contributed to assistants for port operations and automated the production of reports."),
  },
};

export const owner = "arthur";
export const guideOf = (about: string): Guide | undefined => (about === owner ? ownerGuide : guides[about]);

// The answers the owner approved, in the order the AI is shown them: "model/0" is the first one.
export const models = ownerGuide.topics.filter(({ isModel }) => isModel);
