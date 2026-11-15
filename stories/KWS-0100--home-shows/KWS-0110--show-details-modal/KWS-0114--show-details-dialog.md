# KWS-0114 — Composant `ShowDetails` : modale `<dialog>` et contenu

| Champ     | Valeur                                                                                       |
| --------- | -------------------------------------------------------------------------------------------- |
| Type      | Sous-tâche                                                                                   |
| Parent    | [KWS-0110](STORY.md)                                                                         |
| Dépend de | [KWS-0111](KWS-0111--show-domain-model.md)                                                   |
| Fichiers  | `src/app/features/home/components/show-details/show-details.{ts,html,css,spec.ts}` (nouveau) |

## Objectif

Créer le composant de la modale de détail d'un spectacle : structure `<dialog>`, contenu textuel, fermeture, style. La carte et le bouton d'agenda y ont leur **emplacement** mais sont réalisés dans [KWS-0115](KWS-0115--venue-map.md) et [KWS-0116](KWS-0116--add-to-calendar-button.md).

## Conventions

Standalone, signal inputs / outputs, **sans** `changeDetection` explicite, fichiers éclatés sans suffixe `.component` — voir `CLAUDE.md`.

## À faire

### API du composant

- `show = input.required<Show>()`.
- Un output de fermeture (ex. `closed = output<void>()`) émis quel que soit le moyen de fermeture.
- Une méthode publique (ex. `open()`) qui appelle `showModal()` sur le `<dialog>` (accès via `viewChild`), utilisée par `Home`.

### Contenu, dans cet ordre

1. **Titre** du spectacle — titre principal, référencé par `aria-labelledby` du `<dialog>`.
2. **Date et horaires** — ex. « Mardi 3 novembre 2026 · 19:30 – 21:10 » (`DatePipe`, locale française ; vérifier que la locale `fr` est enregistrée).
3. **Lieu** — ex. « Au café « La Brassée » », suivi d'un lien **« Visitez le site »** :
   - `href` = `venue.url` ;
   - `target="_blank"`, `rel="noopener noreferrer"` ;
   - `aria-label` précisant « (nouvelle fenêtre) », comme le bouton Facebook de `home.html`.
4. **Description** du spectacle.
5. **Adresse** postale complète, dans une balise `<address>`.
6. **Emplacement de la carte** (vide ou slot réservé — cf. sous-tâche 5).
7. **Emplacement du bouton « Ajouter à mon agenda »** (cf. sous-tâche 6).

Plus un bouton **Fermer** (icône ✕ avec libellé accessible).

### Comportement

- Élément natif **`<dialog>`** ouvert avec `showModal()` : focus piégé, touche Échap et `::backdrop` gérés nativement, sans dépendance.
- Fermeture par : le bouton Fermer, la touche Échap (événement `close` / `cancel`), un clic sur le fond (clic dont la cible est le `<dialog>` lui-même). Un clic dans le contenu ne ferme pas.

### Style

- Panneau vitré `rgba(31, 23, 20, 0.72)` + `backdrop-filter`, accents `#f48e17` / `#ffd3a1`, boutons `.button--primary` / `.button--secondary`.
- `QrFab` (`shared/components/qr-fab`) peut servir de référence visuelle, mais il utilise un `role="dialog"` maison : **ne pas** reproduire ce mécanisme, utiliser `<dialog>`.
- Responsive : la modale prend tout l'écran sous 560 px.

## Tests attendus — `show-details.spec.ts`

- Titre, date + horaires, lieu, description et adresse s'affichent.
- Le lien « Visitez le site » a `target="_blank"` et `rel="noopener noreferrer"`.
- Le bouton Fermer émet bien la fermeture ; un clic sur le fond aussi ; un clic dans le contenu non.

> jsdom n'implémente pas toujours `HTMLDialogElement.showModal()` / `close()` : prévoir un stub dans la spec si nécessaire.

## Critères d'acceptation

- Couvre, côté composant, les scénarios parents « Visiter le site du lieu depuis la modale » et « Fermer la modale » (hors retour du focus, traité par la sous-tâche 7).
- `npm test` passe.

## Plan de commits

Hypothèses sur [KWS-0111](KWS-0111--show-domain-model.md), supposée livrée avant le premier commit : `Show.endAt: Date`, `ShowVenue.address: ShowVenueAddress` (`street`, `postalCode`, `city`, `region?`, `country?`) et `ShowVenue.location` (`latitude`, `longitude`), tous requis et `readonly` dans `src/app/core/shows/show.ts`. Aucune fixture partagée n'est supposée : la spec déclare sa propre constante `SHOW`, comme `show-card.spec.ts`. Si les noms livrés diffèrent, adapter le template et la fixture du commit 2.

