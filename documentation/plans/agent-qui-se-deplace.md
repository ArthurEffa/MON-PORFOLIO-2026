# Plan : l'agent qui se déplace, avec sa traînée

## Contexte
L'agent vit aujourd'hui seulement sur les 4 projets (commit `2245af9`). Tu veux qu'il soit aussi dans la hero et dans les pages projet, et qu'on le **voie se déplacer** d'un endroit à l'autre, en laissant une petite traînée, comme l'avion de loxim.app. Fluide, mais sérieux et sobre.

**Ce que j'ai vu sur loxim.app** : une ligne bleue très fine (1,5 px) fait des courbes de gauche à droite sur toute la page. Un petit avion l'avance et la dessine derrière lui. Il rattrape le défilement en une demi-seconde, en douceur, et un point marque chaque section.
**Ce que je ne reprends pas** : l'avion bouge à chaque coup de molette (c'est l'effet « scroll » que tu ne veux pas) et sa ligne reste affichée en permanence.

## L'idée
**L'étoile ne suit pas la molette. Elle va d'une étape à l'autre.** Elle attend à son étape pendant qu'on lit. Quand la section suivante arrive, elle part, fait une courbe et se pose. **Une fine traînée la suit, comme celle d'une fusée, puis s'efface en 1 à 2 secondes.** Ensuite, il ne reste que l'étoile.

```
 en vol       ·  ‑ ─ ━━✦     fine et pâle au bout, plus nette près de l'étoile
 posée        ·  ‑ ─  ✦      la queue la rattrape et disparaît
 1,5 s après         ✦      page propre
```
Pas de flamme, de fumée ni de particules : un simple trait qui s'affine.

**Et elle sert à quelque chose : l'étoile est l'agent.** On clique dessus, où qu'elle soit, et la discussion s'ouvre à cet endroit.

## Le trajet sur l'accueil (ordinateur)
```
 HERO        J'intègre l'IA...            |  photo
             [Voir mes projets]           |
             Qui est Arthur ?  Et l'IA ?  |
             [✦ Posez une question sur Arthur  ↑]
               │
 CHIFFRES      ╰────╮   entre deux chiffres, traînée bleu clair
                    │
 PROJETS     Projets  ✦───────────╮       sur le vide à droite du titre
             [ Minerva ]  │  [ Safewings ]
                          ├──✦            survol : l'étoile entre dans la carte
             [ Droo    ]  │  [ Sentinelle ]
                          ╰───────────────────╮
 AUTRES PROJETS                               │  marge de droite
                  ╭───────────────────────────╯
 EXPÉRIENCE  Expérience ✦   puis Formations, Compétences
                  ╰──────────╮
 CONTACT     Contact ✦   dernière étape : là où le recruteur t'écrit
```
- Les grands virages se font **dans les vides entre les sections**. Les descentes passent dans les marges ou entre les colonnes. **L'étoile et sa traînée ne passent jamais sur un texte.**
- 7 étapes : hero, Projets, Autres projets, Expérience, Formations, Compétences, Contact. Rien ne reste affiché entre elles.
- En remontant, l'étoile revient par le même chemin, avec la même traînée.

Le schéma montre le chemin suivi, pas un trait permanent.

## Les passages
| Passage | Ce qu'on voit | Durée |
|---|---|---|
| Hero vers Projets | L'étoile sort du champ, passe entre les chiffres, tourne et se pose à droite du titre | 0,9 s |
| Projet vers projet | Elle va d'une carte à l'autre en courbe. La traînée est plus courte | 0,6 s |
| Projet vers sa page | La capture grandit (déjà en place) et l'étoile voyage **en même temps** jusqu'à sa place sur la page | 0,7 s |
| Retour aux projets | Le même mouvement à l'envers | 0,7 s |
| Clic sur le menu | Elle ne parcourt pas toute la page : elle apparaît juste avant l'étape et s'y pose | 0,5 s |

## Dans la page d'un projet
- L'étoile arrive dans la même carte, sur la grande capture, avec des questions plus précises : le problème, son rôle, la technique, le résultat.
- Ensuite, 3 étapes : début du récit, Résultat, Projet suivant. L'étoile passe dans le vide entre les informations et le récit.

