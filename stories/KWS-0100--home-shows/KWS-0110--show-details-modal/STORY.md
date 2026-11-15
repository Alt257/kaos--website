# KWS-0110 — Afficher le détail d'un spectacle dans une fenêtre modale

| Champ      | Valeur                    |
| ---------- | ------------------------- |
| Type       | Story                     |
| Epic       | [KWS-0100](../EPIC.md)    |
| Page       | Accueil (`features/home`) |
| Priorité   | À définir                 |
| Estimation | À définir                 |

## User story

**En tant que** visiteur du site de la troupe K.A.O.S., **je veux** cliquer sur la carte d'un spectacle pour voir tout son détail dans une fenêtre modale, **afin de** savoir quand et où il a lieu, et de l'ajouter facilement à mon agenda.

## Contexte

- Les spectacles s'affichent sur l'accueil avec `ShowCard` (`features/home/components/show-card`), en variante `compact` (bloc hero « Prochain rendez-vous ») et `default` (section `#every-next-shows`).
- Les données viennent pour l'instant de `UPCOMING_SHOWS_MOCK` (`core/shows/shows.mock.ts`).
- Le détail technique de chaque partie se trouve **uniquement** dans les sous-tâches ci-dessous.

## Sous-tâches (dans l'ordre de réalisation)

- [x] KWS-0111: [show-domain-model](KWS-0111--show-domain-model.md) — enrichir le modèle `Show` / `ShowVenue` et le mock
- [x] KWS-0112: [show-icalendar](KWS-0112--show-icalendar.md) — fonction pure de génération `.ics` · _dépend de KWS-0111_
- [x] KWS-0113: [show-card-selection](KWS-0113--show-card-selection.md) — rendre la carte cliquable et émettre la sélection · _indépendante, parallélisable avec KWS-0111 et KWS-0112_
- [x] KWS-0114: [show-details-dialog](KWS-0114--show-details-dialog.md) — composant `ShowDetails` : `<dialog>`, contenu, fermeture · _dépend de KWS-0111_
- [x] KWS-0115: [venue-map](KWS-0115--venue-map.md) — carte du lieu dans la modale · _dépend de KWS-0114_
- [x] KWS-0116: [add-to-calendar-button](KWS-0116--add-to-calendar-button.md) — bouton « Ajouter à mon agenda » · _dépend de KWS-0112 et KWS-0114_
- [x] KWS-0117: [home-integration](KWS-0117--home-integration.md) — brancher la modale dans `Home` · _dépend de KWS-0113 et KWS-0114 (KWS-0115 et KWS-0116 pour la recette complète)_

## Critères d'acceptation (recette de bout en bout)

```gherkin
Scénario: Ouvrir le détail depuis la liste des spectacles
Étant donné que je suis sur la page d'accueil
Quand je clique sur une carte de la section « Tous les rendez-vous »
Alors une modale s'ouvre avec le titre, la date, les heures de début et de fin,
le lieu, la description, l'adresse, une carte et le bouton « Ajouter à mon agenda »

Scénario: Ouvrir le détail depuis le prochain rendez-vous
Quand je clique sur la carte compacte « Prochain rendez-vous »
Alors la modale du spectacle correspondant s'ouvre

Scénario: Le lien du lieu dans la carte reste indépendant
Quand je clique sur le nom du lieu dans une carte
Alors le site du lieu s'ouvre dans un nouvel onglet
Et la modale ne s'ouvre pas

Scénario: Visiter le site du lieu depuis la modale
Quand je clique sur « Visitez le site »
Alors le site du lieu s'ouvre dans un nouvel onglet

Scénario: Ajouter le spectacle à mon agenda
Quand je clique sur « Ajouter à mon agenda »
Alors un fichier .ics est téléchargé
Et son import crée un événement avec le bon titre, les bons horaires et le bon lieu

Scénario: Fermer la modale
Quand j'appuie sur Échap, ou je clique sur Fermer, ou je clique en dehors de la modale
Alors la modale se ferme
Et le focus revient sur la carte d'origine

Scénario: Navigation au clavier
Quand je mets le focus sur une carte avec Tab et que j'appuie sur Entrée
Alors la modale s'ouvre et le focus passe à l'intérieur
```

## Hors périmètre

- Brancher les données sur l'API REST (on garde le mock pour l'instant).
- Une URL dédiée par spectacle (ex. `/spectacles/:id`). À prévoir dans une autre story si on veut partager un lien direct.
- La billetterie et les réservations.

## Points ouverts

Chaque point ouvert est suivi dans la sous-tâche qu'il concerne.
