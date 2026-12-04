import { useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { LIMITS, MISSIONS, STEP, checkConstraints, evaluate } from './model.js';
import { nb } from '../../format.js';

const fmt = (v, unit) => {
  if (typeof v !== 'number') return String(v);
  const n = nb(v, v >= 100 ? 0 : v >= 10 ? 1 : 2);
  return `${n}${unit ? ' ' + unit : ''}`;
};

function Slider({ label, hint, value, onChange, min, max, step = 1, unit }) {
  return (
    <div className="ll-ctrl">
      <div className="ll-ctrl__top">
        <label htmlFor={`ll-${label}`}>{label}</label>
        <output className="mono">{value}{unit ? ` ${unit}` : ''}</output>
      </div>
      <input
        id={`ll-${label}`} className="e-range" type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="e-note">{hint}</p>}
    </div>
  );
}

function ArchDiagram({ a, m }) {
  const L = Math.min(a.couches, 10);
  const w = Math.max(40, Math.min(150, a.dim / 9));
  return (
    <div className="ll-arch" aria-hidden="true">
      <div className="ll-arch__io">Tokens · vocab {(a.vocab / 1000).toFixed(0)}k</div>
      <div className="ll-arch__embed" style={{ width: w }}>Embeddings {a.dim}</div>
      <div className="ll-arch__stack">
        {Array.from({ length: L }, (_, i) => (
          <div key={i} className="ll-arch__layer" style={{ width: w }}>
            <span className="ll-arch__attn">
              {Array.from({ length: Math.min(a.heads, 12) }, (_, h) => <i key={h} />)}
            </span>
            <span className="ll-arch__ffn" style={{ height: 6 + a.ffn * 2 }} />
          </div>
        ))}
        {a.couches > 10 && <div className="ll-arch__more">+ {a.couches - 10} couches</div>}
      </div>
      <div className="ll-arch__io">Sortie · {nb(m.paramsM, 1)} M paramètres</div>
    </div>
  );
}

