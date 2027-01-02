# Le back-office

Adresse : `/admin`. Il permet de changer le contenu sans toucher au code.

> **Attention :** le site en local et le site en ligne utilisent **la même base**. Une modification enregistrée en local se voit aussi en ligne.

> **En local, le back office ne s'ouvre pas** sans `LOVABLE_AUTH_SECRET` et `LOVABLE_AUTH_CLIENT_SECRET`, gardés par Lovable. On le regarde dans l'aperçu de Lovable.

## Les modules

| Module | Ce qu'on y change |
|---|---|
| Assistant | Rien à remplir : ce que les visiteurs demandent à l'assistant ([détails](06-agent-ia.md#les-statistiques)) |
| Profil | Nom, phrase de la hero, contacts, portrait |
| Textes du site | Titres, boutons, libellés, chiffres |
| Projets | Textes, technologies, liens, présence sur l'accueil |
| Expériences | Postes, dates, logos |
| Compétences | Domaines et outils |
| Formations | Diplômes et formations données |
| Compléments | Témoignages, références, publications |
| Médias | Import, remplacement, légendes, suppression |
| Paramètres | Référencement et sections affichées |

Les réponses préparées de l'agent n'y sont **pas encore**. Les infos pratiques qu'il donnera sont dans Profil.

## Sécurité
Deux contrôles indépendants :
1. **Page** : `_admin.tsx` renvoie vers la connexion, ou vers « accès refusé » si ce n'est pas le compte du propriétaire.
2. **Serveur** : chaque fonction de `src/lib/admin.functions.ts` exige une session, puis le rôle `admin` avec `assertAdmin`. C'est ce contrôle qui protège vraiment les données.

Les données reçues sont validées avec Zod. Une image doit peser 10 Mo au plus. Les pages d'administration ne sont pas indexées par les moteurs de recherche.

## Traduction
Le bouton de traduction propose un texte anglais par IA, à travers la passerelle de Lovable. Il faut le relire avant d'enregistrer.
