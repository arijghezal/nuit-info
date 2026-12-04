/* ==========================================================================
   LE JOURNAL DES DÉCISIONS

   Le contrôle ne corrige jamais le registre tout seul : il propose, et
   l'utilisateur tranche. Chaque décision — accepter la correction ou laisser
   l'anomalie à vérifier — est écrite ici avec son motif, son horodatage et
   les deux chiffres qu'elle départage. Rien n'est jamais réécrit : revenir
   sur une décision ajoute une ligne, elle ne remplace pas la précédente.

   Petit magasin autonome (hors contexte React) pour que la barre supérieure
   puisse afficher un témoin « contrôle en cours » sur toutes les pages.
   ========================================================================== */

import { useSyncExternalStore } from 'react';

const KEY = 'musee-causalites:controle:v1';
const VIDE = { journal: [], scenario: null };

function charger() {
  try {
    const brut = localStorage.getItem(KEY);
    if (brut) {
      const v = JSON.parse(brut);
      return { journal: Array.isArray(v.journal) ? v.journal : [], scenario: v.scenario ?? null };
    }
  } catch { /* stockage indisponible */ }
  return VIDE;
}

let etat = charger();
const abonnes = new Set();

function poser(suite) {
  etat = typeof suite === 'function' ? suite(etat) : suite;
  try { localStorage.setItem(KEY, JSON.stringify(etat)); } catch { /* ignore */ }
  abonnes.forEach((f) => f());
}

const lire = () => etat;
const abonner = (f) => { abonnes.add(f); return () => abonnes.delete(f); };

export const useControle = () => useSyncExternalStore(abonner, lire, () => VIDE);

/** L'incohérence actuellement rejouée (null = registre sain). */
export function rejouer(scenarioId) {
  poser((s) => ({ ...s, scenario: scenarioId }));
}

/**
 * Consigne une décision.
 * @param {object} d
 * @param {string} d.objet       ce sur quoi porte la décision
 * @param {string} d.decision    'acceptee' | 'a-verifier' | 'accord' | 'conteste'
 * @param {string} d.motif       la raison, obligatoire
 */
export function decider(d) {
  const ligne = {
    id: `D${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase(),
    date: new Date().toISOString(),
    ...d,
  };
  poser((s) => ({ ...s, journal: [ligne, ...s.journal] }));
  return ligne;
}

export function viderJournal() {
  poser((s) => ({ ...s, journal: [] }));
}

/** La dernière décision en vigueur pour un sujet donné (les autres restent lisibles). */
export const decisionEnVigueur = (journal, sujet) => journal.find((l) => l.sujet === sujet) || null;

/** Les anomalies laissées « à vérifier » et jamais tranchées depuis. */
export const enAttente = (journal) => {
  const vus = new Set();
  return journal.filter((l) => {
    if (!l.sujet || vus.has(l.sujet)) return false;
    vus.add(l.sujet);
    return l.decision === 'a-verifier' || l.decision === 'conteste';
  });
};

export const DECISIONS = {
  acceptee: { label: 'Correction acceptée', ton: 'ok', icone: 'check' },
  'a-verifier': { label: 'Laissée à vérifier', ton: 'warn', icone: 'flag' },
  accord: { label: 'D’accord avec le contrôle', ton: 'ok', icone: 'check' },
  conteste: { label: 'Contrôle contesté', ton: 'danger', icone: 'x' },
};

export const horodate = (iso) =>
  new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
