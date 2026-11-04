# KAOS-show-details-modal-6 — Bouton « Ajouter à mon agenda »

| Champ     | Valeur                                                                                       |
|-----------|----------------------------------------------------------------------------------------------|
| Type      | Sous-tâche                                                                                   |
| Parent    | [ShowDetailsModal](../STORY.md)                                                              |
| Dépend de | [ShowCalendar](../ShowCalendar/STORY.md), [ShowDetailsDialog](../ShowDetailsDialog/STORY.md) (emplacement n° 7 du contenu) |
| Fichiers  | `src/app/features/home/components/show-details/*`                                            |

## Objectif

Permettre au visiteur de télécharger le spectacle au format `.ics` depuis la modale, à partir de la fonction pure livrée par [ShowCalendar](../ShowCalendar/STORY.md).

## À faire

- Ajouter le bouton **« Ajouter à mon agenda »** (`.button--primary`) en dernière position du contenu.
- Au clic :
  - générer le contenu avec la fonction de `core/shows/show-calendar.ts` ;
  - créer un `Blob` (`type: 'text/calendar;charset=utf-8'`) puis une URL via `URL.createObjectURL` ;
  - déclencher le téléchargement via un `<a download="kaos-<id>.ics">` temporaire ;
  - libérer l'URL avec `URL.revokeObjectURL`.
- Accéder à `document` via l'injection (`DOCUMENT`) plutôt qu'en global.

## Tests attendus — `show-details.spec.ts`

- Un clic sur le bouton appelle `URL.createObjectURL` avec un `Blob` dont le contenu est celui de la fonction `.ics`, et le nom de fichier est `kaos-<id>.ics` (espionner `URL.createObjectURL` / `revokeObjectURL`, absents de jsdom).

## Critères d'acceptation

- Couvre le scénario parent « Ajouter le spectacle à mon agenda ».
- `npm test` passe.

## Plan de commits

Hypothèses sur les sous-tâches dont celle-ci dépend :

- [ShowCalendar](../ShowCalendar/STORY.md) livre `src/app/core/shows/show-calendar.ts` exportant `toICalendar(show: Show): string` (nom donné en exemple dans sa story ; à ajuster s'il diffère).
- [ShowDetailsDialog](../ShowDetailsDialog/STORY.md) livre `src/app/features/home/components/show-details/show-details.{ts,html,css,spec.ts}` avec `show = input.required<Show>()`, un emplacement n° 7 réservé en fin de contenu, un stub de `showModal()` / `close()` dans la spec et une fixture `Show` réutilisable.
- Les classes `.button` / `.button--primary` sont déclarées dans `home.css`, donc encapsulées dans `Home` : on suppose que `show-details.css` les redéclare (style prévu par ShowDetailsDialog). Sinon, les ajouter dans `show-details.css` au sein du même commit.

- [ ] 1: `#FEAT home/show-details: ajout du bouton « Ajouter à mon agenda » et du téléchargement .ics` — `src/app/features/home/components/show-details/show-details.ts` (injection de `DOCUMENT`, méthode `addToCalendar()` : `toICalendar(show())` → `Blob` `text/calendar;charset=utf-8` → `URL.createObjectURL` → `<a download="kaos-<id>.ics">` temporaire cliqué puis retiré → `URL.revokeObjectURL`), `show-details.html` (bouton `type="button"` `.button.button--primary` à l'emplacement n° 7), `show-details.css` si besoin · tests dans `show-details.spec.ts` : espions sur `URL.createObjectURL` / `URL.revokeObjectURL` (définis via `vi.stubGlobal` ou affectation, absents de jsdom) et sur `HTMLAnchorElement.prototype.click` ; vérifier que le `Blob` reçu a le type `text/calendar;charset=utf-8` et un contenu (`await blob.text()`) égal à `toICalendar(show)`, que l'attribut `download` vaut `kaos-<id>.ics`, et que `revokeObjectURL` est appelé avec l'URL créée.
