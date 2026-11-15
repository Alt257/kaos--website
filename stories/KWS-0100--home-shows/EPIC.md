# KWS-0100 — Les spectacles sur la page d'accueil

| Champ    | Valeur                    |
| -------- | ------------------------- |
| Type     | Epic                      |
| Page     | Accueil (`features/home`) |
| Priorité | À définir                 |

## Objectif

Permettre au visiteur de trouver les prochains spectacles de la troupe sur la page d'accueil, d'en consulter le détail (date, horaires, lieu) et de les ajouter à son agenda.

## Stories

- [x] KWS-0110: [show-details-modal](KWS-0110--show-details-modal/STORY.md) — afficher le détail d'un spectacle dans une fenêtre modale
- [ ] KWS-0120: [show-venue-time-zone](KWS-0120--show-venue-time-zone/STORY.md) — afficher les horaires à l'heure du lieu · _bug, dépend de KWS-0110_
- [ ] KWS-0130: [show-repository](KWS-0130--show-repository/STORY.md) — séparer les données des spectacles des fixtures de test, via un port `ShowRepository`
