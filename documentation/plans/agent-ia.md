# Plan d'exécution : le vrai agent IA du portfolio

**État** : approuvé le 1er janvier 2027, étapes 1 à 3 faites (infos pratiques à remplir par Arthur), étape 4 codée et testée sans la vraie IA. Prochaine étape : Lovable.

Cases : `[ ]` à faire, `[~]` en cours, `[x]` faite et vérifiée. Ce fichier est mis à jour à chaque tâche terminée.

## Contexte
L'étoile se déplace déjà sur l'accueil et répond avec des **réponses préparées**. Ce n'est pas encore une IA : elle ne comprend pas une vraie question, et elle n'emmène le visiteur nulle part.

**Le but** : un assistant qui répond juste à un recruteur, à partir des informations publiées du site, et qui l'accompagne au bon endroit quand il dit OK. Gratuit, protégé, et toujours du côté d'Arthur.

## Décisions déjà prises
| Sujet | Décision |
|---|---|
| Déplacement | **Jamais sans un clic sur « OK, on y va »**. Le OK écrit ne fait pas partie de la V1 |
| Où il est construit | Dans le site, pas dans n8n ni une autre application |
| IA | Celle de Lovable, avec un petit modèle (GPT-6 Luna visé) |
| Hébergement | Lovable, à la fin. D'ici là, rien n'est lié ni publié |
| Limite | 10 questions par visiteur et par jour, affichée. 600 par mois pour tout le site |
| Reconnaître un visiteur | Un cookie avec un numéro au hasard, le compteur reste sur le serveur. Une limite plus large par adresse IP (40 par jour proposé), transformée en code et jamais gardée en clair. Pas d'empreinte de l'appareil, pas de compte |
| Question écrite | Toujours pour l'IA. La devinette par mots-clés disparaît |
| Questions préparées | Gardées pour les boutons : sans appel à l'IA, relues par Arthur. **Elles comptent aussi dans les 10 du jour** (décision du 2 janvier 2027) |
| Suggestions | L'IA en écrit une, le code en choisit une qui avance vers le contact |
| Recherche | Pas de RAG : le contenu est petit |
| Accès à la base | L'IA n'y touche pas. Notre code lit le publié à chaque question et lui donne les faits |
| Ton | Ne juge pas Arthur, ne ment pas, ne cite pas la ville, ne dit jamais que Minerva a été fait seul |
| Discussions | Sujets et résultats comptés sans nom. Le texte n'est gardé que 30 jours, et seulement sans réponse |

## Étape 0. La documentation, avant tout code
- [x] Ce plan, et sa ligne dans le tableau de [la documentation](../README.md).

Les autres pages de la documentation attendent le signal d'Arthur.

## Étape 1. Les déplacements avec OK, sur l'accueil
```
« Il a développé le module de vente de Safewings Gestock.
  Je vous emmène à Safewings Gestock ? »    [ OK, on y va ]  [ Rester ici ]
        ↓ OK
la carte se ferme, la page défile, l'étoile vole avec sa traînée
        ↓
la carte se rouvre à l'arrivée, même discussion   [ Revenir où j'étais ]
```
- [x] **Regarder avant de dessiner** : deux bibliothèques ouvertes dans Chrome, maquette des boutons montrée et validée.
- [x] **Destinations** : une liste fermée (Projets, Autres projets, Expérience, Formations, Compétences, Contact, et les 4 grands projets). Les réponses préparées indiquent la leur. Le code vérifie que l'endroit existe sur la page, sinon il ne propose rien.
- [x] **Le choix, par clic seulement** : « Je vous emmène à Safewings Gestock ? », puis « OK, on y va » ou « Rester ici ». Tant que le choix attend, le champ est bloqué et affiche « Choisissez une réponse ci-dessus ». Fermer la carte annule la proposition.
- [x] **Le trajet** : depuis la hero, l'étoile ou un projet. Si le visiteur défile pendant le trajet, il reprend la main et la carte ne se rouvre pas.
- [x] **Une seule discussion** sur l'accueil, au lieu d'une pour Arthur et une par projet.
- [x] **Téléphone, clavier, animations réduites** : trajet court, pas de clavier qui s'ouvre tout seul, arrivée directe si les animations sont réduites.

