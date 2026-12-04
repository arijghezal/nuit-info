import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { SCENARIOS } from './scenarios.js';
import { simulate, NODES } from './sim.js';
import { nb } from '../../format.js';

const SCORE_LABELS = [
  ['securite', 'Sécurité', 'shield'],
  ['disponibilite', 'Disponibilité', 'globe'],
  ['performance', 'Performance', 'gauge'],
  ['cout', 'Coût', 'coin'],
];

function Editor({ value, onChange, errorLine, label }) {
  const taRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = value.split('\n').length;
  const onKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const { selectionStart: s, selectionEnd: en } = ta;
      const next = value.slice(0, s) + '  ' + value.slice(en);
      onChange(next);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 2; });
    }
  };
  return (
    <div className="cl-editor e-code">
      <div className="cl-editor__gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={errorLine === i + 1 ? 'is-error' : ''}>{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={taRef}
        className="cl-editor__ta"
        spellCheck={false}
        value={value}
        aria-label={`Éditeur du fichier ${label}`}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={(e) => { if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop; }}
      />
    </div>
  );
}

function Architecture({ prod, scenario }) {
  const m = prod?.ok ? prod.metrics : null;
  const failed = new Set(scenario.failed);
  const col = (good) => (m ? (good ? 'var(--e-ok)' : 'var(--e-bad)') : 'var(--e-muted)');
  const nodeX = [50, 130, 210];
  return (
    <svg viewBox="0 0 260 300" className="cl-arch" role="img" aria-label="Schéma de l'architecture du cluster">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
        </marker>
      </defs>
      {/* Internet */}
      <g>
        <rect x="90" y="6" width="80" height="26" rx="13" className="cl-arch__box" />
        <text x="130" y="23" textAnchor="middle">Internet</text>
      </g>
      <line x1="130" y1="32" x2="130" y2="52" stroke={col(m?.webReachable)} strokeWidth="2" />
      <rect x="70" y="52" width="120" height="22" rx="4" className="cl-arch__box" />
      <text x="130" y="67" textAnchor="middle">Pare-feu</text>
      <line x1="130" y1="74" x2="130" y2="92" stroke={col(m?.webReachable)} strokeWidth="2" />
      <rect x="70" y="92" width="120" height="24" rx="6" className="cl-arch__box" />
      <text x="130" y="108" textAnchor="middle">Load balancer {m && (m.healthCheckValid ? '♥' : '')}</text>
      {NODES.map((n, i) => {
        const isFailed = failed.has(n.name);
        const routed = m ? m.routed.includes(n.name) : true;
        const reps = m ? m.perNode[n.name] : 0;
        return (
          <g key={n.name}>
            {routed && (
              <line x1="130" y1="116" x2={nodeX[i]} y2="146" stroke={m ? (isFailed ? 'var(--e-bad)' : 'var(--e-ok)') : 'var(--e-muted)'} strokeWidth="2" strokeDasharray={isFailed ? '4 3' : undefined} />
            )}
            <rect x={nodeX[i] - 34} y="146" width="68" height="54" rx="6" className={`cl-arch__box ${isFailed ? 'is-failed' : ''}`} />
            <text x={nodeX[i]} y="162" textAnchor="middle">{n.name}</text>
            {isFailed ? (
              <text x={nodeX[i]} y="186" textAnchor="middle" className="cl-arch__bad">EN PANNE</text>
            ) : (
              Array.from({ length: Math.min(reps, 8) }, (_, k) => (
                <circle key={k} cx={nodeX[i] - 21 + (k % 4) * 14} cy={178 + Math.floor(k / 4) * 12} r="4.5" className="cl-arch__rep" />
              ))
            )}
          </g>
        );
      })}
      {/* BDD & stockage */}
      <line x1="90" y1="200" x2="70" y2="236" stroke={col(m?.apiReachesDb)} strokeWidth="2" />
      <line x1="170" y1="200" x2="190" y2="236" stroke="var(--e-muted)" strokeWidth="2" />
      <rect x="20" y="236" width="100" height="40" rx="8" className="cl-arch__box" />
      <text x="70" y="254" textAnchor="middle">PostgreSQL</text>
      <text x="70" y="268" textAnchor="middle" className="cl-arch__small">{m ? (m.dbTls ? 'TLS ✓' : 'TLS ✗') : ''}</text>
      <rect x="140" y="236" width="100" height="40" rx="8" className="cl-arch__box" />
      <text x="190" y="254" textAnchor="middle">Stockage</text>
      <text x="190" y="268" textAnchor="middle" className="cl-arch__small">{m ? (m.personalPublic ? 'exports publics !' : 'exports privés') : ''}</text>
      {m?.dbExposed && (
        <path d="M90,19 C10,40 6,200 40,236" fill="none" stroke="var(--e-bad)" strokeWidth="2.5" strokeDasharray="5 4" />
      )}
      {m?.personalPublic && (
        <path d="M170,19 C250,40 256,200 222,236" fill="none" stroke="var(--e-bad)" strokeWidth="2.5" strokeDasharray="5 4" />
      )}
      {m?.sshExposed && (
        <text x="6" y="140" className="cl-arch__bad">SSH ouvert</text>
      )}
    </svg>
  );
}

