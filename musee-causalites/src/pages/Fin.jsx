import logo from '../assets/logo-nuit-info-2026.png';
import moonGold from '../assets/moon-gold.png';
import Icon, { NODE_ICON } from '../components/Icon.jsx';
import { NODES } from '../data/nodes.js';
import { useProgress } from '../state/progress.jsx';

export default function Fin() {
  const { done, reset } = useProgress();
  const reussis = NODES.filter((n) => done[n.id] === 'reussi').length;
  const all = NODES.every((n) => done[n.id]);
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="fin">
      <div className="fin__inner">
        <img src={moonGold} alt="" style={{ width: 90, margin: '0 auto 20px' }} />
        <p className="mono" style={{ color: 'var(--gold)' }}>Lever du soleil · 2046</p>
        <h1>{all ? 'Vos souvenirs du futur sont intacts.' : 'Le futur est encore incomplet.'}</h1>
        <p style={{ color: '#c7d1ef', maxWidth: '58ch', margin: '16px auto 0', fontSize: '1.1rem' }}>
          Du cloud de 2006 à la Cité de 2046, chaque réussite en a rendu une autre possible.
          L'avenir entrevu n'est pas écrit : il se construit, cause après cause.
        </p>

        <div className="fin__cert" role="region" aria-label="Diplôme">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <img src={logo} alt="La Nuit de l'Info 2026" style={{ height: 54 }} />
            <span className="tag">{date}</span>
          </div>
          <p className="mono" style={{ marginTop: 28, color: 'var(--muted)', fontSize: '.85rem' }}>Diplôme</p>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', letterSpacing: '-0.04em' }}>Nuitudiant·e du futur</h2>
          <p style={{ marginTop: 10, color: 'var(--navy-3)' }}>
            A parcouru les huit salles du Musée des Causalités et relevé <strong>{reussis}</strong> défi{reussis > 1 ? 's' : ''} sur 8 sans raccourci.
          </p>
          <div className="fin__chain">
            {NODES.map((n, i) => (
              <span key={n.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className={`chip ${done[n.id] === 'reussi' ? 'chip--navy' : done[n.id] ? '' : 'chip--line'}`}>
                  <Icon name={NODE_ICON[n.id]} size={14} /> {n.year}
                </span>
                {i < NODES.length - 1 && <Icon name="arrowRight" size={14} />}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 30, flexWrap: 'wrap' }}>
          <a href="#/frise" className="btn btn--gold">Revoir la frise <Icon name="map" /></a>
          <button className="btn btn--ghost" onClick={() => window.print()}>Imprimer le diplôme</button>
          <button
            className="btn btn--ghost"
            onClick={() => { if (window.confirm('Effacer toute la progression ?')) { reset(); window.location.hash = '#/'; } }}
          >
            Recommencer le voyage
          </button>
        </div>
      </div>
    </div>
  );
}