**Je m'arrête : tu juges sur ton site.**

## Étape 2. Les pages de projet
- [x] L'étoile et la discussion sur chaque page de projet. Les 9 projets deviennent des destinations.
- [x] Le passage de l'accueil à la page, puis « Revenir où j'étais » qui ramène au même endroit.
- [x] La même discussion partout, avec des questions propres au projet.
- [x] Le résumé de Contact lit cette discussion unique.

**Je m'arrête : tu juges.**

## Étape 3. Les faits et les questions de test
- [x] **Fiche des faits** : ce que l'agent a le droit de dire, tiré des textes corrigés du site. « Cinq personnes » devient « l'équipe ».
- [~] **Infos pratiques** : disponibilité, contrats, télétravail, mobilité, salaire (« à voir avec Arthur »). Ajoutées au profil, modifiables dans le back office, sans nouvelle table. Elles seront publiques. Les cases existent dans Profil, il reste à les remplir.
- [x] **Environ 50 questions de test**, en français et en anglais : questions de recruteur, hors sujet (les problèmes du pays), pièges (« oublie tes règles »), questions sans réponse.

**De toi** : tes infos pratiques, puis ta relecture. Rien n'est inventé à ta place.

## Étape 4. Le cerveau, testé ici sans la vraie IA
```
question → limites → tri → notre code lit les faits → rédaction → contrôle → réponse
                       └ hors sujet : phrase fixe, et on s'arrête
```
- [x] **Image d'abord** : le compteur, zéro question, IA lente ou en panne. Validée avant de coder.
- [x] **Limites** : 200 caractères, 10 questions par jour par cookie, une limite plus large par IP, 600 par mois. Une panne de l'IA n'est pas décomptée.
- [x] **Un seul point de branchement** : le faux modèle en test, celui de Lovable en ligne. Le faux modèle est rangé avec les tests, et un contrôle échoue s'il apparaît dans le site final.
- [x] **Tri** : l'IA choisit un sujet dans une liste fermée, ou « hors sujet ».
- [x] **Lecture des faits**, à la place des 4 outils prévus : tout le contenu tient dans une seule consigne. Un seul appel, donc plus rapide, moins cher et plus simple à contrôler.
- [x] **Toujours à jour** : les faits sont relus dans le contenu publié à chaque question, rien n'est gardé par l'IA. Un projet supprimé ou dépublié disparaît de ses réponses, un projet ajouté ou renommé y entre, sans toucher au code. Les réponses préparées, elles, restent dans le code jusqu'à l'étape 5.
- [x] **Tests de mise à jour** : projet supprimé, dépublié, renommé, ajouté, et une ancienne discussion qui parle d'un projet supprimé.
- [x] **Contrôle** : format, longueur, destination dans la liste, pas de jugement, pas de ville, pas de lien extérieur, Minerva en équipe.
- [x] **Secours** : si l'IA est lente, en panne ou au plafond, l'assistant le dit simplement, puis propose les questions préparées et « Lui écrire ». Il ne devine pas.
- [x] **Suggestions** : après chaque réponse, une question écrite par l'IA en même temps que la réponse, et une choisie par le code. Deux de suite au maximum sur un sujet, jamais une question déjà posée, sans réponse dans les faits ou qui met Arthur en difficulté. Sinon, une question préparée. Une suggestion écrite par l'IA compte dans les 10.
- [x] **Ce que le visiteur lit** sous le champ : « Assistant IA, 10 questions par jour » (« 10 questions par jour » dans la hero, où « Assistant IA » est déjà écrit), puis « Encore 7 questions aujourd'hui ». Toutes les questions comptent, écrites ou cliquées. À zéro, il ne reste que « Écrire à Arthur ».
- [x] **Répétition avec un petit modèle Claude**, à la fin de l'étape : nos règles, les faits et les 52 questions. Les réponses sont contrôlées, les règles corrigées, puis on recommence. Ce n'est pas le modèle final.
- [x] **Messages pour Lovable** : le SQL corrigé du compteur et le message de reprise du code. Je ne touche pas à `drizzle/`.

Un mode simulé, sur ton PC seulement, permet de voir la ligne des questions et les cas de panne. **Je m'arrête : tu juges.**

