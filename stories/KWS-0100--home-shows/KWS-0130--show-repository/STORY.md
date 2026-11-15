# KWS-0130 — Séparer les données des spectacles des fixtures de test

| Champ      | Valeur                                  |
| ---------- | --------------------------------------- |
| Type       | Story technique                         |
| Epic       | [KWS-0100](../EPIC.md)                  |
| Page       | Accueil (`features/home`), `core/shows` |
| Priorité   | À définir                               |
| Estimation | À définir                               |

## User story

**En tant que** développeur du site, **je veux** que les vrais spectacles affichés en attendant le backend soient séparés des données de test et lus via un port, **afin de** mettre à jour le programme sans casser les tests, puis de brancher l'API REST sans toucher aux composants.

## Contexte

- `UPCOMING_SHOWS_MOCK` (`src/app/core/shows/shows.mock.ts`) a deux usages : c'est le contenu réel affiché par `Home` (`src/app/features/home/home.ts`, `signal(UPCOMING_SHOWS_MOCK)`), et c'est la donnée de test de `src/app/features/home/home.spec.ts`. Chaque mise à jour du programme (ex. décaler les dates quand un spectacle est passé) touche donc les tests.
- Le nom « mock » est trompeur : ce sont les vraies données du site, pas un double de test. `src/app/core/shows/shows.mock.spec.ts` valide d'ailleurs ce contenu (dates cohérentes, adresse et coordonnées), ce qui reste utile.
- Les specs `show-card.spec.ts`, `show-details.spec.ts` (`src/app/features/home/components/…`) et `src/app/core/shows/show-calendar.spec.ts` définissent chacune leur propre constante `SHOW` complète, ce qui duplique le lieu de la Brassée.
- Le backend REST n'existe pas encore. La couche temps réel isole déjà son transport derrière un port (`REALTIME_SOCKET`, voir `CLAUDE.md`) : l'accès aux spectacles suit le même principe.

## Périmètre

- Renommer `shows.mock.ts` en `src/app/core/shows/shows.data.ts`, et `UPCOMING_SHOWS_MOCK` en `SHOWS`. Le spec suit : `shows.data.spec.ts`.
- Créer le port `ShowRepository` (`src/app/core/shows/show-repository.ts`) : une `abstract class`, qui sert aussi de jeton d'injection, avec `abstract upcomingShows(): Observable<readonly Show[]>`. La signature est asynchrone pour qu'un futur `HttpShowRepository` la respecte sans changement.
- Créer `StaticShowRepository` (`src/app/core/shows/static-show-repository.ts`, `@Injectable()`) qui renvoie `of(...)` des spectacles du jeton `SHOWS_SOURCE` (`SHOWS` par défaut, remplacé dans les tests) dont `endAt` est postérieur à maintenant (un spectacle en cours reste listé), triés par `startAt` croissant. Le fournir dans `src/app/app.config.ts` : `{ provide: ShowRepository, useClass: StaticShowRepository }`.
- Créer `src/app/core/shows/testing/show.fixtures.ts`, importé uniquement par les `*.spec.ts` : `aVenue(overrides?)` et `aShow(overrides?)` renvoient un `Show` / `ShowVenue` complet et valide, que chaque test surcharge au besoin.
- `Home` lit les spectacles via `toSignal(inject(ShowRepository).upcomingShows(), { initialValue: [] })`. `nextShow` reste un `computed` sur cette liste.
- `home.spec.ts` fournit un faux `ShowRepository` (`useValue`) alimenté par `aShow()`. Les specs `show-card`, `show-details` et `show-calendar` remplacent leur constante `SHOW` par `aShow({...})`, en gardant explicites les valeurs qu'elles vérifient.

## Critères d'acceptation

