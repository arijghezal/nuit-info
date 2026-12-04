import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Board, BLACK, WHITE, PASS, KOMI, EMPTY } from './engine.js';
import { nb } from '../../format.js';

const N = 9;
const LEVELS = [
  { id: 'debutant', label: 'Débutant', playouts: 350, timeMs: 1500 },
  { id: 'moyen', label: 'Intermédiaire', playouts: 3000, timeMs: 2500 },
  { id: 'fort', label: 'Fort', playouts: 14000, timeMs: 4000 },
];
const COLS = 'ABCDEFGHJ';
const HOSHI = [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]];

const TUTO = [
  {
    title: 'Le plateau et les pierres',
    text: "Noir commence. Chacun pose à tour de rôle une pierre sur une intersection libre. Les pierres ne bougent plus ensuite. Le but : contrôler plus de surface que l'adversaire.",
    stones: { b: [[1, 1], [3, 2]], w: [[2, 3]] },
  },
  {
    title: 'Libertés et captures',
    text: "Les intersections vides voisines d'une pierre (ou d'un groupe relié) sont ses libertés. Quand un groupe n'a plus aucune liberté, il est capturé et retiré du plateau.",
    stones: { b: [[2, 1], [1, 2], [3, 2]], w: [[2, 2]] },
    marks: [[2, 3]],
    caption: 'Blanc n’a plus qu’une liberté (×) : Noir capture en y jouant.',
  },
  {
    title: 'Deux interdits : suicide et ko',
    text: "On ne peut pas jouer là où sa pierre n'aurait aucune liberté (sauf si elle capture). Règle du ko : interdit de reprendre immédiatement une seule pierre qui vient d'en capturer une seule, pour éviter les répétitions infinies.",
    stones: { b: [[1, 1], [0, 2], [1, 3]], w: [[2, 1], [3, 2], [2, 3], [1, 2]] },
    marks: [[2, 2]],
    caption: 'Noir capture en ×, Blanc doit jouer ailleurs avant de reprendre.',
  },
  {
    title: 'Fin de partie et décompte',
    text: "Quand les deux joueurs passent successivement, la partie s'arrête. On compte les pierres vivantes et les intersections entourées (règles chinoises, comme AlphaGo). Blanc reçoit 7,5 points de komi pour compenser le désavantage de jouer second.",
    stones: { b: [[1, 0], [1, 1], [1, 2], [0, 3], [1, 3]], w: [[3, 0], [3, 1], [2, 2], [3, 3], [2, 4]] },
    territory: { b: [[0, 0], [0, 1], [0, 2]], w: [[4, 0], [4, 1], [4, 2], [4, 3], [3, 4], [4, 4]] },
  },
  {
    title: 'Comment pensait AlphaGo',
    text: "Un « réseau de politique » proposait les coups prometteurs, un « réseau de valeur » estimait qui gagnait, et une recherche arborescente Monte-Carlo (MCTS) explorait des milliers de suites. Notre adversaire utilise la même recherche MCTS, guidée par des parties simulées au lieu de réseaux de neurones. Activez « Voir ce que pense l'IA » pour observer son estimation.",
    stones: { b: [[2, 2]], w: [[1, 3]] },
    hot: [[3, 1], [1, 1], [3, 3]],
  },
];