Constats sur le code existant, pris en compte dans le plan :

- La locale `fr` est enregistrée dans `src/main.ts` (`registerLocaleData`) et `LOCALE_ID` vaut `'fr'` dans `src/app/app.config.ts`, mais aucun des deux n'est chargé par `TestBed` : la spec doit appeler `registerLocaleData(localeFr, 'fr')` et fournir `{ provide: LOCALE_ID, useValue: 'fr' }` pour vérifier « mardi 3 novembre 2026 ».
- Les classes `.button`, `.button--primary` et `.button--secondary` sont définies dans `src/app/features/home/home.css`, donc encapsulées dans `Home` : elles ne s'appliquent pas au template de `ShowDetails`. Le commit 3 les redéfinit localement dans `show-details.css` (voir Points ouverts).
- jsdom n'implémente pas `showModal()` / `close()` : la spec les stubbe sur `HTMLDialogElement.prototype` (`showModal` pose l'attribut `open`, `close` le retire et dispatche un événement `close`).

- [x] 1: `#FEAT home/show-details: ajout de la modale <dialog> et de sa fermeture` — `src/app/features/home/components/show-details/show-details.ts` (`show = input.required<Show>()`, `closed = output<void>()`, `dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog')`, `open()` → `showModal()`, `close()` → `dialog.close()`, `onDialogClick(event)` qui ferme si `event.target === event.currentTarget`, `(close)` du `<dialog>` → `closed.emit()`, seule source de l'output quel que soit le moyen de fermeture), `show-details.html` (`<dialog>` avec `aria-labelledby` sur un id unique `show-details__title-{{ show().id }}`, enveloppe interne `.show-details__panel` qui reçoit tout le contenu pour qu'un clic dans le contenu n'ait jamais le `<dialog>` pour cible, titre `<h2>`, bouton Fermer ✕ `type="button"` avec `aria-label="Fermer"`), `show-details.css` (`:host` et remise à zéro du `padding` / `border` du `<dialog>`, nécessaire à la détection du clic sur le fond) · tests `show-details.spec.ts` : `open()` appelle `showModal()`, le titre est référencé par `aria-labelledby`, le bouton Fermer émet `closed`, un clic sur le `<dialog>` émet `closed`, un clic sur `.show-details__panel` n'émet pas, un événement `close` natif (Échap) émet `closed`.
- [x] 2: `#FEAT home/show-details: ajout de la date, du lieu, de la description et de l'adresse` — `show-details.ts` (import de `DatePipe`), `show-details.html` (date et horaires `{{ show().startAt | date: 'EEEE d MMMM y' }} · {{ show().startAt | date: 'HH:mm' }} – {{ show().endAt | date: 'HH:mm' }}` dans des `<time [attr.datetime]>`, lieu `venue.name` suivi du lien « Visitez le site » `target="_blank"` `rel="noopener noreferrer"` `aria-label="Visitez le site de <nom du lieu> (nouvelle fenêtre)"`, description, `<address>` avec rue, ville, province (`region`) et code postal, puis pays, `region` et `country` étant optionnels, puis deux emplacements vides `.show-details__map` et `.show-details__actions` pour les sous-tâches 5 et 6) · tests `show-details.spec.ts` (avec la locale `fr` enregistrée) : titre, « mardi 3 novembre 2026 », « 19:30 – 21:10 », nom du lieu, description et adresse affichés ; le lien a le bon `href`, `target="_blank"`, `rel="noopener noreferrer"` et un `aria-label` contenant « (nouvelle fenêtre) ».
- [x] 3: `#STYLE home/show-details: ajout du panneau vitré et du plein écran sous 560 px` — `show-details.css` uniquement (panneau `rgba(31, 23, 20, 0.72)` + `backdrop-filter`, `::backdrop` assombri, accents `#f48e17` / `#ffd3a1` sur le titre et les liens, bouton Fermer positionné en haut à droite avec `:focus-visible`, redéfinition locale de `.button`, `.button--primary` et `.button--secondary` reprise de `home.css`, `@media (max-width: 560px)` : `width` / `height` / `max-width` / `max-height` à 100 % et `border-radius: 0`) · pas de nouveau test (style seul), `npm run build` et `npm test` restent verts.

## Points ouverts

- [ ] Libellé du lieu : utiliser tel quel `venue.name` (« Café la Brassée ») ou ajouter un préfixe dans le modèle (« Au café « La Brassée » ») ? En attendant, le commit 2 affiche `venue.name` tel quel.
- [x] Styles de boutons → partagés dans `src/styles.css` (`.button`, `.button--primary`, `.button--secondary`) ; `.button--facebook` reste dans `home.css`.
