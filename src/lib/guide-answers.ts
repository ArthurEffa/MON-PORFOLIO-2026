import { c, type Copy } from "./copy";

// What the guide knows about each project, taken from the texts of the site. It speaks for the owner, never judges him,
// and says so when the site does not give an answer.

// "to" is where the guide offers to go after the answer (see guide-places); an answer about a project leads to that project.
// "isDetailed": its page says more about it than the card of the home page.
// A detail of the capture, in percent of the picture as it is shown.
export type Spot = { x: number; y: number; w: number; h: number };
// "isModel": the owner approved these very words. The AI is shown them, to write like him.
export type Topic = { question: Copy; answer: Copy; spot?: Spot; isHidden?: boolean; isModel?: boolean; isDetailed?: boolean; places?: readonly string[]; to?: string };
export type Guide = { topics: Topic[]; keep: Copy };

const purpose = c("À quoi ça sert ?", "What is it for?");
const role = c("Son rôle ?", "His role?");
const ai = c("Et l’IA ?", "And the AI?");
const technical = c("Technique", "Technical");

// Questions about the owner himself, in the opening and wherever the star is. The hidden ones are only answered when asked.
export const ownerGuide: Guide = {
  topics: [
    { question: c("Il forme qui ?", "Who does he train?"), isHidden: true, to: "training", places: ["training"], answer: c("En 2026, à Garoua, il a formé 300 jeunes et environ 50 managers et cadres. Il a aussi formé une équipe chez BCS en 2025, et donné une conférence devant 150 personnes.", "In 2026, in Garoua, he trained 300 young people and about 50 managers and executives. He also trained a team at BCS in 2025, and gave a conference to 150 people.") },
    { question: c("Sur quoi ?", "On what?"), isHidden: true, to: "training", places: ["training"], answer: c("Sur l’IA générative. Les jeunes s’en servent pour créer, financer et promouvoir leurs projets. Chez BCS, il a accompagné l’équipe sur plusieurs jours.", "On generative AI. Young people use it to create, fund and promote their projects. At BCS, he supported the team over several days.") },
    { question: c("Qui est Arthur ?", "Who is Arthur?"), isModel: true, to: "experience", places: ["contact"], answer: c("Arthur EFFA est ingénieur logiciel, spécialisé en IA. Il a travaillé sur des projets dans l’assurance, la finance et le transport. Entré en stage chez IPS Engineering Africa en janvier 2026, il y est aujourd’hui responsable des systèmes d’information.", "Arthur EFFA is a software engineer specialising in AI. He has worked on projects in insurance, finance and transport. He joined IPS Engineering Africa as an intern in January 2026 and is now its head of information systems.") },
    { question: c("Son expérience en IA ?", "His AI experience?"), to: "safewings-gestock", places: ["projects", "others"], answer: c("Il a intégré des agents IA à Safewings Gestock et participé à celui de Minerva HQ. Il forme aussi les équipes à l’IA.", "He integrated AI agents into Safewings Gestock and contributed to the one in Minerva HQ. He also trains teams in AI.") },
    { question: c("Ses atouts ?", "His strengths?"), places: ["experience"], answer: c("L’écoute des utilisateurs, la rigueur et la pédagogie. Il relie les besoins d’un métier aux choix techniques.", "Listening to users, rigour and teaching. He connects business needs with technical choices.") },
    { question: c("Ses projets ?", "His projects?"), isHidden: true, to: "projects", places: ["projects", "others"], answer: c("Quatre projets sont présentés en détail : Minerva HQ, Safewings Gestock, Droo Mobility et Sentinelle Uptime.", "Four projects are shown in detail: Minerva HQ, Safewings Gestock, Droo Mobility and Sentinelle Uptime.") },
    { question: c("Son poste ?", "His job?"), isHidden: true, to: "experience", places: ["experience"], answer: c("Il est responsable des systèmes d’information chez IPS Engineering Africa. Il y cadre les projets et coordonne l’équipe.", "He is head of information systems at IPS Engineering Africa. He scopes projects and coordinates the team there.") },
    { question: technical, isHidden: true, to: "skills", places: ["skills"], answer: c("Agents IA, RAG, automatisation avec n8n, PostgreSQL et Supabase.", "AI agents, RAG, automation with n8n, PostgreSQL and Supabase.") },
    { question: c("Ses études ?", "His education?"), isHidden: true, to: "skills", places: ["skills"], answer: c("Il est ingénieur en génie logiciel. Il parle français, et anglais au niveau B2.", "He has a degree in software engineering. He speaks French, and English at B2 level.") },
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
      { question: purpose, spot: { x: 26, y: 37, w: 62, h: 13 }, answer: c("Minerva HQ sert à suivre l’argent d’une entreprise : ses revenus, ses dépenses et ses prévisions.", "Minerva HQ is for following a company’s money: its income, its expenses and its forecasts.") },
      { question: role, isDetailed: true, answer: c("C’est un travail d’équipe. Arthur a participé à l’agent IA, mené les tests bêta internes et suivi les corrections demandées par les utilisateurs.", "This is teamwork. Arthur contributed to the AI agent, ran the internal beta tests and followed up on the fixes users asked for.") },
      { question: ai, spot: { x: 12, y: 51.6, w: 13.5, h: 4.2 }, answer: c("À partir d’une consigne ou d’un justificatif, l’agent crée les factures et les écritures, et calcule la TVA.", "From an instruction or a receipt, the agent creates invoices and entries, and calculates VAT.") },
      { question: technical, isDetailed: true, answer: c("Le produit s’appuie sur Supabase, PostgreSQL et des modèles de langage.", "The product relies on Supabase, PostgreSQL and language models.") },
    ],
    keep: c("En équipe, Arthur a participé à l’agent IA qui crée les factures et les écritures comptables.", "As part of a team, Arthur contributed to the AI agent that creates invoices and accounting entries."),
  },
  "droo-vtc": {
    topics: [
      { question: purpose, spot: { x: 3, y: 47, w: 79, h: 33 }, answer: c("Droo Mobility sert à réserver un véhicule avec chauffeur depuis son téléphone, à l’heure ou pour un trajet précis.", "Droo Mobility is for booking a car with a driver from a phone, by the hour or for a set trip.") },
      { question: role, isDetailed: true, answer: c("Arthur a rédigé le cahier des charges, conçu les maquettes et coordonné l’équipe, dont deux stagiaires qu’il a encadrés.", "Arthur wrote the specifications, designed the mock-ups and coordinated the team, including two interns he supervised.") },
      { question: ai, answer: c("Un agent IA est prévu dans la version 2, pour le support, la réservation et la recherche de véhicules.", "An AI agent is planned for version 2, for support, booking and vehicle search.") },
      { question: technical, isDetailed: true, answer: c("L’application est en Flutter. Les données sont dans Supabase et PostgreSQL.", "The app is built with Flutter. The data is in Supabase and PostgreSQL.") },
    ],
    keep: c("Arthur a conçu cette application de VTC et coordonné l’équipe jusqu’aux tests bêta.", "Arthur designed this ride-hailing app and coordinated the team through to beta testing."),
  },
  "safewings-gestock": {
    topics: [
      { question: purpose, spot: { x: 10, y: 25, w: 30, h: 16 }, answer: c("Safewings Gestock sert à gérer les ventes des courtiers en assurance, avec moins de saisies à la main et moins d’erreurs.", "Safewings Gestock is for managing the sales of insurance brokers, with less manual input and fewer errors.") },
      { question: role, isDetailed: true, answer: c("Arthur a conçu la base de données, développé le module de vente d’assurances et intégré les agents IA.", "Arthur designed the database, built the insurance sales module and integrated the AI agents.") },
      { question: ai, answer: c("Les agents vérifient les ventes et les créent seulement après l’accord d’une personne. Ils aident aussi à l’analyse et au support.", "The agents check sales and create them only once a person agrees. They also help with analysis and support.") },
      { question: technical, isDetailed: true, answer: c("Chaque courtier ne voit que ses données. Elles sont isolées avec RLS et RBAC, sur PostgreSQL et Supabase.", "Each broker only sees their own data. It is isolated with RLS and RBAC, on PostgreSQL and Supabase.") },
    ],
    keep: c("Arthur a intégré des agents IA qui vérifient les ventes d’assurance et ne les créent qu’avec l’accord d’une personne.", "Arthur integrated AI agents that check insurance sales and only create them once a person agrees."),
  },
  "agents-business-plans": {
    topics: [
      { question: purpose, answer: c("Ces agents servent à produire les business plans plus vite : une demi-journée au lieu de trois jours.", "These agents are for producing business plans faster: half a day instead of three days.") },
      { question: role, isDetailed: true, answer: c("Arthur a créé les agents, automatisé la production des business plans et formé les équipes pendant plusieurs jours.", "Arthur created the agents, automated the production of business plans and trained the teams over several days.") },
      { question: ai, answer: c("Ce sont des agents GPT spécialisés sur le droit camerounais et le Code général des impôts.", "They are GPT agents specialised in Cameroonian law and the General Tax Code.") },
      { question: technical, isDetailed: true, answer: c("Les agents sont des Custom GPTs avec du RAG : ils s’appuient sur des documents pour répondre.", "The agents are Custom GPTs with RAG: they rely on documents to answer.") },
    ],
    keep: c("Arthur a créé des agents IA qui ramènent la production d’un business plan de trois jours à une demi-journée.", "Arthur created AI agents that bring the production of a business plan from three days down to half a day."),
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
