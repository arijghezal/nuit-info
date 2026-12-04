/* ==========================================================================
   OÙ VIT EVOLVE

   EVOLVE est une application à part, déployée sur son propre domaine. Le
   musée ne l'embarque pas : il l'invite dans une fenêtre flottante. Les deux
   pages se parlent par postMessage, jamais autrement.

   Deux origines comptent, et elles ne sont pas interchangeables :

   - celle d'EVOLVE  : la seule cible à laquelle le musée adresse un message
                       (`targetOrigin`), et la seule dont il accepte une
                       réponse. Jamais « * ».
   - celle du musée  : EVOLVE la vérifie de son côté. Elle est figée dans son
                       bundle au moment du build (VITE_MUSEUM_ORIGIN). Si elle
                       n'y est pas, EVOLVE refuse tout message du parent.

   Changer d'URL se fait sans toucher au code : VITE_EVOLVE_ORIGIN.
   ========================================================================== */

/** Origine exacte, ou null : « scheme://hôte[:port] », sans chemin ni joker. */
export function origineExacte(valeur) {
  if (typeof valeur !== 'string' || valeur.includes('*')) return null;
  try {
    const url = new URL(valeur);
    if (url.origin === 'null' || valeur.replace(/\/$/, '') !== url.origin) return null;
    return url.origin;
  } catch {
    return null;
  }
}

const DEFAUT = 'https://evolve.evolve-museum.workers.dev';

const brut = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_EVOLVE_ORIGIN) || DEFAUT;

/** L'origine d'EVOLVE, ou null si la valeur fournie n'en est pas une. */
export const EVOLVE_ORIGINE = origineExacte(brut);

/**
 * L'adresse chargée dans l'iframe.
 *
 * `?embed=1` demande à EVOLVE de masquer sa propre en-tête : la fenêtre du
 * musée le nomme déjà, et ce bandeau coûtait environ 300 px avant la première
 * ligne de conversation. Un EVOLVE qui ne connaît pas ce paramètre l'ignore
 * simplement — rien ne casse en attendant son déploiement.
 */
export const EVOLVE_URL = EVOLVE_ORIGINE ? `${EVOLVE_ORIGINE}/?embed=1` : null;

/** Faute de configuration lisible, le compagnon reste muet plutôt que bavard. */
export const EVOLVE_CONFIGURE = EVOLVE_ORIGINE !== null;