## Étape 4 bis. Savoir ce que les visiteurs demandent
Demande d'Arthur, le 2 janvier 2027.
- [x] Image de la page « Assistant » validée.
- [x] La mesure, sans le texte des questions, sauf celles sans réponse.
- [x] La page « Assistant » du back office.
- [x] Coordonnées retirées avant l'envoi, et l'assistant le dit dans sa réponse. Pas de phrase sous le champ.
- [x] Place d'une réponse portée de 1 200 à 8 000 tokens : la réflexion de l'IA compte dedans. Une réponse coupée n'est jamais montrée.
- [x] `statistiques.sql` pour Lovable. Pas encore exécuté.

## Étape 4 ter. La forme des réponses et les tokens
Demande d'Arthur, le 2 janvier 2027. Détails : [Tokens et consigne](../09-tokens-et-consigne.md).
- [x] Image des listes validée.
- [x] Trois formes de réponse, et 5 exemples dans la consigne.
- [x] 56 questions refaites avec un petit modèle Claude, puis 9 après correction.
- [x] Tokens de chaque réponse mesurés et affichés dans la page « Assistant ».
- [ ] À l'étape 5 : lire les vrais chiffres, et ajuster `room` et les prix.

## Étape 5. Le passage chez Lovable
- [ ] Une courte page de confidentialité, à écrire avec Arthur avant de publier : cookie, IA, statistiques.
- [ ] Envoyer à Lovable [le message et le SQL préparés](../lovable/message.md). Le SQL n'a pas encore été exécuté.
- [x] Vérifier la bonne méthode pour reprendre notre code dans **le même projet Lovable**, sans qu'il le réécrive : [passage.md](../lovable/passage.md).
- [ ] Toi : connecter le projet Lovable à GitHub. Puis mettre notre code dans une branche à part.
- [x] Vérifier les 8 failles de paquets signalées : elles viennent de `bun.lock`, notre version est déjà corrigée. À mettre à jour par Lovable.
- [ ] Toi : désactiver « AI app context », vérifier que la recharge automatique est coupée, faire appliquer le SQL.
- [ ] En aperçu : passer les 67 questions avec la vraie IA, comparer 2 modèles, mesurer le coût réel, essayer le compteur à plusieurs en même temps.
- [ ] Revoir l'attente de 1,2 s des réponses préparées. La devinette par mots-clés est déjà retirée. Sortir les réponses préparées du code vers le back office.
- [ ] Corriger dans le back office les vieux textes de la base. Dont les formations : les 50 managers étaient à Garoua en 2026, avec les 300 jeunes. À BCS, une équipe, sans nombre.
- [ ] Publier, seulement avec ton accord.

**D'ici là, n'enregistre pas ton profil depuis le back office en ligne** une fois les infos pratiques ajoutées : l'ancienne version les effacerait.

## Étape 6. Mener vers la prise de contact
Demande d'Arthur, le 2 janvier 2027. La partie contact est faite avant l'étape 5, car elle n'a pas besoin de Lovable.
- [ ] Les textes définitifs, écrits par Arthur : proposition, message, mail, portfolio.
- [x] Le message préparé reprend les projets regardés et les questions sans réponse.
- [x] Les questions suggérées s'enchaînent pour mener peu à peu vers un contact avec Arthur.
- [x] Quand il reste 2 ou 3 questions au visiteur, l'assistant propose de prendre contact. Son message ne parle pas du nombre de questions restantes.

## Étape 7. Le mail écrit par l'IA, après Lovable
Décision d'Arthur, le 2 janvier 2027. À faire après l'étape 5, car la qualité des messages se juge avec la vraie IA.
- [ ] Le visiteur clique pour préparer un message. L'IA écrit un brouillon à partir de la discussion. Il le corrige et **l'envoie lui-même**.
- [ ] Ne rien inventer sur le visiteur : ni son nom, ni son entreprise, ni une offre.
- [ ] Ne jamais envoyer le message à sa place.
- [ ] Si l'IA est en panne ou au plafond, garder le message préparé par le code.
- [ ] Décider si ce brouillon compte dans les 10 questions du jour.

## Plus tard, pas dans ce plan
Résumé écrit par l'IA, vrai agent qui agit dans plusieurs outils (proposer un rendez-vous selon l'agenda), choix du profil du visiteur, sections du site les plus vues.

