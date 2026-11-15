# KWS-0120 — Afficher les horaires des spectacles à l'heure du lieu

| Champ      | Valeur                                                                         |
| ---------- | ------------------------------------------------------------------------------ |
| Type       | Bug                                                                            |
| Epic       | [KWS-0100](../EPIC.md)                                                         |
| Page       | Accueil (`features/home`)                                                      |
| Dépend de  | [KWS-0110](../KWS-0110--show-details-modal/STORY.md) (composant `ShowDetails`) |
| Priorité   | À définir                                                                      |
| Estimation | À définir                                                                      |

## User story

**En tant que** visiteur du site, où que je me trouve, **je veux** voir la date et l'heure d'un spectacle à l'heure du lieu où il se joue, **afin de** ne pas me tromper de jour ou d'heure.

## Contexte

- Les dates du mock (`src/app/core/shows/shows.mock.ts`) sont des instants exacts : `new Date('2026-11-03T19:30-05:00')` = 19:30 à Montréal.
- Le `DatePipe` les affiche dans le fuseau **du navigateur** : un visiteur en France voit « 4 nov. — 01:30 » au lieu de « 3 nov. — 19:30 ».
- Affichages concernés : `src/app/features/home/components/show-card/show-card.html` (jour, mois, heure) et `src/app/features/home/components/show-details/show-details.html` (date, début, fin).
- Le `.ics` n'est pas concerné : ses dates sont en UTC (`src/app/core/shows/show-calendar.ts`) et l'agenda du visiteur les convertit correctement.
- Le `DatePipe` d'Angular n'accepte pas de nom de fuseau IANA (`America/Toronto`), seulement un décalage (`-0500`). Or Montréal passe de `-0500` (hiver) à `-0400` (été) : un décalage fixe serait faux une partie de l'année. Il faut donc calculer le décalage **pour chaque date**.

## Périmètre

- Ajouter à `ShowVenue` un fuseau horaire IANA requis : `timeZone: string` (ex. `'America/Toronto'`, le fuseau canonique de Montréal). Il est porté par le lieu, pas par une constante globale, pour qu'un futur lieu dans un autre fuseau fonctionne sans changer le code.
- Créer une fonction pure `utcOffset(date: Date, timeZone: string): string` dans `src/app/core/shows/time-zone.ts`. Elle renvoie le décalage au format attendu par le `DatePipe` (`'-0500'`, `'-0400'`, `'+0000'`), à partir de `Intl.DateTimeFormat` (`timeZoneName: 'longOffset'`, qui renvoie `GMT-05:00`, ou parfois `GMT` seul pour UTC), sans dépendance npm.
- Dans `ShowCard` et `ShowDetails`, passer ce décalage en troisième argument du `DatePipe` (`date: 'HH:mm' : offset`), calculé dans un `computed()` pour chaque date affichée.
- Les tests ne doivent pas dépendre du fuseau de la machine qui les exécute.

## Critères d'acceptation

```gherkin
Scénario: Visiteur dans un autre fuseau horaire
Étant donné un spectacle le 3 novembre 2026 à 19:30 heure de Montréal
Et un navigateur réglé sur le fuseau Europe/Paris
Quand j'affiche la page d'accueil puis le détail du spectacle
Alors je lis « 3 » « nov. » et « 19:30 » sur la carte
Et « mardi 3 novembre 2026 · 19:30 – 21:10 » dans la modale

Scénario: Changement d'heure
Étant donné un spectacle en juillet à 19:30 heure de Montréal (UTC−4)
Et un spectacle en décembre à 19:30 heure de Montréal (UTC−5)
Quand j'affiche leurs cartes
Alors les deux affichent « 19:30 »
```

## Plan de commits

- [ ] 1: `#FEAT! core/shows: ajout du fuseau horaire du lieu` — `src/app/core/shows/show.ts` (`timeZone: string` requis sur `ShowVenue`, JSDoc), `src/app/core/shows/shows.mock.ts` (`'America/Toronto'` sur `CAFE_LA_BRASSEE`), fixtures `SHOW` de `show-card.spec.ts`, `show-details.spec.ts` et de `show-calendar.spec.ts` si elle construit un lieu · tests `src/app/core/shows/shows.mock.spec.ts` : chaque lieu a un fuseau reconnu par `Intl.DateTimeFormat` (pas d'exception `RangeError`).
- [ ] 2: `#FEAT core/shows: calcul du décalage UTC d'une date dans un fuseau horaire` — `src/app/core/shows/time-zone.ts` (`utcOffset`), `src/app/core/shows/time-zone.spec.ts` · tests : `'-0500'` pour le 3 novembre 2026 à Montréal, `'-0400'` pour le 7 juillet 2026, `'+0000'` pour `'UTC'`, `'+0530'` pour `'Asia/Kolkata'` (décalage non entier), résultat indépendant du fuseau de la machine.
- [ ] 3: `#FIX home: affichage des horaires à l'heure du lieu` — `show-card.ts` / `.html` (`computed` du décalage de `startAt`, passé aux trois `DatePipe`), `show-details.ts` / `.html` (décalages de `startAt` et `endAt`) · tests dans `show-card.spec.ts` et `show-details.spec.ts` : avec un lieu en `'Asia/Tokyo'` et un `startAt` en `-05:00`, l'heure affichée est celle de Tokyo, ce qui prouve que le fuseau du lieu est utilisé et non celui de la machine.

## Hors périmètre

- Afficher en plus l'heure locale du visiteur (« 01:30 chez vous »).
- Le fuseau du `.ics` (UTC, décision du 2026-11-03).

## Points ouverts

- [ ] Préciser le fuseau à l'écran pour les visiteurs à l'étranger (ex. « 19:30, heure de Montréal ») ?
