# L'agent IA

État décrit : étape 4 du [plan](plans/agent-ia.md). Le cerveau est codé et testé avec un faux modèle.

> **La vraie IA n'est pas encore branchée en ligne.** Sur un ordinateur de développement, les réponses aux questions écrites viennent d'un faux modèle. Ne pas publier avant l'étape 5.

## À quoi il sert
Il répond aux questions d'un recruteur sur Arthur et ses projets. Avec l'accord du visiteur, il l'emmène à la bonne section ou à la bonne page.

**Il est du côté d'Arthur** : il ne le juge pas, ne le note pas et ne conseille ni de l'embaucher ni de l'écarter. Il ne ment pas non plus : s'il ne sait pas, il renvoie vers Arthur.

## Deux sortes de questions

| | Question préparée (bouton) | Question écrite, ou suggestion écrite par l'IA |
|---|---|---|
| Qui répond | Un texte relu, dans `guide-answers.ts` | L'IA, à partir des faits publiés |
| Compte dans les 10 du jour | Oui | Oui |
| Compte dans les limites de l'IA (connexion, mois) | Non | Oui |
| Si l'IA est en panne | Marche toujours | L'assistant le dit, et propose de réessayer ou d'écrire à Arthur |

Il n'y a plus de devinette par mots-clés.

## Le trajet d'une question écrite

```
guide-panel ─> guide-ask ─────────> ask.functions (serveur)
  la carte      envoie la question     lit le cookie du visiteur
                et les 4 derniers            │
                échanges                     ▼
                                        respond
                                          1. compte la question, ou refuse      limit.server
                                          2. relit le contenu publié            facts
                                          3. écrit la consigne                  rules
                                          4. appelle l'IA, 15 s au maximum      model.server
                                          5. contrôle la réponse                check
                                             refusée : un 2e essai, avec la raison
                                             refusée 2 fois : « je n'arrive pas à répondre »
```

L'IA ne lit pas la base, n'a aucun outil et n'agit sur rien. Elle remplit un formulaire : le type de question, la fiche utilisée, le texte, une liste courte si besoin, une suggestion. Les formes de réponse, les tokens et le coût sont dans [Tokens et consigne](09-tokens-et-consigne.md). **Le code décide du reste** : la destination, les phrases fixes, les limites.

### Pourquoi pas d'outils ni de recherche
Tout le contenu tient dans une seule consigne (environ 24 000 caractères avec les règles). Un seul appel est plus rapide, moins cher et plus simple à contrôler que plusieurs. À revoir si le contenu devient dix fois plus grand.

### Assistant ou agent ?
C'est un **assistant avec des actions guidées**. L'IA écrit la réponse et indique la fiche dont elle vient. Le code trouve la page de cette fiche, propose d'y aller et se déplace après un clic. La réponse et la destination viennent de la même fiche, pour rester en accord. Le risque qui reste : une fiche qui existe, mais qui n'est pas la meilleure. Les questions de test vérifient la fiche choisie.

## Ce que le contrôle refuse (`check.ts`)
- un nom ou un nombre absent des faits ;
- un jugement, une note, un conseil d'embauche, un manque ;
- la ville, un lien, un e-mail, un téléphone ;
- Minerva présenté sans dire que c'est un travail d'équipe ;
- une réponse à la première personne, vide ou trop longue ;
- une liste de moins de 3 ou de plus de 4 lignes.

Pour les questions sans réponse, les demandes d'avis et le hors sujet, le texte de l'IA n'est jamais montré : le site affiche une phrase fixe (`guide-said.ts`).

## Les limites

| Limite | Valeur | Ce que voit le visiteur |
|---|---|---|
| Lettres par question | 200 | Le champ s'arrête |
| Par visiteur et par jour | 10 | « Encore 7 questions aujourd'hui », puis « De retour demain » |
| Par connexion et par jour | 40 | « De retour demain » |
| Pour tout le site et par mois | 600 | « De retour le mois prochain » |

Les nombres sont dans `reply.ts`. Le jour change à minuit, heure universelle. Une question sans réponse est rendue au visiteur.

**À zéro**, plus aucune question n'est possible, même préparée : il reste « Écrire à Arthur ». Si c'est la limite de la connexion ou du mois qui est atteinte, les questions préparées restent ouvertes.

### Changer de navigateur redonne 10 questions : c'est voulu
Décision d'Arthur, le 2 janvier 2027. Sans compte, le visiteur n'est reconnu que par son cookie, et chaque navigateur a les siens. La navigation privée aussi.

