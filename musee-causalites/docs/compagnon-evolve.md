# Le compagnon EVOLVE

EVOLVE n'est pas une page du musée : c'est une intelligence qui l'accompagne.
Une mascotte attend en bas à droite de toutes les salles ; au clic, une fenêtre
flottante s'ouvre et le musée reste visible et utilisable derrière elle.

La conversation est celle d'EVOLVE, servie telle quelle dans une iframe. Le
musée n'en réécrit aucune partie : ni l'historique, ni la saisie, ni l'envoi, ni
l'indicateur de frappe, ni les cinq générations, ni les quatre langues, ni la
recherche sémantique. Il fournit le cadre, et il raconte où en est le visiteur.

```
MUSÉE (parent)                                EVOLVE (enfant, iframe)
  <Compagnon/>            z-index 70
    ├─ mascotte, cinq visages
    └─ fenêtre ─────────> <iframe src=VITE_EVOLVE_ORIGIN>
  progress.jsx  done{cloud, crispr…}
         │  cloud → H01   (registre.js)
         ▼
  MUSEUM_PROGRESS_UPDATE { completedGameIds }  ──>  gameMap.ts en déduit la génération
                                                            │
  génération, mascotte, pastille  <────  EVOLVE_READY · EVOLVE_PROGRESS_RESULT · EVOLVE_STATE_UPDATE
```

## La règle qui tient tout

**Le musée ne débloque jamais une génération.** Il envoie la liste des salles
terminées, rien d'autre : le champ `payload` ne contient que
`completedGameIds`. `completedGames` et `currentGeneration` sont facultatifs
côté EVOLVE et sont délibérément omis — c'est `gameMap.ts`, chez EVOLVE, qui
déduit la génération, et elle ne revient au musée que par un message validé.

Un visiteur qui trafiquerait le `localStorage` du musée changerait donc la liste
des salles qu'il prétend avoir finies, jamais la génération. Et le code du musée
ne contient aucune table salle → génération : il n'a pas de quoi mentir.

Le message réellement observé sur le fil :

```json
{
  "type": "MUSEUM_PROGRESS_UPDATE",
  "version": 1,
  "eventId": "evt-visite-mx8lhvev-6nm9-5",
  "sessionId": "visite-mx8lhvev-6nm9",
  "sequence": 5,
  "sentAt": "2026-12-04T06:21:04.103Z",
  "payload": { "completedGameIds": ["H01", "H02", "H03"] }
}
```

Il part toujours vers l'origine exacte d'EVOLVE, jamais vers `"*"`. En retour,
un message n'est cru que s'il vient de la fenêtre de **notre** iframe, depuis
l'origine attendue, avec la bonne version et une charge utile bien formée.

## Le vocabulaire commun

Le musée nomme ses salles `cloud`, `crispr`… EVOLVE nomme les mêmes innovations
`H01`, `H02`… dans `innovations_rag_fr_improved_v1.1.json`. Ce sont les huit
entrées qui définissent un `jeu`, et ce sont exactement les huit salles du musée.
La correspondance n'est pas recopiée : elle est lue dans `src/data/registre.js`,
qui porte déjà `ref` et `nodeId` pour chaque entrée.

| EVOLVE | salle | année | génération débloquée |
| --- | --- | --- | --- |
| H01 | cloud | 2006 | 1 — 2006-2012, règles |
| H02 | crispr | 2012 | 1 |
| H03 | alphago | 2016 | 2 — 2013-2020, intention + contexte |
| H04 | llm | 2022 | 3 — 2021-2026, connaissances locales |
| F01 | ocean | 2031 | 4 — 2027-2035, planification |
| F02 | societe | 2035 | 4 |
| F03 | axolotl | 2040 | 5 — 2036-2046, faits + scénarios |
| F04 | cite | 2046 | 5 |

Chaque jeu débloque la génération dont l'ère contient son année : le moteur qui
répond est toujours celui de l'époque où le visiteur est arrivé. Huit salles,
cinq générations — le compte n'est pas le numéro de génération.

> `innovations_rag_fr_improved_v1.1.json` date F01 de 2032, le musée de 2031.
> Sans effet sur l'intégration, mais l'un des deux a tort.

## Ce qu'il reste à faire chez EVOLVE

