import { useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { nb } from '../../format.js';

// « Grand Bleu » : placer des capsules de calcul sur une carte des fonds marins.
// Chaque case a une profondeur, une température, un courant et une sensibilité
// écologique. Les capsules doivent refroidir passivement, rester alimentées par
// l'éolien offshore, et ne pas abîmer les récifs.

const W = 8;
const H = 6;

// Carte fixe (reproductible) : t = type, d = profondeur (m), temp = °C, cur = courant (0-3)
const T = { eau: 'eau', recif: 'recif', fosse: 'fosse', cable: 'cable', eolien: 'eolien', cote: 'cote' };
const MAP = [
  ['cote', 'cote', 'eau', 'eau', 'eau', 'recif', 'recif', 'eau'],
  ['cote', 'eau', 'eau', 'cable', 'eau', 'recif', 'eau', 'eau'],
  ['eau', 'eau', 'eolien', 'cable', 'eau', 'eau', 'eau', 'eolien'],
  ['eau', 'eau', 'eau', 'cable', 'cable', 'cable', 'eau', 'eau'],
  ['eau', 'recif', 'eau', 'eau', 'eau', 'cable', 'eau', 'fosse'],
  ['eau', 'eau', 'eau', 'fosse', 'eau', 'cable', 'eolien', 'fosse'],
];
const DEPTH = [
  [5, 10, 40, 60, 70, 25, 20, 80],
  [8, 35, 70, 90, 110, 30, 120, 140],
  [30, 60, 100, 130, 150, 160, 170, 180],
  [50, 90, 140, 170, 190, 200, 210, 220],
  [70, 40, 180, 210, 240, 250, 260, 400],
  [90, 150, 220, 420, 280, 300, 310, 450],
];
const cellTemp = (d) => Math.max(4, 18 - d * 0.035);
const current = (x, y) => ((x * 7 + y * 13) % 4);

const CELL_INFO = {
  eau: { label: 'Fond sableux', icon: 'wave' },
  recif: { label: 'Récif corallien', icon: 'tree' },
  fosse: { label: 'Fosse profonde', icon: 'layers' },
  cable: { label: 'Câble de données', icon: 'cable' },
  eolien: { label: 'Éolienne offshore', icon: 'bolt' },
  cote: { label: 'Côte habitée', icon: 'home' },
};

const MISSIONS = [
  {
    id: 'base',
    title: 'Premier parc immergé',
    brief:
      "Immergez 3 capsules de calcul. Chacune doit être assez profonde pour se refroidir seule, raccordée au réseau (câble) et alimentée par une éolienne proche. Et surtout : ne touchez pas aux récifs.",
    capsules: 3,
    targets: { calcul: 30, temp: 28, eco: 100, energie: 100 },
  },
  {
    id: 'grand',
    title: 'Le grand parc',
    brief:
      "La demande explose : 5 capsules, toujours sans dégrader les récifs ni dépasser 28 °C en sortie. Les fosses très profondes refroidissent mieux mais coûtent cher à raccorder.",
    capsules: 5,
    targets: { calcul: 52, temp: 28, eco: 100, energie: 100 },
  },
];

const key = (x, y) => `${x},${y}`;
const neighbors = (x, y, r = 1) => {
  const out = [];
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < W && ny < H) out.push([nx, ny]);
    }
  return out;
};

