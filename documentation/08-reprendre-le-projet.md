# Reprendre le projet

Pour une personne qui n'a jamais vu ce projet. Suivre dans l'ordre.

## 1. Lire (30 minutes)
1. [Le projet](01-projet.md) : pour qui, et les règles de contenu. **Elles passent avant tout.**
2. [L'architecture](02-architecture.md) : où est quoi.
3. [L'agent IA](06-agent-ia.md), puis [son plan](plans/agent-ia.md). Les cases vides du plan sont le travail qui reste.
4. `AGENTS.md`, à la racine : ce que Lovable gère et qu'on ne modifie pas à la main.

## 2. Lancer le site
Il faut Node.js et **pnpm** (pas npm).

```sh
pnpm install --frozen-lockfile
cp .env.example .env      # puis remplir les valeurs, à demander à Arthur
pnpm dev                  # http://localhost:8080
```

Le site lit la vraie base en lecture. L'assistant utilise un faux modèle : gratuit, sans clé. Le back office ne s'ouvre pas en local ([pourquoi](04-back-office.md)). Si un changement de style n'apparaît pas, enregistrer à nouveau `src/styles.css`.

## 3. Travailler

| Étape | Règle |
|---|---|
| Avant de dessiner | Montrer une image à Arthur, et attendre son accord |
| Avant de coder | Une branche par tâche, jamais directement sur `main` |
| Pendant | Un fichier de moins de 600 lignes, un rôle par fichier. Aucun mot-clé `as` pour forcer un type |
| Après | Les contrôles ci-dessous, puis la documentation |
| Commit | Montrer le message à Arthur avant |

```sh
pnpm exec tsc --noEmit    # types
pnpm lint                 # règles de code
pnpm test                 # tests
pnpm build                # construction
pnpm check:build          # ni faux modèle ni clé dans le site construit
```

Puis regarder dans un navigateur : ordinateur (1440 et 1280), téléphone (390 et 320), français, anglais, clavier, animations réduites.

## Répéter avec une IA
À refaire à chaque changement de règles ou de modèle. Les 67 questions de `src/test/agent-questions.ts` passent sur une IA au choix, puis notre contrôle lit ses réponses.

1. Préparer les fichiers, dans un dossier vide hors du projet :
   ```sh
   REHEARSAL=/chemin/du/dossier pnpm exec vitest run src/test/agent-rehearsal.test.ts
   ```
   Sous PowerShell : `$env:REHEARSAL="C:\dossier"; pnpm exec vitest run src/test/agent-rehearsal.test.ts`
2. Donner à l'IA `rules-fr.txt` ou `rules-en.txt`, puis les questions de `questions.json`, chacune comme si elle était seule.
3. Enregistrer ses réponses dans `answers.json` : `[{ "id": 0, "answer": { "kind": "…", "sheet": "…", "text": "…", "items": [], "next": "…", "nextSheet": "…" } }]`.
4. Relancer la même commande. `report.md` dit ce qui est bon, faux ou refusé.
5. **Relire aussi les bonnes réponses** : le contrôle ne juge pas si une phrase est belle ou bien choisie.

## Mettre l'assistant en ligne
C'est l'étape 5 du plan. Commencer par [Donner le code à Lovable](lovable/passage.md). Le message à envoyer à Lovable et le SQL du compteur sont dans [`lovable/`](lovable/message.md).

## Si quelque chose ne va pas

| Ce qu'on voit | Où regarder |
|---|---|
| « Je n'arrive pas à répondre » à chaque question, en ligne | Les journaux du serveur : `The assistant did not answer`. Souvent la clé `LOVABLE_API_KEY`, les crédits, ou le SQL non appliqué |
| La même chose, mais pour une seule question | La réponse a été refusée deux fois. La raison est dans les journaux, la règle dans `check.ts` |
| L'IA dit « le site ne le précise pas » à tort | L'information manque dans le back office, ou n'est pas publiée |
| Le compteur reste à zéro | Il repart à minuit, heure universelle. Voir la table `assistant_usage` |
| Une réponse préparée est vieille | `guide-answers.ts` : elles ne suivent pas le back office |
