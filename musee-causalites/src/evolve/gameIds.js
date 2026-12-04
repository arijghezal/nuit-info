/* ==========================================================================
   LE VOCABULAIRE COMMUN

   Le musée nomme ses salles « cloud », « crispr », « alphago »… EVOLVE nomme
   les mêmes innovations « H01 », « H02 », « H03 »… dans sa base de
   connaissances (innovations_rag_fr_improved_v1.1.json). Ce sont deux noms
   pour une seule chose, et la correspondance existe déjà dans le musée :
   chaque entrée du registre porte à la fois sa référence et l'identifiant de
   la salle. On la lit ici, on ne la recopie pas.

   Ce module traduit, rien de plus. Il ne contient volontairement AUCUNE carte
   génération → jeu : c'est EVOLVE, et lui seul, qui décide quelle génération
   une progression débloque (voir gameMap.ts chez lui). Le musée annonce ce
   qui est terminé ; il ne décrète pas ce que ça vaut.
   ========================================================================== */

import { NODES } from '../data/nodes.js';
import { SOURCES } from '../data/registre.js';

/** Le motif d'identifiant imposé par le protocole EVOLVE (protocol.ts). */
const MOTIF_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;

/** { cloud: 'H01', crispr: 'H02', … } — construit depuis le registre. */
export const REF_PAR_SALLE = Object.fromEntries(
  SOURCES.filter((e) => e.nodeId && MOTIF_ID.test(e.ref)).map((e) => [e.nodeId, e.ref]),
);

/** { H01: 'cloud', … } — pour relire un message venu d'EVOLVE. */
export const SALLE_PAR_REF = Object.fromEntries(
  Object.entries(REF_PAR_SALLE).map(([salle, ref]) => [ref, salle]),
);

/** L'ordre chronologique du musée, pour un envoi stable d'une fois sur l'autre. */
const ORDRE = NODES.map((n) => n.id).filter((id) => REF_PAR_SALLE[id]);

/**
 * Les salles terminées, dites dans la langue d'EVOLVE.
 *
 * @param {Record<string, unknown>} done  l'état `done` de progress.jsx
 * @returns {string[]} les références H01…F04, en ordre chronologique
 */
export function refsTerminees(done) {
  if (!done || typeof done !== 'object') return [];
  return ORDRE.filter((id) => Boolean(done[id])).map((id) => REF_PAR_SALLE[id]);
}

/** Une clé de comparaison : n'envoyer un instantané que s'il a changé. */
export const empreinte = (refs) => refs.join(',');

/** Le plafond fixé par le protocole (20 identifiants par instantané). */
export const MAX_REFS = 20;