export default function CloudGame({ onWin, completed }) {
  const [sid, setSid] = useState(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === sid);
  const [files, setFiles] = useState(scenario.files);
  const [active, setActive] = useState('services.yaml');
  const [prod, setProd] = useState(() => simulate(scenario.files, scenario));
  const [deployLog, setDeployLog] = useState([]);
  const [deploying, setDeploying] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [tab, setTab] = useState('logs');
  const [hints, setHints] = useState(0);
  const [solved, setSolved] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('cloud-solved') || '[]'); } catch { return []; }
  });
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const loadScenario = (id) => {
    const s = SCENARIOS.find((x) => x.id === id);
    setSid(id);
    setFiles(s.files);
    setActive('services.yaml');
    setProd(simulate(s.files, s));
    setDeployLog([]);
    setTestResult(null);
    setHints(0);
    setTab('logs');
  };

  const draft = useMemo(() => simulate(files, scenario), [files, scenario]);
  const dirty = Object.keys(files).filter((f) => files[f] !== scenario.files[f]);

  const deploy = () => {
    setDeploying(true);
    setTestResult(null);
    setTab('logs');
    const res = simulate(files, scenario);
    const lines = ['$ cluster deploy --tous-les-fichiers'];
    if (!res.ok) {
      lines.push(`✗ ${res.error.file}${res.error.line ? ` (ligne ${res.error.line})` : ''} : ${res.error.message}`);
      lines.push('✗ Déploiement annulé, la production n’a pas été modifiée.');
    } else {
      Object.keys(files).forEach((f) => lines.push(`✓ ${f} validé${dirty.includes(f) ? ' (modifié)' : ''}`));
      lines.push('✓ Déploiement terminé. Nouvelles métriques de production :');
      res.logs.forEach((l) => lines.push(l));
    }
    timer.current = setTimeout(() => {
      setDeploying(false);
      setDeployLog(lines);
      if (res.ok) setProd(res);
    }, 650);
  };

  const runTests = () => {
    if (!prod.ok) return;
    setTestResult(prod.tests);
    setTab('tests');
    if (prod.tests.every((t) => t.pass) && !solved.includes(sid)) {
      const next = [...solved, sid];
      setSolved(next);
      try { sessionStorage.setItem('cloud-solved', JSON.stringify(next)); } catch { /* ignore */ }
      if (!completed) onWin();
    }
  };

  const allPass = testResult && testResult.every((t) => t.pass);
  const m = prod.ok ? prod.metrics : null;

  return (
    <div className="cl">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Vrai débogage : lisez les journaux, modifiez les fichiers YAML, déployez, puis lancez les tests. Le cluster est simulé
          mais ses règles (pare-feu CIDR, health checks, autoscaling, moindre privilège) sont celles du cloud réel.
          Résolvez <strong>un incident</strong> pour valider la salle.
        </span>
      </div>

      <div className="cl-scenarios" role="tablist" aria-label="Incidents">
        {SCENARIOS.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={s.id === sid}
            className={`e-btn cl-scn ${s.id === sid ? 'e-btn--on' : ''}`}
            onClick={() => loadScenario(s.id)}
          >
            <Icon name={solved.includes(s.id) ? 'check' : s.icon} />
            <span>
              <small className="mono">Incident #{i + 1}</small>
              {s.title}
            </span>
          </button>
        ))}
      </div>

      <div className="e-panel cl-ticket">
        <div className="e-panel__head"><Icon name="flag" size={16} /> Ticket : {scenario.title}</div>
        <div className="e-panel__body">
          <p>{scenario.brief}</p>
          <div className="cl-hints">
            {scenario.hints.slice(0, hints).map((h, i) => (
              <p key={i} className="e-sub cl-hint"><Icon name="bulb" size={15} /> {h}</p>
            ))}
            {hints < scenario.hints.length && (
              <button className="e-btn e-btn--sm" onClick={() => setHints(hints + 1)}>
                <Icon name="bulb" /> Indice {hints + 1}/{scenario.hints.length}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="cl-main">
        <aside className="e-panel cl-side">
          <div className="e-panel__head"><Icon name="file" size={16} /> Fichiers</div>
          <ul className="cl-files">
            {Object.keys(files).map((f) => (
              <li key={f}>
                <button className={`cl-file ${f === active ? 'is-active' : ''}`} onClick={() => setActive(f)} aria-current={f === active}>
                  <Icon name="file" size={14} /> {f}
                  {dirty.includes(f) && <span className="cl-dot" title="modifié" />}
                  {!draft.ok && draft.error.file === f && <span className="cl-err" title="erreur">!</span>}
                </button>
              </li>
            ))}
          </ul>
          <div className="e-panel__head" style={{ borderTop: '1px solid var(--e-border)' }}><Icon name="layers" size={16} /> Production</div>
          <div style={{ padding: 10 }}>
            <Architecture prod={prod} scenario={scenario} />
          </div>
        </aside>

        <section className="e-panel cl-center">
          <div className="e-panel__head">
            <Icon name="terminal" size={16} /> {active}
            <span style={{ flex: 1 }} />
            {!draft.ok && draft.error.file === active ? (
              <span className="e-badge e-badge--bad">Erreur{draft.error.line ? ` ligne ${draft.error.line}` : ''}</span>
            ) : (
              <span className="e-badge e-badge--ok">YAML valide</span>
            )}
          </div>
          <Editor
            label={active}
            value={files[active]}
            onChange={(v) => setFiles((f) => ({ ...f, [active]: v }))}
            errorLine={!draft.ok && draft.error.file === active ? draft.error.line : undefined}
          />
          {!draft.ok && (
            <p className="cl-errline" role="alert">
              <Icon name="x" size={14} /> {draft.error.file} : {draft.error.message}
            </p>
          )}
          <div className="cl-actions">
            <button className="e-btn e-btn--primary" onClick={deploy} disabled={deploying}>
              <Icon name="rocket" /> {deploying ? 'Déploiement…' : 'Déployer'}
            </button>
            <button className="e-btn e-btn--accent" onClick={runTests} disabled={deploying || !prod.ok}>
              <Icon name="play" /> Lancer les tests
            </button>
            <button className="e-btn" onClick={() => loadScenario(sid)}>
              <Icon name="refresh" /> Réinitialiser
            </button>
            {dirty.length > 0 && <span className="e-note">{dirty.length} fichier(s) modifié(s), non déployé(s) tant que vous n'avez pas cliqué sur Déployer</span>}
          </div>
        </section>

        <section className="e-panel cl-right">
          <div className="e-panel__head" style={{ padding: 8 }}>
            <div className="e-tabs" role="tablist">
              {[['logs', 'Journaux'], ['tests', 'Tests'], ['scores', 'Scores']].map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} className="e-tab" onClick={() => setTab(k)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="cl-panel" aria-live="polite">
            {tab === 'logs' && (
              <pre className="e-code cl-logs">
                {scenario.logs.join('\n')}
                {deployLog.length > 0 && '\n\n' + deployLog.join('\n')}
              </pre>
            )}
            {tab === 'tests' && (
              <div className="cl-tests">
                {!testResult && <p className="e-note">Déployez vos changements puis cliquez sur « Lancer les tests ».</p>}
                {testResult?.map((t) => (
                  <div key={t.id} className={`cl-test ${t.pass ? 'is-pass' : 'is-fail'}`}>
                    <Icon name={t.pass ? 'check' : 'x'} size={16} stroke={3} /> {t.label}
                  </div>
                ))}
                {allPass && (
                  <div className="cl-win">
                    <Icon name="trophy" size={22} />
                    <div>
                      <strong>Incident résolu !</strong>
                      <p className="e-note">Tous les tests passent. Essayez les autres incidents ou optimisez les scores.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
            {tab === 'scores' && (
              <div className="cl-scores">
                {prod.ok ? (
                  <>
                    {SCORE_LABELS.map(([k, label, icon]) => (
                      <div key={k} className="cl-score">
                        <div className="cl-score__top"><Icon name={icon} size={15} /> {label}<span>{prod.scores[k]}</span></div>
                        <div className="e-meter"><span style={{ width: `${prod.scores[k]}%`, background: prod.scores[k] >= 70 ? 'var(--e-ok)' : prod.scores[k] >= 40 ? 'var(--e-warn)' : 'var(--e-bad)' }} /></div>
                      </div>
                    ))}
                    <dl className="cl-metrics">
                      <div><dt>Disponibilité</dt><dd>{nb(m.availability, 2)} %</dd></div>
                      <div><dt>Latence p95</dt><dd>{Number.isFinite(m.p95) ? `${nb(m.p95)} ms` : '∞'}</dd></div>
                      <div><dt>Coût</dt><dd>{nb(m.cost)} € / mois <small>(budget {nb(scenario.budget)} €)</small></dd></div>
                      <div><dt>Répliques saines</dt><dd>{m.liveReplicas} / {m.replicas}</dd></div>
                    </dl>
                  </>
                ) : (
                  <p className="e-note">Production indisponible.</p>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
