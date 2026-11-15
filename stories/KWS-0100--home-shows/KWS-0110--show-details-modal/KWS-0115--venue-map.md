# KWS-0115 — Carte du lieu dans la modale

| Champ     | Valeur                                                                                                |
| --------- | ----------------------------------------------------------------------------------------------------- |
| Type      | Sous-tâche                                                                                            |
| Parent    | [KWS-0110](STORY.md)                                                                                  |
| Dépend de | [KWS-0114](KWS-0114--show-details-dialog.md) (emplacement n° 6 du contenu)                            |
| Fichiers  | `src/app/features/home/components/show-details/*` (ou un sous-composant dédié si le template grossit) |

## Objectif

Afficher dans la modale une carte qui situe le lieu du spectacle à partir de `venue.location`.

## À faire

- Intégrer **OpenStreetMap** dans une `<iframe>` (aucune dépendance npm, pas de clé d'API).
- L'URL de l'iframe (`https://www.openstreetmap.org/export/embed.html?bbox=…&marker=lat,lon`) est construite **uniquement** à partir des valeurs numériques `latitude` / `longitude` du modèle, dans un `computed()`, puis passe par `DomSanitizer.bypassSecurityTrustResourceUrl`. Isoler la construction de l'URL brute dans une fonction pure testable.
- L'iframe a un attribut `title` qui la décrit (ex. « Carte : <nom du lieu> ») et `loading="lazy"`.
- Ajouter sous la carte un lien « Ouvrir dans OpenStreetMap » (ou « Itinéraire »), nouvel onglet, `rel="noopener noreferrer"`.

## Tests attendus — `show-details.spec.ts`

- L'URL de la carte contient les bonnes coordonnées.
- L'iframe a un `title` et `loading="lazy"`.

## Critères d'acceptation

- La carte apparaît dans la modale et centre le marqueur sur le lieu du mock.
- `npm test` passe.

## Plan de commits

Hypothèses sur les sous-tâches dont celle-ci dépend :

- [KWS-0111](KWS-0111--show-domain-model.md) livre dans `src/app/core/shows/show.ts` un type nommé exporté `GeoLocation` (`readonly latitude: number; readonly longitude: number`) et le champ requis `ShowVenue.location: GeoLocation`, renseigné pour chaque spectacle de `UPCOMING_SHOWS_MOCK`. Si le type n'est pas nommé, la fonction pure se type sur `ShowVenue['location']`.
- [KWS-0114](KWS-0114--show-details-dialog.md) livre `src/app/features/home/components/show-details/show-details.{ts,html,css,spec.ts}` avec `show = input.required<Show>()`, un emplacement n° 6 identifiable dans `show-details.html` (vide ou commentaire), et une fixture `Show` complète (avec `venue.location`) dans `show-details.spec.ts`, ainsi que le stub de `showModal()` / `close()` pour jsdom.
- Le template reste de taille raisonnable : pas de sous-composant dédié, la carte vit dans `ShowDetails`. Si `ShowDetailsDialog` a déjà fait grossir le template, le commit 2 crée plutôt `show-details-map/show-details-map.{ts,html,css,spec.ts}` avec un input `venue`, sans changer le découpage.

- [x] 1: `#FEAT home/show-details: ajout de la construction des URL OpenStreetMap du lieu` — `src/app/features/home/components/show-details/osm-urls.ts` (nouveau : fonctions pures `osmEmbedUrl(location: GeoLocation): string`, qui calcule la `bbox` autour du point avec un écart constant et ajoute `marker=lat,lon` ; `osmLinkUrl(location: GeoLocation): string`, qui pointe vers `https://www.openstreetmap.org/?mlat=…&mlon=…#map=…` ; arguments numériques uniquement, encodés via `URLSearchParams`) · `osm-urls.spec.ts` (nouveau) : l'URL d'intégration contient `marker=<lat>,<lon>` et une `bbox` qui encadre le point, le lien contient `mlat` / `mlon`, valeurs négatives et décimales correctement rendues.
- [x] 2: `#FEAT home/show-details: ajout de la carte du lieu` — `show-details.ts` (injection de `DomSanitizer`, `mapUrl = computed(() => sanitizer.bypassSecurityTrustResourceUrl(osmEmbedUrl(show().venue.location)))`, `mapLinkUrl = computed(...)`), `show-details.html` (emplacement n° 6 : `<iframe [src]="mapUrl()" [title]="'Carte : ' + show().venue.name" loading="lazy">` puis lien « Ouvrir dans OpenStreetMap » en `target="_blank"`, `rel="noopener noreferrer"`, `aria-label` précisant « (nouvelle fenêtre) »), `show-details.css` (iframe pleine largeur, ratio fixe, coins arrondis, bordure aux accents `#f48e17`, adaptée sous 560 px) · `show-details.spec.ts` : le `src` de l'iframe contient les coordonnées de la fixture, l'iframe a un `title` mentionnant le lieu et `loading="lazy"`, le lien a le bon `href`, `target="_blank"` et `rel="noopener noreferrer"`.

## Points ouverts

- [ ] Carte : intégration OpenStreetMap (proposée) ou Leaflet, si on veut un marqueur personnalisé ou un style aux couleurs de la troupe ?
