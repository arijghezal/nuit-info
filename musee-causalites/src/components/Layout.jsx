import { useEffect, useRef } from 'react';
import logo from '../assets/logo-nuit-info-2026.png';
import Icon from './Icon.jsx';
import { useProgress } from '../state/progress.jsx';
import { decisionEnVigueur, useControle } from '../state/controle.js';

export function Sparkle({ size = 18, className = '', style }) {
  return (
    <svg className={`sparkle ${className}`} style={style} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0c.7 6.3 3.2 9.4 12 12-8.8 2.6-11.3 5.7-12 12-.7-6.3-3.2-9.4-12-12C8.8 9.4 11.3 6.3 12 0z" fill="currentColor" />
    </svg>
  );
}

export function Topbar({ dark = false, children }) {
  const { doneCount, total } = useProgress();
  // Témoin de contrôle : visible sur toutes les pages tant qu'une anomalie
  // rejouée n'a pas été tranchée en faveur de la correction.
  const { scenario, journal } = useControle();
  const enCours = scenario && decisionEnVigueur(journal, `scenario:${scenario}`)?.decision !== 'acceptee';
  return (
    <header className={`topbar ${dark ? 'topbar--dark' : ''}`}>
      <div className="container topbar__inner">
        <a href="#/" className="topbar__brand" aria-label="Accueil du Musée des Causalités">
          <img src={logo} alt="La Nuit de l'Info 2026, 20e édition" className="topbar__logo" />
          <span className="topbar__title hide-sm">
            Musée des Causalités
            <small>2006 → 2046</small>
          </span>
        </a>
        <span className="topbar__spacer" />
        <nav className="topbar__nav" aria-label="Navigation principale">
          {children}
          {enCours && (
            <a href="#/controle" className="ct-temoin" title="Une incohérence de données est rejouée et n'a pas été tranchée">
              <Icon name="alert" /> <span className="hide-sm">Contrôle en cours</span>
            </a>
          )}
          <a href="#/frise" className="btn btn--ghost btn--sm">
            <Icon name="map" /> <span className="hide-sm">La frise</span>
          </a>
          <a
            href="#/controle"
            className="progress-pill"
            style={{ textDecoration: 'none' }}
            title={`${doneCount} salles terminées sur ${total} recensées — d'où vient ce total ?`}
          >
            <span className="mono">{doneCount}/{total}</span>
            <span className="progress-pill__bar" aria-hidden="true">
              <span style={{ width: `${(doneCount / total) * 100}%` }} />
            </span>
            <Icon name="shield" size={14} aria-hidden="true" />
            <span className="sr-only">Contrôler l’origine de ce total</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span>Organisé par</span>
        <img src={logo} alt="La Nuit de l'Info 2026" />
        <span className="spacer" />
        <span className="mono" style={{ fontSize: '.8rem' }}>Du coucher au lever du soleil · 3–4 déc. 2026</span>
      </div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useProgress();
  return (
    <div className="toast-zone" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span className="toast__icon"><Icon name={t.icon || 'check'} /></span>
          <div>
            <strong>{t.title}</strong>
            {t.text && <span>{t.text}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Modal({ onClose, children, labelledBy }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} ref={ref}>
        {children}
      </div>
    </div>
  );
}
