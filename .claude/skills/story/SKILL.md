---
name: story
description: Transforme une demande (texte libre ou story existante dans stories/) en story rédigée, la découpe en sous-tâches si nécessaire, écrit un plan de commits dans chaque (sous-)tâche, puis l'implémente commit par commit. À utiliser pour « rédiger une story », « découper une story / un ticket en sous-tâches », « planifier les commits d'une demande », « implémenter / reprendre une story ».
---

# Skill `story` — de la demande au plan de commits

Processus en étapes, à suivre dans l'ordre. **Ce skill est appelé à évoluer.** Si la story a déjà ses plans de commits, reprendre directement à l'étape 4, à la première case non cochée.

Entrée (`args`) : une demande en texte libre **ou** le chemin d'une story existante (`stories/KWS-<epic>--<epic-slug>/KWS-<story>--<story-slug>/STORY.md`).

## Arborescence et numérotation

```
stories/
  KWS-0100--epic-slug/                    # epic : un dossier par grosse modification
    EPIC.md                               # liste des stories de l'epic, avec leur état
    KWS-0110--story-slug/                 # story (ou bug) : un dossier, même sans sous-tâches
      STORY.md                            # ticket de la story
      KWS-0111--sub-task-slug.md          # sous-tâches, dans l'ordre de réalisation
      KWS-0112--sub-task-slug.md
    KWS-0120--story-slug/
      STORY.md
  KWS-0200--epic-slug/
    ...
```

