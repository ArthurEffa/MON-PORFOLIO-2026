# Le projet

## But
Portfolio d'**Arthur EFFA**, ingénieur logiciel spécialisé en IA. Il s'adresse d'abord aux **recruteurs** : comprendre vite qui il est, voir des projets réels, puis le contacter.

## Ce que le visiteur parcourt

| Partie | Adresse | Rôle |
|---|---|---|
| Hero | `/` | Dire le métier en une phrase, avec sa photo |
| Chiffres | `/` | Trois résultats |
| Projets | `/#projets` | 4 projets avec capture, puis les autres en liste |
| Expérience | `/#experience` | Le poste actuel, les précédents, les formations données |
| Compétences | `/#competences` | 6 domaines, diplômes et langues |
| Contact | `/#contact` | E-mail, téléphone, WhatsApp, LinkedIn |
| Page projet | `/realisations/<projet>` | Contexte, problème, actions, résultat |

Le site existe en français et en anglais. L'anglais s'ouvre avec `?lang=en`, et la langue suit d'une page à l'autre.

## Règles de contenu
- Le nom s'écrit toujours **Arthur EFFA**, avec le nom de famille en capitales.
- On n'indique **pas de ville**, sauf dans le nom officiel d'une école.
- Pas de tiret long dans les textes.
- **Minerva HQ est un travail d'équipe** et reste présenté ainsi.
- L'agent IA de Droo Mobility est **prévu**, pas encore réalisé.
- On n'invente rien : une image ou un texte manquant s'affiche en rouge comme « à compléter », jamais remplacé par une image générée.
- Les CV ne sont pas proposés au téléchargement tant qu'ils ne sont pas à jour.

Plusieurs de ces règles sont appliquées par `withOwnerSpelling` (`src/lib/portfolio-content.ts`) et vérifiées par les tests.
