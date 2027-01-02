# L'agent IA

État décrit : commit `b41a015`. La suite est dans [le plan en cours](plans/agent-ia.md).

> **Les réponses sont préparées, ce n'est pas encore une vraie IA.** La vraie IA est prévue aux étapes 4 et 5 du plan. La ligne « Assistant IA » ne doit pas être publiée avant elle.

## À quoi il sert
Il répond aux questions d'un recruteur sur Arthur et ses 9 projets, et montre le détail dont il parle sur la capture. Avec l'accord du visiteur, il l'emmène à la bonne section ou à la bonne page.

**Il est du côté d'Arthur** : il ne le juge pas, ne lui donne pas de note et ne propose pas de questions d'entretien. Il ne ment pas non plus : s'il ne sait pas, il renvoie vers le contact.

## Comment il se comporte

| Situation | Comportement |
|---|---|
| Ordinateur avec souris, dès 1280 px | La carte arrive au survol du projet |
| Téléphone et écrans plus petits | Le bouton « Demander à l'agent » l'ouvre |
| Première question | Les questions prêtes laissent place à la discussion |
| Croix | La discussion se ferme, les questions reviennent avec « Reprendre » |
| Échap | Ferme la discussion, puis la carte |
| Changement de projet ou de page | La même discussion continue partout |
| Proposition de déplacement | Rien ne bouge sans un clic sur « OK, on y va ». « Revenir où j'étais » et le bouton Retour ramènent au même endroit |
| Page de projet | L'étoile attend à droite du nom, puis suit la lecture |
| Projet retiré du site | Il n'en parle plus |

La carte flotte sur la page et ne pousse rien. Les discussions restent dans l'onglet jusqu'à sa fermeture : **rien n'est envoyé ni enregistré ailleurs**.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `src/lib/guide-answers.ts` | Questions, réponses, mots reconnus, zones à montrer |
| `src/lib/guide-places.ts` | La liste fermée des destinations |
| `src/lib/guide-move.ts` | Le trajet et le retour |
| `src/lib/guide-next.ts` | Les deux questions proposées après une réponse |
| `src/lib/guide-flight.ts` | Le vol de l'étoile |
| `src/lib/agent/facts.ts` | Les faits que la vraie IA aura le droit de dire, relus dans le contenu publié. Pas encore branché |
| `src/components/guide-trail.tsx`, `guide-panel.tsx` | L'étoile, la carte et la discussion |
| `src/lib/guide-memory.ts` | Garde les questions posées (`sessionStorage`) |
| `src/components/project-guide.tsx` | La carte d'un projet de l'accueil et le zoom |
| `src/components/portfolio-projects.tsx` | Quel projet a l'agent, et quand |
| `src/components/guide-summary.tsx` | Le texte préparé dans Contact |
| `src/guide.css` | L'apparence |

## Comment il trouve une réponse
`answerTo` compare les mots de la question à ceux de chaque sujet et garde le sujet qui en a le plus en commun. Sans mot commun, il dit que le site ne le précise pas. Il ne tient pas encore compte des messages précédents. Cette devinette disparaîtra avec la vraie IA.

## Modifier ou ajouter une réponse
Dans `guides`, chaque sujet contient :
- `question` et `answer`, en français et en anglais ;
- `words`, les mots reconnus, en minuscules et sans accent ;
- `spot`, facultatif : la zone de la capture à agrandir, en pourcentage.

`keep` est la phrase reprise dans le résumé de Contact.

## Le résumé dans Contact
Après une question, un bloc propose un résumé à transférer ou un message pour Arthur. Le visiteur le modifie et l'envoie lui-même.

## Les infos pratiques
Disponibilité, contrats, télétravail, mobilité et salaire se remplissent dans Profil, au back office. Elles sont publiques. Une case vide donne « le site ne le précise pas ». La vraie IA les lira, les réponses préparées ne les utilisent pas.