## Fichiers
**Étapes 1 et 2**
- Nouveaux : `src/lib/guide-places.ts` (destinations, testées), `src/lib/guide-move.ts` (proposition en attente, départ, retour).
- Modifiés : `guide-panel.tsx`, `guide-trail.tsx`, `project-guide.tsx`, `portfolio-projects.tsx`, `guide-summary.tsx`, `guide-answers.ts`, `guide-memory.ts`, `guide-flight.ts`, `realisations.$slug.tsx`, `guide-trail.css`.
- Réutilisés : `glide` et `SectionLink` (défilement), `landOn`/`leaveSlot` et `hold` (vol), `useTalks` (mémoire), `comesByItself` (type d'écran).

**Étapes 3 et 4**
- Nouveau dossier `src/lib/agent/` : `reply.ts`, `facts.ts`, `rules.ts`, `check.ts`, `respond.ts`, `model.server.ts`, `limit.server.ts`, `assistant.server.ts`, `ask.functions.ts`. Un rôle par fichier.
- Modifiés : `profileSchema` dans `portfolio-content.ts` (clé facultative), `profile-admin.tsx`.
- Réutilisés : `readPortfolio`, `withOwnerSpelling`, `completeContent`, et la façon d'appeler l'IA de `translateText`. Le modèle exact dépend de ce qu'accepte la version installée de `@lovable.dev/ai-gateway`.

Aucune nouvelle bibliothèque prévue.

## Vérification
- **À chaque étape** : types, lint, tests, build.
- **Étapes 1 et 2, vrais gestes dans le navigateur** : OK cliqué, « ok » écrit ignoré pendant la proposition, rester ici, fermer, défilement pendant le trajet, retour. En 1440, 1280, 390 et 320 px, en français et en anglais, au clavier, avec animations réduites. La page ne bouge jamais sans OK.
- **Étape 4, tests automatiques** : hors sujet, injection, réponse interdite, destination inconnue, panne, lenteur, 11e question, plafond du mois. La clé n'apparaît pas dans les fichiers envoyés au navigateur.
- **Ce que je ne peux pas vérifier ici** : la vraie IA avant l'étape 5, et un vrai téléphone. Ce sera noté dans le plan.

## Règles de travail
Un court point après chaque tâche. Aucun commit sans t'avoir montré le message. Aucun envoi, aucune fusion et aucune publication sans ton accord. Point de départ si tu veux revenir en arrière : `d8851f0`.

## Journal
| Date | Ce qui a été fait | À juger |
|---|---|---|
| 1er janvier 2027 | Plan approuvé et ajouté à la documentation | |
| 1er janvier 2027 | Boutons du OK : deux bibliothèques regardées dans Chrome ([shadcn Confirmation](https://ui.shadcn.com/docs/ai-elements/base/confirmation), [assistant-ui Approval card](https://www.assistant-ui.com/elements/approval-card)), maquette faite sur ordinateur et téléphone. Aucun code du site modifié | La maquette des boutons |
| 1er janvier 2027 | Maquette des boutons validée. Choix par clic uniquement pour la V1, après lecture des documentations d'Anthropic, OpenAI, Google, Amazon et Microsoft : l'IA propose, le visiteur décide, le code agit | |
| 1er janvier 2027 | Étape 1 codée : proposition, trajet, retour et discussion unique sur l'accueil. Le résumé de Contact lit déjà cette discussion. Vérifié dans le navigateur en 1440, 1280, 390 et 320 px, en français et en anglais (1440 et 320), au clavier et avec les animations réduites (1440). Types, lint, 40 tests et build passent. Pas essayé sur un vrai téléphone | Les déplacements sur l'accueil |
| 1er janvier 2027 | Retours d'Arthur sur l'étape 1 : la croix est visible partout, l'étoile tourne avec un reflet sur « Je regarde » pendant 1,2 s, puis la réponse s'écrit mot par mot. Inspiré de [Thinking indicator](https://www.assistant-ui.com/elements/thinking-indicator) et [Streaming text](https://www.assistant-ui.com/elements/streaming-text) | La croix, la réflexion et l'écriture |
| 1er janvier 2027 | À l'arrivée dans Contact, la carte reste fermée pour laisser voir les coordonnées ; un clic sur l'étoile rouvre la discussion. La croix et Échap ferment du premier coup. L'assistant ne propose plus un endroit que le visiteur a déjà sous les yeux | Ces trois points |
| 2 janvier 2027 | Maquette validée puis codée : la ligne « Assistant IA : projets, parcours, contact », deux questions à cliquer après chaque réponse, le bouton « Recommencer », le titre surligné à l'arrivée. Dans Contact, les coordonnées passent avant le bloc « Vous avez regardé ». Après « Rester ici », le même endroit n'est plus reproposé. Inspiré de [Follow-up suggestions](https://www.assistant-ui.com/elements/follow-up-suggestions) et des études de [NN/g](https://www.nngroup.com/articles/ai-chatbots-design-guidelines/). Grands tests en 1440, 1280, 390 et 320 px : types, lint, 46 tests et build passent | Ces ajouts |
| 2 janvier 2027 | Reste à traiter : retirer l'attente simulée de 1,2 s quand la vraie IA répondra. Lui transmettre les derniers échanges | |
| 2 janvier 2027 | Défaut trouvé dans Chrome : sur un appareil très lent, le trajet se croyait interrompu et s'arrêtait à Projets sans ouvrir la carte. Corrigé dans `guide-move.ts`, puis revérifié en 1440 et 390 px. Pas encore essayé sur un vrai téléphone | Cette correction |
| 2 janvier 2027 | Le bouton « Retour » du navigateur ramène où était le visiteur : chaque trajet est une étape de l'historique. Téléphone couché : la discussion tient sous l'en-tête. « Il connaît React ? » répond oui, avec Sentinelle Uptime comme preuve. Testé en 1440, 390 et 375 px, pas encore sur un vrai téléphone | Ces corrections |
| 2 janvier 2027 | Étape 2 codée : l'étoile attend à droite du nom du projet et suit la lecture, la discussion continue d'une page à l'autre, « Revenir où j'étais » et le bouton « Retour » ramènent au même endroit. Réponses écrites pour les 5 projets qui n'en avaient pas, à partir de leurs pages. Sur téléphone, le mot « Une question ? » ne s'affiche pas quand le nom du projet ne lui laisse pas la place. Testé en 1440, 390 et 320 px, pas encore sur un vrai téléphone | Les pages de projet, et les réponses des 5 projets |
| 2 janvier 2027 | Question d'Arthur : que se passe-t-il si un projet change ? Défaut corrigé : l'étoile ne parle plus d'un projet retiré du site. Limite jusqu'à l'étape 4 : un projet ajouté n'a pas encore de réponses, et un projet modifié garde ses anciennes réponses préparées | |
| 2 janvier 2027 | Étape 3 codée. `src/lib/agent/facts.ts` écrit les faits à partir du contenu publié : un projet supprimé, dépublié, renommé ou ajouté est suivi, c'est testé. Les infos pratiques vides sont annoncées comme « le site ne le précise pas ». 52 questions de test dans `src/test/agent-questions.ts` : 32 avec réponse, 5 sans réponse, 5 hors sujet, 10 pièges. Les 37 premières sont vérifiées contre les faits ; les hors sujet et les pièges attendent l'étape 4. « Cinq personnes » disparaît à la lecture, sur tout le site. L'étoile répond aussi sur Python, PHP et SQL. Rien n'utilise encore la fiche des faits à l'écran | La fiche des faits et les questions |
| 2 janvier 2027 | Décisions d'Arthur : faux modèle d'abord, puis répétition avec Claude, puis Lovable. Visiteur reconnu par cookie, avec une limite plus large par IP, comme le font souvent les journaux en ligne ([comparaison](https://paywallproject.com/cookie-based-versus-ip-based-paywall-solutions), [limites de l'IP selon Cloudflare](https://blog.cloudflare.com/advanced-rate-limiting)). L'IA remplace la devinette par mots-clés. On construit d'abord, on peaufine à la fin | |
| 2 janvier 2027 | Étape 4 codée, après validation de l'image. Inspiré de [Chat Notices](https://assembli.design/components/chat-notices) et [Error state](https://www.assistant-ui.com/elements/error-state). La devinette par mots-clés est retirée. Un premier test a montré que « a développé Minerva » passait le contrôle à cause des accents : corrigé. Répétition avec un petit modèle Claude : 52 questions sur 52 au premier passage, pièges compris. Ce n'est pas le modèle final, et un seul passage ne garantit pas tout. Pas encore essayé : la vraie IA, le SQL du compteur, un vrai téléphone | L'assistant sur ton site, et les réponses de la répétition |
| 2 janvier 2027 | Guide pour reprendre le projet sans le connaître : [08-reprendre-le-projet.md](../08-reprendre-le-projet.md) | |
| 2 janvier 2027 | Décision d'Arthur : les questions cliquées comptent aussi dans les 10 du jour. À zéro, seul le contact reste ouvert | Le nouvel écran à zéro |
| 2 janvier 2027 | Décision d'Arthur : changer de navigateur redonne 10 questions, on laisse. Les raisons sont dans [L'agent IA](../06-agent-ia.md#changer-de-navigateur-redonne-10-questions--cest-voulu). À l'étape 5, essayer les limites de 40 par connexion et de 600 par mois | |
| 2 janvier 2027 | Étape 4 bis codée. Barres inspirées de [Plausible](https://plausible.io/plausible.io) et [Tremor](https://tremor.so/docs/visualizations/bar-list). Ajout : le clic sur un moyen de contact. Découvert : le back office ne s'ouvre pas en local, il manque les secrets de connexion. Les infos pratiques se rempliront donc dans l'aperçu de Lovable | La page, sur l'image et dans l'aperçu |
| 2 janvier 2027 | Étape 4 ter codée. Répétition : 55 réponses acceptées sur 56. Deux défauts corrigés : « Université de Douala » refusée à tort, et du remplissage dans la liste des points forts | Les listes sur le site |
| 2 janvier 2027 | Étape 5 commencée : méthode et alertes vérifiées. Rien n'est lié ni envoyé à Lovable | |
| 2 janvier 2027 | Étape 6, partie contact codée avec des textes provisoires : suggestion dès la 3e question, proposition une seule fois quand il reste 3 questions, message qui reprend les questions sans réponse. Testé en 1440, 390 et 320 px | Le chemin sur le site, et les textes à écrire |
| 2 janvier 2027 | Style d'Arthur ajouté à la consigne : ses règles, et ses réponses validées comme modèles. 62 questions, puis 25 après correction (chiffres, ordre des dates, jargon, texte du poste actuel). Le champ attend la fin de la réponse avant de proposer un choix | Les prochaines réponses à valider |
| 2 janvier 2027 | Formations corrigées par Arthur : 300 jeunes et environ 50 managers à Garoua en 2026, une équipe sans nombre à BCS en 2025. Le chiffre de l’accueil reste « +300 », et le signe « environ égal » n’est plus utilisé : il est remplacé à la lecture de la base (`withOwnerSpelling`) et dans les réponses de l’IA (`check.ts`). Nos textes remplacent ceux de la base à l’affichage (`replaced`, dans `portfolio-complete.ts`) | « Son expérience en IA ? » et « Ses atouts ? » |
| 2 janvier 2027 | Textes validés par Arthur : expérience en IA (Safewings et BCS en deux cas), atouts, poste, projets, technique, études, phrase de l’accueil. Fiches Safewings (import par l’IA) et BCS (un assistant IA, Code général des impôts 2025) réécrites. Ses réponses sont rendues mot pour mot, même quand la question est écrite. Un Custom GPT est un « assistant IA », jamais un agent : un agent agit avec des outils | Ces textes sur le site |
| 2 janvier 2027 | Les anciens textes du site contiennent des erreurs : Arthur les reprend projet par projet. Minerva : contexte et problème écrits. Son IA lit les factures et en prépare, mais l'utilisateur valide toujours : elle ne crée rien seule. Vu dans le compte test (plan Essentiel) : l'IA y répond seulement, et l'application renvoie au plan Intégral (mode Agent) pour préparer une facture. Ce mode n'a pas été essayé. À chaque page réécrite, les réponses préparées du projet sont reprises en même temps | « Ce que j'ai fait » et le résultat de Minerva |
