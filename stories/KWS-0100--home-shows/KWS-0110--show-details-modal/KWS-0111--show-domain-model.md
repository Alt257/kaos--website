# KWS-0111 — Enrichir le modèle de domaine des spectacles

| Champ     | Valeur                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------- |
| Type      | Sous-tâche                                                                                          |
| Parent    | [KWS-0110](STORY.md)                                                                                |
| Dépend de | —                                                                                                   |
| Fichiers  | `src/app/core/shows/show.ts`, `src/app/core/shows/shows.mock.ts`, specs qui construisent des `Show` |

## Objectif

Ajouter au modèle les informations nécessaires à la modale de détail et qui manquent aujourd'hui.

| Besoin                     | Disponible aujourd'hui       |
| -------------------------- | ---------------------------- |
| Titre                      | ✅ `title`                   |
| Date + heure de début      | ✅ `startAt`                 |
| Heure de fin               | ❌ à ajouter                 |
| Nom du lieu + lien externe | ✅ `venue.name`, `venue.url` |
| Description                | ✅ `description`             |
| Adresse postale            | ❌ à ajouter                 |
| Position GPS pour la carte | ❌ à ajouter                 |

## À faire

- Ajouter à `Show` : `endAt: Date` — date et heure de fin.
- Ajouter à `ShowVenue` :
  - `address: ShowVenueAddress` — nouvelle interface avec `street`, `postalCode`, `city` (+ `country` optionnel) ;
  - `location: { latitude: number; longitude: number }` — sert à placer le lieu sur la carte (type nommé conseillé, ex. `GeoLocation`).
- Mettre à jour `UPCOMING_SHOWS_MOCK` avec des valeurs réalistes pour le Café la Brassée.
- Mettre à jour les specs / fixtures existantes qui construisent des `Show` pour qu'elles compilent.

## Contraintes

- Toutes les propriétés restent `readonly`.
- Suivre les conventions du fichier : commentaires JSDoc en français.
- TypeScript strict (voir `CLAUDE.md`) — pas de champ optionnel pour contourner le typage.

## Critères d'acceptation

- `npm run build` et `npm test` passent.
- Chaque spectacle du mock a un `endAt` postérieur à `startAt`, une adresse complète et des coordonnées.

## Plan de commits

Chaque champ requis ajouté casse la compilation de `UPCOMING_SHOWS_MOCK` (`src/app/core/shows/shows.mock.ts`) et de la fixture `SHOW` de `src/app/features/home/components/show-card/show-card.spec.ts` (seule spec qui construit un `Show` à la main ; `home.spec.ts` passe par le mock) : l'interface, le mock et la fixture changent donc dans le même commit. Les règles du mock (critères d'acceptation) sont vérifiées par une nouvelle spec `src/app/core/shows/shows.mock.spec.ts`, enrichie à chaque commit.

- [x] 1: `#FEAT! core/shows: ajout de l'heure de fin d'un spectacle` — `src/app/core/shows/show.ts` (`endAt: Date` readonly + JSDoc), `src/app/core/shows/shows.mock.ts` (`endAt` provisoire à 21:15, soit 2 × 45 min + entracte), `src/app/features/home/components/show-card/show-card.spec.ts` (`endAt` sur la fixture) · tests : création de `src/app/core/shows/shows.mock.spec.ts` — chaque spectacle a un `endAt` strictement postérieur à `startAt`.
- [x] 2: `#FEAT! core/shows: ajout de l'adresse postale du lieu` — `src/app/core/shows/show.ts` (interface `ShowVenueAddress` : `street`, `postalCode`, `city`, `country?` ; champ `address` requis sur `ShowVenue`), `src/app/core/shows/shows.mock.ts` (adresse du Café la Brassée), `src/app/features/home/components/show-card/show-card.spec.ts` (adresse sur la fixture) · tests : `src/app/core/shows/shows.mock.spec.ts` — `street`, `postalCode` et `city` non vides pour chaque lieu.
- [x] 3: `#FEAT! core/shows: ajout de la position GPS du lieu` — `src/app/core/shows/show.ts` (interface `GeoLocation` : `latitude`, `longitude` ; champ `location` requis sur `ShowVenue`), `src/app/core/shows/shows.mock.ts` (coordonnées du Café la Brassée), `src/app/features/home/components/show-card/show-card.spec.ts` (coordonnées sur la fixture) · tests : `src/app/core/shows/shows.mock.spec.ts` — latitude dans [-90, 90] et longitude dans [-180, 180] pour chaque lieu.

Hypothèses :

- Aucune dépendance amont ; les sous-tâches aval (`ShowCalendar`, `ShowDetailsDialog`, `ShowDetailsMap`) consomment `endAt`, `ShowVenueAddress` et `GeoLocation` tels que nommés ici, exportés depuis `src/app/core/shows/show.ts`.
- `region` et `country` sont les seuls champs optionnels (ajoutés ensuite par `#FIX core/shows` avec l'adresse réelle) : toutes les adresses n'ont pas de province, ce n'est pas un contournement du typage.
- L'heure de fin (21:15), l'adresse et les coordonnées du mock sont provisoires tant que les points ouverts ci-dessous ne sont pas tranchés ; les corriger ensuite relèvera d'un `#FIX core/shows`.

## Points ouverts

- [x] Heure de fin réelle des cabarets à la Brassée → 19:30 – 21:10, heure de Montréal (`-05:00` dans le mock).
- [x] Adresse exacte et coordonnées GPS du Café la Brassée → 2522 rue Beaubien Est, Montréal, QC H1Y 1G2, Canada ; 45.5492 / -73.5912 (OpenStreetMap).
