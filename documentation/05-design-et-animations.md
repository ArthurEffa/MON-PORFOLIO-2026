# Design et animations

## L'idée
Sobre, clair et aéré. Le blanc domine, le bleu nuit donne le rythme, le bleu vif sert aux boutons et aux liens. L'étoile à quatre branches, signe de l'IA, revient en filigrane et représente l'agent.

## Couleurs

| Nom | Valeur | Usage |
|---|---|---|
| `--background` | `#fff` | Fond principal |
| `--night` | `#0b1433` | Bandes sombres et textes |
| `--primary` | `#1f45c4` | Boutons, liens, étoile |
| `--sky` | `#8cc4ff` | Accent sur bleu nuit |
| `--muted-foreground` | `#45506e` | Textes secondaires |
| `--on-night` | `#b9c6e4` | Textes sur bleu nuit |
| `--todo` | `#c4162a` | Contenu à compléter |

## Typographie et formes
- **Sora** pour les titres, **Hanken Grotesk** pour le texte.
- Images et agent : angles droits. Boutons : 6 px.
- Largeur utile : 1440 px sur l'accueil, 1130 px sur une page projet.

## Les fichiers de style

| Fichier | Contenu |
|---|---|
| `src/styles.css` | Point d'entrée, couleurs, bases |
| `src/public.css` | Mise en page du site public, sous `.site` |
| `src/motion.css` | Mouvements du site public |
| `src/guide.css` | L'agent |
| `src/admin.css` | L'administration |

## Les mouvements
Règle : **départ doux, arrivée douce**, avec la courbe `--ease-soft`. Un appui sur un bouton répond tout de suite.

| Moment | Effet |
|---|---|
| Hero | Le titre se découvre mot par mot, la photo de haut en bas |
| Défilement | Chaque bloc apparaît une fois, juste avant d'entrer à l'écran |
| Projets | La capture, une pause, puis le nom et les logos |
| Survol d'un projet | Les logos s'écartent, la capture reste fixe |
| Ouverture d'un projet | La capture cliquée grandit jusqu'à sa page |

Pour animer un bloc au défilement, lui donner `data-reveal` : `rise`, `fade`, `image`, `follow`, `caption`, `line`, `photos` ou `capture`. `useReveal` (`portfolio-hooks.ts`) s'occupe du reste. Le contenu est visible dans le HTML, donc rien ne manque sans JavaScript.

Le défilement n'est doux qu'après un clic sur un lien de la page (`glide`). Ailleurs, il est immédiat, pour que la page ne bouge jamais seule.

## Accessibilité
Navigation au clavier, contour visible, lien « Aller au contenu », textes lus pour les icônes, et respect du réglage « réduire les animations ».
