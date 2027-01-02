# Donner le code à Lovable

Comment remettre notre code dans **le même projet Lovable**, sans que son IA le réécrive et sans rien publier. Vérifié dans la documentation de Lovable le 2 janvier 2027. **Pas encore fait.**

## Ce que Lovable permet
| Question | Réponse |
|---|---|
| Brancher notre dépôt GitHub sur le projet ? | Non. Lovable [crée toujours un nouveau dépôt](https://docs.lovable.dev/integrations/github), privé |
| Importer notre code ? | Oui, mais ça crée un **nouveau projet**, sans la base ni l'adresse du site. Ce n'est pas ce qu'on veut |
| Envoyer du code dans le dépôt créé ? | Oui, Lovable le reprend tel quel. [Écrire du code chez soi ne coûte pas de crédits](https://docs.lovable.dev/integrations/git-sync-overview) |
| Est-ce que ça publie le site ? | Non. [Publier](https://docs.lovable.dev/features/publish.md) est un bouton à part |
| Est-ce que ça change la base ? | Non, pas à l'envoi. Un fichier de migration en attente serait appliqué au prochain changement de la base. Nous n'en avons aucun : `drizzle/` n'a pas changé depuis l'import |
| Revenir en arrière ? | Oui pour le code. **Pas pour la base** |

## La méthode
Une branche à part : la version actuelle reste intacte dans `main`.

| | Qui | Quoi |
|---|---|---|
| 1 | Arthur | Dans Lovable, connecter le projet à GitHub, avec le compte personnel. Lovable crée un dépôt |
| 2 | Développeur | Copier ce dépôt sur l'ordinateur, et le comparer à l'export du 29 décembre (commit `3d7aa60`) : Lovable a pu changer des choses depuis |
| 3 | Développeur | Créer la branche `refonte`, y mettre notre code en **un seul commit normal**, lancer les contrôles, montrer le résultat |
| 4 | Développeur | Envoyer la branche, avec l'accord d'Arthur. Jamais d'envoi forcé |
| 5 | Arthur | Dans Lovable, choisir la branche `refonte`. L'aperçu montre le nouveau site |
| 6 | Arthur | Envoyer [le message](message.md). Lovable applique les deux SQL |
| 7 | Ensemble | Les essais en aperçu, à la fin du message |
| 8 | Ensemble | Fusionner dans `main`, puis publier, avec l'accord d'Arthur |

L'historique de nos commits reste dans le dépôt `MON-PORFOLIO-2026`.

### Ne pas envoyer
- `pnpm-lock.yaml` et `pnpm-workspace.yaml` : Lovable travaille avec Bun et `bun.lock`. Deux listes de paquets pourraient le tromper.
- `.env` : il n'est pas dans Git, et ne doit jamais y être.

### Attention à la base
L'aperçu et le site en ligne utilisent **la même base**. Les deux SQL ajoutent des tables et ne touchent à aucune table existante. Une modification faite dans le back office de l'aperçu est réelle.

## Les 8 alertes de sécurité
Elles viennent de `bun.lock`, resté aux versions de l'import. Notre liste pnpm a déjà les versions corrigées : aucune faille connue dans ce qui part en ligne.

| Paquet | Alertes | Chez Lovable | Corrigé à partir de | Chez nous |
|---|---|---|---|---|
| ws | 5 élevées | 8.21.1 | 8.23.4 | 8.23.4 |
| js-yaml | 1 élevée | 4.3.2 | 4.3.3 | 4.3.3 |
| semver | 2 moyennes | 6.3.1 et 7.8.5 | 6.3.2 et 7.8.6 | 6.3.2 et 7.8.6 |

Le message demande à Lovable de mettre ces paquets à jour. Il reste deux alertes dans nos **outils de travail** (`esbuild` par drizzle-kit, `parse5` par les tests). Ils ne partent pas en ligne : à régler avec la mise à jour des paquets, à la fin.

## Ce que la documentation ne dit pas
- Si la synchronisation elle-même coûte des crédits : regarder le solde avant et après.
- Si l'aperçu d'une autre branche a les mêmes secrets que `main` : on le verra au premier essai.
