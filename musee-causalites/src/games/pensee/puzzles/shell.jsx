import Icon from '../../../components/Icon.jsx';

/** Cadre commun à tous les défis : titre, compétence travaillée, contenu. */
export function Defi({ titre, competence, intro, children, pied }) {
  return (
    <div className="lht-defi">
      <header className="lht-defi__head">
        <div>
          <p className="lht-kicker">{competence}</p>
          <h3>{titre}</h3>
        </div>
      </header>
      {intro && <p className="lht-defi__intro">{intro}</p>}
      <div className="lht-defi__body">{children}</div>
      {pied && <footer className="lht-defi__foot">{pied}</footer>}
    </div>
  );
}

/** Carte sélectionnable (indice, preuve, principe, option…). */
export function Carte({ on, bad, ok, onClick, titre, texte, meta, icon, disabled }) {
  return (
    <button
      type="button"
      className={`lht-carte ${on ? 'is-on' : ''} ${bad ? 'is-bad' : ''} ${ok ? 'is-ok' : ''}`}
      onClick={onClick}
      aria-pressed={on}
      disabled={disabled}
    >
      {icon && <span className="lht-carte__icon"><Icon name={icon} size={16} /></span>}
      <span className="lht-carte__txt">
        <strong>{titre}</strong>
        {texte && <span>{texte}</span>}
        {meta && <em className="lht-carte__meta">{meta}</em>}
      </span>
      {on && <Icon name="check" size={14} stroke={3} />}
    </button>
  );
}

/** Retour de résolution : ce qui a marché, ce qui a manqué. */
export function Bilan({ reussi, titre, texte, points = [], onSuite, labelSuite = 'Continuer' }) {
  return (
    <div className={`lht-bilan ${reussi ? 'is-ok' : 'is-ko'}`} role="status">
      <div className="lht-bilan__icon"><Icon name={reussi ? 'trophy' : 'info'} size={22} /></div>
      <div>
        <strong>{titre}</strong>
        {texte && <p>{texte}</p>}
        {points.length > 0 && (
          <ul className="lht-bilan__list">
            {points.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        )}
        {onSuite && (
          <button className="e-btn e-btn--primary" style={{ marginTop: 12 }} onClick={onSuite}>
            {labelSuite} <Icon name="arrowRight" />
          </button>
        )}
      </div>
    </div>
  );
}

/** Étiquette de type d'information (section 20 : Fait · Opinion · Incertain). */
export function TypeInfo({ type }) {
  if (!type) return null;
  const map = { fait: ['Fait', 'ok'], opinion: ['Opinion', 'warn'], incertain: ['Incertain', 'bad'] };
  const [txt, cl] = map[type] ?? [];
  if (!txt) return null;
  return <span className={`lht-type lht-type--${cl}`}>{txt}</span>;
}

/** Indicateur de confiance d'AURA (section 17). */
export function Confiance({ v }) {
  if (v == null) return null;
  return (
    <span className={`lht-conf ${v >= 90 ? 'is-haut' : v >= 60 ? 'is-moyen' : 'is-bas'}`} title="Indice de confiance annoncé par AURA">
      confiance {v} %
    </span>
  );
}

export function Aura({ children, conf }) {
  return (
    <div className="lht-aura">
      <span className="lht-aura__orb" aria-hidden="true" />
      <div>
        <p className="lht-aura__nom">AURA <Confiance v={conf} /></p>
        <p className="lht-aura__txt">{children}</p>
      </div>
    </div>
  );
}
