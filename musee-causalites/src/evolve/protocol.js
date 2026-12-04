/* ==========================================================================
   LE FIL ENTRE LES DEUX PAGES

   Côté musée (le parent) du protocole décrit dans docs/museum-integration.md
   d'EVOLVE. Deux directions, deux responsabilités :

   SORTANT — `messageProgression()` fabrique un MUSEUM_PROGRESS_UPDATE.
     Il ne porte QUE `completedGameIds`. `completedGames` et
     `currentGeneration` sont facultatifs côté EVOLVE, et on les omet
     délibérément : c'est EVOLVE qui déduit la génération de son propre
     gameMap. Le musée ne peut donc pas en débloquer une, même par erreur,
     même si quelqu'un trafique son localStorage. Une génération annoncée par
     le parent serait de toute façon rejetée si elle ne collait pas.

   ENTRANT — `lireMessageEvolve()` est le miroir de childMessage.ts. Un
     message n'est cru que s'il vient de la fenêtre de NOTRE iframe, depuis
     l'origine exacte attendue, avec la bonne version et une charge utile
     bien formée. Tout le reste est ignoré sans bruit : une page web reçoit
     des messages de n'importe qui.

   Module sans React : testable tel quel dans Node.
   ========================================================================== */

import { origineExacte } from './config.js';
import { MAX_REFS } from './gameIds.js';

export const TYPE_PROGRESSION = 'MUSEUM_PROGRESS_UPDATE';
export const VERSION = 1;

const MOTIF_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const TYPES_ENFANT = new Set(['EVOLVE_READY', 'EVOLVE_STATE_UPDATE', 'EVOLVE_PROGRESS_RESULT']);

const estObjet = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const estId = (v) => typeof v === 'string' && MOTIF_ID.test(v);
const estGeneration = (v) => v === 1 || v === 2 || v === 3 || v === 4 || v === 5;

/* ---------------------------------------------------------------- sortant */

/**
 * Un identifiant de visite. Chaque chargement de page est une visite neuve :
 * EVOLVE y voit un nouveau `sessionId` et repart de l'instantané reçu.
 */
export function nouvelleVisite() {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 6);
  return `visite-${t}-${r}`;
}

/**
 * Fabrique l'instantané de progression à envoyer.
 *
 * @param {object} a
 * @param {string} a.visite     le sessionId de cette visite
 * @param {number} a.sequence   entier ≥ 1, strictement croissant dans la visite
 * @param {string[]} a.refs     les salles terminées (H01…F04)
 * @returns {object|null} le message, ou null s'il serait refusé de toute façon
 */
export function messageProgression({ visite, sequence, refs }) {
  if (!estId(visite)) return null;
  if (!Number.isInteger(sequence) || sequence < 1 || sequence > 1_000_000) return null;
  if (!Array.isArray(refs) || refs.length > MAX_REFS) return null;
  const vus = new Set();
  for (const ref of refs) {
    if (!estId(ref) || vus.has(ref)) return null;
    vus.add(ref);
  }
  const eventId = `evt-${visite}-${sequence}`;
  if (!estId(eventId)) return null;
  return {
    type: TYPE_PROGRESSION,
    version: VERSION,
    eventId,
    sessionId: visite,
    sequence,
    sentAt: new Date().toISOString(),
    // Volontairement seul : voir l'en-tête de ce fichier.
    payload: { completedGameIds: [...refs] },
  };
}

/* ---------------------------------------------------------------- entrant */

/**
 * Juge un message reçu par la page du musée.
 *
 * @param {object} a
 * @param {unknown} a.data            event.data
 * @param {string} a.origin           event.origin
 * @param {object|null} a.source      event.source
 * @param {object|null} a.fenetre     iframe.contentWindow attendu
 * @param {string|null} a.origineAttendue  l'origine exacte d'EVOLVE
 * @returns {{statut:'ignore'}
 *          |{statut:'refuse', raison:'source'|'origine'|'version'|'charge'}
 *          |{statut:'pret'}
 *          |{statut:'etat', generation:number, refs:string[]}
 *          |{statut:'verdict', accepte:boolean, raison:string|null, generation:number, evolue:boolean}}
 */
export function lireMessageEvolve({ data, origin, source, fenetre, origineAttendue }) {
  if (!estObjet(data) || typeof data.type !== 'string' || !TYPES_ENFANT.has(data.type)) {
    return { statut: 'ignore' };
  }
  // La fenêtre d'abord : un message du bon type depuis une autre fenêtre est
  // une tentative, pas une maladresse.
  if (!source || !fenetre || source !== fenetre) return { statut: 'refuse', raison: 'source' };
  if (!origineAttendue || origineExacte(origineAttendue) !== origineAttendue || origin !== origineAttendue) {
    return { statut: 'refuse', raison: 'origine' };
  }
  if (data.version !== VERSION) return { statut: 'refuse', raison: 'version' };
  if (!estId(data.instanceId)) return { statut: 'refuse', raison: 'charge' };

  if (data.type === 'EVOLVE_READY') return { statut: 'pret' };

  if (data.type === 'EVOLVE_STATE_UPDATE') {
    const p = data.payload;
    if (!estObjet(p) || !estGeneration(p.currentGeneration)) return { statut: 'refuse', raison: 'charge' };
    const refs = lireRefs(p.completedGameIds);
    if (!refs || p.completedGames !== refs.length) return { statut: 'refuse', raison: 'charge' };
    return { statut: 'etat', generation: p.currentGeneration, refs };
  }

  const p = data.payload;
  if (!estObjet(p) || typeof p.accepted !== 'boolean' || typeof p.evolved !== 'boolean') {
    return { statut: 'refuse', raison: 'charge' };
  }
  if (!estGeneration(p.currentGeneration)) return { statut: 'refuse', raison: 'charge' };
  if (p.accepted) {
    if (p.reason !== null) return { statut: 'refuse', raison: 'charge' };
  } else if (typeof p.reason !== 'string' || p.reason.length === 0 || p.reason.length > 40) {
    return { statut: 'refuse', raison: 'charge' };
  }
  return {
    statut: 'verdict',
    accepte: p.accepted,
    raison: p.accepted ? null : p.reason,
    generation: p.currentGeneration,
    evolue: p.evolved,
  };
}

function lireRefs(valeur) {
  if (!Array.isArray(valeur) || valeur.length > MAX_REFS) return null;
  const refs = [];
  for (const item of valeur) {
    if (!estId(item) || refs.includes(item)) return null;
    refs.push(item);
  }
  return refs;
}

/** Ce qu'EVOLVE répond quand il refuse, en français, pour le diagnostic. */
export const RAISONS = {
  unconfigured: "EVOLVE n'a pas été construit avec l'origine de ce musée (VITE_MUSEUM_ORIGIN).",
  origin: "EVOLVE ne reconnaît pas l'origine de cette page.",
  source: 'Le message ne venait pas de la fenêtre parente attendue.',
  version: 'Versions de protocole différentes.',
  payload: 'Instantané mal formé.',
  duplicate: 'Instantané déjà reçu.',
  out_of_order: 'Instantané arrivé dans le désordre.',
  outdated: 'Instantané plus ancien que la progression déjà connue.',
};
