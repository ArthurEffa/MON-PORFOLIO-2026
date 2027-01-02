# Minerva HQ : ce qu'on sait du produit

Notes de travail pour écrire la page du projet et les réponses de l'assistant. Cette fiche **n'apparaît pas sur le site** et l'assistant ne la lit pas.

Sources, le 2 janvier 2027 : la page publique de Minerva, et un compte test en plan Essentiel. La liste de l'IA vient de **sa propre réponse** à la question « Que peux-tu faire ? ».

## Le produit
- **Pour qui :** petites entreprises de services, moins de dix personnes, sans service financier. Agences, bureaux d'études, événementiel, production vidéo, conseil.
- **L'idée :** savoir si un projet est rentable avant de le signer, puis suivre son argent.
- **Les pages :** tableau de bord, trésorerie, performance, projets, factures, taxes, IA.
- **Autour :** connexion à QuickBooks Online, import Excel, rôles Gestionnaire, Collaborateur et Auditeur, français et anglais.

## L'IA : ce qu'elle lit et analyse
- **Trésorerie :** solde, rythme de dépense, durée que l'argent disponible permet de tenir, comparaison de périodes.
- **Revenus et dépenses :** par mois, par catégorie ou par projet, avec graphiques et tableaux.
- **Budgets :** réalisé, engagé, reste, dépassements, charges récurrentes.
- **Projets :** budget détaillé, marge, prix de vente, avancement de la facturation, comparaison de rentabilité.
- **Factures :** clients et fournisseurs, retards, paiements, acomptes, reste à facturer.
- **Taxes :** collectées, déductibles, solde à reverser, crédits reportés.
- **Financements :** prêts, crédits-bails, découverts, aides, échéances.
- **Équipe :** membres, éléments à approuver, journal d'activité.

## L'IA : ce qu'elle prépare, avec validation
Chaque action donne une carte de proposition. **Rien n'est enregistré sans confirmation.**
- **Opérations :** dépense, recette, ou un lot à partir d'une liste ou de reçus. Correction d'une écriture, ajout d'un justificatif.
- **Factures :** facture client ou fournisseur, brouillon de relance.
- **Projets :** projet complet avec son budget, y compris depuis un document. Planning, statut, offre commerciale, bon de commande, avenant.
- **Catégories :** nouvelle catégorie de budget.

## L'IA : ce qu'elle ne fait pas
- Agir ou envoyer un e-mail sans accord.
- Créer un financement, encaisser une facture, annuler un lot de taxes ou gérer les accès : cela se fait dans les pages de l'application.
- Créer un fichier à télécharger dans la discussion, ou répondre à un sujet étranger à l'entreprise.

## Selon le plan
| Plan | L'IA |
|---|---|
| Essentiel (Copilote) | Elle répond et analyse. Demande de facture **essayée** : refusée, l'application renvoie au plan Intégral |
| Intégral (mode Agent) | Elle prépare aussi les actions. **Pas essayé** |

## Les images du site
Elles viennent de la page publique de Minerva, avec ses données d'exemple : budget d'un projet (image principale), factures, trésorerie, relance préparée par l'IA. Elles défilent seules en haut de la page du projet, comme les photos des formations. Fichiers dans `public/images/projets/`. Une photo ajoutée dans le back office passe avant.

## Les technologies
React, TypeScript, Vite, Tailwind CSS, Supabase, PostgreSQL, Google Gemini. Source : la présentation du dépôt de l'entreprise, lue le 2 janvier 2027. Ce dépôt est **privé** : on ne publie que les noms des technologies, aucun détail interne.

## Le travail d'Arthur
Raconté par lui, le 2 janvier 2027.
- Minerva avait un chatbot et un espace de travail IA séparé, sur sa propre page. Il les a fusionnés : une seule IA, présente dans toute l'application, avec la même discussion partout.
- L'IA sait quelle page est ouverte et quelles données sont affichées. Cette fonction **vient de l'ancien chatbot**, elle a été reprise.
- En équipe, l'IA a reçu les outils du chatbot et des outils pour travailler avec la base.
- Il a travaillé sur **une version** de la page de présentation.
- Les tests bêta et les vidéos YouTube ne sont pas dans son récit : retirés du site.

Toujours écrire que le travail a été fait **en équipe**.
