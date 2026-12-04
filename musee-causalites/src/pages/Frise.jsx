import { useMemo } from 'react';
import { Topbar, Footer, Modal } from '../components/Layout.jsx';
import Icon, { NODE_ICON } from '../components/Icon.jsx';
import { ISOLATED, NODES, NODE_BY_ID, STATUS_LABEL } from '../data/nodes.js';
import { useProgress } from '../state/progress.jsx';
import moonNavy from '../assets/moon-navy.png';

const H = 1700;
const PAD = 110;
const yOf = (year) => PAD + ((2046 - year) / 40) * (H - PAD * 2);
const LANES = [23, 50, 77];
const TICKS = [2006, 2010, 2014, 2018, 2022, 2026, 2030, 2034, 2038, 2042, 2046];

function NodeCard({ n, style, compact = false }) {
  const { isDone, isUnlocked, pushToast } = useProgress();
  const done = isDone(n.id);
  const open = isUnlocked(n.id);
  const missing = n.causes.filter((c) => !isDone(c)).map((c) => NODE_BY_ID[c].title);
  const past = n.year < 2026;

  const cls = `node node--${n.era} ${past ? 'node--past' : 'node--future'} ${open ? '' : 'is-locked'}`;
  const inner = (
    <>
      <div className="node__card">
        <span className="node__icon"><Icon name={NODE_ICON[n.id]} size={24} /></span>
        <span>
          <span className="node__year">{n.year} · {STATUS_LABEL[n.status]}</span>
          <span className="node__title" style={{ display: 'block' }}>{open ? n.title : 'Souvenir flou…'}</span>
          <span className="node__era">{open ? n.game.title : n.eraLabel}</span>
        </span>
      </div>
      <span className={`node__state node__state--${done ? 'done' : open ? 'open' : 'lock'}`}>
        <Icon name={done ? 'check' : open ? 'play' : 'lock'} stroke={done ? 3 : 2} />
      </span>
      {!open && !compact && <span className="node__lockinfo">Nécessite : {missing.join(' + ')}</span>}
      {!open && compact && <span className="node__lockinfo">Nécessite : {missing.join(' + ')}</span>}
    </>
  );

  if (!open) {
    return (
      <button
        type="button"
        className={cls}
        style={{ ...style, background: 'none', border: 0, padding: 0, textAlign: 'left' }}
        aria-label={`${n.year} : souvenir flou, verrouillé. Nécessite ${missing.join(' et ')}. Cliquez pour savoir comment l'ouvrir.`}
        onClick={() =>
          pushToast({ icon: 'lock', title: 'Souvenir encore flou', text: `Terminez d'abord : ${missing.join(' + ')}` })
        }
      >
        {inner}
      </button>
    );
  }
  return (
    <a
      href={`#/salle/${n.id}`}
      className={cls}
      style={style}
      aria-label={`${n.year}, ${n.title}, ${n.game.title}${done ? ', terminée' : ', ouverte'}`}
    >
      {inner}
    </a>
  );
}

