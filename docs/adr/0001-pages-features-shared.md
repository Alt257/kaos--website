# Séparer pages, features et composants partagés

`Home` cumulait mise en page, textes, accès aux spectacles et gestion de la modale. Le code est désormais réparti en `pages/` (mise en page), `features/` (blocs fonctionnels) et `shared/` (affichage réutilisé), avec des dépendances à sens unique `pages → features → shared → core`. Une page n'importe pas une autre page, ni une feature une autre feature.

Chaque feature a au moins un composant smart et un composant dumb, **même quand son contenu est statique** (`news`, `troupe`). C'est plus de fichiers qu'il n'en faut aujourd'hui, mais toutes les features se lisent de la même façon et une source de données pourra remplacer les textes sans toucher à l'affichage.

## Options écartées

- **Garder les blocs statiques comme composants privés de la page** : moins de fichiers, mais deux façons d'écrire un bloc de page.
- **Une feature par composant lié aux spectacles** : « prochain rendez-vous », liste et modale partagent la même sélection ; les séparer aurait fait remonter cet état dans la page.
- **Vérifier les frontières avec ESLint** : le projet n'a pas de lint, les règles sont documentées dans `CLAUDE.md`.

## Conséquences

- `ShowsStore` est fourni par la page, pas en `root` : la liste est relue à chaque visite, et un spectacle terminé ne reste pas affiché après une navigation.
- `Home` lit `hasShows` pour adapter la grille du hero. C'est la seule donnée que la page connaît.
- Un composant n'entre dans `shared/` qu'à son deuxième consommateur réel : `QrCode`, pourtant générique, reste dans `features/share-site/`.
