# Tokens et consigne de l'IA

Comment l'assistant apprend à répondre, ce que ça consomme, et quoi changer si le contenu grandit. Recherches faites le 2 janvier 2027, sur les sites des créateurs d'IA.

## Un token
Un morceau de mot, [environ 4 caractères](https://aistudio.google.com/docs/tokens). On paie ceux qu'on envoie et ceux qu'on reçoit.

| Pour une question | Tokens, à peu près | Ce que c'est |
|---|---|---|
| Envoyés | 6 000 | Les règles, 5 exemples, les réponses validées, tous les faits, les 4 derniers échanges, la question |
| Reçus | 300 | La réponse, et la réflexion que personne ne lit |

Ce sont des **estimations** : la vraie IA n'a pas encore tourné. Les vrais chiffres viendront dans la page « Assistant ».

## Le coût
Modèle prévu, GPT-5.6 Luna : [0,20 $ par million envoyés, 1,20 $ par million reçus](https://openai.com/blog/advancing-the-price-performance-frontier-with-gpt-5-6). Pour 600 questions par mois, le plafond du site : **environ 1 $**. Le tarif de Lovable reste à vérifier à l'étape 5.

Le fournisseur garde quelques minutes le début de la consigne, et le fait payer [dix fois moins cher](https://developers.openai.com/api/docs/guides/prompt-caching) à la question suivante. C'est pourquoi les règles et les faits viennent en premier, et la question en dernier.

## Ce qui est mesuré
`model.server.ts` lit ce que l'IA dit avoir utilisé. C'est gardé avec la question, dans `assistant_events.tokens`, même quand la réponse est refusée ou coupée. Un 2e essai s'ajoute au premier.

| Dans la page « Assistant » | Ce que ça veut dire |
|---|---|
| Réponses écrites par l'IA | Les questions préparées n'y sont pas : elles ne consomment rien |
| Envoyés par question | Monte quand on ajoute du contenu |
| Dont déjà en mémoire | La part payée dix fois moins cher |
| Reçus par réponse | Réflexion comprise |
| La plus longue | À comparer à 8 000. **Si elle dépasse 6 000, augmenter `room`** |
| Coût estimé | Un peu au-dessus du vrai coût. Prix dans `report.ts`, à changer avec le modèle |

Un appel arrêté parce qu'il est trop lent n'est pas mesuré : l'IA n'a pas eu le temps de donner ses chiffres.

## Éviter une réponse coupée
La [réflexion compte dans la limite de sortie](https://developers.openai.com/api/docs/guides/reasoning). Trop petite, elle coupe la réponse, parfois avant le premier mot.

- La limite est de 8 000 (`room`, dans `reply.ts`). On ne paie que ce qui est utilisé.
- Une réponse coupée n'est jamais montrée. Le visiteur récupère sa question.
- Les réponses sont courtes, donc loin de la limite.

OpenAI conseille de réserver 25 000 au début. Nos réponses font quelques phrases et l'attente est limitée à 15 secondes : 8 000 suffisent. À vérifier avec les vrais chiffres.

## Si le contenu grandit
Un contexte plus gros n'est pas meilleur : plus il y a de texte, [moins l'IA retrouve bien une information](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents).

| Situation | Solution |
|---|---|
| Moins de 200 000 tokens, environ 500 pages | Tout donner, comme aujourd'hui. Repère d'[Anthropic](https://www.anthropic.com/engineering/contextual-retrieval), de 2024 |
| Plus | Chercher d'abord les bons passages, puis ne donner que ceux-là (RAG) |
| Longue discussion | Garder les derniers messages mot pour mot, résumer les anciens |
| L'IA doit se souvenir d'un jour à l'autre | Écrire des notes dans une base, et les relire au début |
| Tâche très longue | La découper entre plusieurs IA, chacune rend un résumé |

Ici, on envoie les 4 derniers échanges (`pastSent`). Avec 10 questions par jour, c'est assez.

## Apprendre à l'IA à répondre
L'IA ne retient rien d'une question à l'autre. Elle relit donc toute sa consigne à chaque fois. C'est le **prompt système** : il [passe avant ce qu'écrit le visiteur](https://developers.openai.com/api/docs/guides/prompt-engineering). Il est dans `src/lib/agent/rules.ts`, en quatre parties :

1. **Les règles** : qui il est, ce qu'il peut dire, quand refuser.
2. **Le formulaire** à remplir, toujours le même.
3. **Cinq exemples** de bonnes réponses. [Anthropic en conseille 3 à 5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [Google toujours quelques-uns](https://aistudio.google.com/docs/prompting-strategies).
4. **Les faits**, relus dans le contenu publié.

Les exemples parlent de Lina, une personne inventée. Si l'IA recopiait un exemple, le contrôle refuserait la réponse : ces noms ne sont pas dans les faits.

### Trois formes de réponse
Image validée par Arthur, le 2 janvier 2027.

| Question | Forme |
|---|---|
| Oui ou non : « Il connaît Python ? » | « Oui », puis la preuve |
| Au moins 3 choses à nommer : « Quels projets ? » | Une phrase, puis une liste de 3 ou 4 lignes |
| Le reste : « Parle-moi de Safewings » | Deux ou trois phrases |

Une liste a un nom (50 caractères) et quelques mots (80). `check.ts` lit chaque ligne comme une phrase. Si les faits ne disent rien de plus que les noms, l'IA fait une phrase, sans remplissage. L'affichage est dans `guide-answer.tsx`. Quand la liste est trop longue pour la carte, « OK, on y va » et « Rester ici » restent visibles.

### Écrire comme Arthur
Ajouté le 2 janvier 2027. Deux choses dans la consigne :

- **Ses règles** (« How to write ») : phrases courtes, sujet, verbe, complément. Un fait par phrase, pas de remplissage, « Arthur EFFA » quand on le présente.
- **La justesse**, ajoutée après les essais : le chiffre le plus fort d’abord, les dates de la plus récente à la plus ancienne, et un mot technique expliqué simplement, sauf si la question le demande.
- **Du concret** : nommer le projet, dire ce qui était long ou difficile, ce qu’Arthur a construit et ce que l’utilisateur y gagne. « Arthur EFFA » au début, puis « il » ne désigne que lui.
- **L’IA est sa spécialité, pas tout son métier** : besoins, cahier des charges, maquettes, développement, tests et formation comptent aussi.
- **Ses réponses validées** (« MODELS »), marquées `isModel: true` dans `guide-answers.ts`. Si le visiteur écrit la même question, l’IA renvoie seulement le numéro de la réponse et la langue (`model/0/fr`) et **le site affiche le texte d’Arthur, mot pour mot**. Pour une autre question, elle copie sa façon d’écrire.
- **Une réponse en plusieurs cas** (`items`) : chaque projet est un bloc, avec son nom en gras.

Un test vérifie que chaque modèle passe notre contrôle, et que le site rend bien le texte d’Arthur.

### Changer la consigne
1. Modifier `rules.ts`. Si la forme change : aussi `formFor`, `check.ts` et `reply.ts`.
2. Lancer les tests.
3. Refaire la [répétition](08-reprendre-le-projet.md#répéter-avec-une-ia), et **relire les bonnes réponses** : le contrôle ne voit pas une phrase vide.

**Limite connue du contrôle** : un nom inventé placé tout au début d'une phrase n'est pas repéré, car il ressemble à un mot ordinaire.