function evaluateLayout(placed) {
  const caps = [...placed].map((k) => k.split(',').map(Number));
  let calcul = 0;
  let tempMax = 0;
  let eco = 100;
  let energie = 100;
  const details = [];
  for (const [x, y] of caps) {
    const d = DEPTH[y][x];
    const base = cellTemp(d);
    const cur = current(x, y);
    const voisines = caps.filter(([ox, oy]) => (ox !== x || oy !== y) && Math.abs(ox - x) <= 1 && Math.abs(oy - y) <= 1).length;
    // Chaleur rejetée : d'autant plus mal évacuée que le courant est faible et les voisines nombreuses
    const sortie = base + 10 - cur * 1.5 + voisines * 4;
    tempMax = Math.max(tempMax, sortie);
    // Puissance : limitée par la température de sortie
    const puissance = sortie > 32 ? 4 : sortie > 28 ? 8 : 12;
    calcul += puissance;
    const near = neighbors(x, y);
    const cable = MAP[y][x] === T.cable || near.some(([nx, ny]) => MAP[ny][nx] === T.cable);
    const eolien = near.concat([[x, y]]).some(([nx, ny]) => MAP[ny][nx] === T.eolien);
    if (!cable) { calcul -= 6; details.push({ x, y, type: 'cable', msg: 'hors de portée d’un câble : latence et débit dégradés' }); }
    if (!eolien) { energie -= 34; details.push({ x, y, type: 'energie', msg: 'aucune éolienne à proximité : alimentée au fossile' }); }
    if (MAP[y][x] === T.recif) { eco -= 50; details.push({ x, y, type: 'eco', msg: 'posée sur un récif corallien' }); }
    else if (near.some(([nx, ny]) => MAP[ny][nx] === T.recif)) { eco -= 18; details.push({ x, y, type: 'eco', msg: 'chaleur rejetée près d’un récif' }); }
    if (MAP[y][x] === T.cote || d < 60) { eco -= 12; details.push({ x, y, type: 'eco', msg: 'trop près de la côte / trop peu profond' }); }
    if (voisines > 0) details.push({ x, y, type: 'temp', msg: `${voisines} capsule(s) collée(s) : l'eau chaude stagne` });
  }
  return {
    calcul: Math.max(0, calcul),
    temp: caps.length ? tempMax : 0,
    eco: Math.max(0, eco),
    energie: Math.max(0, energie),
    details,
  };
}

