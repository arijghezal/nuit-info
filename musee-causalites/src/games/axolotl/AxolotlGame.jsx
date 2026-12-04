import { useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { GENES, PHASES, RESULT_TEXT, simulate } from './program.js';

const FAMILY_COLOR = {
  remodelage: '#7f9cff', cicatrice: '#ff8fa6', structure: '#6fd3c0',
  motif: '#f0a6ff', croissance: '#ffc46b', controle: '#9fb4d8',
};

function Limb({ stage, state }) {
  // stage 0..5 : moignon → membre complet
  const grow = Math.min(1, stage / 5);
  const bad = state && state !== 'parfait' && state !== 'ok';
  return (
    <svg viewBox="0 0 240 182" className="ax-limb" role="img" aria-label={`Progression de la régénération : étape ${stage} sur 5`}>
      <defs>
        <linearGradient id="axskin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd3e2" />
          <stop offset="100%" stopColor="#ff9ec0" />
        </linearGradient>
      </defs>

      {/* queue */}
      <path d="M18,80 Q6,58 10,46 Q26,62 34,74z" fill="#ffc0d8" opacity=".85" />
      <path d="M18,86 Q6,106 12,118 Q28,102 34,90z" fill="#ffc0d8" opacity=".85" />
      {/* corps */}
      <path d="M22,83 Q40,60 86,62 Q122,64 132,83 Q122,102 86,104 Q40,106 22,83z" fill="url(#axskin)" />
      {/* tête */}
      <path d="M118,68 Q148,62 160,74 Q164,83 160,92 Q148,104 118,98z" fill="url(#axskin)" />
      <circle cx="146" cy="78" r="3.6" fill="#5a2740" />
      <path d="M140,92 q8,5 16,0" stroke="#e87fa6" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* branchies plumeuses */}
      <g stroke="#ff7fa8" strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d="M120,68 Q116,52 104,44" />
        <path d="M124,66 Q126,48 118,36" />
        <path d="M128,68 Q136,52 134,40" />
        <path d="M122,100 Q120,114 110,124" />
        <path d="M127,100 Q132,114 128,126" />
      </g>
      <g fill="#ffb0cb">
        <circle cx="103" cy="43" r="4" /><circle cx="117" cy="35" r="4" /><circle cx="134" cy="39" r="4" />
        <circle cx="109" cy="125" r="4" /><circle cx="127" cy="127" r="4" />
      </g>
      {/* pattes arrière intactes */}
      <g stroke="#ffb3cd" strokeWidth="7" strokeLinecap="round">
        <path d="M44,100 L36,116" />
        <path d="M74,104 L72,122" />
        <path d="M44,66 L36,52" />
      </g>

      {/* membre avant : le moignon puis la repousse */}
      <g>
        <path d="M96,100 L94,114" stroke={bad ? '#c2185b' : '#ffb3cd'} strokeWidth="8" strokeLinecap="round" />
        {stage === 0 && <circle cx="94" cy="118" r="5" fill="#e4718f" />}
        {stage >= 1 && <circle cx="94" cy={118 + grow * 2} r={5 + grow * 3} fill={bad ? '#c2185b' : '#ffc6dc'} className="ax-blasteme" />}
        {stage >= 2 && (
          <ellipse cx="94" cy={126 + grow * 4} rx={7 + grow * 4} ry={9 + grow * 6} fill={bad ? '#a1114a' : 'url(#axskin)'} className="ax-blasteme" />
        )}
        {stage >= 3 && (
          <g stroke={bad ? '#8e0038' : '#e0719a'} strokeWidth="2" fill="none" opacity={Math.min(1, grow * 1.6)}>
            <path d="M88,132 L86,146" /><path d="M94,134 L94,148" /><path d="M100,132 L103,146" />
          </g>
        )}
        {stage >= 4 && <path d={`M86,132 Q94,${140 + grow * 6} 102,132 L104,${146 + grow * 4} Q94,${154 + grow * 4} 84,${146 + grow * 4}z`} fill="url(#axskin)" />}
        {stage >= 5 && (
          <g stroke="#ff9ec0" strokeWidth="5" strokeLinecap="round">
            <path d="M86,152 L80,160" /><path d="M92,154 L90,162" /><path d="M98,154 L102,162" /><path d="M103,150 L110,157" />
          </g>
        )}
      </g>

      {bad && (
        <text x="120" y="178" textAnchor="middle" className="ax-bad">
          {state === 'tumeur' ? 'prolifération incontrôlée' : state === 'cicatrice' ? 'cicatrice fibreuse' : state === 'difforme' ? 'structure malformée' : 'processus interrompu'}
        </text>
      )}
    </svg>
  );
}

