# KAOS-show-details-modal-7 — Brancher la modale de détail dans la page d'accueil

| Champ     | Valeur                                                                                         |
|-----------|------------------------------------------------------------------------------------------------|
| Type      | Sous-tâche                                                                                     |
| Parent    | [ShowDetailsModal](../STORY.md)                                                                |
| Dépend de | [ShowCardSelection](../ShowCardSelection/STORY.md), [ShowDetailsDialog](../ShowDetailsDialog/STORY.md) |
| Fichiers  | `src/app/features/home/home.{ts,html,css,spec.ts}`                                             |

## Objectif

Relier la sélection émise par `ShowCard` à la modale `ShowDetails` dans `Home`, et gérer les comportements de niveau page (focus, défilement).

## À faire

- `Home` garde l'état : `selectedShow = signal<Show | undefined>(undefined)`.
- Écouter `(selected)` sur les deux usages de `<app-show-card>` de `home.html` (variante `compact` du hero et liste `#every-next-shows`) et mettre à jour `selectedShow`.
- Rendre `<app-show-details>` quand `selectedShow()` est défini et l'ouvrir via sa méthode `open()` (`showModal()`) ; sur `(closed)`, remettre `selectedShow` à `undefined`.
- **Retour du focus** : mémoriser l'élément actif à l'ouverture (le bouton de la carte d'origine) et lui rendre le focus à la fermeture.
- **Défilement** : la page en arrière-plan ne défile pas tant que la modale est ouverte (ex. classe ou `overflow: hidden` sur `document.body` via `DOCUMENT`, retirée à la fermeture).

## Tests attendus — `home.spec.ts`

- Sélectionner un spectacle ouvre la modale avec le bon contenu.
- Fermer la modale remet `selectedShow` à `undefined` et rend le focus à la carte d'origine.

## Critères d'acceptation

- Tous les scénarios Gherkin du [ticket parent](../STORY.md) passent en recette manuelle (`npm start`).
- `npm test` et `npm run build` passent.

## Plan de commits

Hypothèses sur les sous-tâches dont celle-ci dépend :

- `ShowCard` (sous-tâche 3) expose `readonly selected = output<Show>()`, émis au clic sur un `<button type="button">` de classe `.show-card__button` (nom supposé) présent dans les deux variantes ; c'est ce bouton qui a le focus au moment du clic.
- `ShowDetails` (sous-tâche 4) existe dans `src/app/features/home/components/show-details/show-details.ts`, sélecteur `app-show-details`, avec `show = input.required<Show>()`, `closed = output<void>()` émis pour tout moyen de fermeture (bouton Fermer, Échap, clic sur le fond), et une méthode publique `open()` qui appelle `showModal()` sur son `<dialog>` obtenu par `viewChild`.
- `ShowDetails` ne restaure pas lui-même le focus ni ne bloque le défilement : ces comportements de page restent à la charge de `Home`.
- jsdom n'implémentant pas toujours `HTMLDialogElement.showModal()` / `close()`, `home.spec.ts` les stubbe sur `HTMLDialogElement.prototype` (comme `show-details.spec.ts`) et simule la fermeture en déclenchant `closed` (ex. clic sur le bouton Fermer de la modale, ou `triggerEventHandler('closed')` sur le `DebugElement` de `app-show-details`).

Commits :

- [ ] 1: `#FEAT home: ouverture de la modale de détail à la sélection d'un spectacle` — `src/app/features/home/home.ts` (import de `ShowDetails`, signal `selectedShow`, `viewChild(ShowDetails)` et `effect` qui appelle `open()` dès que l'instance est rendue, méthodes `onShowSelected(show)` / `onDetailsClosed()`), `src/app/features/home/home.html` (`(selected)` sur les deux `<app-show-card>`, bloc `@if (selectedShow(); as show) { <app-show-details [show]="show" (closed)="onDetailsClosed()" /> }`) · tests `src/app/features/home/home.spec.ts` : un clic sur la carte compacte et un clic sur une carte de `#every-next-shows` rendent `app-show-details` avec le titre du bon spectacle et appellent `showModal()` ; l'émission de `closed` retire `app-show-details` du DOM (`selectedShow` revenu à `undefined`).
- [ ] 2: `#FEAT home: retour du focus sur la carte d'origine à la fermeture de la modale` — `src/app/features/home/home.ts` (injection de `DOCUMENT`, mémorisation de `document.activeElement` en `HTMLElement` à la sélection, `focus()` sur cet élément puis oubli de la référence dans `onDetailsClosed()`) · tests `src/app/features/home/home.spec.ts` : après focus + clic sur le bouton d'une carte puis fermeture, `document.activeElement` est ce bouton.
- [ ] 3: `#FEAT home: blocage du défilement de la page pendant l'affichage de la modale` — `src/app/features/home/home.ts` (`document.body.style.overflow = 'hidden'` à l'ouverture, restauration de la valeur précédente à la fermeture et dans `DestroyRef.onDestroy` pour ne pas laisser la page bloquée si `Home` est détruit modale ouverte) · tests `src/app/features/home/home.spec.ts` : `body` en `overflow: hidden` modale ouverte, valeur d'origine restaurée après `closed` et après destruction du composant. Un style inline est préféré à une classe dans `home.css`, l'encapsulation des styles du composant ne pouvant pas cibler `body`.

Recette manuelle finale (`npm start`) : dérouler tous les scénarios Gherkin du ticket parent une fois les sous-tâches 5 et 6 livrées.
