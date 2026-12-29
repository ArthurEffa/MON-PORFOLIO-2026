-- Portfolio content and single-admin access. Applied through Lovable Cloud migrations.

CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_roles_user_id_idx ON public.user_roles (user_id);
CREATE POLICY "Users can read their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.projects (
  id text PRIMARY KEY,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.projects TO anon, authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE INDEX projects_position_idx ON public.projects (position, id);
CREATE POLICY "Public can read published projects" ON public.projects
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read projects" ON public.projects
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.experiences (
  id text PRIMARY KEY,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.experiences TO anon, authenticated;
GRANT ALL ON public.experiences TO service_role;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
CREATE INDEX experiences_position_idx ON public.experiences (position, id);
CREATE POLICY "Public can read published experiences" ON public.experiences
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read experiences" ON public.experiences
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.skills (
  id text PRIMARY KEY,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.skills TO anon, authenticated;
GRANT ALL ON public.skills TO service_role;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
CREATE INDEX skills_position_idx ON public.skills (position, id);
CREATE POLICY "Public can read published skills" ON public.skills
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read skills" ON public.skills
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.education_items (
  id text PRIMARY KEY,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.education_items TO anon, authenticated;
GRANT ALL ON public.education_items TO service_role;
ALTER TABLE public.education_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX education_items_position_idx ON public.education_items (position, id);
CREATE POLICY "Public can read published education_items" ON public.education_items
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read education_items" ON public.education_items
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.training_items (
  id text PRIMARY KEY,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.training_items TO anon, authenticated;
GRANT ALL ON public.training_items TO service_role;
ALTER TABLE public.training_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX training_items_position_idx ON public.training_items (position, id);
CREATE POLICY "Public can read published training_items" ON public.training_items
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read training_items" ON public.training_items
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.complementary_content (
  id text PRIMARY KEY,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.complementary_content TO anon, authenticated;
GRANT ALL ON public.complementary_content TO service_role;
ALTER TABLE public.complementary_content ENABLE ROW LEVEL SECURITY;
CREATE INDEX complementary_content_position_idx ON public.complementary_content (position, id);
CREATE POLICY "Public can read published complementary_content" ON public.complementary_content
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read complementary_content" ON public.complementary_content
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.site_profile (
  id text PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.site_settings (
  id text PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_profile, public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_profile, public.site_settings TO service_role;
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read the public profile" ON public.site_profile FOR SELECT TO anon USING (true);
CREATE POLICY "Authenticated can read the public profile" ON public.site_profile FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read the public settings" ON public.site_settings FOR SELECT TO anon USING (true);
CREATE POLICY "Authenticated can read the public settings" ON public.site_settings FOR SELECT TO authenticated USING (true);

CREATE TABLE public.media_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  kind text NOT NULL DEFAULT 'photo',
  url text NOT NULL,
  storage_path text,
  width integer NOT NULL,
  height integer NOT NULL,
  alt jsonb NOT NULL,
  caption jsonb NOT NULL,
  project_id text REFERENCES public.projects(id) ON DELETE CASCADE,
  training_id text REFERENCES public.training_items(id) ON DELETE CASCADE,
  profile_key text,
  education_key text,
  show_in_gallery boolean NOT NULL DEFAULT false,
  gallery_label jsonb,
  link_to text,
  link_slug text,
  link_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT media_kind_valid CHECK (kind IN ('photo', 'screenshot', 'document')),
  CONSTRAINT media_link_valid CHECK (link_to IS NULL OR link_to IN ('/a-propos', '/realisations/$slug'))
);
GRANT SELECT ON public.media_items TO anon, authenticated;
GRANT ALL ON public.media_items TO service_role;
ALTER TABLE public.media_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX media_items_project_id_idx ON public.media_items (project_id);
CREATE INDEX media_items_training_id_idx ON public.media_items (training_id);
CREATE INDEX media_items_gallery_idx ON public.media_items (show_in_gallery, position, id);
CREATE POLICY "Public can read published media" ON public.media_items
  FOR SELECT TO anon USING (published);
CREATE POLICY "Authenticated can read media" ON public.media_items
  FOR SELECT TO authenticated USING (published OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Public can read portfolio media files" ON storage.objects
  FOR SELECT TO anon USING (bucket_id = 'portfolio-media');
CREATE POLICY "Authenticated can read portfolio media files" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'portfolio-media');

INSERT INTO public.user_roles (user_id, role) VALUES ('8a55019d-3e10-4fec-99a8-2276659eb1fb', 'admin');

INSERT INTO public.projects (id, position, published, data) VALUES
  ('agents-business-plans', 0, true, '{"name":"Agents IA & business plans","org":"Business Consulting and Services","year":"2025","tags":["ia","automatisation","formation"],"subtitle":{"fr":"Trois jours de travail, une demi-journée de production.","en":"Three days of work, half a day of production."},"role":{"fr":"Consultant IA et formateur · Décembre 2025","en":"AI consultant and trainer · December 2025"},"context":{"fr":"Intégration de l’IA générative dans les tâches de consulting de BCS à Douala.","en":"Integrating generative AI into BCS consulting tasks in Douala."},"actions":[{"fr":"Agents GPT spécialisés (RAG) sur le droit camerounais et le Code général des impôts.","en":"Specialised GPT agents (RAG) for Cameroonian law and the general tax code."},{"fr":"Automatisation de la production des business plans et formation des équipes sur plusieurs jours.","en":"Business plan production automation and multi-day team training."}],"result":{"fr":"Production des business plans ramenée de 3 jours à une demi-journée. Formation d’environ 50 managers et cadres à l’IA générative.","en":"Business plan production reduced from 3 days to half a day. Approximately 50 managers and executives trained in generative AI."},"metric":{"fr":"6× plus rapide","en":"6× faster"},"tools":["Custom GPTs","RAG","IA générative"],"media":{"fr":"Exemple anonymisé de business plan","en":"Anonymised business plan example"}}'),
  ('safewings-gestock', 1, true, '{"liveUrl":"https://gestock.saas.safewings-insur.cm/login","name":"Safewings Gestock","org":"IPS Engineering Africa","year":"2026","tags":["logiciel","ia","si"],"subtitle":{"fr":"L’assurance, structurée et augmentée.","en":"Structured, AI-enabled insurance operations."},"role":{"fr":"Stagiaire — Ingénieur logiciel · Projet de fin d’études","en":"Software engineering intern · Graduation project"},"context":{"fr":"Une plateforme SaaS multi-tenant pour la gestion opérationnelle des courtiers en assurance de la zone CIMA.","en":"A multi-tenant SaaS platform for insurance broker operations in the CIMA region."},"actions":[{"fr":"Architecture des données multi-tenant, migration de MySQL vers PostgreSQL et versionnement des migrations sous Supabase.","en":"Multi-tenant data architecture, MySQL to PostgreSQL migration and migration versioning with Supabase."},{"fr":"Module de vente d’assurances : fournisseurs, conventions tarifaires, chiffre d’affaires et reversements automatisés.","en":"Insurance sales module: suppliers, pricing agreements, revenue and automated remittances."},{"fr":"Agents conversationnel et assistant : vérification des ventes, création après validation humaine, analyses et support.","en":"Conversational and assistant agents: sales verification, creation with human approval, analysis and support."},{"fr":"Contrôle des accès par RLS et RBAC, traçabilité des attestations et cartes roses, tests bêta internes.","en":"RLS and RBAC access controls, certificate and pink-card traceability, internal beta testing."}],"result":{"fr":"Saisies manuelles et erreurs réduites ; traçabilité des opérations et isolation des données des courtiers. Aucun gain chiffré indiqué dans les CV.","en":"Reduced manual input and errors; operation traceability and broker data isolation. No numerical gain reported in the CVs."},"metric":{"fr":"SaaS multi-tenant","en":"Multi-tenant SaaS"},"tools":["PostgreSQL","Supabase","RLS","RBAC","MySQL"],"media":{"fr":"Capture du module de vente d’assurances","en":"Insurance sales module screenshot"}}'),
  ('minerva-hq', 2, true, '{"liveUrl":"https://hq.minervax.co","name":"Minerva HQ","org":"IPS Engineering Africa","year":"2026","tags":["logiciel","ia","pilotage"],"subtitle":{"fr":"La gestion financière en langage naturel.","en":"Financial management in natural language."},"role":{"fr":"Responsable des systèmes d’information","en":"Head of information systems"},"context":{"fr":"Développement du workspace IA et de la page de présentation d’un SaaS de gestion financière.","en":"Development of the AI workspace and landing page of a financial management SaaS."},"actions":[{"fr":"Agent créant factures et écritures à partir de consignes ou de justificatifs : HT, TVA, retenues à la source.","en":"Agent creating invoices and accounting entries from instructions or documents, including tax calculations."},{"fr":"Coordination des tutoriels vidéo publiés sur YouTube.","en":"Coordination of video tutorials published on YouTube."},{"fr":"Tests bêta internes, corrections et évolutions à partir des retours utilisateurs.","en":"Internal beta tests, fixes and improvements based on user feedback."}],"result":{"fr":"Un workspace IA intégré aux opérations financières. Aucun résultat chiffré propre à ce projet dans les CV.","en":"An AI workspace integrated into financial operations. No project-specific numerical result in the CVs."},"metric":{"fr":"Agent IA intégré","en":"Integrated AI agent"},"tools":["Agents IA","LLM","Tests bêta"],"media":{"fr":"Capture du workspace IA","en":"AI workspace screenshot"}}'),
  ('formation-garoua', 3, true, '{"name":"L’IA pour entreprendre","org":"Programme d’autonomisation · Garoua","year":"2026","tags":["formation","ia"],"subtitle":{"fr":"Transmettre des outils pour passer à l’action.","en":"Sharing tools to turn ideas into action."},"role":{"fr":"Formateur en IA générative · Mai 2026","en":"Generative AI trainer · May 2026"},"context":{"fr":"Programme de formation et d’autonomisation de la jeunesse de Garoua.","en":"Youth training and empowerment programme in Garoua."},"actions":[{"fr":"Formation de 300 jeunes : monter un projet, obtenir un financement, développer et promouvoir son activité.","en":"Training 300 young people to build a project, secure funding, develop and promote their business."},{"fr":"Utilisation de l’IA générative et du marketing digital pour accompagner ces étapes.","en":"Using generative AI and digital marketing throughout these stages."}],"result":{"fr":"300 jeunes formés ; plusieurs ont obtenu un financement. Le nombre de projets financés n’est pas précisé dans les CV.","en":"300 young people trained; several secured funding. The number of funded projects is not specified in the CVs."},"metric":{"fr":"300 jeunes formés","en":"300 young people trained"},"tools":["IA générative","Marketing digital","Pédagogie"],"media":{"fr":"Photo d’une session de formation à Garoua","en":"Photo of a training session in Garoua"}}'),
  ('pakazure', 4, true, '{"name":"Digital Twin Assistant","org":"Port Autonome de Kribi · PAKAZURE","year":"2024","tags":["ia","automatisation","si","formation"],"subtitle":{"fr":"Des assistants au service des opérations portuaires.","en":"Assistants serving port operations."},"role":{"fr":"Stagiaire — Intégration numérique · Juillet–août 2024","en":"Digital integration intern · July–August 2024"},"context":{"fr":"Immersion dans les services du port pour comprendre leurs besoins opérationnels.","en":"Immersion in port departments to understand their operational needs."},"actions":[{"fr":"Contribution au développement d’assistants du projet Digital Twin Assistant.","en":"Contributing to assistants within the Digital Twin Assistant project."},{"fr":"Génération automatisée des rapports avec n8n et des Custom GPTs.","en":"Automated report generation with n8n and Custom GPTs."},{"fr":"Support d’un service d’une quinzaine de collaborateurs.","en":"Supporting a department of approximately fifteen colleagues."},{"fr":"Accompagnement des collaborateurs dans leur usage de l’IA pour leurs tâches au quotidien.","en":"Supporting colleagues in using AI for their day-to-day tasks."}],"result":{"fr":"Temps de production et erreurs réduits, sans mesure chiffrée fournie dans les CV.","en":"Reduced production time and errors, with no numerical measurement provided in the CVs."},"metric":{"fr":"Rapports automatisés","en":"Automated reports"},"tools":["n8n","Custom GPTs"],"media":{"fr":"Schéma validé du flux de génération des rapports","en":"Approved report generation workflow diagram"}}'),
  ('seavantis', 5, true, '{"name":"SEAVANTIS","org":"Projet de commerce maritime","year":"2025","tags":["logiciel","ia","automatisation"],"subtitle":{"fr":"Simplifier les documents du commerce maritime.","en":"Simplifying maritime trade documents."},"role":{"fr":"Conception et co-développement d’un prototype","en":"Design and co-development of a prototype"},"context":{"fr":"Plateforme visant à optimiser la gestion logistique dans le commerce maritime.","en":"A platform aiming to improve maritime trade logistics management."},"actions":[{"fr":"Extraction automatique des données des Bills of Lading via OCR et NLP.","en":"Automatic extraction of Bills of Lading data using OCR and NLP."},{"fr":"Fonctionnalités de suivi des expéditions et de génération automatique de factures.","en":"Shipment tracking and automatic invoice generation features."},{"fr":"Participation à la création d’un prototype fonctionnel.","en":"Participation in building a functional prototype."}],"result":{"fr":"Prototype fonctionnel visant à réduire les coûts et erreurs et à améliorer la transparence. Ces objectifs ne sont pas présentés comme des gains mesurés.","en":"Functional prototype intended to reduce costs and errors and improve transparency. These objectives are not presented as measured gains."},"metric":{"fr":"Prototype fonctionnel","en":"Functional prototype"},"tools":["OCR","NLP","Automatisation"],"media":{"fr":"Capture du prototype SEAVANTIS","en":"SEAVANTIS prototype screenshot"}}'),
  ('droo-vtc', 6, true, '{"name":"Droo Mobility","liveUrl":"https://droomobility.co","org":"IPS Engineering Africa","year":"2026","tags":["pilotage","ia"],"subtitle":{"fr":"Du concept au travail d’équipe.","en":"From concept to team execution."},"role":{"fr":"Conception et pilotage d’une équipe de cinq personnes","en":"Product design and five-person team leadership"},"context":{"fr":"Conception d’une application mobile de VTC et lancement de son implémentation.","en":"Design of a ride-hailing mobile application and launch of its implementation."},"actions":[{"fr":"Cahier des charges, maquettes, planification et coordination, dont l’encadrement de deux stagiaires.","en":"Requirements, mockups, planning and coordination, including supervision of two interns."},{"fr":"Conception de l’agent IA de la V2 : support, réservation et recherche de véhicules.","en":"Design of the V2 AI agent for support, bookings and vehicle search."},{"fr":"Recette et tests bêta internes avec les collaborateurs ; corrections avant livraison.","en":"Acceptance and internal beta testing with colleagues; fixes before delivery."}],"result":{"fr":"Cadrage du produit et coordination de sa réalisation. La conception de l’agent V2 ne signifie pas qu’il est déjà en production.","en":"Product scoping and implementation coordination. V2 agent design does not imply it is already in production."},"metric":{"fr":"5 personnes coordonnées","en":"5 team members coordinated"},"tools":["Cadrage produit","Maquettes","Agents IA","Recette"],"media":{"fr":"Captures de l’application mobile","en":"Mobile application screenshots"}}'),
  ('sentinelle-uptime', 7, true, '{"liveUrl":"https://sentinelleuptime.lovable.app","name":"Sentinelle Uptime","org":"IPS Engineering Africa","year":"2026","tags":["si","logiciel"],"subtitle":{"fr":"Détecter avant que les utilisateurs ne subissent.","en":"Detect before users are affected."},"role":{"fr":"Créateur de l’outil de supervision interne","en":"Creator of the internal monitoring tool"},"context":{"fr":"Supervision des services numériques d’IPS et d’une société du groupe.","en":"Monitoring digital services for IPS and another group company."},"actions":[{"fr":"Suivi des sites, adresses e-mail, noms de domaine et débit internet.","en":"Monitoring websites, email addresses, domain names and internet bandwidth."},{"fr":"Procédures de maintenance des applications et support quotidien de premier niveau.","en":"Application maintenance procedures and daily first-line support."}],"result":{"fr":"Pannes détectées avant les utilisateurs, selon les CV. Aucun taux de disponibilité ou délai de détection chiffré fourni.","en":"Outages detected before users, as reported in the CVs. No uptime percentage or detection time provided."},"metric":{"fr":"Supervision proactive","en":"Proactive monitoring"},"tools":["Monitoring","Support","Documentation"],"media":{"fr":"Capture du tableau de supervision","en":"Monitoring dashboard screenshot"}}'),
  ('ova-recettes', 8, true, '{"name":"Collecte & ventilation des recettes","org":"OVA Consulting","year":"2025","tags":["logiciel","si"],"subtitle":{"fr":"Des recettes mieux structurées, des accès maîtrisés.","en":"Structured revenue collection, controlled access."},"role":{"fr":"Stagiaire — Développeur backend junior · Juillet–septembre 2025","en":"Junior backend developer intern · July–September 2025"},"context":{"fr":"Application web facilitant la collecte et la ventilation des recettes.","en":"Web application facilitating revenue collection and allocation."},"actions":[{"fr":"Modélisation des processus et entités avec UML.","en":"Process and entity modelling with UML."},{"fr":"Création des endpoints avec Django REST Framework et gestion des accès par rôles.","en":"Creating endpoints with Django REST Framework and role-based access."},{"fr":"Tests et documentation des API avec Swagger.","en":"API testing and documentation with Swagger."}],"result":{"fr":"Application de collecte et ventilation des recettes ; aucun gain chiffré fourni dans les CV.","en":"Revenue collection and allocation application; no numerical gain provided in the CVs."},"metric":{"fr":"API REST documentée","en":"Documented REST API"},"tools":["Django REST Framework","UML","Swagger","RBAC"],"media":{"fr":"Capture anonymisée de la gestion des recettes","en":"Anonymised revenue management screenshot"}}'),
  ('parlym-stocks', 9, true, '{"name":"Stocks de matériel & gasoil","org":"Parlym Cameroun · IPS Engineering Africa","year":"2026","tags":["pilotage"],"subtitle":{"fr":"Cadrer la solution avant de la construire.","en":"Scope the solution before building it."},"role":{"fr":"Conception et cadrage fonctionnel","en":"Product design and functional scoping"},"context":{"fr":"Application de gestion des stocks de matériel et de gasoil pour Parlym Cameroun.","en":"Equipment and diesel stock management application for Parlym Cameroon."},"actions":[{"fr":"Recueil et cadrage des besoins, rédaction du cahier des charges.","en":"Requirements gathering and scoping, specification writing."},{"fr":"Conception des maquettes de l’application.","en":"Application mockup design."}],"result":{"fr":"Cahier des charges et maquettes. Les CV ne décrivent pas de mise en production.","en":"Requirements document and mockups. The CVs do not describe a production release."},"metric":{"fr":"Cadrage & maquettes","en":"Scoping & mockups"},"tools":["Cahier des charges","Maquettes"],"media":{"fr":"Maquettes validées de la gestion des stocks","en":"Approved stock management mockups"}}');

INSERT INTO public.experiences (id, position, published, data) VALUES
  ('exp-01', 0, true, '{"date":"2026 — Juillet / July →","company":"IPS Engineering Africa","role":{"fr":"Responsable des systèmes d’information","en":"Head of information systems"},"desc":{"fr":"Pilotage d’une équipe de cinq personnes, produits IA, supervision et accompagnement des collaborateurs.","en":"Leading a five-person team, AI products, monitoring and supporting colleagues."}}'),
  ('exp-02', 1, true, '{"date":"2026","company":"IPS Engineering Africa","role":{"fr":"Stage ingénieur logiciel · Projet de fin d’études","en":"Software engineering internship · Graduation project"},"desc":{"fr":"Safewings Gestock : SaaS multi-tenant pour courtiers en assurance, agents IA et sécurité des données.","en":"Safewings Gestock: multi-tenant SaaS for insurance brokers, AI agents and data security."}}'),
  ('exp-03', 2, true, '{"date":"2026 — Mai / May","company":"Garoua","role":{"fr":"Formateur en IA générative","en":"Generative AI trainer"},"desc":{"fr":"300 jeunes formés pour créer, financer et promouvoir leurs projets.","en":"300 young people trained to create, fund and promote their projects."}}'),
  ('exp-04', 3, true, '{"date":"2025 — Décembre / December","company":"Business Consulting and Services","role":{"fr":"Consultant IA et formateur","en":"AI consultant and trainer"},"desc":{"fr":"Agents GPT spécialisés et automatisation des business plans : de trois jours à une demi-journée.","en":"Specialised GPT agents and business plan automation: three days to half a day."}}'),
  ('exp-05', 4, true, '{"date":"2025 — Juillet–septembre / July–September","company":"OVA Consulting","role":{"fr":"Stagiaire développeur backend junior","en":"Junior backend developer intern"},"desc":{"fr":"Application de collecte et ventilation des recettes ; API REST testées et documentées.","en":"Revenue collection and allocation application; tested and documented REST APIs."}}'),
  ('exp-06', 5, true, '{"date":"2025","company":"SEAVANTIS","role":{"fr":"Conception et co-développement","en":"Design and co-development"},"desc":{"fr":"Prototype de gestion logistique maritime intégrant OCR et NLP.","en":"Maritime logistics prototype integrating OCR and NLP."}}'),
  ('exp-07', 6, true, '{"date":"2024–2025","company":"BCS · Publicity and Design","role":{"fr":"Analyste des processus","en":"Process analyst"},"desc":{"fr":"Analyse des tâches comptables, administratives et des flux de l’agence ; automatisations et optimisation.","en":"Accounting, administrative task and agency workflow analysis; automation and optimisation."}}'),
  ('exp-08', 7, true, '{"date":"2024 — Juillet–août / July–August","company":"Port Autonome de Kribi","role":{"fr":"Stagiaire en intégration numérique","en":"Digital integration intern"},"desc":{"fr":"Assistants numériques PAKAZURE, rapports automatisés et support aux collaborateurs.","en":"PAKAZURE digital assistants, automated reports and colleague support."}}');

INSERT INTO public.skills (id, position, published, data) VALUES
  ('ia', 0, true, '{"title":{"fr":"Intelligence artificielle","en":"Artificial intelligence"},"desc":{"fr":"Des agents qui comprennent, assistent et agissent, avec validation humaine des opérations sensibles.","en":"Agents that understand, assist and act, with human approval for sensitive operations."},"tools":["OpenAI API","Claude","LangChain","Hugging Face","RAG"]}'),
  ('automatisation', 1, true, '{"title":{"fr":"Automatisation métier","en":"Business automation"},"desc":{"fr":"Observer les processus, repérer les tâches répétitives et construire des flux de travail plus efficaces.","en":"Observe processes, identify repetitive tasks and build more efficient workflows."},"tools":["n8n","Make","Custom GPTs","OCR / NLP"]}'),
  ('logiciel', 2, true, '{"title":{"fr":"Ingénierie logicielle","en":"Software engineering"},"desc":{"fr":"Applications Full Stack, API REST et SaaS multi-tenant, conçus pour les réalités des métiers.","en":"Full-stack applications, REST APIs and multi-tenant SaaS designed around real business needs."},"tools":["Python","Django REST Framework","Next.js","PHP","SQL"]}'),
  ('pilotage', 3, true, '{"title":{"fr":"Pilotage de projets IT","en":"IT project leadership"},"desc":{"fr":"Du besoin métier à la livraison : cadrage, priorisation et coordination d’une équipe de cinq personnes.","en":"From business needs to delivery: requirements, prioritisation and coordination of a five-person team."},"tools":["Cahiers des charges","Recette","Microsoft 365"]}'),
  ('si', 4, true, '{"title":{"fr":"Systèmes d’information","en":"Information systems"},"desc":{"fr":"Déploiement, supervision, support et protection des données : faire durer les solutions après la livraison.","en":"Deployment, monitoring, support and data protection: keeping solutions reliable after delivery."},"tools":["PostgreSQL","Supabase","RLS / RBAC","GitHub Actions","Google Cloud Run"]}'),
  ('formation', 5, true, '{"title":{"fr":"Formation & transmission","en":"Training & adoption"},"desc":{"fr":"Rendre l’IA accessible, accompagner les équipes et mesurer les gains dans leur quotidien.","en":"Make AI accessible, support teams and measure improvements in their daily work."},"tools":["IA générative","Conduite du changement","Power BI"]}');

INSERT INTO public.education_items (id, position, published, data) VALUES
  ('enspy-2023-2026', 0, true, '{"year":"2023–2026","title":{"fr":"Génie logiciel — cursus ingénieur","en":"Software engineering — engineering programme"},"school":"École Nationale Supérieure Polytechnique de Douala"}'),
  ('udouala-2019-2023', 1, true, '{"year":"2019–2023","title":{"fr":"Licence en informatique","en":"Bachelor’s degree in computer science"},"school":"Université de Douala · Faculté des sciences"}'),
  ('vogt-2018', 2, true, '{"year":"2018","title":{"fr":"Baccalauréat D","en":"Baccalauréat D"},"school":"Collège François-Xavier Vogt"}');

INSERT INTO public.training_items (id, position, published, data) VALUES
  ('garoua-2026', 0, true, '{"title":"Garoua · 2026","kind":{"fr":"Formation IA","en":"AI training"},"text":{"fr":"300 jeunes formés à l’IA générative pour créer, financer, développer et promouvoir leurs projets.","en":"300 young people trained in generative AI to create, fund, develop and promote their projects."}}'),
  ('bcs-2025', 1, true, '{"title":"BCS · 2025","kind":{"fr":"Formation IA","en":"AI training"},"text":{"fr":"Environ 50 managers et cadres formés à l’IA générative ; accompagnement des équipes sur plusieurs jours.","en":"Approximately 50 managers and executives trained in generative AI; multi-day team support."}}'),
  ('eisam-2026', 2, true, '{"title":"EISAM · 2026","kind":{"fr":"Conférence","en":"Conference"},"text":{"fr":"Conférence sur l’IA et les mathématiques, devant 150 participants.","en":"Conference on AI and mathematics, attended by 150 participants."}}'),
  ('enspy-jcia-2025', 3, true, '{"title":"ENSPY · 2025","kind":{"fr":"Panel","en":"Panel"},"text":{"fr":"Panéliste aux Journées Camerounaises de l’Intelligence Artificielle.","en":"Panellist at the Cameroonian Artificial Intelligence Days."}}');

INSERT INTO public.site_profile (id, data) VALUES ('main', '{"name":"Arthur Effa","fullName":"Arthur Junior Effa Mekinda","title":{"fr":"Ingénieur logiciel · IA","en":"Software engineer · AI"},"role":{"fr":"Ingénieur en génie logiciel · Intelligence artificielle appliquée","en":"Software engineer · Applied artificial intelligence"},"intro":{"fr":"Je conçois des agents IA et des applications métier, je pilote leur réalisation et je forme les équipes qui les utilisent.","en":"I design AI agents and business applications, lead their delivery and train the teams who use them."},"aboutIntro":{"fr":"Ingénieur en génie logiciel et responsable des systèmes d’information d’IPS Engineering Africa, à Douala. Mon parcours relie intelligence artificielle appliquée, conception de logiciels et coordination d’équipes.","en":"Software engineer and head of information systems at IPS Engineering Africa in Douala. My experience connects applied artificial intelligence, software design and team coordination."},"aboutWork":[{"fr":"Mon socle Full Stack me permet de faire le lien entre les besoins métiers et les choix techniques. Je cadre les projets, coordonne une équipe pluridisciplinaire de cinq personnes et rends compte chaque semaine à la direction.","en":"My full-stack background connects business needs with technical decisions. I scope projects, coordinate a five-person multidisciplinary team and report to management every week."},{"fr":"Tests avec les collaborateurs, documentation systématique, validation humaine des actions IA sensibles et accompagnement des utilisateurs font partie de ma pratique.","en":"Testing with colleagues, systematic documentation, human approval for sensitive AI actions and user support are part of my working practice."}],"contactIntro":{"fr":"Vous recrutez, vous développez un produit ou vous souhaitez intégrer l’IA à vos activités ? Contactez-moi directement.","en":"Hiring, developing a product or looking to integrate AI into your work? Contact me directly."},"contactContext":{"fr":"Intelligence artificielle · Automatisation · Ingénierie logicielle · Pilotage de projets IT · Formation","en":"Artificial intelligence · Automation · Software engineering · IT project leadership · Training"},"email":"effajunior237@gmail.com","phone":"+237 6 90 90 30 45","location":{"fr":"Douala, Cameroun","en":"Douala, Cameroon"},"linkedinUrl":"https://www.linkedin.com/in/arthur-effa/","languages":{"fr":"Français · Anglais B2","en":"French · English B2"},"principles":[{"fr":"Écoute des utilisateurs et sens du produit","en":"User listening and product thinking"},{"fr":"Analyse, rigueur et priorisation","en":"Analysis, rigour and prioritisation"},{"fr":"Pédagogie et conduite du changement","en":"Teaching and change management"}],"facts":[{"label":{"fr":"Poste actuel","en":"Current role"},"value":{"fr":"Responsable des systèmes d’information, IPS Engineering Africa","en":"Head of information systems, IPS Engineering Africa"}},{"label":{"fr":"Pratique de l’IA","en":"AI practice"},"value":{"fr":"Agents IA, RAG, Custom GPTs, automatisation avec n8n","en":"AI agents, RAG, Custom GPTs, automation with n8n"}},{"label":{"fr":"Formation","en":"Education"},"value":{"fr":"Génie logiciel, cursus ingénieur — École Nationale Supérieure Polytechnique de Douala, 2023–2026","en":"Software engineering programme — École Nationale Supérieure Polytechnique de Douala, 2023–2026"}},{"label":{"fr":"Langues","en":"Languages"},"value":{"fr":"Français · Anglais B2","en":"French · English B2"}},{"label":{"fr":"Lieu","en":"Location"},"value":{"fr":"Douala, Cameroun","en":"Douala, Cameroon"}}],"results":[{"value":{"fr":"3 j → ½ j","en":"3 d → ½ d"},"label":{"fr":"Production des business plans avec des agents GPT","en":"Business plan production with GPT agents"}},{"value":{"fr":"≈ 350","en":"≈ 350"},"label":{"fr":"Personnes formées à l’IA générative","en":"People trained in generative AI"}},{"value":{"fr":"1,5×","en":"1.5×"},"label":{"fr":"Tâches internes plus rapides après formation","en":"Faster internal tasks after training"}},{"value":{"fr":"5","en":"5"},"label":{"fr":"Personnes coordonnées sur les projets","en":"Team members coordinated on projects"}}],"cvs":[{"url":"/__l5e/assets-v1/5d0666fb-0b8e-4e3b-ac86-42077c5f2dee/arthur-effa-produit-ia.pdf","label":{"fr":"Développement de produits IA","en":"AI product development"}},{"url":"/__l5e/assets-v1/a50714a5-6e97-4b40-bf23-c027221fd813/arthur-effa-projets-data-ia.pdf","label":{"fr":"Pilotage de projets Data & IA","en":"Data & AI project leadership"}},{"url":"/__l5e/assets-v1/56df226d-ba94-4e72-9c19-2560996725a9/arthur-effa-systemes-information.pdf","label":{"fr":"Déploiement & support Data / IA","en":"Data / AI deployment & support"}}]}');

INSERT INTO public.site_settings (id, data) VALUES ('main', '{"siteUrl":"https://arthureffa.lovable.app","ogImageUrl":"https://arthureffa.lovable.app/og-share.jpg","seoTitle":{"fr":"Arthur Effa | Ingénieur logiciel, IA et projets IT","en":"Arthur Effa | Software engineering, AI and IT projects"},"seoDescription":{"fr":"Applications métier, agents IA, automatisation et pilotage de projets IT à Douala. Réalisations, parcours et CV d’Arthur Effa.","en":"Business applications, AI agents, automation and IT project leadership in Douala. Projects, background and CVs of Arthur Effa."},"sections":{"projects":true,"training":true,"skills":true,"experiences":true,"complementary":true,"gallery":true}}');

INSERT INTO public.media_items (id, position, published, kind, url, storage_path, width, height, alt, caption, project_id, training_id, profile_key, education_key, show_in_gallery, gallery_label, link_to, link_slug, link_hash) VALUES
  ('71fd3ad8-2fe1-5678-9c18-4077dc8f2808', 0, true, 'screenshot', '/__l5e/assets-v1/12e6c4f0-67dd-4421-bdc5-61f011b5cf57/safewings-gestock.webp', NULL, 1882, 918, '{"fr":"Page de connexion de Safewings Gestock","en":"Safewings Gestock sign-in page"}', '{"fr":"Safewings Gestock · Connexion au SaaS","en":"Safewings Gestock · SaaS sign-in"}', 'safewings-gestock', NULL, NULL, NULL, false, NULL, NULL, NULL, NULL),
  ('e4fa5b43-6d55-558f-8b2d-a7da29495026', 1, true, 'screenshot', '/__l5e/assets-v1/a8a113e2-63cb-4c22-8b87-6052c2a2a568/minerva-hq.webp', NULL, 1477, 872, '{"fr":"Minerva HQ : aperçu de la gestion des prévisions de trésorerie","en":"Minerva HQ: cash flow forecast interface"}', '{"fr":"Minerva HQ · Prévisions de trésorerie","en":"Minerva HQ · Cash flow forecasts"}', 'minerva-hq', NULL, NULL, NULL, false, NULL, NULL, NULL, NULL),
  ('92d9b56c-7b45-5666-a3c7-325b8ed816fa', 2, true, 'photo', '/__l5e/assets-v1/4f1f3ad8-a2d1-4af9-8994-0af4be5d7b9f/garoua-2026-groupe.jpg', NULL, 1600, 1000, '{"fr":"Photo de groupe lors de la formation en intelligence artificielle de Garoua","en":"Group photo at the artificial intelligence training in Garoua"}', '{"fr":"Photo de groupe · Garoua","en":"Group photo · Garoua"}', 'formation-garoua', 'garoua-2026', NULL, NULL, true, '{"fr":"Formation IA · Garoua","en":"AI training · Garoua"}', '/a-propos', NULL, 'garoua-2026'),
  ('c6a47864-34df-5fc2-9dbf-73038979fb0e', 3, true, 'photo', '/__l5e/assets-v1/9bf681e2-9bbd-4ca9-a7cb-85b5a6838ed0/garoua-2026-cfp-mbs.jpg', NULL, 1222, 1536, '{"fr":"Arthur Effa et un homme devant la bannière de la formation au CFP-MBS, à Garoua","en":"Arthur Effa and another man by the training banner at CFP-MBS in Garoua"}', '{"fr":"Devant le CFP-MBS · Garoua","en":"At CFP-MBS · Garoua"}', 'formation-garoua', 'garoua-2026', NULL, NULL, true, '{"fr":"Formation IA · Garoua","en":"AI training · Garoua"}', '/a-propos', NULL, 'garoua-2026'),
  ('65443d6d-e9e0-5659-84bb-59d070427b27', 4, true, 'photo', '/__l5e/assets-v1/819b1619-34dd-4085-9c28-163c48075c8e/garoua-2026-session.jpg', NULL, 1080, 608, '{"fr":"Participants et intervenants réunis en salle pendant la formation de Garoua","en":"Participants and speakers gathered in the training room in Garoua"}', '{"fr":"Session de formation · Garoua","en":"Training session · Garoua"}', 'formation-garoua', 'garoua-2026', NULL, NULL, true, '{"fr":"Formation IA · Garoua","en":"AI training · Garoua"}', '/a-propos', NULL, 'garoua-2026'),
  ('8876dd9e-af39-5dca-85ef-e91c955acbbf', 5, true, 'photo', '/__l5e/assets-v1/50f22adc-820b-4408-81d4-dbd7287c9cef/garoua-2026-atelier.jpg', NULL, 1600, 1000, '{"fr":"Participants travaillant sur leurs ordinateurs pendant un atelier pratique à Garoua","en":"Participants working on their laptops during a practical workshop in Garoua"}', '{"fr":"Atelier pratique · Garoua","en":"Practical workshop · Garoua"}', 'formation-garoua', 'garoua-2026', NULL, NULL, true, '{"fr":"Formation IA · Garoua","en":"AI training · Garoua"}', '/a-propos', NULL, 'garoua-2026'),
  ('980283bd-9e01-5421-b4f8-eb19147c85cf', 6, true, 'photo', '/__l5e/assets-v1/5a1e50ee-a267-4b5c-9674-f3116099d716/kribi-2024-accompagnement.jpg', NULL, 1600, 1116, '{"fr":"Accompagnement d''un collaborateur devant un ordinateur portable au Port Autonome de Kribi","en":"Supporting a colleague at a laptop at the Port Autonome de Kribi"}', '{"fr":"Accompagnement d''un collaborateur · Port Autonome de Kribi","en":"Supporting a colleague · Port Autonome de Kribi"}', 'pakazure', NULL, NULL, NULL, true, '{"fr":"Port Autonome de Kribi","en":"Port Autonome de Kribi"}', '/realisations/$slug', 'pakazure', NULL),
  ('91d280a5-2f4c-5253-9cd9-bcaa8da1066c', 7, true, 'screenshot', '/__l5e/assets-v1/b8b080d9-cd74-46bd-9c8d-2f096b09a1dc/droo-mobility.webp', NULL, 1883, 906, '{"fr":"Page d’accueil de Droo Mobility","en":"Droo Mobility homepage"}', '{"fr":"Droo Mobility · Site de présentation","en":"Droo Mobility · Presentation website"}', 'droo-vtc', NULL, NULL, NULL, false, NULL, NULL, NULL, NULL),
  ('ea4f564f-e9d5-5082-9908-144ad29609e5', 8, true, 'screenshot', '/__l5e/assets-v1/ad20c03c-f0a4-495e-9022-6be0c478f275/sentinelle-uptime.webp', NULL, 1899, 881, '{"fr":"Tableau de supervision Sentinelle Uptime, noms de domaine et incidents masqués","en":"Sentinelle Uptime monitoring dashboard with domain names and incidents hidden"}', '{"fr":"Sentinelle Uptime · Tableau de supervision","en":"Sentinelle Uptime · Monitoring dashboard"}', 'sentinelle-uptime', NULL, NULL, NULL, false, NULL, NULL, NULL, NULL),
  ('432c667f-9546-5763-833e-b9a261f20310', 9, true, 'photo', '/__l5e/assets-v1/e2391069-2261-4ec5-b654-e81f6179977e/jcia-2025-presentation.jpg', NULL, 965, 575, '{"fr":"Arthur Effa présentant sur scène lors des Journées Camerounaises de l’Intelligence Artificielle (JCIA 2025)","en":"Arthur Effa presenting on stage at the Cameroonian Artificial Intelligence Days (JCIA 2025)"}', '{"fr":"Présentation sur scène · JCIA 2025","en":"Stage presentation · JCIA 2025"}', NULL, 'enspy-jcia-2025', NULL, NULL, true, '{"fr":"ENSPY · JCIA 2025","en":"ENSPY · JCIA 2025"}', '/a-propos', NULL, 'enspy-jcia-2025'),
  ('309a28eb-e11a-5b1c-b280-861294d0fba8', 10, true, 'photo', '/__l5e/assets-v1/f9adab05-9af7-4405-9444-84f8144fcded/jcia-2025-panel.jpg', NULL, 1060, 570, '{"fr":"Arthur Effa à la table des panélistes lors des JCIA 2025 à l’ENSPY","en":"Arthur Effa on the panellists table at JCIA 2025 at ENSPY"}', '{"fr":"Table ronde des panélistes · ENSPY","en":"Panellists roundtable · ENSPY"}', NULL, 'enspy-jcia-2025', NULL, NULL, true, '{"fr":"ENSPY · JCIA 2025","en":"ENSPY · JCIA 2025"}', '/a-propos', NULL, 'enspy-jcia-2025'),
  ('955e97e6-1ab5-5a21-8e25-af77d4f06d54', 11, true, 'photo', '/__l5e/assets-v1/534b625b-f407-4f6d-a92d-02def0279f05/jcia-2025-groupe.jpg', NULL, 1020, 517, '{"fr":"Photo de groupe des Journées Camerounaises de l’Intelligence Artificielle (JCIA 2025)","en":"Group photo at the Cameroonian Artificial Intelligence Days (JCIA 2025)"}', '{"fr":"Photo officielle · JCIA 2025","en":"Official group photo · JCIA 2025"}', NULL, 'enspy-jcia-2025', NULL, NULL, true, '{"fr":"ENSPY · JCIA 2025","en":"ENSPY · JCIA 2025"}', '/a-propos', NULL, 'enspy-jcia-2025'),
  ('0828c92b-17b7-5f91-84d2-98159d252bc6', 12, true, 'photo', '/__l5e/assets-v1/622ac084-8ad2-48e5-ae54-21a7f7b76dcb/arthur-effa-portrait.png', NULL, 1538, 1022, '{"fr":"Portrait d’Arthur Effa","en":"Portrait of Arthur Effa"}', '{"fr":"Portrait","en":"Portrait"}', NULL, NULL, 'portrait', NULL, true, '{"fr":"Parcours","en":"Background"}', '/a-propos', NULL, 'portrait'),
  ('9f5e89b5-fcfc-5056-96c6-9cab20d12814', 13, true, 'photo', '/__l5e/assets-v1/6696bd3e-8a50-4d19-a62a-d7f62bea0ff7/soutenance-2026.jpg', NULL, 700, 1044, '{"fr":"Arthur Effa en tenue de cérémonie à l’occasion de sa soutenance","en":"Arthur Effa in ceremonial attire at his graduation defence"}', '{"fr":"Soutenance · Cursus ingénieur","en":"Graduation defence · Engineering programme"}', NULL, NULL, NULL, 'soutenance', true, '{"fr":"Soutenance","en":"Graduation defence"}', '/a-propos', NULL, 'soutenance');