export default function AxolotlGame({ onWin, completed }) {
  const [choices, setChoices] = useState(PHASES.map(() => []));
  const [cursor, setCursor] = useState(0);
  const [result, setResult] = useState(null);
  const [notes, setNotes] = useState(false);

  const phase = PHASES[cursor];
  const picked = choices[cursor];

  const toggle = (g) => {
    setResult(null);
    setChoices((c) => {
      const n = c.map((x) => [...x]);
      const i = n[cursor].indexOf(g);
      if (i >= 0) n[cursor].splice(i, 1);
      else if (n[cursor].length < phase.budget) n[cursor].push(g);
      return n;
    });
  };

  const run = () => {
    const r = simulate(choices);
    setResult(r);
    if (r.complete && !completed) onWin();
  };

  const stage = result ? (result.complete ? 5 : Math.max(0, result.reached - 1)) : cursor;
  const allFilled = choices.every((c, i) => c.length === PHASES[i].budget);

  return (
    <div className="ax">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Projection. Les gènes cités (MMP9, TGF-β1, AEC/FGF8, nAG, Prod1, Shh, Myc, p53, Kazald1) et leurs rôles
          viennent de la recherche réelle sur la régénération de l'axolotl ; l'enchaînement est simplifié et le scénario
          d'application à l'humain reste de la fiction.
        </span>
      </div>

      <div className="ax-timeline" role="tablist" aria-label="Étapes de la régénération">
        {PHASES.map((p, i) => {
          const st = result?.steps[i];
          return (
            <button
              key={p.id}
              role="tab"
              aria-selected={i === cursor}
              className={`ax-step ${i === cursor ? 'is-on' : ''} ${st ? (st.ok ? 'is-ok' : 'is-bad') : ''} ${choices[i].length === p.budget ? 'is-filled' : ''}`}
              onClick={() => { setCursor(i); setResult(null); }}
            >
              <b>{i + 1}</b>
              <span>{p.nom}</span>
            </button>
          );
        })}
      </div>

      <div className="game-grid-2">
        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head">
              <Icon name="dna" size={16} /> {phase.nom}
              <span style={{ flex: 1 }} />
              <span className={`e-badge ${picked.length === phase.budget ? 'e-badge--ok' : ''}`}>
                {picked.length}/{phase.budget} ARN guides
              </span>
            </div>
            <div className="e-panel__body">
              <p style={{ fontSize: '.95rem', marginBottom: 14 }}>{phase.texte}</p>
              <div className="ax-genes">
                {GENES.map((g) => {
                  const on = picked.includes(g.id);
                  const full = !on && picked.length >= phase.budget;
                  return (
                    <button
                      key={g.id}
                      className={`ax-gene ${on ? 'is-on' : ''}`}
                      style={{ '--fam': FAMILY_COLOR[g.famille] }}
                      onClick={() => toggle(g.id)}
                      disabled={full}
                      aria-pressed={on}
                      title={g.role}
                    >
                      <span className="ax-gene__name">{g.nom}</span>
                      <span className="ax-gene__role">{g.role}</span>
                    </button>
                  );
                })}
              </div>
              <div className="row" style={{ marginTop: 14 }}>
                <button className="e-btn" onClick={() => setCursor(Math.max(0, cursor - 1))} disabled={cursor === 0}>
                  <Icon name="arrowLeft" /> Étape précédente
                </button>
                {cursor < PHASES.length - 1 ? (
                  <button className="e-btn e-btn--primary" onClick={() => setCursor(cursor + 1)} disabled={picked.length === 0}>
                    Étape suivante <Icon name="arrowRight" />
                  </button>
                ) : (
                  <button className="e-btn e-btn--primary" onClick={run} disabled={!allFilled}>
                    <Icon name="play" /> Lancer la régénération
                  </button>
                )}
                <button className="e-btn" onClick={() => { setChoices(PHASES.map(() => [])); setResult(null); setCursor(0); }}>
                  <Icon name="refresh" /> Tout effacer
                </button>
              </div>
              {!allFilled && cursor === PHASES.length - 1 && (
                <p className="e-note" style={{ marginTop: 8 }}>
                  Remplissez les {PHASES.length} étapes ({PHASES.map((p, i) => (choices[i].length === p.budget ? '●' : '○')).join(' ')}) avant de lancer.
                </p>
              )}
            </div>
          </div>

          {result && (
            <div className={result.complete ? 'win-banner' : 'e-panel e-panel__body'} role="status">
              <Icon name={result.complete ? 'trophy' : 'x'} size={26} />
              <div>
                <strong>{RESULT_TEXT[result.state]?.titre}</strong>
                <p className="e-note">{RESULT_TEXT[result.state]?.texte}</p>
                {!result.complete && (
                  <ul className="oc-issues" style={{ marginTop: 8 }}>
                    {result.steps[result.steps.length - 1].problems.map((p, i) => (
                      <li key={i} className="oc-issue oc-issue--temp"><Icon name="x" size={14} /><span>{p.msg}</span></li>
                    ))}
                  </ul>
                )}
                {result.complete && result.sideEffects > 0 && (
                  <p className="e-note">{result.sideEffects} activation(s) superflue(s) : en clinique, chaque édition inutile est un risque en plus.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="axolotl" size={16} /> Le patient</div>
            <div className="e-panel__body">
              <Limb stage={stage} state={result ? result.state : 'ok'} />
              <div className="e-meter" style={{ marginTop: 10 }}>
                <span style={{ width: `${(stage / 5) * 100}%`, background: result && !result.complete ? 'var(--e-bad)' : 'var(--e-ok)' }} />
              </div>
              <p className="e-note" style={{ marginTop: 6 }}>
                {result
                  ? result.complete ? 'Membre entièrement reconstruit.' : `Arrêt à l'étape ${result.reached} sur ${PHASES.length}.`
                  : `Étape ${cursor + 1} sur ${PHASES.length} en préparation.`}
              </p>
            </div>
          </div>

          <div className="e-panel">
            <div className="e-panel__head">
              <Icon name="book" size={16} /> Carnet de laboratoire
              <span style={{ flex: 1 }} />
              <button className="e-btn e-btn--sm" onClick={() => setNotes(!notes)}>{notes ? 'Masquer' : 'Consulter'}</button>
            </div>
            {notes && (
              <div className="e-panel__body">
                <ul className="ax-notes">
                  <li><strong>Un axolotl ne cicatrise pas.</strong> Il garde la plaie « ouverte » assez longtemps pour reconstruire : la cicatrisation rapide est l'ennemie de la régénération.</li>
                  <li><strong>Les nerfs commandent.</strong> Sans innervation (nAG), le blastème se forme puis disparaît.</li>
                  <li><strong>Position d'abord, croissance ensuite.</strong> Prod1 et Shh définissent quoi reconstruire, avant que Myc ne fasse grossir.</li>
                  <li><strong>p53 reste actif.</strong> Chez l'axolotl, le contrôle anti-tumoral fonctionne pendant toute la repousse : c'est la clé de sa résistance au cancer.</li>
                  <li><strong>Il faut savoir s'arrêter.</strong> Kazald1 et le retour de TGF-β1 referment le chantier.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