| Autre solution | Pourquoi non |
|---|---|
| Compte obligatoire | Un recruteur n'en créera pas un pour une question |
| 10 par connexion | Une entreprise partage souvent la même adresse : un recruteur bloquerait ses collègues. [Cloudflare](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) déconseille l'adresse pour cette raison |
| Empreinte de l'appareil | C'est du pistage, qui demande l'accord du visiteur ([CNIL](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/alternatives-aux-cookies-tiers)) |

Les limites de 40 par connexion et de 600 par mois arrêtent les abus. **Point faible connu** : une seule connexion qui pose 40 questions chaque jour viderait le mois en 15 jours. Si cela arrive, baisser `perAddress` dans `reply.ts`. Ces deux limites ne marchent pas avec le faux compteur : à essayer à l'étape 5.

**Vie privée** : le visiteur est reconnu par un numéro au hasard, dans un cookie gardé 24 heures. L'adresse de sa connexion est transformée en code, différent chaque jour. Les questions sont envoyées à l'IA de Lovable. Le site ne garde le texte que de celles restées sans réponse, pendant 30 jours.

## Les statistiques
La page « Assistant » du back office montre ce que les visiteurs demandent, où ils s'arrêtent et ce qui les mène au contact.

| Ce qui est gardé | Combien de temps |
|---|---|
| Pour chaque question : le sujet, le résultat, l'heure, la langue, téléphone ou ordinateur, écrite ou cliquée, les tokens utilisés. **Jamais le texte** | 1 an |
| « OK, on y va », « Rester ici », le message proposé et accepté, le passage au contact, le clic sur un moyen de contact | 1 an |
| Le texte d'une question, seulement si le site n'avait pas la réponse. E-mails, liens et numéros sont retirés | 30 jours |