function MiniBoard({ step }) {
  const S = 5;
  const c = (i) => 14 + i * 22;
  return (
    <svg viewBox="0 0 116 116" className="go-mini" aria-hidden="true">
      <rect x="0" y="0" width="116" height="116" rx="6" className="go-wood" />
      {Array.from({ length: S }, (_, i) => (
        <g key={i}>
          <line x1={c(0)} x2={c(S - 1)} y1={c(i)} y2={c(i)} className="go-line" />
          <line y1={c(0)} y2={c(S - 1)} x1={c(i)} x2={c(i)} className="go-line" />
        </g>
      ))}
      {step.territory?.b.map(([x, y], i) => <rect key={`tb${i}`} x={c(x) - 4} y={c(y) - 4} width="8" height="8" className="go-terr-b" />)}
      {step.territory?.w.map(([x, y], i) => <rect key={`tw${i}`} x={c(x) - 4} y={c(y) - 4} width="8" height="8" className="go-terr-w" />)}
      {step.hot?.map(([x, y], i) => <circle key={`h${i}`} cx={c(x)} cy={c(y)} r={8 - i * 2} className="go-hot" />)}
      {step.stones.b.map(([x, y], i) => <circle key={`b${i}`} cx={c(x)} cy={c(y)} r="9.5" className="go-stone go-stone--b" />)}
      {step.stones.w.map(([x, y], i) => <circle key={`w${i}`} cx={c(x)} cy={c(y)} r="9.5" className="go-stone go-stone--w" />)}
      {step.marks?.map(([x, y], i) => (
        <text key={`m${i}`} x={c(x)} y={c(y) + 4} textAnchor="middle" className="go-mark">×</text>
      ))}
    </svg>
  );
}

function Tutorial() {
  const [i, setI] = useState(0);
  const step = TUTO[i];
  return (
    <div className="e-panel go-tuto">
      <div className="e-panel__head"><Icon name="book" size={16} /> Tutoriel · {i + 1}/{TUTO.length}</div>
      <div className="e-panel__body">
        <MiniBoard step={step} />
        <h3 className="go-tuto__title">{step.title}</h3>
        <p className="go-tuto__text">{step.text}</p>
        {step.caption && <p className="e-note" style={{ marginTop: 6 }}>{step.caption}</p>}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="e-btn e-btn--sm" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}><Icon name="arrowLeft" /> Précédent</button>
          <span className="spacer" />
          <button className="e-btn e-btn--sm e-btn--primary" onClick={() => setI(Math.min(TUTO.length - 1, i + 1))} disabled={i === TUTO.length - 1}>Suivant <Icon name="arrowRight" /></button>
        </div>
      </div>
    </div>
  );
}

const serialize = (b) => ({
  n: b.n, cells: b.cells, ko: b.ko, toMove: b.toMove, passes: b.passes,
  captures: [0, b.captures[1], b.captures[2]], moveCount: b.moveCount, lastMove: b.lastMove,
});