Le musée est prêt. Trois choses dépendent du dépôt
[`omarlassoued911/AI_chatbot`](https://github.com/omarlassoued911/AI_chatbot) et
ne peuvent pas être faites depuis ici.

### 1. Déclarer l'origine du musée — sans quoi rien ne passe

EVOLVE fige l'origine du parent **au moment du build**. Le déploiement actuel
(`https://evolve.evolve-museum.workers.dev`) a été construit sans elle : son
bundle ne contient aucune origine, `trustedOrigins` y est vide, et tout message
du parent est refusé (`unconfigured`). La conversation fonctionne, la
progression non : le compagnon reste en génération 1.

**Le musée n'est pas déployé : la démonstration se fait en local.** L'origine à
inscrire est donc celle du serveur de développement, dont le port est désormais
figé (`vite.config.js`, `strictPort`) pour qu'il ne bouge plus :

```bash
VITE_MUSEUM_ORIGIN=http://localhost:5174,http://127.0.0.1:5174
npm run build
```

Les deux formes, parce que `localhost` et `127.0.0.1` sont **deux origines
distinctes** pour le navigateur : selon l'adresse tapée dans la barre, c'est
l'une ou l'autre qui arrive, et EVOLVE refuse celle qu'il ne connaît pas. C'est
exactement le piège qui a fait échouer la première tentative.

Exactement `scheme://hôte[:port]` : pas de chemin, pas de barre finale, pas de
joker. Puis redéployer — le EVOLVE déployé peut parfaitement faire confiance à un
parent en `localhost` ; une page `http://` qui embarque une iframe `https://` ne
pose aucun problème de contenu mixte.

Le jour où le musée sera déployé, il suffira d'ajouter son origine à la liste.

### 2. Remplacer les identifiants de jeu provisoires

`src/integration/gameMap.ts` contient encore `game-example-1`…`4`. Tant qu'ils y
sont, `H01`…`F04` sont des identifiants inconnus : ils sont acceptés mais ne
débloquent rien. Contenu à poser :

```ts
export const gameGenerationMap: Readonly<Record<string, GenerationId>> = {
  H01: 1, H02: 1, H03: 2, H04: 3, F01: 4, F02: 4, F03: 5, F04: 5,
};

export const museumGameOrder = ["H01", "H02", "H03", "H04", "F01", "F02", "F03", "F04"] as const;

/** Conservé pour que le simulateur et ses tests continuent de compiler. */
export const placeholderGameOrder = museumGameOrder;

export const MAX_COMPLETED_GAMES = museumGameOrder.length;
```

Le reste du fichier est inchangé. **Deux assertions encodent l'ancienne carte** et
vireront au rouge : `src/integration/museum.test.ts`, lignes 73 et 229,
`expect(generationForCompletedCount(2)).toBe(3)`. Avec la vraie carte, deux
salles terminées dans l'ordre chronologique donnent `H02`, donc la génération
`1` : la valeur attendue devient `toBe(1)`. Les autres tests ne bougent pas.

### 3. Le mode embarqué — déjà écrit, à appliquer

Dans une fenêtre de 412 px, l'en-tête d'EVOLVE — logo, nom, accroche, quatre
boutons de langue, état de connexion — occupait environ 300 px avant la première
ligne de conversation, et le nom « EVOLVE » apparaissait deux fois, puisque la
fenêtre du musée le porte déjà.

Le correctif est écrit et vérifié : **[`evolve-side.patch`](evolve-side.patch)**
contient à la fois ce mode embarqué et la carte des jeux du point 2.

```bash
cd AI_chatbot
git apply /chemin/vers/evolve-side.patch
npm run typecheck      # vert
```

`src/app/App.tsx` gagne une requête `?embed`. Quand elle est présente :

- l'en-tête de page laisse la place à un bandeau mince qui ne garde que le choix
  de la langue et l'état de connexion ;
- `ChatPanel` prend la hauteur de la fenêtre au lieu de `70vh`, et son propre
  titre « Conversation · Génération N » passe en `sr-only` — la barre du musée
  le dit déjà. Le composeur est resserré (deux lignes de saisie, marges
  réduites), et sa note de pied reste lue par les lecteurs d'écran sans occuper
  la place à l'écran.

Hors iframe, à l'adresse normale, **rien ne change** : tout est conditionné à
`embedded`.

Le musée demande déjà ce mode : il charge `${EVOLVE_ORIGIN}/?embed=1`. Un EVOLVE
qui ne connaît pas le paramètre l'ignore, donc le musée n'attend pas le
déploiement pour fonctionner.

Mesuré dans une fenêtre de 412 × 680 px, la zone de conversation elle-même :

| | avant | après |
| --- | --- | --- |
| bandeau du panneau | 137 px | 61 px |
| **transcript visible** | **109 px** | **289 px** |
| composeur | 285 px | 181 px |

Sur mobile (390 px), le transcript passe de 40 px à 189 px, et les quatre
langues tiennent sur deux lignes au lieu de quatre.

## Lancer les deux en local

Les deux projets veulent le port 5173 ; celui d'EVOLVE est figé
(`strictPort`). On déplace donc le musée.

```bash
# 1. EVOLVE — .env.development
echo 'VITE_MUSEUM_ORIGIN=http://localhost:5174,http://127.0.0.1:5174' > .env.development
npm ci && npm run dev                       # sert sur 127.0.0.1:5173

# 2. Le musée — le port 5174 est figé dans vite.config.js
echo 'VITE_EVOLVE_ORIGIN=http://127.0.0.1:5173' > .env.development.local
npm run dev
```

`.env.development.local` est ignoré par git. **Pensez à le supprimer** quand vous
ne faites plus tourner EVOLVE en local : sinon le musée continue de pointer vers
un serveur éteint, et la fenêtre reste vide.

Sans ce fichier, le musée s'adresse au EVOLVE déployé — la conversation marche,
la progression attend le point 1.

En développement, si la poignée de main n'aboutit pas au bout de six secondes,
la fenêtre affiche un diagnostic. Il n'apparaît jamais en production : le
visiteur n'a pas à lire nos problèmes de configuration, et la conversation, elle,
fonctionne de toute façon.

## Ce qu'il faut savoir

- **L'iframe ne se charge qu'au premier clic.** Le bundle d'EVOLVE et son
  service worker n'ont rien à faire sur la page d'un visiteur qui ne pose pas de
  question. Avant ce clic, la mascotte affiche la génération 1 — ce que EVOLVE
  annonce lui-même au démarrage, donc ce n'est pas un mensonge.
- **Ensuite, elle ne quitte plus le document.** Le compagnon vit au-dessus du
  routeur : changer de salle ne la démonte pas, la conversation et la génération
  survivent à la navigation. Fermer la fenêtre la masque sans la détruire.
- **La fenêtre ouverte recouvre le coin bas-droit de la page**, dont le bouton
  « Marquer comme terminé » d'une salle. C'est le propre d'une fenêtre flottante
  ancrée à droite. « Réduire » rend la main en un clic, et l'en-tête réduite
  continue d'afficher la génération.
- **Couches.** Barre supérieure 40, compagnon 70, modales 80, toasts 90. Une
  modale du musée passe donc au-dessus du compagnon, et Échap s'adresse à elle
  en premier.
- **Pas de `sandbox` sur l'iframe** : EVOLVE a besoin de son IndexedDB, de son
  service worker et de son pack hors-ligne. L'origine est fixe et connue, et
  c'est EVOLVE qui vérifie de son côté que le parent est bien ce musée.
- **Le stockage d'une iframe est cloisonné par site de premier niveau.** Si
  EVOLVE et le musée ne partagent pas le même site, la conversation, les scores
  de quiz et le pack hors-ligne sont rangés par site du musée, et certains
  navigateurs peuvent les bloquer. EVOLVE continue de fonctionner sans stockage.
- **La génération n'est pas persistée côté musée.** EVOLVE repart lui-même de la
  génération 1 à chaque chargement et attend l'instantané du parent ; la garder
  dans un `localStorage` ici mentirait sur ce que le moteur sait.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `src/evolve/config.js` | l'origine d'EVOLVE, et sa validation |
| `src/evolve/gameIds.js` | salle ↔ `H01`…`F04`, lu depuis `registre.js` |
| `src/evolve/protocol.js` | fabrique l'instantané, juge les réponses |
| `src/state/evolve.js` | l'état du compagnon et le fil postMessage |
| `src/components/Compagnon.jsx` | la mascotte et la fenêtre |
| `src/styles/compagnon.css` | l'habillage et les cinq visages |

`App.jsx` monte `<Compagnon />`, `main.jsx` importe la feuille de style. Rien
d'autre n'a été touché dans le musée.
