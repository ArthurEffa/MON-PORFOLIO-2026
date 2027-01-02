# Qualité et livraison

## Avant chaque commit

| Commande | Contrôle |
|---|---|
| `pnpm exec tsc --noEmit` | Types |
| `pnpm lint` | Règles de code, sans en désactiver |
| `pnpm test` | Tests |
| `pnpm build` | Construction du site |
| `pnpm check:build` | Ni clé ni faux modèle dans le site construit |

Vérifier aussi dans le navigateur : ordinateur, téléphone, français, anglais, clavier et animations réduites. Un fichier ne dépasse pas 600 lignes.

## Ce que les tests protègent (`src/test/`)
- `portfolio.test.ts` : projets, dates, liens, textes, absence de ville.
- `guide.test.ts` : réponses préparées dans les deux langues, Minerva en équipe, vol de l'étoile.
- `guide-places.test.ts`, `guide-next.test.ts` : destinations, choix du visiteur, suggestions.
- `agent-facts.test.ts` : les faits suivent le contenu publié.
- `agent-respond.test.ts` : contrôle des réponses, limites, panne, lenteur.
- `agent-report.test.ts`, `assistant-admin.test.tsx` : ce qui est gardé, les chiffres et la page « Assistant ».
- `agent-rehearsal.test.ts` : la répétition avec une IA, lancée à la main.
- `app-routing.test.tsx` : l'accueil s'ouvre bien.

## Branches
- `main` : version stable.
- `dev` : regroupe les changements.
- `feature/…` ou `docs/…` : une branche par tâche.

## Commits
- Le message est montré à Arthur et approuvé **avant** le commit.
- Les commits sont faits avec le compte d'Arthur.
- On demande avant de pousser et avant de fusionner. On ne force jamais un envoi.

## Secrets
Ils restent dans `.env`, qui n'est pas publié, ou dans Lovable. Seules les valeurs publiques ont le préfixe `VITE_`.

## À vérifier avant la mise en ligne
- [ ] Brancher la vraie IA ([message pour Lovable](lovable/message.md)), ou retirer le champ libre de l'agent
- [ ] Relire chaque réponse de l'agent
- [ ] Relire les chiffres de la hero et des formations
- [ ] Ajouter les images et textes signalés en rouge
- [ ] Fournir une capture de l'intérieur de Safewings, sans données de client
- [ ] Essayer sur un vrai téléphone
- [ ] Essayer Safari et Firefox
- [ ] Obtenir l'accord des personnes visibles sur les photos de formation
