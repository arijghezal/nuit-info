# Le Musée des Causalités

**La Nuit de l'Info 2026 — 20ᵉ édition · Sujet « Musée des réussites de l'Humanité »**

Un musée web où huit inventions, de 2006 à 2046, sont reliées par un seul fil : **la causalité**.
Une salle ne s'ouvre pas parce que son année est arrivée, mais parce que **toutes ses causes ont été jouées**.

> « 2006 → 2046 : vingt ans de réussites, et vingt ans de conséquences. »

---

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production dans dist/
npm run preview  # servir le build
```

Aucune base de données ni backend : la progression est enregistrée dans le `localStorage`.

---

## Le parcours

Le temps monte sur la frise ; les flèches dorées sont les liens de causalité.

```
                     2046 · La Cité
                    ↗      ↑      ↖
        2031 Océan   2035 Société   2040 Régénération
                 ↖     ↑       ↗        ↑
                   2022 · IA générative  |
                      ↗          ↖       |
             2006 Cloud      2016 AlphaGo |
                                          |
                            2012 CRISPR ——┘
```

Trois salles sont ouvertes dès le départ (2006, 2012, 2016). Terminer **le cloud et AlphaGo**
fait naître l'IA générative de 2022, qui ouvre à son tour le futur.

| # | Année | Salle | Mini-jeu | Genre |
|---|-------|-------|----------|-------|
| 1 | 2006 | Le cloud computing | **Réparer le cluster** | Débogage technique |
| 2 | 2012 | CRISPR-Cas9 | **Édition minimale** | Puzzle de séquences |
| 3 | 2016 | AlphaGo | **Partie de go 9×9** | Stratégie |
| 4 | 2022 | L'IA générative | **Optimiseur d'architecture** | Optimisation |
| 5 | 2031 | Datacenters sous-marins | **Grand Bleu** | Placement |
| 6 | 2035 | Le Pacte du temps libre | **Le Conseil 2035** | Simulation sociale |
| 7 | 2040 | La régénération humaine | **Le code de la régénération** | Programmation biologique |
| 8 | 2046 | La Cité 2046 | **Bâtir la Cité** | Construction |
| — | 2006→2046 | *La dernière pensée humaine* (annexe) | **Aventure pixel 2D, 5 chapitres** | Exploration narrative |
| — | — | *Contrôle des sources* (`#/controle`) | **Vérifier le chiffre « 8 »** | Qualité de la donnée |

Les salles 1 à 4 présentent des **faits réels** ; les salles 5 à 8 sont des **projections**
assumées comme telles, signalées par un badge et un avertissement dans chaque jeu.

### Le nœud isolé

À côté du graphe, une neuvième salle : **La dernière pensée humaine** (`#/annexe`).

```
   2046 ┌─ La Cité ─┐                            ╎
        │           │                            ╎
   ...  │  le graphe causal des 8 salles         ╎  ← nœud isolé
        │           │                            ╎     (2006 → 2046)
   2006 └───────────┘                            ╎
```

Aucune cause ne l'ouvre, aucune conséquence n'en sort, et la terminer **ne change pas**
le compteur des huit salles : elle a son propre stockage (`musee-causalites:pensee:v1`).
Elle traverse pourtant les mêmes quarante ans, racontés du point de vue d'une seule personne.
Sur la frise, elle apparaît comme un rail pointillé vertical, à droite, que nulle flèche ne touche.

---

## L'interface voyage dans le temps

Chaque salle adopte le style d'interface de son époque, sans jamais quitter la charte
de La Nuit de l'Info (navy `#152651`, blanc cassé, or `#eac431`) :

| Année | Style |
|-------|-------|
| 2006 | Web 2.0 : dégradés brillants, biseaux, Tahoma, bandeaux bleus vernis |
| 2012 | Design plat « Metro » : angles vifs, Segoe UI Light, majuscules espacées |
| 2016 | Material : ombres portées, boutons en capitales, soulignement actif |
| 2022 | Doux et arrondi : verre dépoli, grands rayons |
| 2031 | Abyssal : fond marin sombre, cyan luminescent |
| 2035 | Civique : papier chaud, formes rondes |
| 2040 | Bio-organique : rose, formes cellulaires |
| 2046 | Hologramme : aube dorée, surfaces translucides |
| annexe | Pixel : 320 × 180, mise à l'échelle entière, deux mondes (chaud 2006, néon 2046) |

Les cartes de la frise annoncent déjà le style de leur salle.

---

## Les mini-jeux sont de vrais jeux

