# Message pour Lovable

À envoyer à l'étape 5, une fois le code dans Lovable ([comment](passage.md)), **quand Arthur l'aura décidé**. Ne rien publier avant les essais en aperçu.

> Voici un assistant déjà codé et testé. Ne le réécris pas et ne change pas son apparence.
>
> 1. **Base.** Applique `documentation/lovable/compteur.sql`, puis `documentation/lovable/statistiques.sql`, comme migrations, sans les modifier. S'il y a un problème, explique-le avant de changer quoi que ce soit. Puis régénère les types.
> 2. **Modèle.** Ajoute `openai/gpt-6-luna` avec `npx ai-gateway generate --model openai/gpt-6-luna`. Puis mets ce nom dans `src/lib/agent/model.server.ts`, seul endroit où le modèle est choisi.
> 3. **Secrets.** Vérifie que `LOVABLE_API_KEY` et `SUPABASE_SERVICE_ROLE_KEY` existent côté serveur. Ne les affiche pas.
> 4. **Paquets.** Mets à jour dans `bun.lock`, sans changer de version majeure : `ws` (8.23.4 ou plus), `js-yaml` (4.3.3 ou plus), `semver` (6.3.2 et 7.8.6 ou plus). Puis vérifie que le site se construit.
> 5. **Ne publie pas.** Donne l'adresse d'aperçu.
>
> Ensuite, réponds à ces questions :
> - Quel en-tête donne l'adresse du visiteur sur ton hébergement ? Le code lit `cf-connecting-ip`.
> - Les questions envoyées à l'IA sont-elles gardées, par toi ou par le fournisseur ? Combien de temps ?
> - Que se passe-t-il quand les crédits IA du mois sont finis ?

## À vérifier en aperçu
- [ ] Une question écrite reçoit une réponse, et « Encore 9 questions aujourd'hui » s'affiche.
- [ ] Recharger la page et poser une question : le compteur continue.
- [ ] Deux onglets qui posent leur 10e question en même temps : une seule passe.
- [ ] Changer de navigateur : 10 nouvelles questions, mais le compteur de la connexion continue. La 41e question écrite du jour est refusée.
- [ ] Page « Assistant » du back office : une question posée depuis un autre navigateur s'ajoute, celles d'Arthur non.
- [ ] « Retirer » efface la question sans réponse.
- [ ] Les tables `assistant_events` et `assistant_unanswered` ne se lisent pas avec la clé publique.
- [ ] La table `assistant_usage` ne se lit pas avec la clé publique.
- [ ] Page « Assistant », partie « Tokens de l'IA » : les chiffres arrivent après une question écrite. Comparer le coût estimé à celui de Lovable.
- [ ] Les 62 questions avec la vraie IA ([répétition](../08-reprendre-le-projet.md#répéter-avec-une-ia)).
- [ ] Le coût réel d'une question, multiplié par 600.

Le SQL n'a pas pu être exécuté sur l'ordinateur d'Arthur, qui n'a pas de base locale.
