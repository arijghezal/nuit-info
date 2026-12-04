/* ==========================================================================
   L'ÉTAT DU COMPAGNON

   Une seule règle gouverne ce fichier : `generation` n'est jamais écrite par
   le musée. Elle n'arrive que par un message d'EVOLVE validé, et elle n'est
   pas persistée — EVOLVE lui-même repart de la génération 1 à chaque
   chargement et attend que le parent lui renvoie l'instantané. La faire
   survivre ici dans un localStorage mentirait sur ce que le moteur sait.

   Le musée, lui, envoie ce qu'il sait : la liste des salles terminées.
   Rien d'autre. Il ne décrète aucune génération (voir evolve/protocol.js).
   ========================================================================== */

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { EVOLVE_ORIGINE } from '../evolve/config.js';
import { empreinte } from '../evolve/gameIds.js';
import { lireMessageEvolve, messageProgression, nouvelleVisite } from '../evolve/protocol.js';

const VIDE = {
  generation: 1,
  pret: false,
  refsConnues: [],
  dernierVerdict: null,
  evolutions: 0,
  diagnostic: null,
};

let etat = VIDE;
const abonnes = new Set();

function poser(suite) {
  const prochain = typeof suite === 'function' ? suite(etat) : suite;
  if (prochain === etat) return;
  etat = prochain;
  abonnes.forEach((f) => f());
}

const lire = () => etat;
const abonner = (f) => { abonnes.add(f); return () => abonnes.delete(f); };

/** L'état du compagnon, lisible depuis n'importe quelle page. */
export const useEvolve = () => useSyncExternalStore(abonner, lire, () => VIDE);

/** Délai au-delà duquel l'absence de poignée de main devient un diagnostic. */
const ATTENTE_POIGNEE = 6000;

/**
 * Tient le fil entre la page du musée et l'iframe d'EVOLVE.
 *
 * @param {object} a
 * @param {{current: HTMLIFrameElement|null}} a.cadreRef  l'iframe
 * @param {boolean} a.monte   l'iframe est-elle dans le document ?
 * @param {string[]} a.refs   les salles terminées, en langue EVOLVE
 * @returns {{signalerCharge: () => void}}
 */
export function usePont({ cadreRef, monte, refs }) {
  const visite = useRef(null);
  const sequence = useRef(0);
  const derniere = useRef(null);
  const marque = empreinte(refs);
  const refsRef = useRef(refs);
  refsRef.current = refs;

  /** Envoie l'instantané. `force` ignore la déduplication (après un READY). */
  const envoyer = useCallback((force = false) => {
    const cadre = cadreRef.current;
    const cible = cadre?.contentWindow;
    if (!cible || !EVOLVE_ORIGINE) return false;
    const courant = empreinte(refsRef.current);
    if (!force && derniere.current === courant) return false;
    if (!visite.current) visite.current = nouvelleVisite();
    sequence.current += 1;
    const message = messageProgression({
      visite: visite.current,
      sequence: sequence.current,
      refs: refsRef.current,
    });
    if (!message) return false;
    try {
      // Origine exacte, toujours. Jamais « * » : ce message dit où en est le
      // visiteur, il n'a rien à faire sur une page tierce.
      cible.postMessage(message, EVOLVE_ORIGINE);
      derniere.current = courant;
      return true;
    } catch {
      return false;
    }
  }, [cadreRef]);

  /* --- ce qu'EVOLVE répond ------------------------------------------- */
  useEffect(() => {
    if (!monte) return undefined;
    function surMessage(event) {
      const verdict = lireMessageEvolve({
        data: event.data,
        origin: event.origin,
        source: event.source,
        fenetre: cadreRef.current?.contentWindow ?? null,
        origineAttendue: EVOLVE_ORIGINE,
      });
      if (verdict.statut === 'ignore') return;
      if (verdict.statut === 'refuse') {
        // Un message mal formé venu de notre propre iframe mérite une trace ;
        // tout le reste est le bruit normal d'une page web.
        if (verdict.raison === 'charge') poser((s) => ({ ...s, diagnostic: 'charge' }));
        return;
      }
      if (verdict.statut === 'pret') {
        poser((s) => ({ ...s, pret: true, diagnostic: null }));
        // EVOLVE ne restaure rien au rechargement : il faut lui redire où on en est.
        envoyer(true);
        return;
      }
      if (verdict.statut === 'etat') {
        poser((s) => ({
          ...s,
          generation: verdict.generation,
          refsConnues: verdict.refs,
          pret: true,
        }));
        return;
      }
      poser((s) => ({
        ...s,
        pret: true,
        generation: verdict.generation,
        evolutions: verdict.evolue ? s.evolutions + 1 : s.evolutions,
        dernierVerdict: {
          accepte: verdict.accepte,
          raison: verdict.raison,
          evolue: verdict.evolue,
          date: new Date().toISOString(),
        },
        diagnostic: verdict.accepte ? null : 'refuse',
      }));
    }
    window.addEventListener('message', surMessage);
    return () => window.removeEventListener('message', surMessage);
  }, [monte, cadreRef, envoyer]);

  /* --- la progression a bougé ---------------------------------------- */
  useEffect(() => {
    if (!monte) return;
    envoyer(false);
  }, [monte, marque, envoyer]);

  /* --- silence prolongé = configuration à revoir --------------------- */
  useEffect(() => {
    if (!monte) return undefined;
    const minuteur = setTimeout(() => {
      poser((s) => (s.pret ? s : { ...s, diagnostic: 'sans-poignee-de-main' }));
    }, ATTENTE_POIGNEE);
    return () => clearTimeout(minuteur);
  }, [monte]);

  /** L'iframe a fini de charger : on tente l'envoi même sans READY. */
  const signalerCharge = useCallback(() => { envoyer(true); }, [envoyer]);

  return { signalerCharge };
}
