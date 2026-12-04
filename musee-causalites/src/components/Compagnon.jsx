/* ==========================================================================
   LE COMPAGNON

   EVOLVE n'est pas une page du musée : c'est une intelligence qui
   l'accompagne. Elle attend en bas à droite, sur toutes les salles, et
   s'ouvre dans une fenêtre flottante — le musée reste visible et utilisable
   derrière elle.

   Ce fichier ne contient AUCUNE logique de conversation. L'historique, le
   champ de saisie, le bouton d'envoi, l'indicateur de frappe, les cinq
   générations, les quatre langues et la recherche sémantique sont ceux
   d'EVOLVE, servis dans l'iframe. En réécrire une version ici, ce serait
   fabriquer un second chatbot : exactement ce qu'il ne faut pas faire.

   L'iframe n'est montée qu'au premier clic, puis ne quitte plus le document :
   la conversation et la génération survivent à la navigation entre les salles
   (le compagnon vit au-dessus du routeur, il n'est jamais démonté).
   ========================================================================== */

import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { useProgress } from '../state/progress.jsx';
import { EVOLVE_CONFIGURE, EVOLVE_URL } from '../evolve/config.js';
import { refsTerminees } from '../evolve/gameIds.js';
import { usePont, useEvolve } from '../state/evolve.js';

/*
  Les cinq générations, telles qu'EVOLVE les nomme (src/app/generations.ts),
  traduites pour l'affichage. Simple étiquette : la génération active est
  toujours celle qu'EVOLVE annonce, jamais celle que le musée déduirait.
*/
const GENERATIONS = {
  1: { ere: '2006 – 2012', methode: 'Règles' },
  2: { ere: '2013 – 2020', methode: 'Intention + contexte' },
  3: { ere: '2021 – 2026', methode: 'Connaissances locales' },
  4: { ere: '2027 – 2035', methode: 'Planification' },
  5: { ere: '2036 – 2046', methode: 'Faits + scénarios' },
};

/* -------------------------------------------------------------- mascotte */

/**
 * Le petit robot. Une silhouette, cinq âges : plus la frise avance, plus
 * l'intelligence qui vous parle est outillée, et plus elle en a l'air.
 */