Aucun quiz : chaque salle contient une mécanique réellement jouable, vérifiée par des tests.

- **Réparer le cluster** — 4 incidents (fuite de données, surcharge, nœud en panne, base exposée).
  Le joueur édite de vrais fichiers YAML, déploie, puis lance une suite de tests.
  Le simulateur ([`sim.js`](src/games/cloud/sim.js)) applique les règles du cloud : parsing YAML
  strict avec erreurs ligne par ligne, pare-feu CIDR, health checks, autoscaling sur cible CPU,
  moindre privilège, et calcule disponibilité, latence p95, coût mensuel et score de sécurité.
  Casser le site en colmatant la faille fait échouer les tests.

- **Partie de go 9×9** — un vrai moteur de go ([`engine.js`](src/games/go/engine.js)) :
  captures, interdiction du suicide, **règle du ko**, décompte par zone (règles chinoises) avec
  komi de 7,5. L'adversaire est une recherche arborescente Monte-Carlo (MCTS + RAVE) exécutée
  dans un *web worker*, en trois niveaux (350 à 14 000 simulations). L'option « Voir ce que pense
  l'IA » affiche son estimation de victoire et la carte des territoires — un clin d'œil aux
  réseaux de politique et de valeur d'AlphaGo. Tutoriel en 5 écrans inclus.

- **Édition minimale** — code génétique standard et traduction codon par codon
  ([`bio.js`](src/games/crispr/bio.js)), contrainte PAM `NGG` de Cas9. Cinq puzzles
  (mutation silencieuse, drépanocytose, codon stop prématuré, contrainte PAM, édition multiple)
  dont le « par » correspond à l'optimum réel, vérifié par recherche exhaustive.

- **Optimiseur d'architecture** — comptage **exact** des paramètres d'un Transformer
  ([`model.js`](src/games/llm/model.js)), validé sur GPT-2 (124 M). Trois missions sous
  contraintes (modèle de poche, temps réel, budget serré) à satisfaire en réglant couches,
  dimension, têtes, FFN, vocabulaire, contexte, précision et partage des embeddings.

- **Grand Bleu** — placement de capsules de calcul sur une carte des fonds marins :
  profondeur, courant, proximité des éoliennes et des câbles, protection des récifs,
  et chaleur mutuelle entre capsules voisines.

- **Le Conseil 2035** — neuf politiques publiques à composer sous budget, puis trois crises
  qui testent la robustesse du pacte sur cinq indicateurs (sécurité, cohésion, sens,
  soutenabilité, liberté).

- **Le code de la régénération** — reconstituer le programme en cinq phases que l'axolotl
  exécute après une amputation, avec de vrais acteurs biologiques (MMP9, TGF-β1, AEC/FGF8,
  nAG, Prod1, Shh, Myc, p53, Kazald1). Les erreurs produisent des issues distinctes :
  cicatrice, blocage, membre malformé, prolifération incontrôlée.

- **Bâtir la Cité** — 16 parcelles, huit types de quartiers, six ressources à équilibrer,
  et des services à distance de marche de chaque habitation.