- **Identifiant** : préfixe `KWS`, tiret, numéro sur 4 chiffres (`KWS-0114`). Il sert de titre (`# KWS-0114 — <titre>`) et de préfixe de fichier ou de dossier, séparé du slug par **deux** tirets.
- **Epic** : la centaine suivant le plus grand epic existant (`KWS-0100`, puis `KWS-0200`…).
- **Story** : la dizaine suivant la plus grande story de l'epic (`KWS-0110`, puis `KWS-0120`…). Une story isolée va dans l'epic existant le plus proche. S'il n'y en a aucun, créer un epic (demander à l'utilisateur en cas de doute).
- **Sous-tâche** : +1 à partir de la story (`KWS-0111`, `KWS-0112`…), donc **9 au maximum**. Au-delà, scinder la story en deux.
- **Slugs** en kebab-case anglais, courts. Ne pas répéter le slug du parent (`venue-map`, pas `show-details-venue-map`).
- Un numéro attribué ne change plus. Si l'ordre de réalisation change, réordonner la liste du parent sans renommer les fichiers.
- Chaque nouvelle story est ajoutée à la liste de son `EPIC.md`, et sa case y est cochée quand la story est terminée.

## Conventions de rédaction

- **Listes ordonnées avec cases à cocher** — identifiant ou numéro suivi de `:` (jamais `1.`) :
  - stories (dans `EPIC.md`) : `- [ ] KWS-0110: [story-slug](KWS-0110--story-slug/STORY.md) — résumé`
  - sous-tâches : `- [ ] KWS-0113: [sub-task-slug](KWS-0113--sub-task-slug.md) — résumé · *dépend de KWS-0111 et KWS-0112*`
  - commits : `` - [ ] 1: `#FEAT core/shows: message` — fichiers · tests ``
- Paragraphes et puces sur **une seule ligne**, sans retour à la ligne forcé.
- Blocs Gherkin **sans indentation**.
- Rédaction en français. Chemins de code exacts, entre backticks.
- **Chaque information figure à un seul endroit.** Ailleurs, on y renvoie par un lien au lieu de la recopier (règles du projet → `CLAUDE.md`, scénarios → ticket parent).

## Étape 1 — Story

1. Si la story existe, la lire. Sinon, la créer dans `stories/KWS-<epic>--<epic-slug>/KWS-<story>--<story-slug>/STORY.md` (voir « Arborescence et numérotation »). Créer l'epic et son `EPIC.md` si besoin, et y ajouter la story.
2. Explorer le code concerné (agent `Explore` si plusieurs zones, sinon Glob/Grep/Read directs) pour citer des chemins, composants et modèles **qui existent**.
3. Gabarit : tableau d'en-tête (Type, Epic (lien `../EPIC.md`), Page, Priorité, Estimation) · User story (une ligne : *En tant que… je veux… afin de…*) · Contexte · Périmètre · Critères d'acceptation (Gherkin) · Hors périmètre · Points ouverts.
4. Lever les ambiguïtés bloquantes avec `AskUserQuestion`. Les autres vont dans « Points ouverts ».

## Étape 2 — Découpage en sous-tâches (seulement si nécessaire)

Découper si la story touche plusieurs couches ou composants, contient des parties parallélisables, ou demande plus de ~3 commits. Sinon, passer à l'étape 3 sur la story elle-même.

**Chaque sous-tâche** (`KWS-<n>--<sub-task-slug>.md`, dans le dossier de la story) doit pouvoir être confiée seule à un sous-agent :

- titre `# KWS-<n> — <titre>` ;
- tableau : Type (Sous-tâche), Parent (lien `STORY.md`), Dépend de (liens `KWS-<n>--<sub-task-slug>.md`), Fichiers ;
- Objectif · À faire · Tests attendus · Critères d'acceptation (citer les scénarios parents par leur nom) · Points ouverts (ceux qui la concernent) · Hors périmètre si utile.

**Le parent ne garde que le minimum** : en-tête, user story, contexte court, liste ordonnée des sous-tâches avec leurs dépendances, critères Gherkin de bout en bout, hors périmètre, et « Points ouverts : voir chaque sous-tâche ». Supprimer du parent tout détail déplacé dans une sous-tâche.

## Étape 3 — Plan de commits

Ajouter à chaque sous-tâche (ou à la story si elle n'est pas découpée) une section `## Plan de commits`, placée juste avant « Points ouverts ».

### Règles d'un commit

- Un commit = un pas **atomique** : `npm run build` et `npm test` passent après chaque commit.
- Les tests sont dans le **même commit** que le code qu'ils couvrent.
- Chaque ligne indique le message, les fichiers touchés et ce qui est testé.
- Format du message : `#TYPE[!] scope: message`
  - types : `FEAT`, `FIX`, `REFACTOR`, `STYLE`, `CHORE` ;
  - `!` = **breaking change uniquement** (rupture d'API d'un module, ex. champ requis ajouté à une interface du domaine) ;
  - scope = chemin court sous `src/app`, sans `features/` (ex. `core/shows`, `home/show-card`, `shared/qr-fab`) ;
  - message en français, à l'infinitif ou au nom d'action (« ajout de… »).
- Pas de commit purement « tests » ni « docs » séparé, sauf demande explicite.

### Qui rédige ?

- **Story sans sous-tâches** : rédiger le plan directement dans la conversation.
- **Story découpée** : **un sous-agent `general-purpose` par sous-tâche, tous lancés dans le même message** (en parallèle). Chaque agent lit le code nécessaire dans son propre contexte, ce qui allège le contexte principal et garde le plan focalisé. Il écrit lui-même la section dans son fichier de sous-tâche.
- Ensuite, **passe de cohérence dans la conversation principale** : fichiers touchés par plusieurs sous-tâches (pas de création en double, ordre compatible avec les dépendances), messages conformes, `!` justifiés. Corriger directement dans les fichiers.

### Brief type d'un sous-agent

> Tu rédiges le plan de commits de la sous-tâche `<dossier-story>/KWS-<n>--<sub-task-slug>.md` (ticket parent : `<dossier-story>/STORY.md`). Lis d'abord `CLAUDE.md`, le ticket parent, ta sous-tâche et les sous-tâches dont elle dépend, puis le code existant des fichiers listés. Ne modifie **que** ta sous-tâche : ajoute une section `## Plan de commits` juste avant « Points ouverts » (ou en fin de fichier). Ne touche pas au code. <coller ici les sections « Conventions de rédaction » et « Règles d'un commit » de ce skill>. Si tu dois faire une hypothèse sur ce que livre une sous-tâche dont tu dépends, écris-la dans ton plan. Réponds en 5 lignes maximum : nombre de commits, fichiers touchés, hypothèses.

Fin de l'étape 3 : résumer à l'utilisateur ce qui a été créé (arborescence, nombre de commits par sous-tâche, points ouverts bloquants) et lui demander s'il faut lancer l'étape 4. Signaler les points ouverts qui changent le code ; les autres peuvent rester provisoires et seront corrigés par des `#FIX`.

## Étape 4 — Implémentation

### Préparation (une fois par story)

- Partir de `dev` à jour et créer la branche `feat/<nom-en-kebab>` (ex. `feat/show-details-modal`). Ne jamais fusionner : c'est l'utilisateur qui fusionne.
- `stories/` est versionné. Premier commit : `#CHORE stories: ajout de la story KWS-<story>`, avec le ticket parent (et l'`EPIC.md` mis à jour), les sous-tâches et leurs plans.
- Node : préfixer chaque commande par `export PATH="/c/Program Files/nodejs:$PATH"` (voir `CLAUDE.md`).

### Une sous-tâche = un sous-agent

Suivre la liste du parent, **une sous-tâche à la fois**, sans parallélisme : les commits partagent la même branche et le même index git. Chaque sous-tâche est confiée à un sous-agent `general-purpose`, ce qui garde la conversation principale légère. Brief type :

> Tu implémentes la sous-tâche `<dossier-story>/KWS-<n>--<sub-task-slug>.md` sur la branche `feat/<nom>` du dépôt (ticket parent : `<dossier-story>/STORY.md`). Lis `CLAUDE.md`, ta sous-tâche et les sous-tâches dont elle dépend, puis le code réellement livré par ces dernières : il fait foi sur les hypothèses écrites dans ton plan. Réalise les commits de ta section « Plan de commits » dans l'ordre. Pour chaque commit : écrire le code et ses tests ; lancer `npx ng test --watch=false` puis `npm run build` (avec `export PATH="/c/Program Files/nodejs:$PATH"`) et `npx prettier --check` sur ses fichiers ; cocher la case du commit dans ta sous-tâche ; `git add` des seuls fichiers concernés, y compris ta sous-tâche ; commiter avec le message exact du plan, suivi de la ligne `Co-Authored-By` demandée par la session. Si une hypothèse du plan est fausse, adapte le code et corrige la ligne du plan dans le même commit. Si un test ou le build échoue et que tu ne sais pas corriger dans le périmètre du commit,
> **arrête-toi sans commiter** et explique pourquoi. Jamais de `--no-verify`, d'`any`, de `!` non nul ni de `@ts-ignore`. Ne modifie aucun autre fichier de `stories/`. Réponds en 8 lignes maximum : commits faits (hash + message), écarts au plan, points à signaler.

### Après chaque sous-tâche (conversation principale)

1. Vérifier le résultat : `git log --oneline` et `git status` (arbre propre), et relire rapidement le diff de la sous-tâche.
2. Cocher la sous-tâche dans le ticket parent (commit `#CHORE stories: KWS-<n> terminée`). À la dernière sous-tâche, cocher aussi la story dans `EPIC.md`.
3. Si le code livré diffère des hypothèses des sous-tâches suivantes (noms, signatures), corriger leurs plans dans ce même commit.
4. **Pause** : résumer à l'utilisateur (commits, écarts, points ouverts) et attendre son feu vert pour la sous-tâche suivante.

Quand toutes les cases sont cochées : rappeler la recette manuelle (`npm start`, scénarios Gherkin du parent) et la liste des points ouverts restants. Ne pas pousser ni fusionner la branche sans demande explicite.
