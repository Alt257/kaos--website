# KWS-0140 — Répartir le code en pages, features et composants partagés

| Champ      | Valeur                             |
| ---------- | ---------------------------------- |
| Type       | Story technique                    |
| Page       | Accueil (`pages/home`), `App`      |
| Priorité   | À définir                          |
| Estimation | À définir                          |

## User story

**En tant que** développeur du site, **je veux** que la page d'accueil soit découpée en features indépendantes, **afin de** faire évoluer un bloc sans relire toute la page et d'ajouter les écrans de spectacle sur la même structure.

## Contexte

- `Home` porte à la fois la mise en page, les textes, la lecture des spectacles, la sélection, le focus et le blocage du défilement.
- `QrFab` est dans `shared/` alors qu'il gère un état et le presse-papier, et que seul `App` l'utilise.
- Le pourquoi des choix est dans l'[ADR 0001](../../docs/adr/0001-pages-features-shared.md).

## Périmètre

- `pages/home/` : mise en page, logo, boutons d'action et bandeau « en construction ». Fournit `ShowsStore` et lit `hasShows` pour la grille du hero.
- `features/shows/` : `ShowsStore`, `NextShow`, `UpcomingShows`, `ShowDetailsDialog` (smart) ; `ShowCard`, `ShowDetails` (dumb).
- `features/news/` et `features/troupe/` : textes en Markdown dans un fichier `*.data.ts`, un smart et un dumb par bloc.
- `features/share-site/` : `ShareSite` (smart) ; `QrFab`, `QrDialog`, `QrCode` (dumb).
- `shared/components/rich-text/` : `RichText`, qui affiche du Markdown (`marked`) nettoyé par Angular.
- Un dumb se limite à l'affichage : pas de service applicatif, de navigation, de téléchargement ni de presse-papier.

## Critères d'acceptation

```gherkin
Scénario: Rendu inchangé
Étant donné la page d'accueil avant et après le refactor
Quand je compare leur affichage en mobile et en desktop, avec et sans spectacle à venir
Alors les textes, leur position et leur style sont identiques

Scénario: Interactions inchangées
Étant donné la page d'accueil
Quand j'ouvre puis ferme le détail d'un spectacle
Alors le défilement est bloqué puis rétabli, et le focus revient sur la carte d'origine
```

## Plan de commits

- [ ] 1: `docs(architecture)` — cette story et l'ADR 0001.
- [ ] 2: `test(home)` — réparation des sélecteurs `.hero__info__next-show`.
- [ ] 3: `refactor(home)` — déplacement de `Home` vers `pages/home/`.
- [ ] 4: `refactor(styles)` — classes globales `.panel`, `.section-label` et `.section-title`.
- [ ] 5: `refactor(shows)` — feature `shows`.
- [ ] 6: `feat(shared)` — `marked` et `RichText`.
- [ ] 7: `refactor(news)` — feature `news`.
- [ ] 8: `refactor(troupe)` — feature `troupe`.
- [ ] 9: `refactor(share-site)` — feature `share-site`.
- [ ] 10: `docs` — `CLAUDE.md`, `README.md` et chemins de KWS-0120.

## Hors périmètre

- Les fautes dans les textes existants.
- Le fuseau horaire des lieux ([KWS-0120](../KWS-0100--home-shows/KWS-0120--show-venue-time-zone/STORY.md)).
