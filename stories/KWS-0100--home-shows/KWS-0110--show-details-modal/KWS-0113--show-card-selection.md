# KWS-0113 — Rendre la `ShowCard` cliquable et émettre la sélection

| Champ     | Valeur                                                                       |
| --------- | ---------------------------------------------------------------------------- |
| Type      | Sous-tâche                                                                   |
| Parent    | [KWS-0110](STORY.md)                                                         |
| Dépend de | —                                                                            |
| Fichiers  | `src/app/features/home/components/show-card/show-card.{ts,html,css,spec.ts}` |

## Objectif

Un clic (ou Entrée / Espace au clavier) sur une `ShowCard`, quelle que soit sa variante, signale au parent que ce spectacle est sélectionné. L'ouverture de la modale elle-même est faite par [KWS-0117](KWS-0117--home-integration.md).

## Situation actuelle

- Variante `compact` : un lien `.show-card__link` vers l'ancre `#show-card__<id>` couvre toute la carte via une surimpression (`.show-card__link::after`).
- Variante `default` : la carte n'est pas cliquable.
- Le lien vers le site du lieu (`.show-card__venue-link`) passe au-dessus de la surimpression (`z-index: 2`).

## À faire

- Remplacer le lien d'ancre par un **`<button type="button">`** qui couvre toute la carte (même technique de surimpression, sans imbriquer d'éléments interactifs), **dans les deux variantes**.
- Le bouton a un libellé accessible (ex. `aria-label` « Voir le détail de <titre> »).
- Ajouter un signal output : `readonly selected = output<Show>()`, émis au clic sur le bouton.
- Le lien du lieu garde son comportement actuel : au-dessus de la surimpression, nouvel onglet, **n'émet pas** `selected`.
- Focus visible sur la carte quand le bouton a le focus (`:focus-visible`).

## Tests attendus — `show-card.spec.ts`

- Un clic sur la carte émet `selected` avec le bon `Show` (variantes `compact` et `default`).
- Un clic sur le lien du lieu n'émet rien.

## Critères d'acceptation

- Couvre, côté carte, les scénarios parents « Le lien du lieu dans la carte reste indépendant » et « Navigation au clavier » (partie focus + Entrée).
- `npm test` passe.

## Plan de commits

- [x] 1: `#FEAT home/show-card: ajout de la sélection d'un spectacle au clic sur la carte` — `src/app/features/home/components/show-card/show-card.ts` (signal output `readonly selected = output<Show>()`), `show-card.html` (le lien d'ancre `.show-card__link` réservé à `compact` et la ligne commentée sont remplacés par un `<button type="button" class="show-card__button">` rendu dans les deux variantes, `aria-label` « Voir le détail de <titre> », `(click)="selected.emit(show())"`), `show-card.css` (règles `.show-card__link` renommées en `.show-card__button` : reset de l'apparence du bouton, le bouton est lui-même la surimpression — `position: absolute; inset: 0; z-index: 1`, hors du flux de la grille `.show-card__content` pour ne pas y ajouter de `gap` — plutôt qu'un `::after`, `.show-card__venue` reste en `z-index: 2`) · tests `show-card.spec.ts` : le bouton existe et porte le bon `aria-label` dans les deux variantes ; un clic sur le bouton émet `selected` avec `SHOW` en variante `default` puis `compact` ; un clic sur `.show-card__venue-link` n'émet rien (le lien garde `target="_blank"` et son `href`).
- [x] 2: `#STYLE home/show-card: ajout d'un focus visible sur la carte sélectionnable` — `src/app/features/home/components/show-card/show-card.css` (anneau de focus porté par la carte via `.show-card:has(.show-card__button:focus-visible)`, outline par défaut du bouton neutralisé uniquement dans ce cas) · pas de test unitaire : jsdom n'évalue ni `:focus-visible` ni `:has()`, vérification manuelle au clavier (Tab puis Entrée / Espace) dans `npm start`.

Hypothèses :

- Pas de `!` : ajouter un output optionnel ne casse aucun appelant ; `home.html` (`<app-show-card [show]="show" variant="compact" />` et `<app-show-card [show]="show" />`) n'est pas modifié dans cette sous-tâche.
- Régression transitoire assumée : la carte compacte du hero ne fait plus défiler vers `#show-card__<id>` tant que [KWS-0117](KWS-0117--home-integration.md) n'a pas branché `(selected)` ; aucun autre code ni test (`home.spec.ts`) ne dépend de `.show-card__link`.
- Entrée / Espace sont gérés nativement par le `<button>` : pas de `keydown` à écrire ni à tester ; le scénario clavier complet (ouverture de la modale, focus à l'intérieur) relève de la sous-tâche 7.
- Le test « n'émet rien » s'abonne à `fixture.componentInstance.selected` et clique sur le lien du lieu ; la navigation vers l'URL externe n'est pas déclenchée par jsdom.