- Une discussion porte un numéro tiré au hasard, sans lien avec le cookie ni avec l'adresse du visiteur.
- E-mails, numéros et liens sont retirés **dans le navigateur**, avant l'envoi. L'assistant le dit alors à la fin de sa réponse, et seulement dans ce cas. Décision d'Arthur : pas de phrase permanente sous le champ, pour ne pas charger la carte.
- Un nom écrit dans une question ne peut pas être reconnu. La CNIL conseille de [prévenir avant la première question](https://www.cnil.fr/fr/chatbots-les-conseils-de-la-cnil-pour-respecter-les-droits-des-personnes) : ce sera dans la page de confidentialité.
- Les visites d'Arthur ne comptent pas : ouvrir le back office laisse une marque dans son navigateur. À refaire dans chaque navigateur.
- L'effacement se fait quand une question arrive ou quand la page est ouverte.
- Une question en panne n'est pas comptée comme une question, mais comme une panne.
- En local, les chiffres sont inventés (`src/test/fake-journal.ts`).

| Fichier | Rôle |
|---|---|
| `src/lib/guide-trace.ts` | Ce que la carte envoie |
| `src/lib/agent/journal.ts`, `journal.server.ts` | Ce qu'on garde, et l'écriture dans la base |
| `src/lib/agent/report.ts`, `report.functions.ts` | Le calcul des chiffres, et l'accès réservé au propriétaire |
| `src/components/admin/assistant-admin.tsx`, `src/admin-assistant.css` | La page |
| `documentation/lovable/statistiques.sql` | Les deux tables |

## Les suggestions (`guide-next.ts`)
Deux questions après chaque réponse : une écrite par l'IA, puis une du site qui avance (son rôle, puis Arthur et le contact). Pas plus de deux de suite sur un même projet, jamais deux fois la même. Dès la 3e question, l'une des deux mène à Arthur.

## Mener vers la prise de contact (`guide-message.ts`)
Le but du site est qu'un recruteur écrive à Arthur. L'assistant y mène peu à peu, sans insister.

| Moment | Ce qui se passe |
|---|---|
| Dès la 3e question | Une suggestion sur deux est « Le contacter ? », tant qu'elle n'a pas été posée |
| Le site n'a pas la réponse | « Lui écrire » mène au message, où la question est déjà reprise |
| Il reste 3 questions | L'assistant propose une fois de préparer un message. **Il ne dit pas combien il en reste** |
| « Continuer », ou une autre question | Il ne le propose plus, et la suggestion de contact disparaît |
| Il ne reste rien | « Écrire à Arthur » mène au message |

- Si la réponse à cette question ne vient pas, la proposition passe à la suivante, tant qu'il reste au moins 2 questions avant de la poser.
- Cette réponse ne propose pas aussi un déplacement : une seule proposition à la fois. Le champ reste ouvert.
- Le message est écrit par le code, sans IA : il ne coûte aucun token. Il cite les projets regardés et jusqu'à 3 questions sans réponse. Le visiteur le corrige et l'envoie lui-même.
- La page « Assistant » compte les discussions où le message a été proposé, puis accepté.

**Changer les textes** : tout est dans `src/lib/guide-message.ts`, sauf le résumé à transférer et les titres de la zone, dans `src/components/guide-summary.tsx`. Textes provisoires : Arthur les reprendra.

## Essayer les cas rares
Sur un ordinateur de développement, sans clé `LOVABLE_API_KEY` :
- une question avec le mot **panne** montre la panne ;
- une question avec le mot **lent** montre l'attente ;
- après 10 questions, on voit la limite. Relancer `pnpm dev` remet le compteur à zéro.

Les réponses du faux modèle sont approximatives : il sert à juger la carte, pas les réponses.

## Comment il se comporte

| Situation | Comportement |
|---|---|
| Ordinateur avec souris, dès 1280 px | La carte arrive au survol du projet |
| Téléphone et écrans plus petits | Le bouton « Demander à l'agent » l'ouvre |
| Croix | La discussion se ferme, les questions reviennent avec « Reprendre » |
| Changement de projet ou de page | La même discussion continue partout |
| Proposition de déplacement | Rien ne bouge sans un clic sur « OK, on y va ». « Revenir où j'étais » et le bouton Retour ramènent au même endroit |
| Page de projet | L'étoile attend à droite du nom, puis suit la lecture |
| Projet retiré du site | Il n'en parle plus |

La discussion reste dans l'onglet (`sessionStorage`) jusqu'à sa fermeture.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `src/lib/agent/reply.ts` | La forme des questions et des réponses, les limites |
| `src/lib/agent/facts.ts` | Les faits, écrits à partir du contenu publié |
| `src/lib/agent/rules.ts` | La consigne donnée à l'IA |
| `src/lib/agent/check.ts` | Le contrôle des réponses |
| `src/lib/agent/respond.ts` | L'ordre des étapes |
| `src/lib/agent/model.server.ts` | L'appel à l'IA de Lovable |
| `src/lib/agent/limit.server.ts` | Le compteur, dans la base |
| `src/lib/agent/assistant.server.ts` | **Le seul endroit** qui choisit entre la vraie IA et la fausse |
| `src/lib/agent/ask.functions.ts` | La porte d'entrée du serveur et le cookie |
| `src/lib/guide-ask.ts`, `guide-said.ts` | L'envoi depuis la carte, et les phrases fixes |
| `src/lib/guide-answers.ts` | Les questions préparées et leurs réponses |
| `src/lib/guide-memory.ts` | La discussion et les questions restantes |
| `src/lib/guide-next.ts` | Les suggestions |
| `src/lib/guide-message.ts` | La proposition de contact et le message préparé, avec leurs textes |
| `src/lib/guide-places.ts` | La liste fermée des destinations |
| `src/lib/guide-move.ts`, `guide-flight.ts` | Les trajets et le vol de l'étoile |
| `src/components/guide-panel.tsx`, `guide-trail.tsx` | La carte et l'étoile |
| `src/components/guide-answer.tsx` | Une réponse : des phrases, ou une liste |
| `src/components/project-guide.tsx`, `portfolio-projects.tsx` | La carte d'un projet de l'accueil |
| `src/components/guide-summary.tsx` | Le texte préparé dans Contact |
| `src/test/fake-assistant.ts` | Le faux modèle et le faux compteur |

## Modifier

| Pour changer | Où |
|---|---|
| Ce que l'IA sait | Le back office. C'est relu à chaque question |
| Une réponse préparée | `guide-answers.ts`, en français et en anglais. Ajouter à la fin de la liste : la position sert de numéro |
| Le ton ou les règles | `rules.ts`, puis refaire la [répétition](08-reprendre-le-projet.md#répéter-avec-une-ia) |
| Ce qui est interdit | `check.ts`, avec un test dans `agent-respond.test.ts` |
| Une limite | `reply.ts` |

**Un projet ajouté** au back office est connu de l'IA sans toucher au code. Il n'a pas encore de questions préparées ni de déplacement : les ajouter dans `guide-answers.ts` et `guide-places.ts`.

## Les infos pratiques
Disponibilité, contrats, télétravail, mobilité et salaire se remplissent dans Profil, au back office. Elles sont publiques. Une case vide donne « Le site ne le précise pas, Arthur vous répondra ».
