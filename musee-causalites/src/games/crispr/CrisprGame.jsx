import { useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { PUZZLES } from './puzzles.js';
import { AA_CLASS, AA_NAMES, BASES, CODON_TABLE, editableMask, pamSites, proteinString, translate } from './bio.js';

const CLASS_LABEL = {
  hydrophobe: 'Hydrophobe', aromatique: 'Aromatique', polaire: 'Polaire',
  acide: 'Acide', basique: 'Basique', special: 'Particulier', stop: 'Stop',
};

export default function CrisprGame({ onWin, completed }) {
  const [pi, setPi] = useState(0);
  const puzzle = PUZZLES[pi];
  const [dna, setDna] = useState(puzzle.dna);
  const [sel, setSel] = useState(null);
  const [tested, setTested] = useState(null);
  const [solved, setSolved] = useState([]);
  const [showTable, setShowTable] = useState(false);

  const mask = useMemo(() => editableMask(dna, puzzle.requirePam), [dna, puzzle.requirePam]);
  const sites = useMemo(() => (puzzle.requirePam ? pamSites(dna) : []), [dna, puzzle.requirePam]);
  const pamSet = useMemo(() => {
    const s = new Set();
    for (const p of sites) { s.add(p.pam); s.add(p.pam + 1); s.add(p.pam + 2); }
    return s;
  }, [sites]);

  const aas = useMemo(() => translate(dna), [dna]);
  const protein = useMemo(() => proteinString(aas), [aas]);
  const originalAas = useMemo(() => translate(puzzle.dna), [puzzle.dna]);
  const edits = useMemo(() => {
    let n = 0;
    for (let i = 0; i < dna.length; i++) if (dna[i] !== puzzle.dna[i]) n++;
    return n;
  }, [dna, puzzle.dna]);

  const correct = protein === puzzle.targetProtein;
  const silentOk = !puzzle.allowSilent || edits > 0;
  const offTarget = useMemo(() => {
    // Changements d'acides aminés non demandés par la cible
    const t = puzzle.targetProtein;
    let n = 0;
    for (let i = 0; i < aas.length; i++) {
      const cur = aas[i] === '*' ? '*' : aas[i];
      const want = i < t.length ? t[i] : '*';
      if (cur !== want && originalAas[i] === want) n++;
    }
    return n;
  }, [aas, originalAas, puzzle.targetProtein]);

  const change = (i, b) => {
    if (!mask[i]) return;
    setDna((d) => d.slice(0, i) + b + d.slice(i + 1));
    setTested(null);
  };

  const test = () => {
    const ok = correct && silentOk;
    const r = { ok, edits, par: puzzle.par, offTarget, protein };
    setTested(r);
    if (ok && !solved.includes(puzzle.id)) {
      setSolved((s) => [...s, puzzle.id]);
      if (!completed) onWin();
    }
  };

  const loadPuzzle = (i) => {
    setPi(i);
    setDna(PUZZLES[i].dna);
    setSel(null);
    setTested(null);
  };

  const codonIndex = sel === null ? null : Math.floor(sel / 3);

  return (
    <div className="cr">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Simulation pédagogique : traduction réelle du code génétique standard et contrainte PAM (NGG) de Cas9.
          Aucune édition génétique réelle n'a lieu ici. Résolvez <strong>un puzzle</strong> pour valider la salle.
        </span>
      </div>

      <div className="cr-tabs e-tabs" role="tablist">
        {PUZZLES.map((p, i) => (
          <button key={p.id} role="tab" aria-selected={i === pi} className={`e-btn e-btn--sm ${i === pi ? 'e-btn--on' : ''}`} onClick={() => loadPuzzle(i)}>
            {solved.includes(p.id) && <Icon name="check" size={13} stroke={3} />} {i + 1}. {p.title}
          </button>
        ))}
      </div>

      <div className="game-grid-2">
        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="dna" size={16} /> {puzzle.title} — {puzzle.goal}</div>
            <div className="e-panel__body">
              <p style={{ fontSize: '.95rem' }}>{puzzle.brief}</p>
              {puzzle.note && <p className="e-note" style={{ marginTop: 8 }}><Icon name="info" size={13} /> {puzzle.note}</p>}
            </div>
          </div>

          <div className="e-panel">
            <div className="e-panel__head">
              <Icon name="scissors" size={16} /> Séquence d'ADN
              <span className="spacer" style={{ flex: 1 }} />
              <span className="e-badge">{edits} édition{edits > 1 ? 's' : ''} · par {puzzle.par}</span>
            </div>
            <div className="e-panel__body">
              {puzzle.requirePam && (
                <p className="e-note" style={{ marginBottom: 10 }}>
                  <span className="cr-key cr-key--edit" /> fenêtre d'édition &nbsp;
                  <span className="cr-key cr-key--pam" /> motif PAM (NGG) &nbsp;
                  <span className="cr-key cr-key--lock" /> inaccessible à Cas9
                </p>
              )}
              <div className="cr-strand" role="group" aria-label="Séquence d'ADN éditable">
                {dna.split('').map((b, i) => {
                  const ci = Math.floor(i / 3);
                  const changed = b !== puzzle.dna[i];
                  const aa = aas[ci];
                  const want = ci < puzzle.targetProtein.length ? puzzle.targetProtein[ci] : '*';
                  const codonOk = aa === want;
                  return (
                    <button
                      key={i}
                      className={`cr-base ${mask[i] ? 'is-edit' : 'is-lock'} ${pamSet.has(i) ? 'is-pam' : ''} ${changed ? 'is-changed' : ''} ${sel === i ? 'is-sel' : ''} ${ci % 2 ? 'is-alt' : ''} ${codonOk ? '' : 'is-wrong'}`}
                      onClick={() => setSel(sel === i ? null : i)}
                      disabled={!mask[i]}
                      aria-label={`Position ${i + 1}, base ${b}, codon ${ci + 1}${mask[i] ? '' : ', non modifiable'}`}
                    >
                      {b}
                      <small>{i + 1}</small>
                    </button>
                  );
                })}
              </div>

              {sel !== null && (
                <div className="cr-edit e-sub">
                  <span>Position {sel + 1} · codon {codonIndex + 1} ({dna.slice(codonIndex * 3, codonIndex * 3 + 3)} → {AA_NAMES[aas[codonIndex]]?.[0]})</span>
                  <div className="row" style={{ gap: 6 }}>
                    {BASES.map((b) => {
                      const next = dna.slice(0, sel) + b + dna.slice(sel + 1);
                      const nc = next.slice(codonIndex * 3, codonIndex * 3 + 3);
                      const na = CODON_TABLE[nc];
                      return (
                        <button key={b} className={`e-btn e-btn--sm ${dna[sel] === b ? 'e-btn--on' : ''}`} onClick={() => change(sel, b)} title={`${nc} → ${AA_NAMES[na]?.[1] ?? '?'}`}>
                          {b} <small style={{ opacity: .7 }}>{na}</small>
                        </button>
                      );
                    })}
                    <span className="spacer" />
                    <button className="e-btn e-btn--sm" onClick={() => setSel(null)}>Fermer</button>
                  </div>
                </div>
              )}

              <div className="cr-protein">
                <p className="e-kicker">Protéine produite</p>
                <div className="cr-aas">
                  {aas.map((a, i) => {
                    const want = i < puzzle.targetProtein.length ? puzzle.targetProtein[i] : '*';
                    const ok = a === want;
                    return (
                      <span key={i} className={`cr-aa cl-${AA_CLASS[a] || 'special'} ${ok ? 'is-ok' : 'is-bad'}`} title={`${AA_NAMES[a]?.[1] ?? a} · ${CLASS_LABEL[AA_CLASS[a]] ?? ''} · attendu : ${AA_NAMES[want]?.[1] ?? want}`}>
                        {a === '*' ? 'STOP' : a}
                        {!ok && <em>{want === '*' ? 'STOP' : want}</em>}
                      </span>
                    );
                  })}
                </div>
                <p className="e-note mono" style={{ marginTop: 8 }}>
                  obtenu : {protein || '(vide)'}<br />
                  attendu : {puzzle.targetProtein}
                </p>
              </div>

              <div className="row" style={{ marginTop: 14 }}>
                <button className="e-btn e-btn--primary" onClick={test}><Icon name="play" /> Traduire et tester</button>
                <button className="e-btn" onClick={() => { setDna(puzzle.dna); setTested(null); setSel(null); }}><Icon name="refresh" /> Réinitialiser</button>
                <button className="e-btn" onClick={() => setShowTable(!showTable)}><Icon name="book" /> Code génétique</button>
              </div>
            </div>
          </div>

          {tested && (
            <div className={tested.ok ? 'win-banner' : 'e-panel e-panel__body'} role="status">
              <Icon name={tested.ok ? 'trophy' : 'x'} size={24} />
              <div>
                {tested.ok ? (
                  <>
                    <strong>Protéine cible obtenue !</strong>
                    <p className="e-note">
                      {tested.edits} édition{tested.edits > 1 ? 's' : ''} (par : {tested.par}){' '}
                      {tested.edits <= tested.par ? '· solution optimale 🎯' : `· ${tested.edits - tested.par} de plus que l'optimum`}
                      {tested.offTarget > 0 && ` · ${tested.offTarget} changement(s) non désiré(s)`}
                    </p>
                  </>
                ) : (
                  <>
                    <strong>Pas encore.</strong>
                    <p className="e-note">
                      {puzzle.allowSilent && protein === puzzle.targetProtein && edits === 0
                        ? "La protéine est bonne mais vous n'avez rien modifié : trouvez une mutation silencieuse."
                        : `Protéine obtenue : ${protein || '(vide)'} au lieu de ${puzzle.targetProtein}.`}
                    </p>
                  </>
                )}
              </div>
              {tested.ok && pi < PUZZLES.length - 1 && (
                <>
                  <span className="spacer" />
                  <button className="e-btn e-btn--primary" onClick={() => loadPuzzle(pi + 1)}>Puzzle suivant <Icon name="arrowRight" /></button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="gauge" size={16} /> Score</div>
            <div className="e-panel__body stack" style={{ gap: 10 }}>
              {[
                ['Éditions', `${edits} / par ${puzzle.par}`, edits <= puzzle.par],
                ['Protéine correcte', correct ? 'oui' : 'non', correct],
                ['Changements non désirés', offTarget, offTarget === 0],
              ].map(([k, v, good]) => (
                <div key={k} className="cr-score">
                  <span>{k}</span>
                  <strong className={good ? 'is-good' : 'is-bad'}>{String(v)}</strong>
                </div>
              ))}
              <p className="e-note">
                Un bon éditeur de gènes change le <strong>minimum</strong> de bases : chaque coupure supplémentaire
                augmente le risque d'effets hors cible.
              </p>
            </div>
          </div>

          <div className="e-panel">
            <div className="e-panel__head"><Icon name="bulb" size={16} /> Comment ça marche</div>
            <div className="e-panel__body">
              <ol className="cr-steps">
                <li><strong>Lire</strong> la séquence, 3 bases = 1 codon = 1 acide aminé.</li>
                <li><strong>Comparer</strong> la protéine obtenue à la protéine attendue : les codons fautifs sont soulignés en rouge.</li>
                <li><strong>Cliquer</strong> sur une base, choisir A, T, G ou C. L'aperçu indique l'acide aminé obtenu.</li>
                <li><strong>Tester</strong> : le simulateur traduit la séquence et compte vos éditions.</li>
              </ol>
            </div>
          </div>

          {showTable && (
            <div className="e-panel">
              <div className="e-panel__head"><Icon name="book" size={16} /> Code génétique standard</div>
              <div className="e-panel__body cr-table">
                {Object.entries(CODON_TABLE).map(([c, a]) => (
                  <span key={c} className={`cr-cell cl-${AA_CLASS[a]}`} title={AA_NAMES[a]?.[1]}>
                    <b>{c}</b> {a === '*' ? '■' : a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