export default function Frise() {
  const { isDone, seenIntro, markIntro, doneCount, total } = useProgress();

  const stars = useMemo(() => {
    let s = 7;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: 70 }, () => ({ left: rnd() * 100, top: rnd() * 100, d: rnd() * 3 }));
  }, []);

  const edges = NODES.flatMap((n) =>
    n.causes.map((c) => {
      const a = NODE_BY_ID[c];
      const x1 = LANES[a.lane];
      const y1 = yOf(a.year) - 34;
      const x2 = LANES[n.lane];
      const y2 = yOf(n.year) + 34;
      const my = (y1 + y2) / 2;
      const active = isDone(c);
      const flow = active && !isDone(n.id);
      const region = n.year > 2026 && a.year > 2026 ? 'is-future' : 'is-past';
      return (
        <path
          key={`${c}-${n.id}`}
          d={`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
          className={`frise__edge ${active ? 'is-active' : `is-idle ${region}`} ${flow ? 'is-flow' : ''}`}
          vectorEffect="non-scaling-stroke"
        />
      );
    }),
  );

  const byYearDesc = [...NODES].sort((a, b) => b.year - a.year);

  return (
    <div className="frise-page">
      <a href="#contenu" className="skip-link">Aller au contenu</a>
      <Topbar />
      <main id="contenu">
        <section className="frise-head">
          <div className="stars" aria-hidden="true" style={{ height: '100%' }}>
            {stars.slice(0, 30).map((st, i) => (
              <i key={i} style={{ left: `${st.left}%`, top: `${st.top}%`, animationDelay: `${st.d}s` }} />
            ))}
          </div>
          <p className="mono" style={{ color: 'var(--gold)', fontSize: '.85rem' }}>Le temps monte ↑ · la causalité ouvre les portes</p>
          <h1>La frise des causalités</h1>
          <p>
            En bas, le passé réel (2006–2022). En haut, le futur entrevu (2031–2046).
            Une salle s'ouvre quand <strong style={{ color: '#fff' }}>toutes ses causes</strong> sont terminées.
          </p>
          <div className="frise-legend">
            <span className="chip"><Icon name="play" size={12} /> Ouverte</span>
            <span className="chip"><Icon name="check" size={12} /> Terminée</span>
            <span className="chip"><Icon name="lock" size={12} /> Souvenir flou</span>
            <span className="chip mono">{doneCount}/{total} salles</span>
            <a href="#/controle" className="ct-verif ct-verif--sombre">
              <Icon name="shield" /> Vérifier ce total
            </a>
          </div>
          {isDone('cite') && (
            <p style={{ marginTop: 20 }}>
              <a href="#/fin" className="btn btn--gold">Voir votre diplôme de 2046 <Icon name="trophy" /></a>
            </p>
          )}
        </section>

        <div
          className="frise-wrap"
          style={{
            background: `radial-gradient(700px 260px at 50% 0%, rgba(246,210,120,.35), transparent 70%),
              linear-gradient(180deg, #0a1430 0%, #152651 ${(yOf(2026) / H) * 100 - 0.2}%, var(--bg) ${(yOf(2026) / H) * 100 + 0.2}%, var(--bg) 100%)`,
          }}
        >
          <div className="frise" style={{ height: H }}>
            <div className="stars" aria-hidden="true">
              {stars.map((st, i) => (
                <i key={i} style={{ left: `${st.left}%`, top: `${st.top}%`, animationDelay: `${st.d}s` }} />
              ))}
            </div>
            <div className="frise__axis" aria-hidden="true">
              {TICKS.map((t) => (
                <span key={t} className={`frise__tick ${t > 2026 ? 'is-future' : 'is-past'}`} style={{ top: yOf(t) }}>
                  {t}
                </span>
              ))}
            </div>
            <svg className="frise__svg" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
              {edges}
            </svg>
            <div className="frise__now" style={{ top: yOf(2026) }}>
              <span className="frise__now-badge">
                <img src={moonNavy} alt="" />
                2026 · La Nuit de l'Info, 20ᵉ édition
              </span>
            </div>
            {NODES.map((n) => (
              <NodeCard key={n.id} n={n} style={{ left: `${LANES[n.lane]}%`, top: yOf(n.year) }} />
            ))}
            {/* Le nœud isolé : une voie parallèle, que nulle flèche ne touche. */}
            <div className="annexe-rail" style={{ top: yOf(2046) - 30, height: yOf(2006) - yOf(2046) + 60 }} aria-hidden="true">
              <span className="annexe-rail__bar" />
              <span className="annexe-rail__txt">hors chaîne causale · 2006 → 2046</span>
            </div>
          </div>

          <section className="annexe-bloc" aria-labelledby="annexe-titre">
            <p className="annexe-bloc__kicker">
              <Icon name="unlock" size={13} /> Salle annexe · aucune cause, aucune conséquence
            </p>
            <a href="#/annexe" className="annexe-bloc__card">
              <span className="annexe-bloc__ic"><Icon name="book" size={26} /></span>
              <span className="annexe-bloc__txt">
                <strong id="annexe-titre">{ISOLATED.title}</strong>
                <span className="annexe-bloc__an">2006 → 2046 · {ISOLATED.game.genre}</span>
                <span className="annexe-bloc__desc">{ISOLATED.short}. {ISOLATED.because}</span>
              </span>
              <span className="annexe-bloc__go"><Icon name="arrowRight" /></span>
            </a>
          </section>

          <ol className="frise-list" aria-label="Salles, de la plus récente à la plus ancienne">
            {byYearDesc.map((n, i) => (
              <li key={n.id}>
                {byYearDesc[i - 1]?.year > 2026 && n.year < 2026 && (
                  <p className="frise-list__now" style={{ margin: '6px 0 18px' }}>
                    <span className="frise__now-badge">2026 · aujourd'hui</span>
                  </p>
                )}
                <NodeCard n={n} compact />
              </li>
            ))}
          </ol>
        </div>
      </main>
      <div className="frise-foot"><Footer /></div>

      {!seenIntro && (
        <Modal onClose={markIntro} labelledBy="intro-title">
          <div className="check-burst" style={{ background: 'var(--gold)', color: 'var(--navy)' }}>
            <Icon name="map" />
          </div>
          <h2 id="intro-title" style={{ fontSize: '1.9rem', textAlign: 'center' }}>Bienvenue dans la frise</h2>
          <ul style={{ margin: '18px 0 24px', paddingLeft: 20, color: 'var(--navy-3)', display: 'grid', gap: 8 }}>
            <li>Le temps monte : <strong>2006 en bas, 2046 en haut</strong>.</li>
            <li>Trois salles sont ouvertes dès le départ : <strong>le cloud (2006), CRISPR (2012) et AlphaGo (2016)</strong>.</li>
            <li>Terminez le cloud <em>et</em> AlphaGo pour faire naître l'IA générative de 2022, puis le futur se dévoile.</li>
            <li>Un mini-jeu vous bloque ? Utilisez <strong>« Marquer comme terminé »</strong>.</li>
            <li>À droite de la frise, une <strong>salle annexe</strong> traverse les quarante ans sans être reliée à rien.</li>
          </ul>
          <button className="btn btn--block" onClick={markIntro} autoFocus>
            Continuer <Icon name="arrowRight" />
          </button>
        </Modal>
      )}
    </div>
  );
}