export default function GoGame({ onWin, completed }) {
  const [board, setBoard] = useState(() => new Board(N));
  const [history, setHistory] = useState([]);
  const [human, setHuman] = useState(BLACK);
  const [level, setLevel] = useState(LEVELS[0]);
  const [thinking, setThinking] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [showAi, setShowAi] = useState(false);
  const [phase, setPhase] = useState('play'); // play | scoring | over
  const [dead, setDead] = useState(new Set());
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('À vous de jouer : cliquez sur une intersection.');
  const [hover, setHover] = useState(null);
  const workerRef = useRef(null);
  const reqId = useRef(0);
  const gen = useRef(0);
  const ai = 3 - human;

  useEffect(() => {
    const w = new Worker(new URL('./ai.worker.js', import.meta.url), { type: 'module' });
    workerRef.current = w;
    return () => w.terminate();
  }, []);

  const ask = useCallback((b, opts) => new Promise((resolve) => {
    const id = ++reqId.current;
    const w = workerRef.current;
    const handler = (e) => {
      if (e.data.id !== id) return;
      w.removeEventListener('message', handler);
      resolve(e.data);
    };
    w.addEventListener('message', handler);
    w.postMessage({ id, state: serialize(b), ...opts });
  }), []);

  const startScoring = useCallback(async (b) => {
    const g = gen.current;
    setPhase('scoring');
    setThinking(true);
    setMessage('Deux passes consécutives : estimation des pierres mortes…');
    const res = await ask(b, { playouts: 2500, timeMs: 2000 });
    if (g !== gen.current) return;
    setThinking(false);
    const d = new Set();
    b.points.forEach((p, i) => {
      const o = res.ownership[i];
      if ((b.cells[p] === BLACK && o < -0.45) || (b.cells[p] === WHITE && o > 0.45)) d.add(p);
    });
    setDead(d);
    setMessage("Vérifiez les pierres mortes (cliquez sur un groupe pour corriger), puis confirmez le décompte.");
  }, [ask]);

  const aiMove = useCallback(async (b, humanJustPassed) => {
    const g = gen.current;
    setThinking(true);
    setMessage("L'IA explore des milliers de suites possibles…");
    const res = await ask(b, { playouts: level.playouts, timeMs: level.timeMs });
    if (g !== gen.current) return;
    setThinking(false);
    setAnalysis(res);
    const nb = b.clone();
    if (res.legal > 0 && res.winrate < 0.08 && b.moveCount > 30) {
      setPhase('over');
      setResult({ winner: human, reason: "L'IA abandonne", detail: 'Comme AlphaGo face à Lee Sedol lors de la 4e partie.' });
      setMessage("L'IA abandonne : vous gagnez !");
      if (!completed) onWin();
      return;
    }
    const shouldPass = res.legal === 0 || res.move === PASS || (humanJustPassed && (res.winrate >= 0.45 || b.moveCount > 120));
    if (shouldPass) {
      nb.play(PASS, ai);
      setBoard(nb);
      if (nb.passes >= 2) { startScoring(nb); return; }
      setMessage("L'IA passe. Passez aussi pour terminer la partie, ou continuez à jouer.");
    } else {
      nb.play(res.move, ai);
      setBoard(nb);
      const [x, y] = nb.xy(res.move);
      setMessage(`L'IA joue ${COLS[x]}${N - y}. À vous.`);
    }
  }, [ask, level, ai, human, completed, onWin, startScoring]);

  // Si l'IA a les noirs, elle ouvre la partie
  useEffect(() => {
    if (phase === 'play' && board.toMove === ai && !thinking && board.moveCount === 0) aiMove(board, false);
  }, [board, ai, phase, thinking, aiMove]);

  const play = (p) => {
    if (phase === 'scoring') {
      const g = board.groupAt(p);
      if (!g.length) return;
      const nd = new Set(dead);
      const isDead = nd.has(p);
      g.forEach((q) => (isDead ? nd.delete(q) : nd.add(q)));
      setDead(nd);
      return;
    }
    if (phase !== 'play' || thinking || board.toMove !== human) return;
    const nb = board.clone();
    if (!nb.play(p, human)) {
      setMessage(board.cells[p] ? 'Intersection occupée.' : p === board.ko ? 'Interdit par la règle du ko : jouez ailleurs d’abord.' : 'Coup suicide interdit : votre pierre n’aurait aucune liberté.');
      return;
    }
    setHistory((h) => [...h, board]);
    setBoard(nb);
    aiMove(nb, false);
  };

  const pass = () => {
    if (phase !== 'play' || thinking || board.toMove !== human) return;
    const nb = board.clone();
    nb.play(PASS, human);
    setHistory((h) => [...h, board]);
    setBoard(nb);
    if (nb.passes >= 2) startScoring(nb);
    else aiMove(nb, true);
  };

  const undo = () => {
    if (thinking || !history.length || phase !== 'play') return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBoard(prev);
    setAnalysis(null);
    setMessage('Coup annulé.');
  };

  const newGame = (color = human) => {
    gen.current++;
    setThinking(false);
    setHuman(color);
    setBoard(new Board(N));
    setHistory([]);
    setAnalysis(null);
    setPhase('play');
    setDead(new Set());
    setResult(null);
    setMessage(color === BLACK ? 'Nouvelle partie. Vous avez les noirs : à vous.' : "Nouvelle partie. Vous avez les blancs : l'IA commence.");
  };

  const resign = () => {
    if (phase !== 'play') return;
    setPhase('over');
    setResult({ winner: ai, reason: 'Vous abandonnez', detail: 'Retentez votre chance au niveau Débutant !' });
    setMessage('Partie terminée.');
  };

  const confirmScore = () => {
    const s = board.score(dead);
    const humanScore = human === BLACK ? s.black : s.white;
    const aiScore = human === BLACK ? s.white : s.black;
    const winner = humanScore > aiScore ? human : ai;
    setPhase('over');
    setResult({
      winner,
      reason: `Noir ${nb(s.black)} – Blanc ${nb(s.white, 1)} (dont ${nb(KOMI, 1)} de komi)`,
      detail: winner === human ? `Vous gagnez de ${nb(humanScore - aiScore, 1)} points.` : `L'IA gagne de ${nb(aiScore - humanScore, 1)} points.`,
    });
    setMessage('Partie terminée.');
    if (winner === human && !completed) onWin();
  };

  const scoreNow = useMemo(() => (phase === 'scoring' ? board.score(dead) : null), [phase, board, dead]);
  const ownMap = useMemo(() => {
    if (!showAi || !analysis?.ownership) return null;
    const m = new Map();
    board.points.forEach((p, i) => m.set(p, analysis.ownership[i]));
    return m;
  }, [showAi, analysis, board]);

  const cell = 44;
  const pad = 34;
  const size = pad * 2 + cell * (N - 1);
  const X = (x) => pad + x * cell;
  const aiWin = analysis ? analysis.winrate : 0.5;

  return (
    <div className="game-grid-2 go">
      <div className="stack">
        <div className="e-panel go-board-wrap">
          <svg viewBox={`0 0 ${size} ${size}`} className="go-board" role="grid" aria-label="Plateau de go 9 par 9">
            <rect x="4" y="4" width={size - 8} height={size - 8} rx="10" className="go-wood" />
            {Array.from({ length: N }, (_, i) => (
              <g key={i}>
                <line x1={X(0)} x2={X(N - 1)} y1={X(i)} y2={X(i)} className="go-line" />
                <line y1={X(0)} y2={X(N - 1)} x1={X(i)} x2={X(i)} className="go-line" />
                <text x={X(i)} y={pad - 16} textAnchor="middle" className="go-coord">{COLS[i]}</text>
                <text x={pad - 20} y={X(i) + 4} textAnchor="middle" className="go-coord">{N - i}</text>
              </g>
            ))}
            {HOSHI.map(([x, y]) => <circle key={`${x}${y}`} cx={X(x)} cy={X(y)} r="3.5" className="go-hoshi" />)}
            {board.points.map((p) => {
              const [x, y] = board.xy(p);
              const v = board.cells[p];
              const own = ownMap?.get(p);
              const terr = scoreNow?.owner[p];
              const isDead = dead.has(p);
              return (
                <g
                  key={p}
                  role="gridcell"
                  aria-label={`${COLS[x]}${N - y}${v === BLACK ? ', pierre noire' : v === WHITE ? ', pierre blanche' : ''}`}
                  onClick={() => play(p)}
                  onMouseEnter={() => setHover(p)}
                  onMouseLeave={() => setHover(null)}
                  className="go-pt"
                >
                  <rect x={X(x) - cell / 2} y={X(y) - cell / 2} width={cell} height={cell} fill="transparent" />
                  {own !== undefined && Math.abs(own) > 0.15 && (
                    <rect x={X(x) - 9} y={X(y) - 9} width="18" height="18" rx="3"
                      className={own > 0 ? 'go-own-b' : 'go-own-w'} style={{ opacity: Math.min(0.85, Math.abs(own)) }} />
                  )}
                  {v === BLACK && <circle cx={X(x)} cy={X(y)} r={cell * 0.45} className={`go-stone go-stone--b ${isDead ? 'is-dead' : ''}`} />}
                  {v === WHITE && <circle cx={X(x)} cy={X(y)} r={cell * 0.45} className={`go-stone go-stone--w ${isDead ? 'is-dead' : ''}`} />}
                  {phase === 'scoring' && (v === EMPTY || isDead) && terr > 0 && (
                    <rect x={X(x) - 6} y={X(y) - 6} width="12" height="12" className={terr === BLACK ? 'go-terr-b' : 'go-terr-w'} />
                  )}
                  {v === 0 && hover === p && phase === 'play' && board.toMove === human && !thinking && (
                    <circle cx={X(x)} cy={X(y)} r={cell * 0.45} className={`go-stone go-stone--${human === BLACK ? 'b' : 'w'} go-ghost`} />
                  )}
                  {board.lastMove === p && v !== 0 && (
                    <circle cx={X(x)} cy={X(y)} r="6" className={v === BLACK ? 'go-last-b' : 'go-last-w'} />
                  )}
                  {showAi && analysis?.top?.[0]?.move === p && v === 0 && (
                    <circle cx={X(x)} cy={X(y)} r="12" className="go-cand" />
                  )}
                </g>
              );
            })}
          </svg>
          <p className="go-msg" aria-live="polite">
            {thinking && <span className="go-spinner" aria-hidden="true" />} {message}
          </p>
        </div>
        {result && (
          <div className={result.winner === human ? 'win-banner' : 'e-panel e-panel__body'} role="status">
            <Icon name={result.winner === human ? 'trophy' : 'flag'} size={26} />
            <div>
              <strong>{result.winner === human ? 'Victoire !' : "Victoire de l'IA"}</strong> · {result.reason}
              <p className="e-note">{result.detail}</p>
            </div>
            <span className="spacer" />
            <button className="e-btn e-btn--primary" onClick={() => newGame()}>Rejouer</button>
          </div>
        )}
      </div>

      <div className="stack">
        <div className="e-panel">
          <div className="e-panel__head"><Icon name="go" size={16} /> Partie</div>
          <div className="e-panel__body stack" style={{ gap: 12 }}>
            <div className="go-caps">
              <div><span className="go-dot go-dot--b" /> Noir{human === BLACK ? ' (vous)' : ' (IA)'}<strong>{board.captures[BLACK]} capt.</strong></div>
              <div><span className="go-dot go-dot--w" /> Blanc{human === WHITE ? ' (vous)' : ' (IA)'}<strong>{board.captures[WHITE]} capt. +7,5</strong></div>
            </div>
            {phase === 'play' && (
              <div className="row">
                <button className="e-btn e-btn--primary" onClick={pass} disabled={thinking || board.toMove !== human}>Passer</button>
                <button className="e-btn" onClick={undo} disabled={thinking || !history.length}><Icon name="undo" /> Annuler</button>
                <button className="e-btn" onClick={resign} disabled={thinking}><Icon name="flag" /> Abandonner</button>
              </div>
            )}
            {phase === 'scoring' && scoreNow && (
              <div className="stack" style={{ gap: 8 }}>
                <p><strong>Décompte provisoire</strong> · Noir {nb(scoreNow.black)} – Blanc {nb(scoreNow.white, 1)}</p>
                <button className="e-btn e-btn--primary" onClick={confirmScore} disabled={thinking}><Icon name="check" /> Confirmer le décompte</button>
              </div>
            )}
            <label className="row" style={{ gap: 8 }}>
              <span className="e-note" style={{ minWidth: 70 }}>Niveau</span>
              <select className="e-select" value={level.id} onChange={(e) => setLevel(LEVELS.find((l) => l.id === e.target.value))}>
                {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label} · {l.playouts} simulations</option>)}
              </select>
            </label>
            <div className="row">
              <button className="e-btn e-btn--sm" onClick={() => newGame(BLACK)}>Nouvelle partie (Noir)</button>
              <button className="e-btn e-btn--sm" onClick={() => newGame(WHITE)}>Nouvelle partie (Blanc)</button>
            </div>
            <label className="row go-toggle">
              <input type="checkbox" checked={showAi} onChange={(e) => setShowAi(e.target.checked)} />
              <span>Voir ce que pense l'IA</span>
            </label>
            {showAi && (
              <div className="go-ai e-sub">
                {analysis ? (
                  <>
                    <div className="go-ai__bar" aria-label={`Estimation de victoire de l'IA : ${Math.round(aiWin * 100)} %`}>
                      <span style={{ width: `${aiWin * 100}%` }} />
                    </div>
                    <p className="e-note">L'IA s'estime gagnante à <strong>{Math.round(aiWin * 100)} %</strong> après {analysis.visits} parties simulées.</p>
                    <p className="e-note">Carrés : zones que l'IA attribue à chaque camp (son « réseau de valeur » maison). Cercle : son coup préféré suivant.</p>
                  </>
                ) : (
                  <p className="e-note">Jouez un coup pour voir l'analyse.</p>
                )}
              </div>
            )}
          </div>
        </div>
        <Tutorial />
      </div>
    </div>
  );
}