export default function OceanGame({ onWin, completed }) {
  const [mi, setMi] = useState(0);
  const mission = MISSIONS[mi];
  const [placed, setPlaced] = useState(new Set());
  const [hover, setHover] = useState(null);
  const [run, setRun] = useState(null);
  const [solved, setSolved] = useState([]);

  const m = useMemo(() => evaluateLayout(placed), [placed]);
  const checks = [
    { id: 'n', label: `${mission.capsules} capsules immergées`, ok: placed.size === mission.capsules, value: `${placed.size}/${mission.capsules}` },
    { id: 'calc', label: `Calcul ≥ ${mission.targets.calcul} PFLOPS`, ok: m.calcul >= mission.targets.calcul, value: `${m.calcul} PFLOPS` },
    { id: 'temp', label: `Rejet thermique ≤ ${mission.targets.temp} °C`, ok: m.temp <= mission.targets.temp, value: `${nb(m.temp, 1)} °C` },
    { id: 'eco', label: 'Biodiversité intacte (100)', ok: m.eco >= mission.targets.eco, value: m.eco },
    { id: 'nrj', label: '100 % éolien offshore', ok: m.energie >= mission.targets.energie, value: `${m.energie} %` },
  ];
  const allPass = checks.every((c) => c.ok);

  const toggle = (x, y) => {
    const k = key(x, y);
    setRun(null);
    setPlaced((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else if (n.size < mission.capsules) n.add(k);
      return n;
    });
  };

  const verify = () => {
    setRun({ allPass, checks });
    if (allPass && !solved.includes(mission.id)) {
      setSolved((s) => [...s, mission.id]);
      if (!completed) onWin();
    }
  };

  const hoveredInfo = hover && (() => {
    const [x, y] = hover.split(',').map(Number);
    const d = DEPTH[y][x];
    return { x, y, d, t: MAP[y][x], temp: cellTemp(d), cur: current(x, y) };
  })();

  return (
    <div className="oc">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Projection inspirée du projet réel Natick (Microsoft, 2018) : un datacenter immergé au large des Orcades,
          refroidi par l'eau de mer. Les règles de refroidissement passif et de proximité sont simplifiées.
        </span>
      </div>

      <div className="e-tabs" style={{ marginBottom: 12 }}>
        {MISSIONS.map((ms, i) => (
          <button key={ms.id} className={`e-btn e-btn--sm ${i === mi ? 'e-btn--on' : ''}`} onClick={() => { setMi(i); setPlaced(new Set()); setRun(null); }}>
            {solved.includes(ms.id) && <Icon name="check" size={13} stroke={3} />} {ms.title}
          </button>
        ))}
      </div>

      <div className="game-grid-2">
        <div className="e-panel">
          <div className="e-panel__head">
            <Icon name="wave" size={16} /> Fonds marins · zone atlantique
            <span style={{ flex: 1 }} />
            <span className="e-badge">{placed.size}/{mission.capsules} capsules</span>
          </div>
          <div className="e-panel__body">
            <div className="oc-grid" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
              {MAP.flatMap((row, y) =>
                row.map((t, x) => {
                  const k = key(x, y);
                  const has = placed.has(k);
                  const d = DEPTH[y][x];
                  const prob = m.details.filter((p) => p.x === x && p.y === y);
                  return (
                    <button
                      key={k}
                      className={`oc-cell oc-cell--${t} ${has ? 'is-capsule' : ''} ${prob.length ? 'has-warn' : ''}`}
                      style={{ '--depth': Math.min(1, d / 320) }}
                      onClick={() => toggle(x, y)}
                      onMouseEnter={() => setHover(k)}
                      onFocus={() => setHover(k)}
                      onMouseLeave={() => setHover(null)}
                      aria-label={`Case ${x + 1},${y + 1} · ${CELL_INFO[t].label} · ${d} mètres${has ? ' · capsule immergée' : ''}`}
                      aria-pressed={has}
                    >
                      <Icon name={has ? 'server' : CELL_INFO[t].icon} size={has ? 20 : 15} />
                      <small>{d}</small>
                      {prob.length > 0 && <span className="oc-warn">!</span>}
                    </button>
                  );
                }),
              )}
            </div>
            <div className="oc-legend">
              {Object.entries(CELL_INFO).map(([k, v]) => (
                <span key={k} className="oc-key"><i className={`oc-sw oc-sw--${k}`} /> {v.label}</span>
              ))}
            </div>
            {hoveredInfo && (
              <p className="e-note mono oc-hover">
                ({hoveredInfo.x + 1},{hoveredInfo.y + 1}) {CELL_INFO[hoveredInfo.t].label} · {hoveredInfo.d} m ·
                eau {nb(hoveredInfo.temp, 1)} °C · courant {'▮'.repeat(hoveredInfo.cur) || '—'}
              </p>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="flag" size={16} /> {mission.title}</div>
            <div className="e-panel__body stack" style={{ gap: 10 }}>
              <p style={{ fontSize: '.92rem' }}>{mission.brief}</p>
              {checks.map((c) => (
                <div key={c.id} className={`ll-check ${c.ok ? 'is-pass' : 'is-fail'}`}>
                  <Icon name={c.ok ? 'check' : 'x'} size={15} stroke={3} />
                  <span>{c.label}</span>
                  <strong className="mono">{c.value}</strong>
                </div>
              ))}
              <div className="row">
                <button className="e-btn e-btn--primary" onClick={verify} disabled={placed.size === 0}><Icon name="play" /> Mettre en service</button>
                <button className="e-btn" onClick={() => { setPlaced(new Set()); setRun(null); }}><Icon name="refresh" /> Vider</button>
              </div>
              {run && (
                <div className={run.allPass ? 'win-banner' : 'e-sub'} style={{ padding: 12 }} role="status">
                  <Icon name={run.allPass ? 'trophy' : 'x'} size={22} />
                  <div>
                    <strong>{run.allPass ? 'Parc immergé opérationnel !' : 'Déploiement refusé'}</strong>
                    <p className="e-note">
                      {run.allPass
                        ? "L'IA calcule désormais au fond de l'océan, refroidie gratuitement."
                        : 'Corrigez les points en rouge, puis relancez la mise en service.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="e-panel">
            <div className="e-panel__head"><Icon name="info" size={16} /> Diagnostic</div>
            <div className="e-panel__body">
              {m.details.length === 0 ? (
                <p className="e-note">{placed.size ? 'Aucun problème détecté.' : 'Cliquez sur les cases pour immerger vos capsules.'}</p>
              ) : (
                <ul className="oc-issues">
                  {m.details.map((d, i) => (
                    <li key={i} className={`oc-issue oc-issue--${d.type}`}>
                      <Icon name={d.type === 'eco' ? 'leaf' : d.type === 'energie' ? 'bolt' : d.type === 'temp' ? 'gauge' : 'globe'} size={14} />
                      <span>({d.x + 1},{d.y + 1}) {d.msg}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="e-note" style={{ marginTop: 10 }}>
                Repères : plus de 60 m de profondeur pour un bon refroidissement, une éolienne dans les 8 cases
                voisines, un câble adjacent, et jamais sur ou contre un récif. Deux capsules côte à côte se
                réchauffent mutuellement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
