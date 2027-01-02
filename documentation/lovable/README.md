# Dossier pour Lovable

Tout ce que Lovable doit recevoir à l'étape 5 du [plan](../plans/agent-ia.md). Rien n'est envoyé avant la décision d'Arthur.

| Ordre | Fichier | Rôle | État |
|---|---|---|---|
| 1 | [passage.md](passage.md) | Comment donner le code à Lovable sans qu'il le réécrive, et les 8 alertes | Prêt, pas encore fait |
| 2 | [message.md](message.md) | Le message à envoyer, et ce qu'il faut vérifier après | Prêt |
| 3 | [compteur.sql](compteur.sql) | Les 10 questions par jour et les autres limites | Prêt, jamais exécuté |
| 4 | [statistiques.sql](statistiques.sql) | Ce que les visiteurs demandent, pour la page « Assistant » du back office | Prêt, jamais exécuté |

**Pourquoi passer par Lovable** : il gère la base du site. On lui donne le SQL, il le relit et l'applique comme migration. On ne modifie jamais `drizzle/` ni `supabase/migrations/` à la main.
