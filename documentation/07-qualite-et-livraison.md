# Qualité et livraison

## Avant chaque commit

| Commande | Contrôle |
|---|---|
| `pnpm exec tsc --noEmit` | Types |
| `pnpm lint` | Règles de code, sans en désactiver |
| `pnpm test` | Tests |
| `pnpm build` | Construction du site |

Vérifier aussi dans le navigateur : ordinateur, téléphone, français, anglais, clavier et animations réduites. Un fichier ne dépasse pas 600 lignes.

## Ce que les tests protègent (`src/test/`)
- `portfolio.test.ts` : projets, dates, liens, textes, absence de ville.
- `guide.test.ts` : réponses dans les deux langues, question inconnue, Minerva en équipe.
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
- [ ] Brancher la vraie IA, ou retirer le champ libre de l'agent
- [ ] Relire chaque réponse de l'agent
- [ ] Relire les chiffres de la hero et des formations
- [ ] Ajouter les images et textes signalés en rouge
- [ ] Fournir une capture de l'intérieur de Safewings, sans données de client
- [ ] Essayer sur un vrai téléphone
- [ ] Essayer Safari et Firefox
- [ ] Obtenir l'accord des personnes visibles sur les photos de formation
