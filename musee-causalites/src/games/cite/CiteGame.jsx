import { useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';

// « Bâtir la Cité » : 12 parcelles à remplir avec 8 types de quartiers.
// Chaque bâtiment produit et consomme (énergie, eau, nourriture, soin, lien,
// calcul) et interagit avec ses voisins. La cité doit être autonome sur les
// quatre ressources, et chaque habitation doit avoir soin + lien à portée.

export const TYPES = {
  vide: { nom: 'Parcelle libre', icon: 'map', color: '#2c3a63' },
  habitat: {
    nom: 'Habitat', icon: 'home', color: '#f6d278',
    desc: 'Loge 2 000 personnes. Il lui faut un centre de régénération et une maison des communs dans les 8 parcelles voisines (diagonales comprises).',
    prod: { lien: 1 }, conso: { energie: 2, eau: 2, nourriture: 2, soin: 1 },
    besoin: ['sante', 'communs'],
  },
  solaire: {
    nom: 'Toits solaires', icon: 'bolt', color: '#ffb08a',
    desc: "Énergie locale. Bonus s'il est voisin d'un habitat (autoconsommation).",
    prod: { energie: 6 }, conso: {},
    bonus: { voisin: 'habitat', res: 'energie', gain: 2 },
  },
  ferme: {
    nom: 'Ferme verticale', icon: 'farm', color: '#8fe3b0',
    desc: 'Nourriture produite sur place. Grande consommatrice d’eau et d’énergie.',
    prod: { nourriture: 6 }, conso: { eau: 2, energie: 2 },
  },
  eau: {
    nom: 'Cycle de l’eau', icon: 'wave', color: '#7fd0ff',
    desc: 'Récupère, filtre et recycle l’eau de la cité.',
    prod: { eau: 8 }, conso: { energie: 1 },
  },
  sante: {
    nom: 'Centre de régénération', icon: 'heart', color: '#ff9ec0',
    desc: 'Soins et médecine régénérative, héritage de 2040. Consomme du calcul.',
    prod: { soin: 4 }, conso: { energie: 1, calcul: 1 },
  },
  communs: {
    nom: 'Maison des communs', icon: 'users', color: '#c9b3ff',
    desc: 'Ateliers, culture, entraide : le temps libéré de 2035 prend forme ici.',
    prod: { lien: 4 }, conso: { energie: 1 },
  },
  calcul: {
    nom: 'Nœud de calcul immergé', icon: 'server', color: '#6fd3ff',
    desc: "Le datacenter sous-marin de 2031, relié à la cité. Sa chaleur sert si un habitat est voisin.",
    prod: { calcul: 4 }, conso: { energie: 2 },
    bonus: { voisin: 'habitat', res: 'energie', gain: 2 },
  },
  foret: {
    nom: 'Forêt urbaine', icon: 'tree', color: '#6fbf8f',
    desc: 'Fraîcheur, biodiversité et eau. Ne produit rien d’autre, mais rend la cité vivable.',
    prod: { eau: 1, lien: 1 }, conso: {},
  },
};

const W = 4;
const H = 4;
const RES = [
  { id: 'energie', label: 'Énergie', icon: 'bolt' },
  { id: 'eau', label: 'Eau', icon: 'wave' },
  { id: 'nourriture', label: 'Nourriture', icon: 'farm' },
  { id: 'soin', label: 'Soin', icon: 'heart' },
  { id: 'lien', label: 'Lien social', icon: 'users' },
  { id: 'calcul', label: 'Calcul', icon: 'server' },
];

const GOAL_HABITATS = 4;

// Voisinage orthogonal : pour les bonus techniques (chaleur, autoconsommation).
const neighbors = (i) => {
  const x = i % W;
  const y = Math.floor(i / W);
  return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]
    .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < W && ny < H)
    .map(([nx, ny]) => ny * W + nx);
};

// Voisinage élargi (diagonales comprises) : « à distance de marche » pour les services.
const around = (i) => {
  const x = i % W;
  const y = Math.floor(i / W);
  const out = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < W && ny < H) out.push(ny * W + nx);
    }
  return out;
};

function evaluateCity(grid) {
  const bal = Object.fromEntries(RES.map((r) => [r.id, 0]));
  const issues = [];
  grid.forEach((t, i) => {
    if (t === 'vide') return;
    const def = TYPES[t];
    for (const [k, v] of Object.entries(def.prod || {})) bal[k] += v;
    for (const [k, v] of Object.entries(def.conso || {})) bal[k] -= v;
    if (def.bonus) {
      const has = neighbors(i).some((n) => grid[n] === def.bonus.voisin);
      if (has) bal[def.bonus.res] += def.bonus.gain;
    }
    if (def.besoin) {
      const near = around(i);
      for (const b of def.besoin) {
        if (!near.some((n) => grid[n] === b)) {
          issues.push({ i, msg: `Habitat sans ${TYPES[b].nom.toLowerCase()} à distance de marche` });
        }
      }
    }
  });
  const habitats = grid.filter((t) => t === 'habitat').length;
  return { bal, issues, habitats };
}