- **La dernière pensée humaine** *(salle annexe)* — une aventure pixel 2D complète, en cinq
  chapitres et vingt-cinq lieux, de 2006 à 2046. Moteur maison : canvas 320 × 180, tuiles de
  16 px, mise à l'échelle entière, parallaxe, personnages et décors dessinés au pixel par code
  ([`art.js`](src/games/pensee/art.js), [`engine.js`](src/games/pensee/engine.js)).
  Mécanique signature à deux modes — **mode humain** (détails d'environnement, carnet) et
  **mode IA** (suggestions d'AURA avec indice de confiance, repères de navigation) — certains
  indices n'existant que dans l'un des deux. Un système de **pensée critique** à cinq attributs
  ([`ct.js`](src/games/pensee/ct.js)) qui mesure des habitudes, pas une intelligence : utiliser
  l'IA ne fait rien baisser, accepter sans vérifier de façon répétée, oui. Six défis jouables
  (chaîne de preuves, remontée de source dans un fil social, contrôle d'un rapport affirmation
  par affirmation, choix éthique d'accès, serrure à combinaison, et cinq épreuves finales),
  un carnet à six sections, un écran « ce que nous avons appris » par chapitre, et **trois fins**
  calculées sur l'ensemble de la partie — pas sur la dernière réplique.

**Bloqué ?** Chaque salle propose « Marquer comme terminé » pour passer au jeu suivant
sans casser le fil narratif.

---

## Le contrôle des sources — défi BGH

> « Votre application affiche un chiffre. Comment l'utilisateur peut-il savoir s'il peut s'y fier ? »

Le musée répète partout le même chiffre : **8 inventions recensées entre 2006 et 2046**, sur la
page d'accueil, dans la barre de progression, sur la frise. Ce chiffre n'est écrit en dur nulle
part : il est calculé à partir d'un registre de sources ([`registre.js`](src/data/registre.js)),
par quatre règles. La page **`#/controle`** est l'endroit où on le démonte.

Les trois endroits où le chiffre s'affiche y mènent : la pastille `n/8` de la barre supérieure,
la mention sous le « 8 » de l'accueil, la légende de la frise. Chaque salle renvoie en plus à sa
propre ligne de registre (`#/controle/<id>`).

### 1. D'où vient le résultat

Le registre contient, pour chacune des huit salles : l'année, la source, la pièce justificative,
qui l'a saisie et quand, et un **niveau de confiance** — source primaire, source secondaire, ou
*hypothèse d'équipe* pour les quatre projections, parce qu'une projection n'est pas une source.

```
TOTAL = nombre d'entrées qui passent R1, R2 et R3.  R4 ne retire rien : elle signale.

R1  une entrée sans date ne compte pas          → écarte
R2  l'année tient dans la fenêtre 2006 – 2046   → écarte
R3  une invention, une seule entrée             → écarte (la saisie la plus ancienne fait foi)
R4  une cause est antérieure à sa conséquence   → signale
```

La clé de doublon de R3 — le nom en minuscules, sans accents, sans articles élidés ni ponctuation —
est affichée sur chaque ligne, pour qu'on voie de ses yeux *pourquoi* deux lignes se télescopent.

### 2. Rejouer une incohérence

Quatre pannes de données, injectées dans le registre d'un clic. Le chiffre en haut de page change
aussitôt, et la page montre côte à côte **ce que le musée afficherait** et **ce qu'il afficherait
après correction**, frise comprise.

| # | Panne | Règle | Effet mesuré |
|---|-------|-------|--------------|
| 01 | ChatGPT saisi deux fois par deux tables | R3 | Le musée afficherait **9** salles pour **8** inventions distinctes |
| 02 | L'année de CRISPR laissée vide | R1 | Le total tombe à **7**, et 2040 reste fermée faute de cause datable |
| 03 | AlphaGo saisi `1996` au lieu de `2016` | R2 | Le total tombe à **7**, et 2022 perd une de ses causes |
| 04 | La régénération saisie `2010` au lieu de `2040` | R4 | **Le total ne bouge pas** — c'est le classement qui est faux |

Le quatrième cas est là exprès : une anomalie peut laisser le compte parfaitement juste et le
classement parfaitement faux. Les cas 02 et 03 montrent la cascade — une date perdue ne retire pas
seulement une salle, elle rend un lien causal invérifiable et en ferme une autre à tort.

### 3. Décider, et laisser une trace

Pour chaque anomalie : **accepter la correction** ou **laisser à vérifier**. Le motif est
obligatoire — une décision sans raison n'est pas traçable — et des motifs tout faits sont proposés
dans les deux sens, y compris les bons motifs de douter.

Accepter répare le chiffre en haut de page. Laisser à vérifier garde l'anomalie visible, jusque
dans la barre supérieure de toutes les pages (« Contrôle en cours »).

Tout part au **journal des décisions** : horodatage, identifiant, règle, effet chiffré, décision et
motif. Rien n'y est jamais réécrit — revenir sur un choix ajoute une ligne au-dessus de l'ancienne,
qui reste lisible ; seule la plus récente par sujet porte la mention **en vigueur**. Le journal
s'exporte en JSON et survit au rechargement (`musee-causalites:controle:v1`).

### 4. Vérifier vous-même

Nous affirmons avoir contrôlé toutes les dates. Un formulaire — nom, date, source — passe
l'entrée proposée dans **exactement les quatre mêmes règles**, affiche le verdict règle par règle
et dit ce que le total deviendrait. R3 y distingue le doublon certain du *doublon probable*, qu'elle
ne tranche pas : c'est à l'utilisateur de le faire. Là aussi, « je suis d'accord » ou « le contrôle
se trompe », avec motif, et direction le journal : contester n'efface rien, l'objection est
consignée à côté du calcul qu'elle vise.

---

## Le compagnon EVOLVE

Une mascotte attend en bas à droite, sur toutes les salles. Au clic, une fenêtre
flottante s'ouvre : le musée reste visible et utilisable derrière elle, on ne
change pas de page.

La conversation est celle d'[EVOLVE](https://github.com/omarlassoued911/AI_chatbot),
servie telle quelle dans une iframe — cinq générations de moteur, quatre langues,
recherche sémantique locale. Le musée n'en réécrit rien : il fournit le cadre et
raconte où en est le visiteur.

**Plus la frise avance, plus l'intelligence qui vous répond est outillée.** Le
musée envoie la liste des salles terminées — `H01`…`F04`, les identifiants de la
base de connaissances partagée — et EVOLVE en déduit sa génération : règles en
2006, intention et contexte en 2016, connaissances locales en 2022,
planification en 2031, faits et scénarios en 2040. La mascotte prend le visage
de la génération active.

Le musée ne débloque jamais une génération lui-même. Il n'envoie que
`completedGameIds`, et son code ne contient aucune table salle → génération : il
n'a pas de quoi mentir. La génération ne lui revient que par un message
d'EVOLVE validé — bonne fenêtre, bonne origine, bonne version.

> **Mise en service.** EVOLVE n'accepte la progression que s'il a été construit
> avec `VITE_MUSEUM_ORIGIN` = l'origine exacte du musée, et sa table de jeux
> contient encore des identifiants provisoires. Les deux se règlent dans le dépôt
> d'EVOLVE. Sans cela la conversation fonctionne, mais le compagnon reste en
> génération 1. Tout est détaillé dans **[docs/compagnon-evolve.md](docs/compagnon-evolve.md)**.

---

## Accessibilité

- Navigation complète au clavier, liens d'évitement, `aria-label` sur les grilles de jeu.
- Zones cliquables larges, contrastes vérifiés, focus visible doré.
- `prefers-reduced-motion` respecté : toutes les animations sont neutralisées.
- Version mobile dédiée pour la frise (liste chronologique) et pour chaque jeu.
- Langue française, formats de nombres français.

---

## Structure

```
src/
├── data/nodes.js          Les 8 salles : fiches, causes, époque d'interface
├── data/registre.js       Le registre des sources, les 4 règles, les 4 incohérences rejouables
├── state/progress.jsx     Progression, déblocage causal, localStorage
├── state/controle.js      Le journal des décisions (motif, horodatage, historique)
├── state/evolve.js        L'état du compagnon et le fil postMessage avec EVOLVE
├── evolve/                config.js (origine) · gameIds.js (salle ↔ H01…F04) · protocol.js
├── router.js              Routeur à base de hash
├── pages/                 Accueil · Frise · Salle · Fin · Contrôle
├── games/                 Un dossier par mini-jeu (logique séparée de l'affichage)
│   └── pensee/            Le nœud isolé : art.js · engine.js · world.js · story.js · ct.js · puzzles/
├── components/            Icônes SVG, barre, modale, toasts, Compagnon.jsx (mascotte + fenêtre)
└── styles/                base.css · eras.css (les 8 époques) · pages.css · games.css · controle.css · compagnon.css
```

La logique de chaque jeu est isolée dans des modules sans React (`sim.js`, `engine.js`,
`bio.js`, `model.js`, `program.js`), ce qui permet de la tester directement en Node. Le
protocole du compagnon suit la même règle : `evolve/protocol.js` et `evolve/gameIds.js`
n'importent pas React et se testent tels quels.

---

## Honnêteté du propos

Le sujet demandait d'inspirer, pas de tromper :

- les salles 2006-2022 s'appuient sur des faits et des dates vérifiables ;
- les salles 2031-2046 sont marquées **Projection** et chaque jeu rappelle ce qui relève de la
  fiction ;
- aucun jeu ne prétend faire tourner un vrai cluster, éditer un vrai génome ni entraîner un vrai
  modèle de langage ;
- dans la salle annexe, les chapitres 1 à 3 s'appuient sur des problèmes documentés (fracture
  numérique, désinformation, références inventées par les modèles de langage) et les chapitres 4
  et 5 sont marqués **scénario de fiction** : le jeu ne dit jamais que l'IA rend bête, mais que
  certains schémas de dépendance réduisent les occasions de s'exercer à raisonner ;
- les solutions présentées ne prétendent pas que les problèmes sont résolus.

Et parce qu'affirmer « nous avons vérifié » ne vaut rien sans preuve, le musée ouvre son registre :
voir **[le contrôle des sources](#le-contrôle-des-sources--défi-bgh)**.

---

*Du coucher au lever du soleil — 3 et 4 décembre 2026.*