function Mascotte({ generation = 1, size = 46 }) {
  const g = Math.min(5, Math.max(1, generation));
  return (
    <svg
      className={`cg-m cg-m--${g}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      {/* halo : la lueur gagne avec les générations */}
      <circle className="cg-m__halo" cx="32" cy="34" r="22" />

      {/* anneaux de planification (G4) puis de projection (G5) */}
      {g >= 4 && (
        <g className="cg-m__anneau">
          <ellipse cx="32" cy="34" rx="25" ry="9" />
          {[0, 120, 240].map((a) => (
            <circle key={a} cx={32 + 25 * Math.cos((a * Math.PI) / 180)} cy={34 + 9 * Math.sin((a * Math.PI) / 180)} r="2.4" />
          ))}
        </g>
      )}
      {g >= 5 && (
        <g className="cg-m__anneau cg-m__anneau--2">
          <ellipse cx="32" cy="34" rx="25" ry="9" />
        </g>
      )}

      {/* antenne */}
      <path className="cg-m__tige" d="M32 14V8" />
      {g === 1 ? (
        <rect className="cg-m__pointe" x="29" y="3.5" width="6" height="5" rx="1" />
      ) : (
        <circle className="cg-m__pointe" cx="32" cy="6" r="3.2" />
      )}

      {/* tête */}
      <rect
        className="cg-m__tete"
        x="13"
        y="14"
        width="38"
        height="31"
        rx={g === 1 ? 4 : 13}
      />

      {/* visage */}
      <g className="cg-m__yeux">
        {g === 1 ? (
          /* un seul segment : l'époque des règles ne regarde pas, elle compare */
          <rect className="cg-m__oeil" x="22" y="27" width="20" height="4.5" rx="1" />
        ) : (
          <>
            <circle className="cg-m__oeil" cx="25" cy="29" r={g >= 3 ? 4.2 : 3.6} />
            <circle className="cg-m__oeil" cx="39" cy="29" r={g >= 3 ? 4.2 : 3.6} />
            {g >= 3 && (
              <>
                <circle className="cg-m__eclat" cx="26.6" cy="27.6" r="1.2" />
                <circle className="cg-m__eclat" cx="40.6" cy="27.6" r="1.2" />
              </>
            )}
          </>
        )}
      </g>
      {g >= 2 && <path className="cg-m__sourire" d="M26.5 37.5c2.2 2.2 9 2.2 11 0" />}

      {/* trois points de récupération : la génération 3 cite ses sources */}
      {g >= 3 && (
        <g className="cg-m__points">
          <circle cx="24" cy="51" r="2" />
          <circle cx="32" cy="51" r="2" />
          <circle cx="40" cy="51" r="2" />
        </g>
      )}

      {/* oreillettes */}
      <rect className="cg-m__oreille" x="8.5" y="25" width="4" height="9" rx="2" />
      <rect className="cg-m__oreille" x="51.5" y="25" width="4" height="9" rx="2" />

      {/* étincelles de projection (G5) */}
      {g >= 5 && (
        <g className="cg-m__etincelles">
          <path d="M13 13l1.1 2.6L16.7 16.7l-2.6 1.1L13 20.4l-1.1-2.6L9.3 16.7l2.6-1.1z" />
          <path d="M51 44l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" />
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------- compagnon */

export default function Compagnon() {
  const { done } = useProgress();
  const refs = refsTerminees(done);
  const { generation, pret, evolutions, diagnostic } = useEvolve();

  const [ouvert, setOuvert] = useState(false);
  const [reduit, setReduit] = useState(false);
  // L'iframe ne se charge qu'au premier clic : 500 ko et un service worker
  // n'ont rien à faire sur la page d'un visiteur qui ne pose pas de question.
  const [invoque, setInvoque] = useState(false);
  const [bulle, setBulle] = useState(false);
  const [fete, setFete] = useState(false);
  // Chromium déclenche `load` sur l'iframe même quand la navigation échoue :
  // on ne peut donc pas s'y fier pour savoir si EVOLVE est joignable. On le
  // demande au réseau, une seule fois, et seulement si rien n'est venu.
  const [joignable, setJoignable] = useState(null);
  const [diagMasque, setDiagMasque] = useState(() => {
    try { return sessionStorage.getItem('cg-diag') === 'off'; } catch { return false; }
  });

  const cadreRef = useRef(null);
  const boutonRef = useRef(null);
  const panneauRef = useRef(null);
  const evolutionsVues = useRef(evolutions);

  const { signalerCharge } = usePont({ cadreRef, monte: invoque, refs });

  const ouvrir = useCallback(() => {
    setInvoque(true);
    setOuvert(true);
    setReduit(false);
    setBulle(false);
  }, []);

  const fermer = useCallback(() => {
    setOuvert(false);
    setReduit(false);
    boutonRef.current?.focus();
  }, []);

  /* Échap referme, comme partout ailleurs dans le musée. */
  useEffect(() => {
    if (!ouvert) return undefined;
    const surTouche = (e) => {
      if (e.key !== 'Escape') return;
      // Une modale du musée est ouverte par-dessus (fin de salle, aide…) :
      // c'est à elle de répondre à Échap, pas au compagnon.
      if (document.querySelector('.modal-backdrop')) return;
      fermer();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ouvert, fermer]);

  /* À l'ouverture, le focus entre dans la fenêtre. */
  useEffect(() => {
    if (ouvert && !reduit) panneauRef.current?.focus();
  }, [ouvert, reduit]);

  /* Une invitation discrète, une seule fois, pour qui n'a pas remarqué le robot. */
  useEffect(() => {
    if (invoque) return undefined;
    const t = setTimeout(() => setBulle(true), 3200);
    return () => clearTimeout(t);
  }, [invoque]);

  /* EVOLVE a changé de génération : le compagnon le fête brièvement. */
  useEffect(() => {
    if (evolutions === evolutionsVues.current) return undefined;
    evolutionsVues.current = evolutions;
    setFete(true);
    const t = setTimeout(() => setFete(false), 2600);
    return () => clearTimeout(t);
  }, [evolutions]);

  /* Silence prolongé : EVOLVE est-il éteint, ou simplement pas configuré ?
     Une requête opaque suffit à trancher, et ne part qu'en développement. */
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    if (diagnostic !== 'sans-poignee-de-main' || joignable !== null || !EVOLVE_URL) return undefined;
    let vivant = true;
    fetch(EVOLVE_URL, { mode: 'no-cors', cache: 'no-store' })
      .then(() => { if (vivant) setJoignable(true); })
      .catch(() => { if (vivant) setJoignable(false); });
    return () => { vivant = false; };
  }, [diagnostic, joignable]);

  // Sans origine exploitable, pas de compagnon : mieux vaut rien qu'un bouton
  // qui ouvre une fenêtre vide.
  if (!EVOLVE_CONFIGURE) return null;

  const gen = GENERATIONS[generation] ?? GENERATIONS[1];
  const titreGen = `Génération ${generation} · ${gen.methode}`;
  /*
    « Établi » ne veut pas dire « EVOLVE a répondu », mais « on sait où on en
    est ». Si la poignée de main n'aboutit pas, EVOLVE tourne quand même, en
    génération 1 — c'est sa valeur de départ, qu'il affiche lui-même. Laisser
    « connexion… » à l'écran indéfiniment serait faux, et inquiétant pour rien.
  */
  const etabli = pret || diagnostic === 'sans-poignee-de-main';

  return (
    <div className={`cg ${ouvert ? 'is-ouvert' : ''} ${fete ? 'is-fete' : ''}`}>
      {/* ----------------------------------------------- la fenêtre */}
      {invoque && (
        <section
          className={`cg-fen ${ouvert ? '' : 'is-cachee'} ${reduit ? 'is-reduite' : ''}`}
          role="dialog"
          aria-label="EVOLVE, le compagnon du musée"
          tabIndex={-1}
          ref={panneauRef}
          id="cg-fenetre"
          /* Ni modale ni bloquante : le musée reste lisible et cliquable derrière. */
          aria-hidden={ouvert ? undefined : true}
        >
          <header className="cg-fen__tete">
            <span className="cg-fen__avatar"><Mascotte generation={generation} size={30} /></span>
            <span className="cg-fen__ident">
              <strong>EVOLVE</strong>
              <span className="cg-fen__gen mono" title={`${titreGen} — ${gen.ere}`}>
                {etabli ? `G${generation} · ${gen.methode}` : 'connexion…'}
              </span>
            </span>
            <button
              type="button"
              className="cg-fen__act"
              onClick={() => setReduit((r) => !r)}
              aria-expanded={!reduit}
              aria-controls="cg-corps"
            >
              <Icon name={reduit ? 'arrowUp' : 'minus'} size={16} />
              <span className="sr-only">{reduit ? 'Agrandir la conversation' : 'Réduire la conversation'}</span>
            </button>
            <button type="button" className="cg-fen__act" onClick={fermer}>
              <Icon name="x" size={16} />
              <span className="sr-only">Fermer la conversation</span>
            </button>
          </header>

          <div className="cg-fen__corps" id="cg-corps" hidden={reduit}>
            {/*
              Pas de sandbox : EVOLVE a besoin de son IndexedDB (la
              conversation), de son service worker et de son pack hors-ligne.
              L'origine est fixe et connue, et c'est elle qui vérifie de son
              côté que le parent est bien ce musée.
            */}
            <iframe
              ref={cadreRef}
              src={EVOLVE_URL}
              title="EVOLVE — conversation"
              className="cg-fen__cadre"
              onLoad={signalerCharge}
            />
            {!etabli && (
              <p className="cg-fen__attente mono" role="status">
                <Icon name="refresh" size={14} /> EVOLVE se réveille…
              </p>
            )}
          </div>

          {/*
            Diagnostic réservé au développement : si la poignée de main
            n'aboutit pas, c'est presque toujours VITE_MUSEUM_ORIGIN qui
            manque au build d'EVOLVE. Le visiteur n'a pas à lire ça — la
            conversation, elle, fonctionne quand même.
          */}
          {import.meta.env.DEV && diagnostic && !diagMasque && !reduit && (
            <p className="cg-fen__diag mono">
              <Icon name="alert" size={14} />
              <span>
                {diagnostic === 'sans-poignee-de-main' && joignable === false
                  ? `EVOLVE n’a pas répondu à ${EVOLVE_URL}. Serveur éteint, ou VITE_EVOLVE_ORIGIN pointe ailleurs.`
                  : diagnostic === 'sans-poignee-de-main'
                    ? 'EVOLVE a chargé mais ne transmet pas la progression : il doit être reconstruit avec VITE_MUSEUM_ORIGIN = l’origine de cette page. La conversation, elle, fonctionne. Voir docs/compagnon-evolve.md.'
                    : diagnostic === 'refuse'
                      ? 'EVOLVE a refusé le dernier instantané de progression.'
                      : 'Message inattendu reçu depuis EVOLVE.'}
              </span>
              <button
                type="button"
                className="cg-fen__diag-x"
                onClick={() => {
                  setDiagMasque(true);
                  try { sessionStorage.setItem('cg-diag', 'off'); } catch { /* ignore */ }
                }}
              >
                <Icon name="x" size={12} />
                <span className="sr-only">Masquer ce diagnostic pour cette session</span>
              </button>
            </p>
          )}
        </section>
      )}

      {/* ----------------------------------------------- l'invitation */}
      {bulle && !ouvert && (
        <p className="cg-bulle">
          <button type="button" className="cg-bulle__x" onClick={() => setBulle(false)}>
            <Icon name="x" size={12} />
            <span className="sr-only">Masquer l’invitation</span>
          </button>
          Une question sur le musée ? Je traverse les quarante ans avec vous.
        </p>
      )}

      {/* ----------------------------------------------- la mascotte */}
      <button
        type="button"
        className="cg-bouton"
        ref={boutonRef}
        onClick={() => (ouvert ? fermer() : ouvrir())}
        aria-expanded={ouvert}
        aria-controls={invoque ? 'cg-fenetre' : undefined}
      >
        <Mascotte generation={generation} size={46} />
        <span className="cg-bouton__pastille mono" aria-hidden="true">G{generation}</span>
        <span className="sr-only">
          {ouvert ? 'Fermer EVOLVE' : `Ouvrir EVOLVE, le compagnon du musée (${titreGen})`}
        </span>
      </button>
    </div>
  );
}
