# L'agent IA

État décrit : commit `2245af9`. La suite est dans [le plan en cours](plans/agent-qui-se-deplace.md).

> **Les réponses sont préparées, ce n'est pas encore une vraie IA.** Avant la mise en ligne, il faudra brancher la vraie IA ou retirer le champ libre.

## À quoi il sert
Il répond aux questions d'un recruteur sur les 4 projets de l'accueil et montre le détail dont il parle sur la capture.

**Il est du côté d'Arthur** : il ne le juge pas, ne lui donne pas de note et ne propose pas de questions d'entretien. Il ne ment pas non plus : s'il ne sait pas, il renvoie vers le contact.

## Comment il se comporte

| Situation | Comportement |
|---|---|
| Ordinateur avec souris, dès 1280 px | La carte arrive au survol du projet |
| Téléphone et écrans plus petits | Le bouton « Demander à l'agent » l'ouvre |
| Première question | Les questions prêtes laissent place à la discussion |
| Croix | La discussion se ferme, les questions reviennent avec « Reprendre » |
| Échap | Ferme la discussion, puis la carte |
| Changement de projet | Chaque projet garde sa discussion |

La carte flotte sur la page et ne pousse rien. Les discussions restent dans l'onglet jusqu'à sa fermeture : **rien n'est envoyé ni enregistré ailleurs**.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `src/lib/guide-answers.ts` | Questions, réponses, mots reconnus, zones à montrer |
| `src/lib/guide-memory.ts` | Garde les questions posées (`sessionStorage`) |
| `src/components/project-guide.tsx` | La carte, la discussion et le zoom |
| `src/components/portfolio-projects.tsx` | Quel projet a l'agent, et quand |
| `src/components/guide-summary.tsx` | Le texte préparé dans Contact |
| `src/guide.css` | L'apparence |

## Comment il trouve une réponse
`answerTo` compare les mots de la question à ceux de chaque sujet et garde le sujet qui en a le plus en commun. Sans mot commun, il dit que le site ne le précise pas. Il ne tient pas encore compte des messages précédents.

## Modifier ou ajouter une réponse
Dans `guides`, chaque sujet contient :
- `question` et `answer`, en français et en anglais ;
- `words`, les mots reconnus, en minuscules et sans accent ;
- `spot`, facultatif : la zone de la capture à agrandir, en pourcentage.

`keep` est la phrase reprise dans le résumé de Contact.

## Le résumé dans Contact
Après une question, un bloc propose un résumé à transférer ou un message pour Arthur. Le visiteur le modifie et l'envoie lui-même.
