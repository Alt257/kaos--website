# Bien utiliser les skills de Matt Pocock

Guide d'usage du plugin `mattpocock-skills` (v1.3.2) dans le dépôt `kaos-website`. Source de vérité : les `SKILL.md` du plugin. En cas de doute sur le parcours à suivre, lancer `/ask-matt`, le routeur qui conseille le bon skill selon la situation.

> Dans Claude Code, les skills du plugin s'invoquent avec leur espace de noms, par exemple `/mattpocock-skills:grill-with-docs`. Ce guide les note en forme courte (`/grill-with-docs`).

## Principes

1. **S'aligner avant de coder.** La cause d'échec la plus fréquente est le malentendu, pas le code. On commence toujours par se faire interroger (`/grill-with-docs`).
2. **Un langage partagé.** `/grill-with-docs` et `/domain-modeling` tiennent à jour `GLOSSARY.md` (vocabulaire du domaine : spectacle, lieu, scène, catégorie…) et `docs/adr/` (décisions difficiles à défaire). Les skills suivants réutilisent ce vocabulaire dans les tickets, le code et les tests.
3. **Des boucles de rétroaction serrées.** Types stricts, tests en rouge-vert-refactor (`/tdd`) et, pour un bug, une commande unique qui passe au rouge sur *ce* bug (`/diagnosing-bugs`).
4. **Prendre soin du design.** On vise des modules profonds : beaucoup de comportement derrière une petite interface, placée à une couture (*seam*) propre (`/codebase-design`, `/improve-codebase-architecture`).
5. **Hygiène de contexte.** Le modèle raisonne bien dans sa *smart zone* (environ 150k tokens). Chaque workflow ci-dessous **démarre sur une session neuve ou un contexte vidé** (`/clear`), et ne change de contexte qu'aux **frontières de phase**.

## Deux familles de skills

| Famille | Qui les déclenche | Rôle | Skills |
| --- | --- | --- | --- |
| **Invoqués par l'utilisateur** | Vous seul, en tapant la commande | Orchestrer un parcours | `ask-matt`, `grill-with-docs`, `grill-me`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `triage`, `wayfinder`, `improve-codebase-architecture`, `retro`, `handoff`, `teach`, `to-questionnaire`, `wait-what`, `setup-matt-pocock-skills` |
| **Invoqués par le modèle** | Vous **ou** l'agent, quand la tâche s'y prête | Porter une discipline réutilisable | `tdd`, `diagnosing-bugs`, `prototype`, `research`, `code-review`, `pr`, `domain-modeling`, `codebase-design`, `grilling`, `wizard`, `writing-for-agents` |

Un skill orchestrateur peut appeler des skills de discipline (`/implement` appelle `/tdd` puis `/code-review`), mais jamais un autre orchestrateur.

## Configuration du dépôt

| Élément | Choix pour `kaos-website` | Fichier |
| --- | --- | --- |
| Suivi des tickets | Markdown local : `.scratch/<feature>/spec.md` et `.scratch/<feature>/issues/NN-<slug>.md` | `docs/agents/issue-tracker.md` |
| Labels de triage | Les cinq rôles par défaut, écrits sur une ligne `Status:` | `docs/agents/triage-labels.md` |
| Docs de domaine | Single-context : `GLOSSARY.md` et `docs/adr/` à la racine, créés au fil de l'eau | `docs/agents/domain.md` |

Le dossier `stories/` (numérotation KWS) est l'historique : on le consulte, mais on ne l'alimente plus.

Rappel `CLAUDE.md` : avant `ng test` / `ng build`, préfixer le Node système (`export PATH="/c/Program Files/nodejs:$PATH"`), sinon `/tdd` et `/implement` échouent dès le premier test.

## Carte d'ensemble

```mermaid
flowchart LR
    setup["/setup-matt-pocock-skills<br/>une fois par dépôt"] --> main

    subgraph onramps["Rampes d'accès"]
        triage["/triage<br/>tickets reçus"]
        bug["/diagnosing-bugs<br/>quelque chose est cassé"]
        way["/wayfinder<br/>chantier énorme et flou"]
        archi["/improve-codebase-architecture<br/>entretien du code"]
    end

    subgraph main["Flux principal : idée → livraison"]
        grill["/grill-with-docs"] --> spec["/to-spec"] --> tickets["/to-tickets"] --> impl["/implement<br/>ou /implement-spec"] --> retro["/retro"]
    end

    triage -->|"ticket ready-for-agent"| impl
    way -->|"carte dégagée"| spec
    archi -->|"candidat choisi"| grill
    bug -->|"correctif + test"| retro

    research["/research<br/>agent en arrière-plan"] -.->|"notes sourcées"| grill
    proto["/prototype"] -.->|"réponse à une question de design"| grill
```

