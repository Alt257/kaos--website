---
name: story
description: Transforme une demande (texte libre ou story existante dans stories/) en story rédigée, la découpe en sous-tâches si nécessaire, écrit un plan de commits dans chaque (sous-)tâche, puis l'implémente commit par commit. À utiliser pour « rédiger une story », « découper une story / un ticket en sous-tâches », « planifier les commits d'une demande », « implémenter / reprendre une story ».
---

# Skill `story` — de la demande au plan de commits

Processus en étapes, à suivre dans l'ordre. **Ce skill est appelé à évoluer.** Si la story a déjà ses plans de commits, reprendre directement à l'étape 4, à la première case non cochée.

Entrée (`args`) : une demande en texte libre **ou** le chemin d'une story existante (`stories/<Nom>/STORY.md`).

## Arborescence

```
stories/<Nom>/STORY.md                  # ticket parent (ou ticket unique sans découpage)
stories/<Nom>/<n>-<SousTache>.md        # une sous-tâche, n = son ordre dans la liste du parent
```

Noms en PascalCase, préfixés par l'ordre pour les sous-tâches (ex. `stories/ShowDetailsModal/4-ShowDetailsDialog.md`). Si l'ordre de la liste change, renommer les fichiers (`git mv`) et mettre à jour tous les liens. Identifiant de ticket : `KAOS-<nom-en-kebab>` pour le parent, `KAOS-<nom-en-kebab>-<n>` pour la sous-tâche n.

## Conventions de rédaction

- **Listes ordonnées avec cases à cocher** — numéro suivi de `:` (jamais `1.`) :
  - sous-tâches : `- [ ] 1: [Nom](1-Nom.md) — résumé · *dépend de 1 et 2*`
  - commits : `` - [ ] 1: `#FEAT core/shows: message` — fichiers · tests ``
- Paragraphes et puces sur **une seule ligne**, sans retour à la ligne forcé.
- Blocs Gherkin **sans indentation**.
- Rédaction en français. Chemins de code exacts, entre backticks.
- **Chaque information figure à un seul endroit.** Ailleurs, on y renvoie par un lien au lieu de la recopier (règles du projet → `CLAUDE.md`, scénarios → ticket parent).

## Étape 1 — Story

1. Si la story existe, la lire. Sinon, la créer dans `stories/<Nom>/STORY.md`.
2. Explorer le code concerné (agent `Explore` si plusieurs zones, sinon Glob/Grep/Read directs) pour citer des chemins, composants et modèles **qui existent**.
3. Gabarit : tableau d'en-tête (Type, Page, Priorité, Estimation) · User story (une ligne : *En tant que… je veux… afin de…*) · Contexte · Périmètre · Critères d'acceptation (Gherkin) · Hors périmètre · Points ouverts.
4. Lever les ambiguïtés bloquantes avec `AskUserQuestion`. Les autres vont dans « Points ouverts ».

## Étape 2 — Découpage en sous-tâches (seulement si nécessaire)

Découper si la story touche plusieurs couches ou composants, contient des parties parallélisables, ou demande plus de ~3 commits. Sinon, passer à l'étape 3 sur la story elle-même.

**Chaque sous-tâche** (`stories/<Nom>/<n>-<SousTache>.md`) doit pouvoir être confiée seule à un sous-agent :

- titre `# KAOS-<nom>-<n> — <titre>` ;
- tableau : Type (Sous-tâche), Parent (lien `STORY.md`), Dépend de (liens `<n>-<SousTache>.md`), Fichiers ;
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

> Tu rédiges le plan de commits de la sous-tâche `stories/<Nom>/<n>-<SousTache>.md` (ticket parent : `stories/<Nom>/STORY.md`). Lis d'abord `CLAUDE.md`, le ticket parent, ta sous-tâche et les sous-tâches dont elle dépend, puis le code existant des fichiers listés. Ne modifie **que** ta sous-tâche : ajoute une section `## Plan de commits` juste avant « Points ouverts » (ou en fin de fichier). Ne touche pas au code. <coller ici les sections « Conventions de rédaction » et « Règles d'un commit » de ce skill>. Si tu dois faire une hypothèse sur ce que livre une sous-tâche dont tu dépends, écris-la dans ton plan. Réponds en 5 lignes maximum : nombre de commits, fichiers touchés, hypothèses.

Fin de l'étape 3 : résumer à l'utilisateur ce qui a été créé (arborescence, nombre de commits par sous-tâche, points ouverts bloquants) et lui demander s'il faut lancer l'étape 4. Signaler les points ouverts qui changent le code ; les autres peuvent rester provisoires et seront corrigés par des `#FIX`.

## Étape 4 — Implémentation

### Préparation (une fois par story)

- Partir de `dev` à jour et créer la branche `feat/<nom-en-kebab>` (ex. `feat/show-details-modal`). Ne jamais fusionner : c'est l'utilisateur qui fusionne.
- `stories/` est versionné. Premier commit : `#CHORE stories: ajout de la story <Nom>`, avec le ticket parent, les sous-tâches et leurs plans.
- Node : préfixer chaque commande par `export PATH="/c/Program Files/nodejs:$PATH"` (voir `CLAUDE.md`).

### Une sous-tâche = un sous-agent

Suivre la liste du parent, **une sous-tâche à la fois**, sans parallélisme : les commits partagent la même branche et le même index git. Chaque sous-tâche est confiée à un sous-agent `general-purpose`, ce qui garde la conversation principale légère. Brief type :

> Tu implémentes la sous-tâche `stories/<Nom>/<n>-<SousTache>.md` sur la branche `feat/<nom>` du dépôt (ticket parent : `stories/<Nom>/STORY.md`). Lis `CLAUDE.md`, ta sous-tâche et les sous-tâches dont elle dépend, puis le code réellement livré par ces dernières : il fait foi sur les hypothèses écrites dans ton plan. Réalise les commits de ta section « Plan de commits » dans l'ordre. Pour chaque commit : écrire le code et ses tests ; lancer `npx ng test --watch=false` puis `npm run build` (avec `export PATH="/c/Program Files/nodejs:$PATH"`) et `npx prettier --check` sur ses fichiers ; cocher la case du commit dans ta sous-tâche ; `git add` des seuls fichiers concernés, y compris ta sous-tâche ; commiter avec le message exact du plan, suivi de la ligne `Co-Authored-By` demandée par la session. Si une hypothèse du plan est fausse, adapte le code et corrige la ligne du plan dans le même commit. Si un test ou le build échoue et que tu ne sais pas corriger dans le périmètre du commit, **arrête-toi sans commiter** et explique pourquoi. Jamais de `--no-verify`, d'`any`, de `!` non nul ni de `@ts-ignore`. Ne modifie aucun autre fichier de `stories/`. Réponds en 8 lignes maximum : commits faits (hash + message), écarts au plan, points à signaler.

### Après chaque sous-tâche (conversation principale)

1. Vérifier le résultat : `git log --oneline` et `git status` (arbre propre), et relire rapidement le diff de la sous-tâche.
2. Cocher la sous-tâche dans le ticket parent (commit `#CHORE stories: <SousTache> terminée`).
3. Si le code livré diffère des hypothèses des sous-tâches suivantes (noms, signatures), corriger leurs plans dans ce même commit.
4. **Pause** : résumer à l'utilisateur (commits, écarts, points ouverts) et attendre son feu vert pour la sous-tâche suivante.

Quand toutes les cases sont cochées : rappeler la recette manuelle (`npm start`, scénarios Gherkin du parent) et la liste des points ouverts restants. Ne pas pousser ni fusionner la branche sans demande explicite.