export default function CiteGame({ onWin, completed }) {
  const [grid, setGrid] = useState(Array(W * H).fill('vide'));
  const [brush, setBrush] = useState('habitat');
  const [result, setResult] = useState(null);

  const { bal, issues, habitats } = useMemo(() => evaluateCity(grid), [grid]);
  const checks = [
    { id: 'hab', label: `${GOAL_HABITATS} quartiers d'habitation`, ok: habitats >= GOAL_HABITATS, value: habitats },
    ...RES.filter((r) => r.id !== 'calcul').map((r) => ({
      id: r.id, label: `${r.label} : production ≥ consommation`, ok: bal[r.id] >= 0, value: bal[r.id] >= 0 ? `+${bal[r.id]}` : bal[r.id],
    })),
    { id: 'calcul', label: 'Calcul suffisant pour les soins', ok: bal.calcul >= 0, value: bal.calcul >= 0 ? `+${bal.calcul}` : bal.calcul },
    { id: 'voisins', label: 'Soin et communs à distance de marche de chaque habitat', ok: issues.length === 0, value: issues.length ? `${issues.length} manque(s)` : 'oui' },
  ];
  const allPass = checks.every((c) => c.ok);

  const paint = (i) => {
    setResult(null);
    setGrid((g) => {
      const n = [...g];
      n[i] = n[i] === brush ? 'vide' : brush;
      return n;
    });
  };

  const inaugurate = () => {
    setResult({ allPass });
    if (allPass && !completed) onWin();
  };

  return (
    <div className="ci">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Dernière salle : la Cité 2046 réunit les trois réponses du futur — le calcul sobre de 2031,
          le temps partagé de 2035 et la médecine régénérative de 2040. À vous de les faire tenir ensemble.
        </span>
      </div>

      <div className="game-grid-2">
        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head">
              <Icon name="city" size={16} /> Plan de la cité
              <span style={{ flex: 1 }} />
              <span className="e-badge">{grid.filter((t) => t !== 'vide').length}/{W * H} parcelles</span>
            </div>
            <div className="e-panel__body">
              <div className="ci-grid">
                {grid.map((t, i) => {
                  const def = TYPES[t];
                  const bad = issues.some((x) => x.i === i);
                  return (
                    <button
                      key={i}
                      className={`ci-cell ${t === 'vide' ? 'is-empty' : ''} ${bad ? 'has-warn' : ''}`}
                      style={{ '--c': def.color }}
                      onClick={() => paint(i)}
                      aria-label={`Parcelle ${i + 1} : ${def.nom}`}
                    >
                      <Icon name={def.icon} size={t === 'vide' ? 16 : 24} />
                      <span>{t === 'vide' ? '' : def.nom}</span>
                      {bad && <em className="oc-warn">!</em>}
                    </button>
                  );
                })}
              </div>
              <p className="e-kicker" style={{ marginTop: 14 }}>Choisir un type, puis cliquer sur une parcelle</p>
              <div className="ci-palette">
                {Object.entries(TYPES).filter(([k]) => k !== 'vide').map(([k, v]) => (
                  <button
                    key={k}
                    className={`ci-brush ${brush === k ? 'is-on' : ''}`}
                    style={{ '--c': v.color }}
                    onClick={() => setBrush(k)}
                    aria-pressed={brush === k}
                  >
                    <Icon name={v.icon} size={18} />
                    <span>{v.nom}</span>
                  </button>
                ))}
                <button className={`ci-brush ${brush === 'vide' ? 'is-on' : ''}`} style={{ '--c': '#55608a' }} onClick={() => setBrush('vide')}>
                  <Icon name="x" size={18} /><span>Effacer</span>
                </button>
              </div>
              <p className="e-note ci-desc"><strong>{TYPES[brush].nom}</strong> — {TYPES[brush].desc || 'Libère la parcelle.'}</p>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="gauge" size={16} /> Équilibre de la cité</div>
            <div className="e-panel__body stack" style={{ gap: 9 }}>
              {checks.map((c) => (
                <div key={c.id} className={`ll-check ${c.ok ? 'is-pass' : 'is-fail'}`}>
                  <Icon name={c.ok ? 'check' : 'x'} size={15} stroke={3} />
                  <span>{c.label}</span>
                  <strong className="mono">{c.value}</strong>
                </div>
              ))}
              <button className="e-btn e-btn--primary" onClick={inaugurate} disabled={grid.every((t) => t === 'vide')}>
                <Icon name="play" /> Inaugurer la cité
              </button>
              {result && (
                <div className={result.allPass ? 'win-banner' : 'e-sub'} style={{ padding: 12 }} role="status">
                  <Icon name={result.allPass ? 'trophy' : 'x'} size={22} />
                  <div>
                    <strong>{result.allPass ? 'La Cité 2046 est inaugurée.' : 'La cité ne tient pas encore debout.'}</strong>
                    <p className="e-note">
                      {result.allPass
                        ? "Autonome en énergie, en eau et en nourriture, soignée et reliée : le futur que vous aviez entrevu."
                        : 'Rééquilibrez les ressources et rapprochez les services des habitations.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {issues.length > 0 && (
            <div className="e-panel">
              <div className="e-panel__head"><Icon name="info" size={16} /> À corriger</div>
              <div className="e-panel__body">
                <ul className="oc-issues">
                  {issues.map((x, i) => (
                    <li key={i} className="oc-issue oc-issue--temp"><Icon name="x" size={14} /><span>Parcelle {x.i + 1} : {x.msg}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
