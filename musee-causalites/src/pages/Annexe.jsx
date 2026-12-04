import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import logo from '../assets/logo-nuit-info-2026.png';
import Icon from '../components/Icon.jsx';
import { ISOLATED } from '../data/nodes.js';

const PenseeGame = lazy(() => import('../games/pensee/PenseeGame.jsx'));

const CLE_FIN = 'musee-causalites:pensee:terminee';

/**
 * La salle annexe. Elle vit à côté du musée : sa progression a son propre
 * stockage, elle ne touche pas au compteur des huit salles, et aucune cause
 * ne conditionne son ouverture.
 */
export default function Annexe() {
  const n = ISOLATED;
  const [termine, setTermine] = useState(() => {
    try { return localStorage.getItem(CLE_FIN) === '1'; } catch { return false; }
  });

  const onWin = useCallback(() => {
    try { localStorage.setItem(CLE_FIN, '1'); } catch { /* ignore */ }
    setTermine(true);
  }, []);

  useEffect(() => { document.title = `${n.title} — Le Musée des Causalités`; }, [n.title]);

  return (
    <div className={`era era-${n.era}`}>
      <a href="#jeu" className="skip-link">Aller au mini-jeu</a>
      <header className="room-bar">
        <div className="container room-bar__inner">
          <a href="#/frise" className="e-btn e-btn--sm" aria-label="Retour à la frise">
            <Icon name="arrowLeft" /> <span className="hide-sm">Frise</span>
          </a>
          <div className="room-bar__crumb">
            <img src={logo} alt="" className="room-bar__logo hide-sm" />
            <strong>2006 → 2046 · {n.title}</strong>
          </div>
          <span style={{ flex: 1 }} />
          <span className="e-badge hide-sm" title="Ce nœud n'a ni cause ni conséquence">
            <Icon name="unlock" size={14} /> Nœud isolé
          </span>
          {termine && <span className="e-badge e-badge--ok"><Icon name="check" size={14} /> Terminée</span>}
        </div>
      </header>

      <main className="container" style={{ paddingBottom: 60 }}>
        <section className="room-hero">
          <div className="room-hero__top">
            <span className="e-badge"><Icon name="book" size={14} /> {n.code}</span>
            <span className="e-badge e-badge--warn">Hors chaîne causale</span>
            <span className="room__year">2006 → 2046</span>
          </div>
          <h1 className="room__title">{n.title}</h1>
          <p className="room__short">{n.short}</p>

          <div className="room-grid">
            <article className="e-panel cartel cartel--intro">
              <div>
                <h3><Icon name="book" size={14} /> Fiche du musée</h3>
                <p>{n.fiche.intro}</p>
                <p className="e-note" style={{ marginTop: 10 }}>
                  <strong>Pourquoi isolée ?</strong> {n.because}
                </p>
                <div className="cartel__links">
                  <span className="e-badge"><Icon name="x" size={12} /> Aucune cause</span>
                  <span className="e-badge"><Icon name="x" size={12} /> Aucune conséquence</span>
                  <span className="e-badge"><Icon name="clock" size={12} /> Traverse les 40 ans</span>
                </div>
              </div>
              <div className="e-note mono" style={{ textAlign: 'right' }}>{n.fiche.acteurs}</div>
            </article>
            <article className="e-panel cartel">
              <h3><Icon name="flag" size={14} /> La question</h3>
              <p>{n.fiche.probleme}</p>
            </article>
            <article className="e-panel cartel">
              <h3><Icon name="bulb" size={14} /> La mécanique</h3>
              <p>{n.fiche.solution}</p>
            </article>
            <article className="e-panel cartel">
              <h3><Icon name="sparkle" size={14} /> Les fins</h3>
              <p>{n.fiche.impact}</p>
            </article>
          </div>
        </section>

        <section className="room-game" id="jeu" aria-labelledby="titre-jeu">
          <div className="room-game__head">
            <div>
              <p className="e-kicker">Mini-jeu · {n.game.genre}</p>
              <h2 id="titre-jeu">{n.game.title}</h2>
            </div>
            {!termine ? (
              <button className="e-btn" onClick={onWin} title="Valider la salle sans terminer le jeu">
                <Icon name="skip" /> Marquer comme terminé
              </button>
            ) : (
              <span className="e-badge e-badge--ok"><Icon name="check" size={14} /> Salle validée</span>
            )}
          </div>
          <Suspense fallback={<div className="e-panel e-panel__body">Chargement de l'aventure…</div>}>
            <PenseeGame onWin={onWin} completed={termine} />
          </Suspense>
        </section>

        <div className="e-panel room-done" style={{ marginTop: 26 }}>
          <div>
            <strong>Salle annexe.</strong>{' '}
            <span className="e-note">
              Elle ne débloque rien et n'est débloquée par rien : la terminer ne change pas le compteur
              des huit salles du musée.
            </span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href="#/frise" className="e-btn e-btn--primary">Retour à la frise <Icon name="map" /></a>
          </div>
        </div>
      </main>
    </div>
  );
}
