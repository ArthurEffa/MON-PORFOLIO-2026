# Contenu et base de données

## Les tables

| Table | Contenu |
|---|---|
| `site_profile` | Nom, phrase de la hero, contacts, langues |
| `site_settings` | Référencement, sections affichées, textes fixes |
| `projects` | Projets |
| `experiences` | Postes |
| `skills` | Domaines de compétence |
| `education_items` | Diplômes |
| `training_items` | Formations données |
| `complementary_content` | Témoignages, références, publications |
| `media_items` | Images et leurs liens avec les projets ou formations |
| `user_roles` | Rôle administrateur |

Chaque ligne de contenu a un `id`, une `position`, un état `published` et un champ JSON `data`.

## Le modèle
`src/lib/portfolio-content.ts` décrit tout le contenu et le vérifie avec Zod.

**Pour ajouter un champ :** l'ajouter dans `data` comme champ **facultatif**. Le site en ligne lit la même base avec son ancien code : un champ obligatoire le casserait. Sa valeur de départ se met dans `src/lib/portfolio-complete.ts`.

## Les valeurs par défaut

| Fichier | Contenu |
|---|---|
| `portfolio-defaults.ts` | Profil, réglages et diplômes |
| `portfolio-projects.ts` | Projets |
| `portfolio-career.ts` | Expériences et formations |
| `site-texts.ts` | Titres, boutons, chiffres |

Une valeur enregistrée dans l'administration passe toujours avant celle du code.

## Quels projets sur l'accueil
`isFeatured` (`src/lib/portfolio.ts`) choisit les 4 grands projets, d'après la case « accueil » de l'administration. Les autres sont listés du plus récent au plus ancien.

## Les images
- **Images d'origine** : fichiers `*.asset.json`, qui pointent vers l'hébergement Lovable.
- **Images importées** : stockage privé `portfolio-media`, servies par `/api/media/<id>` seulement si elles sont publiées.
- **Photos de formation** : des copies aux couleurs adoucies sont dans `public/images/photos` (`photo-source.ts`).

## Textes réécrits mais pas encore dans la base
Le site en ligne lit la même base. En attendant la publication, `portfolio-complete.ts` remplace donc les anciens textes à l’affichage : `replaced` pour un texte, `rewritten` pour les lignes « Ce que j’ai fait » d’un projet (une ligne peut en devenir plusieurs). « Le problème » vient de `problems`, tant qu’il n’est pas rempli dans le back office. Un texte changé dans le back office n’est jamais remplacé.

La page d’un projet montre cinq lignes au plus. `aiFunctions` est une liste facultative, affichée sous « Ce que j’ai fait » : ce que l’IA du produit sait faire.
