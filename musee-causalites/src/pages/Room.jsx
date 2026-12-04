import { lazy, Suspense, useCallback, useState } from 'react';
import logo from '../assets/logo-nuit-info-2026.png';
import Icon, { NODE_ICON } from '../components/Icon.jsx';
import { Modal } from '../components/Layout.jsx';
import { NODE_BY_ID, STATUS_LABEL, consequencesOf } from '../data/nodes.js';
import { useProgress } from '../state/progress.jsx';
import { go } from '../router.js';

const GAMES = {
  cloud: lazy(() => import('../games/cloud/CloudGame.jsx')),
  crispr: lazy(() => import('../games/crispr/CrisprGame.jsx')),
  alphago: lazy(() => import('../games/go/GoGame.jsx')),
  llm: lazy(() => import('../games/llm/LlmGame.jsx')),
  ocean: lazy(() => import('../games/ocean/OceanGame.jsx')),
  societe: lazy(() => import('../games/societe/SocieteGame.jsx')),
  axolotl: lazy(() => import('../games/axolotl/AxolotlGame.jsx')),
  cite: lazy(() => import('../games/cite/CiteGame.jsx')),
};

export default function Room({ id }) {
  const node = NODE_BY_ID[id];
  const { isDone, isUnlocked, complete, done } = useProgress();
  const [celebration, setCelebration] = useState(null);

  const finish = useCallback(
    (how) => {
      if (isDone(id)) return;
      const unlocked = complete(id, how);
      setCelebration({ how, unlocked });
    },
    [id, isDone, complete],
  );
  const onWin = useCallback(() => finish('reussi'), [finish]);

  if (!node) {
    return (
      <div className="container" style={{ padding: 60 }}>
        <h1>Salle introuvable</h1>
        <p><a href="#/frise">Retour à la frise</a></p>
      </div>
    );
  }

  if (!isUnlocked(id)) {
    const missing = node.causes.filter((c) => !isDone(c));
    return (
      <div className={`era era-${node.era}`}>
        <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
          <div className="check-burst"><Icon name="lock" /></div>
          <h1 className="room__title">Souvenir encore flou</h1>
          <p className="room__short">Cette salle s'ouvrira quand vous aurez terminé :</p>
          <div className="cartel__links" style={{ justifyContent: 'center', marginTop: 16 }}>
            {missing.map((c) => (
              <a key={c} href={`#/salle/${c}`} className="e-btn e-btn--primary">
                {NODE_BY_ID[c].year} · {NODE_BY_ID[c].title}
              </a>
            ))}
          </div>
          <p style={{ marginTop: 30 }}><a href="#/frise" className="e-btn">Retour à la frise</a></p>
        </div>
      </div>
    );
  }

  const Game = GAMES[id];
  const children = consequencesOf(id);
  const isCompleted = Boolean(done[id]);

  return (
    <div className={`era era-${node.era}`}>
      <a href="#jeu" className="skip-link">Aller au mini-jeu</a>
      <header className="room-bar">
        <div className="container room-bar__inner">
          <a href="#/frise" className="e-btn e-btn--sm" aria-label="Retour à la frise">
            <Icon name="arrowLeft" /> <span className="hide-sm">Frise</span>
          </a>
          <div className="room-bar__crumb">
            <img src={logo} alt="" className="room-bar__logo hide-sm" />
            <strong>{node.year} · {node.title}</strong>
          </div>
          <span style={{ flex: 1 }} />
          <span className="e-badge hide-sm" title="Le style de l'interface correspond à l'époque de la salle">
            <Icon name="clock" size={14} /> {node.eraLabel} · {node.year}
          </span>
          {isCompleted && <span className="e-badge e-badge--ok"><Icon name="check" size={14} /> Terminée</span>}
        </div>
      </header>

      <main className="container" style={{ paddingBottom: 60 }}>
        <section className="room-hero">
          <div className="room-hero__top">
            <span className="e-badge"><Icon name={NODE_ICON[id]} size={14} /> {node.code}</span>
            <span className={`e-badge ${node.status === 'reel' ? 'e-badge--ok' : 'e-badge--warn'}`}>
              {STATUS_LABEL[node.status]}
            </span>
            <span className="room__year">{node.year}</span>
          </div>
          <h1 className="room__title">{node.title}</h1>
          <p className="room__short">{node.short}</p>

          <div className="room-grid">
            <article className="e-panel cartel cartel--intro">
              <div>
                <h3><Icon name="book" size={14} /> Fiche du musée</h3>
                <p>{node.fiche.intro}</p>
                {node.because && (
                  <p className="e-note" style={{ marginTop: 10 }}>
                    <strong>Pourquoi maintenant ?</strong> {node.because}
                  </p>
                )}
                <div className="cartel__links">
                  {node.causes.map((c) => (
                    <a key={c} href={`#/salle/${c}`} className="e-badge">
                      <Icon name="arrowLeft" size={12} /> Causée par : {NODE_BY_ID[c].title}
                    </a>
                  ))}
                  {children.map((c) => (
                    <span key={c.id} className="e-badge">
                      <Icon name="arrowUp" size={12} /> Mène à : {c.year} · {isUnlocked(c.id) ? c.title : 'souvenir flou'}
                    </span>
                  ))}
                  {/* La date de cette salle vient d'une ligne de registre : la voici. */}
                  <a href={`#/controle/${id}`} className="e-badge">
                    <Icon name="shield" size={12} /> D’où vient la date de {node.year} ?
                  </a>
                </div>
              </div>
              <div className="e-note mono" style={{ textAlign: 'right' }}>
                {node.fiche.acteurs}
              </div>
            </article>
            <article className="e-panel cartel">
              <h3><Icon name="flag" size={14} /> Le problème</h3>
              <p>{node.fiche.probleme}</p>
            </article>
            <article className="e-panel cartel">
              <h3><Icon name="bulb" size={14} /> La solution</h3>
              <p>{node.fiche.solution}</p>
            </article>
            <article className="e-panel cartel">
              <h3><Icon name="sparkle" size={14} /> L'impact</h3>
              <p>{node.fiche.impact}</p>
            </article>
          </div>
        </section>

        <section className="room-game" id="jeu" aria-labelledby="titre-jeu">
          <div className="room-game__head">
            <div>
              <p className="e-kicker">Mini-jeu · {node.game.genre}</p>
              <h2 id="titre-jeu">{node.game.title}</h2>
            </div>
            {!isCompleted ? (
              <button className="e-btn" onClick={() => finish('passe')} title="Valider la salle sans terminer le mini-jeu">
                <Icon name="skip" /> Marquer comme terminé
              </button>
            ) : (
              <span className="e-badge e-badge--ok"><Icon name="check" size={14} /> Salle validée</span>
            )}
          </div>
          <Suspense fallback={<div className="e-panel e-panel__body">Chargement du mini-jeu…</div>}>
            <Game onWin={onWin} completed={isCompleted} />
          </Suspense>
        </section>

        {isCompleted && (
          <div className="e-panel room-done">
            <div>
              <strong>Salle terminée.</strong>{' '}
              {children.length > 0 ? (
                <span className="e-note">Ses conséquences : {children.map((c) => `${c.year} · ${c.title}`).join(', ')}.</span>
              ) : (
                <span className="e-note">Vous avez atteint 2046.</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {children.filter((c) => isUnlocked(c.id) && !isDone(c.id)).map((c) => (
                <a key={c.id} href={`#/salle/${c.id}`} className="e-btn e-btn--primary">
                  {c.year} · {c.title} <Icon name="arrowRight" />
                </a>
              ))}
              {id === 'cite' && <a href="#/fin" className="e-btn e-btn--primary">Voir le diplôme <Icon name="trophy" /></a>}
              <a href="#/frise" className="e-btn">Retour à la frise</a>
            </div>
          </div>
        )}
      </main>

      {celebration && (
        <Modal onClose={() => setCelebration(null)} labelledBy="bravo-title">
          <div className="check-burst"><Icon name={celebration.how === 'reussi' ? 'trophy' : 'check'} /></div>
          <h2 id="bravo-title" style={{ textAlign: 'center', fontSize: '1.9rem' }}>
            {celebration.how === 'reussi' ? 'Défi relevé !' : 'Salle validée'}
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--muted)', margin: '10px 0 20px' }}>
            {node.year} · {node.title} rejoint vos souvenirs.
          </p>
          {celebration.unlocked.length > 0 ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <p className="mono" style={{ fontSize: '.8rem', color: 'var(--muted)' }}>Nouveaux souvenirs débloqués</p>
              {celebration.unlocked.map((u) => (
                <button key={u.id} className="btn btn--block" onClick={() => { setCelebration(null); go(`salle/${u.id}`); }}>
                  <span><span className="mono" style={{ opacity: .7 }}>{u.year}</span> · {u.title}</span>
                  <Icon name="arrowRight" />
                </button>
              ))}
              <button className="btn btn--ghost btn--block" onClick={() => { setCelebration(null); go('frise'); }}>
                Voir la frise <Icon name="map" />
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {id === 'cite' ? (
                <button className="btn btn--gold btn--block" onClick={() => { setCelebration(null); go('fin'); }}>
                  Recevoir mon diplôme de 2046 <Icon name="trophy" />
                </button>
              ) : (
                <p style={{ textAlign: 'center', fontSize: '.92rem', color: 'var(--muted)' }}>
                  D'autres causes doivent encore être réunies pour la suite.
                </p>
              )}
              <button className="btn btn--block" onClick={() => { setCelebration(null); go('frise'); }}>
                Retour à la frise <Icon name="map" />
              </button>
              <button className="btn btn--ghost btn--block" onClick={() => setCelebration(null)}>Rester ici</button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
