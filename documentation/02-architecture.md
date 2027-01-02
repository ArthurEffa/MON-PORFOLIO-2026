# Architecture

## Technologies
React 19 et TypeScript, avec TanStack Start (rendu sur le serveur), TanStack Router et TanStack Query. Styles en CSS et Tailwind 4. Données dans Supabase. Construction avec Vite. Paquets gérés avec **pnpm**.

## Le trajet des données

```
Supabase ──> readPortfolio ──> withOwnerSpelling ──> completeContent ──> pages
              lecture et        orthographe et        champs récents
              validation Zod    règles de contenu     encore vides
   │
   └─ en cas de panne : contenu de secours écrit dans le code
```

1. Une page demande `portfolioQueryOptions()` (`src/lib/portfolio-query.ts`).
2. La fonction serveur `getPublicPortfolio` lit la base. Le résultat est gardé 60 secondes dans le navigateur.
3. Si la lecture échoue, le site affiche `fallbackPortfolioContent()`. Il n'est donc jamais vide.

## Les pages (`src/routes/`)

| Fichier | Page |
|---|---|
| `__root.tsx` | Cadre commun : en-tête, pied de page, polices |
| `index.tsx` | Accueil |
| `realisations.$slug.tsx` | Page d'un projet |
| `_admin.tsx`, `_admin/` | Administration, réservée au propriétaire |
| `connexion-admin.tsx`, `acces-refuse.tsx` | Connexion et refus d'accès |
| `api/media.$id.ts` | Sert les images privées publiées |
| `api/auth.$.ts` | Connexion |
| `sitemap[.]xml.ts` | Plan du site pour les moteurs de recherche |

## Les composants (`src/components/`)

| Fichier | Rôle |
|---|---|
| `portfolio.tsx` | En-tête, menu, liens de section, contact, pied de page |
| `portfolio-projects.tsx` | Les 4 projets de l'accueil |
| `portfolio-experience.tsx` | Expérience et formations |
| `portfolio-skills.tsx` | Compétences, diplômes et langues |
| `portfolio-media.tsx`, `photo-carousel.tsx` | Portrait, bloc « à compléter », photos défilantes |
| `portfolio-hooks.ts` | Langue, textes, défilement, apparition des blocs |
| `project-guide.tsx`, `guide-summary.tsx` | [L'agent](06-agent-ia.md) |
| `admin/` | [L'administration](04-back-office.md) |
| `ui/` | Composants shadcn, à laisser tels quels |

## L'assistant (`src/lib/agent/`)
Il a son propre dossier, décrit dans [L'agent IA](06-agent-ia.md). Les fichiers en `.server.ts` ne vont jamais dans le navigateur.

## Ce qui ne se modifie pas à la main
Le projet est relié à Lovable (voir `AGENTS.md`). Ne pas modifier `drizzle/`, `supabase/migrations/`, ni les fichiers marqués comme générés. Ne pas réécrire l'historique déjà poussé.