## Pour rester sobre
- Départ et arrivée doux, **aucun rebond, aucune rotation, aucun clignotement**. À l'arrêt, elle est immobile.
- Une seule étoile à l'écran. Traînée de 2 px au plus, bleue sur blanc, bleu clair sur bleu nuit.
- Si on défile vite, elle saute les étapes et va directement à la bonne.
- Pendant une discussion, elle ne bouge plus.
- **Téléphone et petits écrans** : pas de long trajet, il n'y a pas la place. L'étoile arrive à droite de chaque titre par une courte courbe dans le vide au-dessus, avec sa traînée. Les boutons « Demander à l'agent » restent sur les captures.
- **Animations réduites** : elle est directement à sa place, sans voyage. **Sans JavaScript** : pas d'étoile qui voyage, le site reste complet.

## Un seul agent, une seule discussion
- Ce qu'on demande dans la hero se retrouve sur les projets, et inversement.
- Il parle d'abord de l'endroit où il est. Si on nomme un autre projet, il répond sur ce projet et donne le lien, sans changer de page.
- Réponses toujours préparées, tirées de ton site, en français et en anglais. **Tu valides celles qui parlent de toi.** Il reste ton avocat, il ne cite pas la ville et n'attribue jamais Minerva à toi seul.

## Fichiers
- **Nouveaux** :
  - `src/lib/guide-path.ts` : calcule la courbe entre deux étapes (fonction pure, testée).
  - `src/components/guide-trail.tsx` : l'étoile cliquable, sa traînée (SVG), le choix de l'étape.
  - `src/components/guide-panel.tsx` : la carte de discussion, sortie de `project-guide.tsx` pour servir aux 3 endroits.
  - `src/guide-trail.css`, importé dans `src/styles.css`.
- **Modifiés** :
  - `src/routes/index.tsx` et `src/routes/realisations.$slug.tsx` : la carte, l'étoile et des repères `data-stop` sur les titres.
  - `src/components/portfolio-projects.tsx` : la fonction `land` part de la position de l'étoile qui voyage ; `carryCover` emmène aussi l'étoile.
  - `src/components/project-guide.tsx`, `src/lib/guide-memory.ts` (une discussion, avec le lieu de chaque question), `src/lib/guide-answers.ts` (réponses sur Arthur, projet nommé dans la question), `src/components/guide-summary.tsx`.
  - `src/motion.css` : `view-transition-name` de l'étoile, animations réduites.
- **Réutilisés** : `GuideStar`, `zoomOn`, `comesByItself`, `--ease-soft`, `useReveal` (inchangé), la transition `project-cover`.

**Technique** : une courbe SVG par déplacement. L'étoile avance dessus (`getPointAtLength`) et la traînée est faite des derniers points parcourus, chacun plus fin et plus pâle avec l'âge, jusqu'à disparaître. Le calcul s'arrête dès que la traînée est effacée et repart de la position en cours si on change de direction. Les étapes sont recalculées quand la page change de taille. Chaque morceau de traînée prend la couleur du fond qu'il survole. Aucune bibliothèque ajoutée, aucune modification de la base.

## Ordre de travail
1. **L'étoile et sa traînée sur l'accueil et le champ dans la hero.** Je m'arrête et **tu juges le mouvement sur ton site**, car une image ne le montrerait pas.
2. Le passage vers la page projet et l'agent dans cette page.
3. La discussion unique et les réponses sur toi.
4. Téléphone, clavier, anglais, contrôles.

Un court point après chaque étape. Aucun commit sans ton accord ; si l'idée ne te plaît pas, je reviens à `2245af9`.

## Vérification
- Types, lint, tests, build. Tests ajoutés : tracé, question qui nomme un autre projet, aucune ville, Minerva jamais attribuée à toi seul.
- Contrôle automatique en 1920, 1440 et 1280 px, en français et en anglais : **le chemin ne touche aucun texte**.
- Vrais gestes : défilement lent, rapide, retour en arrière, menu, survol d'un projet pendant un déplacement, clic vers une page projet puis retour, discussion ouverte.
- Images prises pendant le mouvement pour vérifier la courbe et l'absence de saccade ; traînée entièrement effacée au plus 2 secondes après l'arrivée ; aucune page qui saute, aucune erreur.
- 1024, 390 et 320 px, clavier seul, animations réduites, sans JavaScript. Hero vérifiée sur un écran bas (1366 × 768) : le champ doit être visible sans défiler.