```gherkin
Scénario: Les spectacles passés ne sont plus affichés
Étant donné deux spectacles dans shows.data.ts, l'un terminé hier et l'autre la semaine prochaine
Quand j'affiche la page d'accueil
Alors seul le spectacle de la semaine prochaine est listé
Et il apparaît dans « Prochain rendez-vous »

Scénario: Spectacle en cours
Étant donné un spectacle commencé il y a 30 minutes et pas encore terminé
Quand j'affiche la page d'accueil
Alors il est toujours listé

Scénario: Ordre chronologique
Étant donné des spectacles saisis dans le désordre dans shows.data.ts
Quand j'affiche la page d'accueil
Alors ils sont listés du plus proche au plus lointain

Scénario: Mise à jour du programme sans impact sur les tests
Étant donné que je modifie, ajoute ou supprime un spectacle dans shows.data.ts
Quand je lance npm test
Alors seuls les tests de shows.data.spec.ts peuvent échouer, s'il y a une erreur dans les données saisies
```

## Plan de commits

- [x] 1: `#REFACTOR core/shows: renommage de shows.mock en shows.data` — `git mv` de `src/app/core/shows/shows.mock.ts` vers `shows.data.ts` (`UPCOMING_SHOWS_MOCK` → `SHOWS`, JSDoc « contenu réel, provisoire en attendant le backend ») et de `shows.mock.spec.ts` vers `shows.data.spec.ts`, imports de `src/app/features/home/home.ts` et `home.spec.ts` · tests : les tests existants passent sans changement de comportement.
- [x] 2: `#REFACTOR core/shows: fixtures de test partagées des spectacles` — `src/app/core/shows/testing/show.fixtures.ts` (`aVenue`, `aShow`) et `show.fixtures.spec.ts`, migration des constantes `SHOW` de `show-card.spec.ts`, `show-details.spec.ts` et `show-calendar.spec.ts` · tests : les specs migrées passent sans changer leurs assertions ; la sortie de `aShow()` est valide (`endAt` > `startAt`).
- [x] 3: `#FEAT core/shows: ajout du port ShowRepository et de son implémentation statique` — `src/app/core/shows/show-repository.ts`, `static-show-repository.ts` (avec le jeton `SHOWS_SOURCE`), `static-show-repository.spec.ts`, `src/app/app.config.ts` (provider) · tests avec `vi.setSystemTime` : un spectacle terminé est exclu, un spectacle en cours est gardé, le résultat est trié par `startAt` (sources fournies par `SHOWS_SOURCE` et `aShow()`), et les données viennent bien de `SHOWS` par défaut.
- [x] 4: `#REFACTOR home: lecture des spectacles via ShowRepository` — `src/app/features/home/home.ts` (`toSignal` sur le port, plus d'import de `shows.data`), `home.spec.ts` (faux `ShowRepository` alimenté par `aShow({ id: 'first' })` et `aShow({ id: 'second' })`, plus d'import de `shows.data`) · tests : les scénarios existants de `home.spec.ts` passent avec les fixtures ; une liste vide n'affiche pas « Prochain rendez-vous ».

## Hors périmètre

- Le client HTTP `HttpShowRepository` et l'URL de l'API, qui arriveront avec le backend.
- Les états de chargement et d'erreur à l'écran : inutiles tant que la source est synchrone, et à prévoir avec le client HTTP.
- La gestion du fuseau horaire des lieux ([KWS-0120](../KWS-0120--show-venue-time-zone/STORY.md)).

## Points ouverts

- [x] Ordre avec [KWS-0120](../KWS-0120--show-venue-time-zone/STORY.md) : si KWS-0130 passe en premier, le commit 1 de KWS-0120 devra viser `shows.data.ts` et `testing/show.fixtures.ts` (un seul endroit où ajouter `timeZone`) au lieu de `shows.mock.ts` et des trois constantes `SHOW`. → Fait : KWS-0130 réalisée en premier, plan de KWS-0120 mis à jour.
- [x] L'horloge du filtre : on garde `Date.now()` (testé avec `vi.setSystemTime`), ou on injecte un jeton `CLOCK` dès maintenant ? → Décision : Date.now(), testé avec vi.setSystemTime.