## Workflow 0 — Configurer le dépôt (une seule fois)

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> A["/setup-matt-pocock-skills"]
    A --> B["Choisir le suivi des tickets<br/>(ici : .scratch/ local)"]
    B --> C["Labels de triage<br/>(ici : défauts)"]
    C --> D["Disposition des docs de domaine<br/>(ici : single-context)"]
    D --> E["Écrit docs/agents/*.md<br/>+ section « Agent skills » de CLAUDE.md"]
    E --> F(["Fin : /clear"])
```

À relancer seulement pour changer de système de tickets. Sinon, modifier directement `docs/agents/*.md`.

## Workflow 1 — Planifier une fonctionnalité (idée → tickets)

Le cœur du système. **Tout ce workflow tient dans un seul contexte, sans `/compact` ni `/clear` avant la fin de `/to-tickets`.** Ainsi, l'interrogatoire, la spec et les tickets s'appuient sur le même raisonnement, de première main.

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> G["/grill-with-docs<br/>interrogatoire + GLOSSARY.md + ADR"]
    G --> Q{"Toutes les questions<br/>se règlent à l'oral ?"}
    Q -->|"Non : il faut voir tourner<br/>(état, logique, UI)"| P[["Détour prototype<br/>→ Workflow 3"]]
    P -->|"/handoff de retour,<br/>référencé ici"| G
    Q -->|Oui| M{"Le chantier tient<br/>dans cette session ?"}
    M -->|Oui| W2[["→ Workflow 2<br/>implémenter ici même"]]
    M -->|"Non : plusieurs sessions"| SP["/to-spec<br/>synthèse, sans nouvel interrogatoire<br/>valide les seams de test avec vous"]
    SP --> TK["/to-tickets<br/>tranches verticales (tracer bullets)<br/>+ dépendances bloquantes"]
    TK --> V{"Découpage validé ?<br/>granularité, dépendances"}
    V -->|Non| TK
    V -->|Oui| OUT[".scratch/#lt;feature#gt;/spec.md<br/>.scratch/#lt;feature#gt;/issues/01-…md"]
    OUT --> R["(optionnel) /retro<br/>tant que la session est fraîche"]
    R --> F(["Fin : /clear<br/>→ Workflow 4 ou 5"])
```

Conseils :
- Répondez aux questions de l'interrogatoire **une à une**, et tranchez. Les faits sont le travail de l'agent, les décisions sont les vôtres.
- Si la session approche de la smart zone avant `/to-tickets`, faites un `/compact` à la frontière de phase la plus proche (par exemple après le grilling), avec une consigne : `/compact on passe à la rédaction de la spec`.
- `/to-spec` publie déjà en `ready-for-agent`. **Ne triez pas** les tickets issus de `/to-tickets`.

## Workflow 2 — Petite évolution, en une seule session

Pour un changement qui tient dans une fenêtre de contexte : pas de spec ni de tickets.

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> G["/grill-with-docs"]
    G --> I["/implement<br/>(même contexte, on garde le raisonnement)"]
    I --> T["/tdd<br/>une tranche rouge → vert → refactor à la fois"]
    T --> T
    T --> C["Typecheck + test ciblé réguliers<br/>suite complète à la fin"]
    C --> K["Commit sur la branche courante"]
    K --> CR["/code-review<br/>Standards + Spec, en sous-agents parallèles"]
    CR --> FX["Correctifs committés par-dessus"]
    FX --> R["/retro"]
    R --> F(["Fin : /clear"])
```

Pour construire un comportement précis test-first, sans interrogatoire préalable, `/tdd` s'utilise aussi seul.

## Workflow 3 — Détour prototype

Quand une question de design ne se tranche pas sur le papier : *« ce modèle d'état tient-il ? »* (logique) ou *« à quoi doit ressembler cet écran ? »* (UI, par exemple la mise en page de l'affichage public).

```mermaid
flowchart TD
    A["Session de planification<br/>(Workflow 1)"] -->|"/handoff #lt;question à trancher#gt;"| H1["Fichier de handoff<br/>dans %TEMP%"]
    H1 --> S(["🆕 Session neuve<br/>amorcée avec le handoff"])
    S --> P["/prototype"]
    P --> Q{"Type de question ?"}
    Q -->|"Logique / état"| L["Un seul fichier HTML<br/>qu'on ouvre d'un double-clic"]
    Q -->|UI| U["Plusieurs variantes radicalement différentes<br/>commutables depuis une route jetable"]
    L --> V["Vous jouez avec, vous tranchez"]
    U --> V
    V --> B["Prototype committé sur une branche<br/>prototype/#lt;nom#gt;, hors main"]
    B --> H2["/handoff de retour :<br/>verdict + pointeur vers la branche"]
    H2 --> F(["Fin : retour à la session<br/>de planification"])
```

Le prototype est jetable : pas de tests, pas de persistance, pas de finition. Seule la décision validée rejoint `main`.

## Workflow 4 — Implémenter un ticket (une session par ticket)

Chaque exécution n'a besoin que de son ticket et de la spec. Le contexte du ticket précédent est jetable : **`/clear` entre chaque ticket.**

```mermaid
flowchart TD
    S(["🆕 Session neuve<br/>ou /clear"]) --> PICK["Choisir un ticket dont tous les<br/>« Blocked by » sont résolus<br/>(le plus petit numéro d'abord)"]
    PICK --> I["/implement .scratch/#lt;feature#gt;/issues/NN-….md"]
    I --> RD["Lit le ticket + la spec,<br/>annonce le titre"]
    RD --> T["/tdd aux seams convenus"]
    T --> C["Commit"]
    C --> CR["/code-review"]
    CR --> FX["Correctifs + mise à jour<br/>du Status: du ticket"]
    FX --> N{"Reste-t-il des tickets ?"}
    N -->|Oui| CL(["/clear → ticket suivant"])
    CL --> S
    N -->|Non| R["/retro"]
    R --> PR["PR : /pr structure la description"]
    PR --> F(["Fin"])
```

## Workflow 5 — Implémenter toute une spec d'un coup

Alternative au Workflow 4 quand on préfère orchestrer plutôt que piloter chaque ticket.

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> I["/implement-spec .scratch/#lt;feature#gt;/spec.md"]
    I --> G["Lit spec + tickets comme un graphe de tâches"]
    G --> X["(optionnel) sous-agent d'exploration<br/>notes hors du dépôt"]
    X --> B["Crée la branche d'intégration"]
    B --> FR["Frontière : tickets prêts"]
    FR --> SUB["1 sous-agent implémenteur par ticket<br/>worktree dédié, contexte neuf, /tdd"]
    SUB --> MG["Sous-agent de merge<br/>→ branche d'intégration"]
    MG --> Q{"Nouveaux tickets<br/>débloqués ?"}
    Q -->|Oui| FR
    Q -->|"Non, tout est fait"| CR["/code-review sur la branche d'intégration"]
    CR --> FX["Un sous-agent neuf corrige tout"]
    FX --> CLN["Tickets résolus, worktrees nettoyés"]
    CLN --> F(["Fin : /retro puis /clear"])
```

Ce mode lance beaucoup d'agents en parallèle : plus rapide, mais plus coûteux en tokens et moins pilotable.

## Workflow 6 — Corriger un bug coriace

Pour le bug qui résiste au premier coup d'œil, le test intermittent, la régression apparue entre deux états connus. Exemple ici : un décalage horaire sur les spectacles, ou une déconnexion Socket.io intermittente.

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> D["/diagnosing-bugs"]
    D --> L["Phase 1 : construire une boucle de rétroaction<br/>UNE commande, déjà lancée, qui passe au rouge sur CE bug<br/>(ex. ng test --include …spec.ts)"]
    L --> OK{"Boucle serrée<br/>et rouge ?"}
    OK -->|"Impossible"| ASK["Stop : demander un accès,<br/>un artefact ou de l'instrumentation"]
    OK -->|Oui| MIN["Minimiser"]
    MIN --> HYP["Hypothèses → instrumentation"]
    HYP --> FIX["Correctif"]
    FIX --> REG["Test de régression"]
    REG --> R["/retro dans la même session :<br/>qu'est-ce qui aurait évité ce bug ?"]
    R --> Q{"Pas de bon seam pour<br/>verrouiller le bug ?"}
    Q -->|Oui| A[["→ Workflow 9<br/>(session neuve)"]]
    Q -->|Non| F(["Fin : /clear"])
```

Pas d'hypothèse tant que la boucle n'existe pas : c'est la règle d'or du skill.

## Workflow 7 — Trier les demandes entrantes

Seulement pour les tickets **que vous n'avez pas créés** : retours de bug, demandes de la troupe, idées brutes.

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> T["/triage « montre-moi ce qui attend »"]
    T --> BK["3 paquets : sans statut,<br/>needs-triage, needs-info"]
    BK --> ONE["Prendre un ticket"]
    ONE --> CAT["Catégorie : bug / enhancement"]
    CAT --> ST{"État"}
    ST -->|"Flou"| GR["Interrogatoire (grilling)"] --> ST
    ST -->|"Il manque des infos"| NI["needs-info"]
    ST -->|"Spécifié, faisable sans vous"| RA["ready-for-agent<br/>+ brief d'agent"]
    ST -->|"Demande un humain"| RH["ready-for-human"]
    ST -->|"Non retenu"| WF["wontfix<br/>(+ .out-of-scope/)"]
    RA --> F(["Fin : /clear<br/>→ Workflow 4 pour l'implémenter"])
    NI --> F
    RH --> F
    WF --> F
```

## Workflow 8 — Chantier énorme et flou (wayfinder)

Pour une idée trop grosse pour une session, quand le chemin vers la destination n'est pas encore visible. Exemple : l'interaction des spectateurs depuis leur mobile sur l'affichage public. **Jamais** pour une fonctionnalité bien cadrée : `/grill-with-docs` suffit alors.

```mermaid
flowchart TD
    S0(["🆕 Session neuve"]) --> W0["/wayfinder<br/>nommer la destination"]
    W0 --> MAP[".scratch/#lt;chantier#gt;/map.md<br/>+ tickets de décision dans issues/"]
    MAP --> E0(["/clear"])

    E0 --> S(["🆕 Session neuve<br/>(une par ticket de décision)"])
    S --> FR["/wayfinder : lire la carte,<br/>prendre le premier ticket de la frontière"]
    FR --> CL["Status: claimed"]
    CL --> RES["Trancher la décision<br/>(recherche, prototype, grilling…)"]
    RES --> AN["## Answer + Status: resolved<br/>+ une ligne dans « Decisions so far »"]
    AN --> Q{"Le chemin est dégagé ?"}
    Q -->|Non| E1(["/clear"]) --> S
    Q -->|Oui| E2(["/clear"])
    E2 --> S2(["🆕 Session neuve"])
    S2 --> SP["/to-spec à partir de la carte"]
    SP --> TK["/to-tickets"]
    TK --> F(["Fin : /clear → Workflow 4 ou 5"])
```

Wayfinder **planifie, il ne construit pas**. Boucler la carte directement sur `/implement` jette le détail des décisions liées. On ne le fait que si le chantier s'est révélé petit.

## Workflow 9 — Entretenir l'architecture

À lancer quand vous avez un moment, tous les quelques jours. C'est un état des lieux, pas un sauvetage.

```mermaid
flowchart TD
    S(["🆕 Session neuve"]) --> A["/improve-codebase-architecture<br/>(optionnel : une direction, ex. core/realtime)"]
    A --> H["Repère les zones chaudes via git log<br/>+ un sous-agent explore le code"]
    H --> REP["Rapport HTML dans %TEMP%<br/>candidats d'approfondissement<br/>Strong / Worth exploring / Speculative"]
    REP --> PICK{"Un candidat<br/>vous intéresse ?"}
    PICK -->|Non| F0(["Fin : /clear"])
    PICK -->|Oui| GR["Interrogatoire sur ce candidat<br/>vocabulaire /codebase-design"]
    GR --> M{"Plusieurs sessions ?"}
    M -->|Oui| SP["/to-spec → /to-tickets<br/>(même contexte)"]
    M -->|Non| IM["/implement ici même"]
    SP --> F(["Fin : /clear → Workflow 4"])
    IM --> F2(["Fin : /retro puis /clear"])
```

## Workflow 10 — Recherche en arrière-plan

Déléguer la lecture de documentation (API Socket.io, règles RFC 5545, nouveautés Angular…) sans bloquer son travail.

```mermaid
flowchart TD
    S(["🆕 Session neuve<br/>ou session en cours"]) --> R["/research #lt;question#gt;"]
    R --> BG["Agent en arrière-plan :<br/>sources primaires uniquement"]
    BG --> MD["Fichier Markdown sourcé<br/>dans le dépôt"]
    MD --> E(["/clear"])
    E --> S2(["🆕 Session neuve"])
    S2 --> G["/grill-with-docs<br/>en s'appuyant sur le fichier"]
    G --> F(["→ suite du Workflow 1"])
```

La recherche nourrit la réflexion, elle ne la remplace pas.

## Changer de contexte : l'arbre de décision

À **chaque frontière de phase** (et seulement là), parcourir l'arbre de haut en bas : le premier « oui » l'emporte. En plein milieu d'une phase, on continue, ou on délègue le reste à des sous-agents.

```mermaid
flowchart TD
    B(["Frontière de phase<br/>« ok, ça c'est fini »"]) --> Q1{"1. La phase suivante a besoin de celle-ci<br/>comme source primaire, ou il reste<br/>assez de smart zone (~150k) ?"}
    Q1 -->|Oui| C["Continuer<br/>(gratuit, aucune perte)"]
    Q1 -->|Non| Q2{"2. Tout ce contexte est-il<br/>inutile pour la suite ?"}
    Q2 -->|Oui| CL["/clear<br/>(la session reste reprenable)"]
    Q2 -->|Non| Q3{"3. Faut-il transporter le travail ?<br/>autre outil, autre dossier,<br/>collègue, tâche annexe"}
    Q3 -->|Oui| HO["/handoff<br/>(fichier portable dans %TEMP%)"]
    Q3 -->|Non| Q4{"4. La tâche peut-elle tourner<br/>sans vous (AFK) ?"}
    Q4 -->|Oui| SA["Sous-agent<br/>(ex. revue automatique)"]
    Q4 -->|Non| CP["/compact #lt;consigne pour la suite#gt;<br/>(le défaut, pas le premier réflexe)"]
```

Tout choix autre que « Continuer » remplace une source primaire par un résumé, donc avec des pertes. Vider un contexte encore utile fait perdre le **pourquoi** de ce qu'on a construit, et relire le diff ne le rend pas.

## Skills d'appoint

| Situation | Skill |
| --- | --- |
| Je ne sais pas quel skill utiliser | `/ask-matt` |
| Un message de l'agent ne passe pas (jargon, contexte manquant) | `/wait-what`, à tout moment, même à l'intérieur d'un autre skill |
| Se faire interroger sur un sujet sans dépôt (plan, texte) | `/grill-me` (sans trace écrite) |
| La réponse est dans la tête de quelqu'un d'autre (un membre de la troupe, le dev backend) | `/to-questionnaire` |
| Une étape que seul un humain peut faire (secrets, tableau de bord tiers, déploiement) | `/wizard` génère un script bash interactif |
| Rédiger la description d'une PR | `/pr` (l'agent le fait seul quand il écrit une PR) |
| Mot flou ou surchargé, décision à consigner en ADR | `/domain-modeling` |
| Dessiner l'interface d'un module | `/codebase-design` |
| Écrire ou modifier un skill, `CLAUDE.md` | `/writing-for-agents` |
| Apprendre un concept sur plusieurs sessions | `/teach` |

## Anti-patterns

- **Coder sans interrogatoire préalable.** Même pour un petit changement, `/grill-with-docs` coûte moins cher qu'un malentendu.
- **Faire `/compact` ou `/clear` entre `/grill-with-docs`, `/to-spec` et `/to-tickets`.** Ces trois-là partagent un même contexte.
- **Enchaîner plusieurs tickets dans la même session.** Faire `/clear` entre chaque `/implement`.
- **Trier les tickets produits par `/to-tickets`.** Ils sont déjà prêts pour un agent.
- **Lancer `/wayfinder` pour une fonctionnalité bien cadrée.** C'est le parcours le plus lourd. Il est réservé au flou qui dépasse une session.
- **Commencer par `/compact`.** C'est le dernier recours de l'arbre de décision, pas le premier.
- **Faire `/compact` en milieu de phase.** L'agent perd le fil.
- **Garder un prototype dans `main`.** Il va sur une branche `prototype/<nom>`, et seule la décision rejoint le code.
- **Sauter `/retro` après une session qui a dérapé.** C'est elle qui transforme les erreurs mécaniques en vérifications automatiques, et les questions de jugement en règles de code.