export default function LlmGame({ onWin, completed }) {
  const [mi, setMi] = useState(0);
  const mission = MISSIONS[mi];
  const [a, setA] = useState(mission.start);
  const [run, setRun] = useState(null);
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState([]);
  const [showHint, setShowHint] = useState(false);

  const m = useMemo(() => evaluate(a), [a]);
  const checks = useMemo(() => checkConstraints(mission, m, a), [mission, m, a]);
  const allPass = checks.every((c) => c.pass);
  const set = (k) => (v) => { setA((x) => ({ ...x, [k]: v })); setRun(null); };

  const loadMission = (i) => {
    setMi(i);
    setA(MISSIONS[i].start);
    setRun(null);
    setShowHint(false);
  };

  const evaluateNow = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      const res = { checks, qualite: m.qualite, allPass };
      setRun(res);
      if (allPass && !solved.includes(mission.id)) {
        setSolved((s) => [...s, mission.id]);
        if (!completed) onWin();
      }
    }, 700);
  };

  return (
    <div className="ll">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Aucun modèle n'est réellement entraîné ici. Le comptage des paramètres suit les formules exactes du Transformer
          (vérifié sur GPT-2 : 124 M), et la qualité est une estimation inspirée des lois d'échelle.
          Satisfaites <strong>une mission</strong> pour valider la salle.
        </span>
      </div>

      <div className="e-tabs" style={{ marginBottom: 12 }}>
        {MISSIONS.map((ms, i) => (
          <button key={ms.id} className={`e-btn e-btn--sm ${i === mi ? 'e-btn--on' : ''}`} onClick={() => loadMission(i)}>
            {solved.includes(ms.id) ? <Icon name="check" size={13} stroke={3} /> : <Icon name={ms.icon} size={13} />} {ms.title}
          </button>
        ))}
      </div>

      <div className="ll-grid">
        <div className="e-panel">
          <div className="e-panel__head"><Icon name="flag" size={16} /> Cahier des charges</div>
          <div className="e-panel__body stack" style={{ gap: 12 }}>
            <p style={{ fontSize: '.93rem' }}>{mission.brief}</p>
            <div className="stack" style={{ gap: 8 }}>
              {checks.map((c) => (
                <div key={c.id} className={`ll-check ${c.pass ? 'is-pass' : 'is-fail'}`}>
                  <Icon name={c.pass ? 'check' : 'x'} size={15} stroke={3} />
                  <span>{c.label}</span>
                  <strong className="mono">{fmt(c.value, c.unit)}</strong>
                </div>
              ))}
            </div>
            {showHint ? (
              <p className="e-sub cl-hint"><Icon name="bulb" size={15} /> {mission.hint}</p>
            ) : (
              <button className="e-btn e-btn--sm" onClick={() => setShowHint(true)}><Icon name="bulb" /> Indice</button>
            )}
            <div className="row">
              <button className="e-btn e-btn--primary" onClick={evaluateNow} disabled={busy}>
                <Icon name="play" /> {busy ? 'Évaluation…' : 'Lancer l’évaluation'}
              </button>
              <button className="e-btn" onClick={() => { setA(mission.start); setRun(null); }}><Icon name="refresh" /> Réinitialiser</button>
            </div>
            {run && (
              <div className={run.allPass ? 'win-banner' : 'e-sub'} style={{ padding: 12 }} role="status">
                <Icon name={run.allPass ? 'trophy' : 'x'} size={22} />
                <div>
                  <strong>{run.allPass ? 'Architecture validée !' : 'Contraintes non satisfaites'}</strong>
                  <p className="e-note">
                    {run.allPass
                      ? `Qualité obtenue : ${nb(run.qualite, 1)}/100. Essayez de faire mieux, ou passez à la mission suivante.`
                      : `${run.checks.filter((c) => !c.pass).length} contrainte(s) encore en échec.`}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="e-panel">
          <div className="e-panel__head"><Icon name="layers" size={16} /> Architecture</div>
          <div className="e-panel__body stack" style={{ gap: 14 }}>
            <Slider label="Couches" value={a.couches} onChange={set('couches')} min={LIMITS.couches[0]} max={LIMITS.couches[1]}
              hint="Profondeur : chaque couche ajoute attention + réseau feed-forward." />
            <Slider label="Dimension" value={a.dim} onChange={set('dim')} min={LIMITS.dim[0]} max={LIMITS.dim[1]} step={STEP.dim} unit=""
              hint="Largeur du modèle. Les paramètres croissent avec son carré." />
            <Slider label="Têtes d'attention" value={a.heads} onChange={set('heads')} min={LIMITS.heads[0]} max={LIMITS.heads[1]}
              hint={`Dimension par tête : ${nb(a.dim / a.heads, 1)} ${m.divisible ? '' : '· ⚠ dimension non divisible par le nombre de têtes'}`} />
            <Slider label="Multiplicateur FFN" value={a.ffn} onChange={set('ffn')} min={LIMITS.ffn[0]} max={LIMITS.ffn[1]} unit="×"
              hint="Taille du réseau feed-forward interne. Le standard est 4×." />
            <Slider label="Vocabulaire" value={a.vocab} onChange={set('vocab')} min={LIMITS.vocab[0]} max={LIMITS.vocab[1]} step={STEP.vocab} unit="tokens" />
            <Slider label="Contexte" value={a.contexte} onChange={set('contexte')} min={LIMITS.contexte[0]} max={LIMITS.contexte[1]} step={STEP.contexte} unit="tokens"
              hint="L'attention coûte le carré de cette valeur." />
            <div className="ll-ctrl">
              <div className="ll-ctrl__top"><span>Précision des poids</span></div>
              <div className="row" style={{ gap: 6 }}>
                {['fp32', 'fp16', 'int8'].map((p) => (
                  <button key={p} className={`e-btn e-btn--sm ${a.precision === p ? 'e-btn--on' : ''}`} onClick={() => set('precision')(p)}>{p}</button>
                ))}
              </div>
              <p className="e-note">int8 divise la taille par 4 mais dégrade un peu la qualité.</p>
            </div>
            <label className="row go-toggle">
              <input type="checkbox" checked={a.partageEmbeddings} onChange={(e) => set('partageEmbeddings')(e.target.checked)} />
              <span>Partager les embeddings d'entrée et de sortie</span>
            </label>
          </div>
        </div>

        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="gauge" size={16} /> Mesures</div>
            <div className="e-panel__body stack" style={{ gap: 10 }}>
              <div className="ll-quality">
                <div className="ll-ctrl__top"><span>Qualité estimée</span><strong className="mono">{nb(m.qualite, 1)}</strong></div>
                <div className="e-meter"><span style={{ width: `${m.qualite}%`, background: m.qualite >= 70 ? 'var(--e-ok)' : m.qualite >= 50 ? 'var(--e-warn)' : 'var(--e-bad)' }} /></div>
              </div>
              <dl className="cl-metrics">
                <div><dt>Paramètres</dt><dd>{nb(m.paramsM, 1)} M</dd></div>
                <div><dt>Poids</dt><dd>{nb(m.poidsMo)} Mo</dd></div>
                <div><dt>Mémoire totale</dt><dd>{nb(m.memoireMo)} Mo</dd></div>
                <div><dt>Calcul</dt><dd>{nb(m.gflops, 1)} GFLOP</dd></div>
                <div><dt>Dim. par tête</dt><dd>{nb(m.dHead, 1)}</dd></div>
                <div><dt>Attention / FFN</dt><dd>{nb(m.params.attention / 1e6, 1)} / {nb(m.params.ffn / 1e6, 1)} M</dd></div>
              </dl>
              <div className="ll-split" aria-hidden="true">
                {[['Attention', m.params.attention], ['FFN', m.params.ffn], ['Embeddings', m.params.embeddings]].map(([k, v]) => (
                  <span key={k} style={{ flexGrow: Math.max(v, 1) }} title={`${k} : ${nb(v / 1e6, 1)} M`}>{k}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="chip" size={16} /> Schéma</div>
            <div className="e-panel__body"><ArchDiagram a={a} m={m} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
