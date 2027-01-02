# Portfolio 2026 · Arthur EFFA

Portfolio bilingue (français / anglais) d'Arthur Junior EFFA Mekinda, ingénieur logiciel spécialisé en intelligence artificielle. Il présente ses projets, son expérience, ses compétences et ses contacts, et comprend un espace d'administration pour gérer le contenu sans toucher au code.

**Site en ligne :** [arthureffa.lovable.app](https://arthureffa.lovable.app) · **LinkedIn :** [arthur-effa](https://www.linkedin.com/in/arthur-effa/)

## Projets présentés

| Projet | Description | Année |
|---|---|---|
| [Minerva HQ](https://hq.minervax.co) | Workspace IA d'un SaaS de gestion financière | 2026 |
| [Safewings Gestock](https://gestock.saas.safewings-insur.cm/login) | SaaS multi-tenant pour courtiers en assurance de la zone CIMA, avec agents IA | 2026 |
| Agents IA pour le consulting | Production de business plans ramenée de trois jours à une demi-journée | 2025 |
| [Droo Mobility](https://droomobility.co) | Application mobile de VTC : conception et pilotage de l'équipe | 2026 |
| [Sentinelle Uptime](https://sentinelleuptime.lovable.app) | Supervision proactive des services | 2026 |
| Digital Twin Assistant | Assistants IA pour les opérations du Port Autonome de Kribi | 2024 |
| Collecte & ventilation des recettes | API REST documentée, avec gestion des accès | 2025 |
| Stocks de matériel & gasoil | Cadrage et maquettes d'une solution de gestion de stocks | 2026 |
| SEAVANTIS | Prototype d'automatisation des documents du commerce maritime | 2025 |

## Fonctionnalités

**Site public**
- Une page d'accueil avec les sections Projets, Expérience, Compétences et Contact, et une page par projet
- Langue conservée dans l'URL : `?lang=en`

**Administration** (`/admin`, réservée au propriétaire)
- Gestion du profil, des expériences, projets, compétences, formations, contenus complémentaires, médias et paramètres
- Import de médias dans un stockage privé
- Traduction anglaise proposée par IA, à relire avant enregistrement

Pour reprendre ce projet sans le connaître : [documentation/08-reprendre-le-projet.md](documentation/08-reprendre-le-projet.md).

## Technologies

| Domaine | Outils |
|---|---|
| Interface | React 19, TypeScript, Tailwind CSS 4, Radix UI |
| Application | TanStack Start (rendu serveur), TanStack Router, TanStack Query, Vite |
| Données | Supabase (PostgreSQL et stockage), Drizzle, Zod |
| Authentification et IA | Lovable Auth, passerelle IA Lovable |
| Qualité | Vitest, Testing Library, Oxlint, Prettier |

## Installation

Prérequis : [Node.js](https://nodejs.org) et [pnpm](https://pnpm.io/fr/installation). Le projet se gère avec pnpm, pas avec npm : `npm install` échoue sur un conflit de dépendances.

```sh
git clone https://github.com/ArthurEffa/MON-PORFOLIO-2026.git
cd MON-PORFOLIO-2026
pnpm install --frozen-lockfile
cp .env.example .env
```

Renseignez ensuite `.env`, puis lancez le site :

```sh
pnpm dev
```

L'adresse locale s'affiche dans le terminal (par défaut `http://localhost:8080`).

### Variables d'environnement

| Variables | Rôle |
|---|---|
| `SUPABASE_URL`, `SUPABASE_PROJECT_ID`, `SUPABASE_PUBLISHABLE_KEY` | Accès au contenu publié |
| `LOVABLE_AUTH_CLIENT_ID`, `LOVABLE_AUTH_TENANT_ID` | Connexion à l'administration |
| `VITE_...` | Mêmes valeurs, exposées au navigateur |

Ces variables suffisent pour les pages publiques. La connexion à l'administration, la lecture des médias privés et la traduction demandent aussi des secrets serveur (`LOVABLE_AUTH_CLIENT_SECRET`, `LOVABLE_AUTH_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_API_KEY`). Ne les commitez jamais et ne leur donnez jamais le préfixe `VITE_`.

## Commandes

| Commande | Action |
|---|---|
| `pnpm dev` | Lancer le serveur de développement |
| `pnpm build` | Construire la version de production |
| `pnpm check:build` | Vérifier qu'aucune clé ni outil d'essai n'est dans cette version |
| `pnpm preview` | Prévisualiser cette version |
| `pnpm test` | Lancer les tests |
| `pnpm lint` | Analyser le code |
| `pnpm format` | Formater le code |

## Organisation du code

```text
src/
├── routes/         Pages publiques, administration et API
├── components/     Composants du site, dont admin/ et ui/
├── lib/            Modèle de contenu, contenu de secours et fonctions serveur
├── integrations/   Authentification, Supabase et services Lovable
├── assets/         Références des images et des CV
└── test/           Tests
drizzle/            Schéma et migrations de la base
db/                 Script SQL du contenu initial
public/             Favicon, image de partage et robots.txt
```

Le contenu affiché vient de la base de données. Sa structure est définie dans `src/lib/portfolio-content.ts`.

## Branches

- `main` : version stable
- `dev` : intégration des changements
- `feature/…`, `docs/…` : une branche par tâche, créée depuis `dev` puis fusionnée dans `dev`
