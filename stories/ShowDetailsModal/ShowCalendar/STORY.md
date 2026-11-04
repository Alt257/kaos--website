# KAOS-show-details-modal-2 — Générer un fichier iCalendar (`.ics`) pour un spectacle

| Champ     | Valeur                                                                   |
|-----------|--------------------------------------------------------------------------|
| Type      | Sous-tâche                                                               |
| Parent    | [ShowDetailsModal](../STORY.md)                                          |
| Dépend de | [ShowDomainModel](../ShowDomainModel/STORY.md) (`endAt`, `venue.address`) |
| Fichiers  | `src/app/core/shows/show-calendar.ts`, `src/app/core/shows/show-calendar.spec.ts` |

## Objectif

Fournir une **fonction pure** qui transforme un `Show` en contenu iCalendar, générée côté client (ce dépôt ne contient que le front, pas de backend). Le téléchargement et le bouton sont traités dans [ShowDetailsAddToCalendar](../ShowDetailsAddToCalendar/STORY.md).

## À faire

- Créer `core/shows/show-calendar.ts` exportant une fonction pure (ex. `toICalendar(show: Show): string`), sans dépendance Angular ni accès au DOM.
- Le contenu `VCALENDAR` / `VEVENT` contient :
  - `UID` = `show.id` ;
  - `DTSTART`, `DTEND` en UTC (format `YYYYMMDDTHHmmssZ`) ;
  - `SUMMARY` = titre ;
  - `DESCRIPTION` = description + `show.url` ;
  - `LOCATION` = nom du lieu + adresse ;
  - `URL` = `show.url`.
- Respecter la RFC 5545 : fins de ligne `CRLF`, `DTSTAMP`, `PRODID`, `VERSION:2.0`, échappement des `,` `;` `\` et des retours à la ligne (`\n`).

## Tests attendus — `show-calendar.spec.ts`

- Dates `DTSTART` / `DTEND` en UTC.
- Échappement de `,`, `;` et `\n` dans les champs texte.
- `UID` égal à `show.id`.
- Présence de `SUMMARY`, `LOCATION`, `DESCRIPTION`, `URL`.

## Critères d'acceptation

- Les tests passent (`ng test --include src/app/core/shows/show-calendar.spec.ts`).
- Un fichier produit à partir du mock s'importe sans erreur dans un agenda courant.

## Plan de commits

Hypothèses sur [ShowDomainModel](../ShowDomainModel/STORY.md), supposée livrée avant le premier commit :

- `src/app/core/shows/show.ts` exporte `Show` avec `endAt: Date` (requis, postérieur à `startAt`) et `ShowVenue` avec `address: ShowVenueAddress` (`street`, `postalCode`, `city`, `region?`, `country?`), toutes propriétés `readonly`.
- `UPCOMING_SHOWS_MOCK` est à jour, mais la spec construit sa propre fixture `Show` locale (valeurs maîtrisées, dont des `,` `;` `\` et `\n` dans les textes) pour ne pas dépendre des valeurs du mock.

Choix de conception retenus pour le plan :

- Pour rester pure et testable, la fonction reçoit l'horodatage de `DTSTAMP` en paramètre avec une valeur par défaut : `toICalendar(show: Show, now: Date = new Date()): string`.
- Les dates sont émises en UTC (`Z`), conformément à « À faire » ; le passage éventuel à `TZID=America/Toronto` (fuseau de Montréal) reste un point ouvert et ferait l'objet d'un commit ultérieur.
- `LOCATION` = `venue.name`, `street`, `city`[ `region`] `postalCode`[, `country`] (ex. « Café la Brassée, 2522 rue Beaubien Est, Montréal QC H1Y 1G2, Canada ») joints par `, ` puis échappés ; `DESCRIPTION` = `description` + `\n` + `show.url`, échappé.

- [ ] 1: `#FEAT core/shows: ajout de la génération iCalendar d'un spectacle` — `src/app/core/shows/show-calendar.ts` (fonction `toICalendar`, enveloppe `VCALENDAR` / `VEVENT` avec `VERSION:2.0`, `PRODID`, `UID`, `DTSTAMP`, `DTSTART`, `DTEND`, `SUMMARY`, `DESCRIPTION`, `LOCATION`, `URL`, fins de ligne `CRLF`, formatage UTC `YYYYMMDDTHHmmssZ`), `src/app/core/shows/show-calendar.spec.ts` · tests : `UID` égal à `show.id`, `DTSTART` / `DTEND` / `DTSTAMP` en UTC (fixture avec heure locale non UTC), présence de `SUMMARY`, `LOCATION`, `DESCRIPTION`, `URL`, `BEGIN` / `END` correctement imbriqués, toutes les lignes terminées par `CRLF`.
- [ ] 2: `#FEAT core/shows: échappement et pliage des lignes iCalendar` — `src/app/core/shows/show-calendar.ts` (échappement RFC 5545 des `\`, `;`, `,` et retours à la ligne dans `SUMMARY`, `DESCRIPTION`, `LOCATION` ; pliage des lignes au-delà de 75 octets UTF-8 par `CRLF` + espace), `src/app/core/shows/show-calendar.spec.ts` · tests : échappement de `,`, `;`, `\` et `\n` (le `\` échappé en premier), adresse du `LOCATION` échappée, `DESCRIPTION` longue pliée sans aucune ligne de plus de 75 octets et sans couper un caractère multi-octet (`é`), contenu déplié identique à l'original.

## Points ouverts

- [ ] Fuseau horaire de référence pour le `.ics` (heure locale du lieu) — UTC ou `TZID=America/Toronto` (fuseau de Montréal) ?
- [ ] Ajouter aussi un lien « Google Agenda » (fonction de construction d'URL à côté de celle-ci) ?
