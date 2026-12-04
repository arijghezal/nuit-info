/* ==========================================================================
   CONTRÔLE DES SOURCES  —  défi « Comment savoir si l'on peut s'y fier ? »

   Le musée affiche partout un chiffre : 8 inventions recensées entre 2006 et
   2046. Cette page est le seul endroit où ce chiffre est démonté :
     · d'où il vient     → la règle de calcul et les huit lignes sources
     · ce qui le casse   → quatre incohérences rejouables, avec la preuve
     · ce qu'on en fait  → la décision de l'utilisateur, motivée et consignée
   ========================================================================== */

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Topbar, Footer } from '../components/Layout.jsx';
import Icon, { NODE_ICON } from '../components/Icon.jsx';
import { NODE_BY_ID } from '../data/nodes.js';
import {
  FENETRE, FORMULE, REGLES, SCENARIOS, SCENARIO_BY_ID, SOURCES,
  auditer, normaliser, quand, registreCorrige, registreObserve, verifierSaisie,
} from '../data/registre.js';
import {
  DECISIONS, decider, decisionEnVigueur, horodate, rejouer, useControle, viderJournal,
} from '../state/controle.js';

const CONFIANCE = {
  haute: { label: 'Source primaire', ton: 'ok' },
  moyenne: { label: 'Source secondaire', ton: 'warn' },
  faible: { label: 'Source faible', ton: 'danger' },
  projection: { label: 'Hypothèse d’équipe', ton: 'line' },
};

/* Associe à chaque ligne du registre son sort après contrôle. */
function etatDesLignes(registre, audit) {
  const ecartees = new Map(audit.ecartees.map((x) => [x.entree.ref, x]));
  const signalees = new Map();
  audit.signalees.forEach((x) => {
    signalees.set(x.entree.ref, [...(signalees.get(x.entree.ref) || []), x]);
  });
  return registre.map((e) => ({
    e,
    etat: ecartees.has(e.ref) ? 'ecartee' : signalees.has(e.ref) ? 'signalee' : 'retenue',
    ecart: ecartees.get(e.ref) || null,
    signaux: signalees.get(e.ref) || [],
  }));
}

/* Le chiffre que le musée montre vraiment avant contrôle : le comptage brut
   quand il ment (cas du doublon : 9 lignes pour 8 inventions), sinon le total
   vérifié. C'est lui qu'il faut comparer au résultat corrigé. */
const chiffreAffiche = (a) => (a?.affiche !== undefined ? a.affiche : a?.verifie);

/* Dit en une phrase ce que l'incohérence coûte : un chiffre faux, un chiffre
   manquant, ou un classement impossible à compte constant. */
function phraseEffet(observe, corrige, scen) {
  const avant = chiffreAffiche(observe);
  const apres = chiffreAffiche(corrige);
  const bouts = [];

  if (observe.affiche > observe.verifie) {
    const ecart = observe.affiche - observe.verifie;
    bouts.push(
      `le musée afficherait ${observe.affiche} salles pour ${observe.verifie} inventions distinctes — ${ecart} ligne comptée deux fois, que seule ${scen.regle} repère. Après correction, l'affichage et le contrôle disent tous deux ${apres}.`,
    );
  } else if (avant !== apres) {
    bouts.push(
      `le total tombe à ${avant} au lieu de ${apres} : une invention bien présente au registre est écartée par ${scen.regle}, et la salle disparaît de la frise.`,
    );
  } else {
    bouts.push(
      `le total ne bouge pas — il reste à ${apres}. C'est le classement, pas le compte, qui était faux : ${scen.regle} signale sans retirer.`,
    );
  }

  const casses = observe.signalees.filter((x) => x.genre === 'cause-absente').length;
  const ordres = observe.signalees.filter((x) => x.genre === 'ordre').length;
  if (casses) bouts.push(`${casses} lien causal devient invérifiable : une salle reste fermée à tort.`);
  if (ordres) bouts.push(`${ordres} entrée apparaît avant ses propres causes sur la frise.`);

  return bouts.join(' ');
}

/* ---------- Le chiffre, en grand ---------- */
function Chiffre({ valeur, legende, ton = '', note }) {
  return (
    <div className={`ct-chiffre ${ton ? `ct-chiffre--${ton}` : ''}`}>
      <strong>{valeur}</strong>
      <span>{legende}</span>
      {note && <em>{note}</em>}
    </div>
  );
}

/* ---------- La chronologie telle qu'elle sortirait du registre ---------- */
function Chrono({ audit, touche = [], titre }) {
  return (
    <div className="ct-chrono">
      <p className="ct-chrono__t mono">{titre}</p>
      <ol>
        {audit.chronologie.map((e) => (
          <li key={e.ref} className={touche.includes(e.ref) ? 'is-touche' : ''}>
            <span className="mono">{e.annee}</span>
            {e.nodeId && <Icon name={NODE_ICON[e.nodeId]} size={13} />}
            {e.nom}
          </li>
        ))}
        {audit.ecartees.map((x) => (
          <li key={x.entree.ref} className="is-absente">
            <span className="mono">—</span>
            <Icon name="x" size={13} />
            {x.entree.nom} <em>écartée ({x.regle})</em>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ==========================================================================
   LA PAGE
   ========================================================================== */

export default function Controle({ focus }) {
  const { journal, scenario } = useControle();
  const [tri, setTri] = useState('annee');
  // Arrivée depuis une salle (#/controle/<id>) : on ouvre d'emblée sa preuve.
  const [detail, setDetail] = useState(() => SOURCES.find((e) => e.nodeId === focus)?.ref ?? null);

  useEffect(() => {
    if (!focus) return;
    document.getElementById('sources')?.scrollIntoView({ block: 'start' });
  }, [focus]);

  const scen = SCENARIO_BY_ID[scenario] || null;
  const vigueur = scen ? decisionEnVigueur(journal, `scenario:${scen.id}`) : null;
  const corrigee = vigueur?.decision === 'acceptee';

  // Le registre réellement affiché : sain, abîmé par le scénario rejoué, ou
  // réparé si l'utilisateur a accepté la correction.
  const registre = useMemo(() => {
    if (!scen) return SOURCES;
    return corrigee ? registreCorrige(scen.id) : registreObserve(scen.id);
  }, [scen, corrigee]);

  const audit = useMemo(() => auditer(registre), [registre]);
  const auditObserve = useMemo(() => (scen ? auditer(registreObserve(scen.id)) : audit), [scen, audit]);
  const auditCorrige = useMemo(() => (scen ? auditer(registreCorrige(scen.id)) : audit), [scen, audit]);

  const lignes = useMemo(() => {
    const l = etatDesLignes(registre, audit);
    if (tri === 'saisie') return [...l].sort((a, b) => String(a.e.saisiLe).localeCompare(String(b.e.saisiLe)));
    return [...l].sort((a, b) => (a.e.annee ?? 9999) - (b.e.annee ?? 9999) || a.e.ref.localeCompare(b.e.ref));
  }, [registre, audit, tri]);

  return (
    <div className="ct-page">
      <a href="#contenu" className="skip-link">Aller au contenu</a>
      <Topbar />
      <main id="contenu">

        {/* ---------------- 1 · LE RÉSULTAT ---------------- */}
        <section className="ct-hero">
          <div className="container">
            <p className="kicker mono"><span className="kicker__sq" /> Contrôle des sources · défi BGH</p>
            <h1>D’où vient le chiffre&nbsp;8&nbsp;?</h1>
            <p className="ct-hero__lead">
              Le musée annonce partout <strong>« 8 inventions, de 2006 à 2046 »</strong> : sur la page d’accueil,
              dans la barre de progression, sur la frise. Ce chiffre n’est pas écrit en dur — il est calculé à
              partir d’un registre de sources, par quatre règles. Voici ce registre, ces règles, et ce qui se
              passe quand une donnée manque, se contredit ou se répète.
            </p>

            <div className={`ct-resultat ${audit.conforme ? 'is-ok' : 'is-anomalie'}`}>
              <div className="ct-resultat__ligne">
                {audit.affiche !== audit.verifie ? (
                  <>
                    <Chiffre valeur={audit.affiche} legende="salles affichées par le musée" ton="faux" note={`${audit.annonce} lignes au registre`} />
                    <Icon name="arrowRight" size={26} />
                    <Chiffre valeur={audit.verifie} legende="inventions distinctes retenues" ton="vrai" note="R1 · R2 · R3 appliquées" />
                  </>
                ) : (
                  <Chiffre
                    valeur={audit.verifie}
                    legende={`inventions recensées entre ${FENETRE.debut} et ${FENETRE.fin}`}
                    ton={audit.conforme ? 'vrai' : 'doute'}
                    note={audit.conforme
                      ? 'les quatre contrôles passent'
                      : [
                        audit.ecartees.length && `${audit.ecartees.length} ligne écartée`,
                        audit.signalees.length && `${audit.signalees.length} signalement`,
                      ].filter(Boolean).join(' · ')}
                  />
                )}
              </div>

              <div className="ct-resultat__etat">
                {audit.conforme ? (
                  <span className="chip chip--ok"><Icon name="check" size={13} /> Registre conforme · 4 contrôles passés</span>
                ) : (
                  <>
                    {audit.ecartees.map((x) => (
                      <span key={x.entree.ref} className="chip chip--danger">
                        <Icon name="alert" size={13} /> {x.regle} · {x.entree.ref} écartée
                      </span>
                    ))}
                    {audit.signalees.map((x, i) => (
                      <span key={`${x.entree.ref}-${i}`} className="chip chip--warn">
                        <Icon name="flag" size={13} /> {x.regle} · {x.entree.ref} signalée
                      </span>
                    ))}
                  </>
                )}
                {scen && (
                  <span className="chip chip--line">
                    <Icon name="undo" size={13} /> Incohérence rejouée : {scen.titre.toLowerCase()}
                  </span>
                )}
              </div>

              {scen && vigueur && (
                <p className={`ct-resultat__decision ton-${DECISIONS[vigueur.decision].ton}`}>
                  <Icon name={DECISIONS[vigueur.decision].icone} size={14} />
                  <span>
                    <strong>{DECISIONS[vigueur.decision].label}</strong> le {horodate(vigueur.date)} — « {vigueur.motif} »
                    {' · '}<a href="#journal">voir au journal</a>
                  </span>
                </p>
              )}
            </div>

            <nav className="ct-sommaire" aria-label="Sections du contrôle">
              <a href="#regle"><Icon name="gauge" size={14} /> La règle de calcul</a>
              <a href="#sources"><Icon name="database" size={14} /> Les lignes sources</a>
              <a href="#rejouer"><Icon name="undo" size={14} /> Rejouer une incohérence</a>
              <a href="#verifier"><Icon name="search" size={14} /> Vérifier vous-même</a>
              <a href="#journal">
                <Icon name="book" size={14} /> Journal des décisions
                {journal.length > 0 && <b className="mono">{journal.length}</b>}
              </a>
            </nav>
          </div>
        </section>

        {/* ---------------- 2 · LA RÈGLE DE CALCUL ---------------- */}
        <section className="container ct-sec" id="regle" aria-labelledby="t-regle">
          <h2 className="section-title" id="t-regle">La règle de calcul</h2>
          <p className="ct-formule mono">{FORMULE}</p>
          <div className="ct-regles">
            {REGLES.map((r) => {
              const joue = [...audit.ecartees, ...audit.signalees].filter((x) => x.regle === r.id);
              return (
                <article key={r.id} className={`ct-regle ${joue.length ? 'is-active' : ''}`}>
                  <header>
                    <span className="tag">{r.id}</span>
                    <span className="chip chip--line">
                      {r.effet === 'écarte' ? 'retire du total' : 'signale sans retirer'}
                    </span>
                  </header>
                  <h3>{r.titre}</h3>
                  <p>{r.texte}</p>
                  {joue.length > 0 && (
                    <p className="ct-regle__joue">
                      <Icon name="bolt" size={13} /> Déclenchée ici : {joue.map((x) => x.entree.ref).join(', ')}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ---------------- 3 · LES SOURCES ---------------- */}
        <section className="container ct-sec" id="sources" aria-labelledby="t-sources">
          <div className="ct-sec__head">
            <h2 className="section-title" id="t-sources">Les données sources</h2>
            <div className="ct-tri" role="group" aria-label="Ordre d’affichage du registre">
              <button type="button" className={tri === 'annee' ? 'is-on' : ''} onClick={() => setTri('annee')}>Par année</button>
              <button type="button" className={tri === 'saisie' ? 'is-on' : ''} onClick={() => setTri('saisie')}>Par ordre de saisie</button>
            </div>
          </div>
          <p className="ct-sec__lead">
            Chaque salle du musée vient d’une ligne de ce registre. Les quatre salles de 2006 à 2022 citent une
            source datée et vérifiable ; les quatre suivantes sont des <strong>hypothèses d’équipe</strong>, et le
            registre le dit : une projection n’est pas une source.
          </p>

          <div className="ct-table-wrap">
            <table className="ct-table">
              <caption className="sr-only">Registre des sources du musée, {registre.length} lignes</caption>
              <thead>
                <tr>
                  <th scope="col">Réf.</th>
                  <th scope="col">Invention</th>
                  <th scope="col">Année</th>
                  <th scope="col">Source</th>
                  <th scope="col">Saisie</th>
                  <th scope="col">Contrôle</th>
                </tr>
              </thead>
              <tbody>
                {lignes.map(({ e, etat, ecart, signaux }) => {
                  const ouvert = detail === e.ref;
                  const conf = CONFIANCE[e.confiance] || CONFIANCE.projection;
                  return (
                    <Fragment key={e.ref}>
                      <tr className={`is-${etat} ${e.injecte ? 'is-injecte' : ''} ${focus === e.nodeId ? 'is-focus' : ''}`}>
                        <th scope="row" className="mono">{e.ref}</th>
                        <td>
                          <strong>{e.nom}</strong>
                          <span className="ct-cle mono">clé : {normaliser(e.nom) || '—'}</span>
                        </td>
                        <td className="mono ct-annee">{e.annee ?? <em className="ct-vide">vide</em>}</td>
                        <td className="ct-source">
                          <span className={`chip chip--${conf.ton === 'ok' ? 'ok' : conf.ton === 'danger' ? 'danger' : conf.ton === 'warn' ? 'warn' : 'line'}`}>
                            {conf.label}
                          </span>
                          <span>{e.source}</span>
                        </td>
                        <td className="mono ct-saisie">{e.saisiPar}<br />{quand(e.saisiLe)}</td>
                        <td>
                          {etat === 'retenue' && <span className="chip chip--ok"><Icon name="check" size={12} /> retenue</span>}
                          {etat === 'ecartee' && <span className="chip chip--danger"><Icon name="x" size={12} /> écartée · {ecart.regle}</span>}
                          {etat === 'signalee' && <span className="chip chip--warn"><Icon name="flag" size={12} /> signalée · R4</span>}
                          <button
                            type="button"
                            className="ct-plus"
                            aria-expanded={ouvert}
                            onClick={() => setDetail(ouvert ? null : e.ref)}
                          >
                            {ouvert ? 'Masquer la preuve' : 'Voir la preuve'}
                          </button>
                        </td>
                      </tr>
                      {ouvert && (
                        <tr className="ct-detail">
                          <td colSpan={6}>
                            <p><strong>Pièce justificative.</strong> {e.preuve}</p>
                            {e.nodeId && NODE_BY_ID[e.nodeId]?.causes.length > 0 && (
                              <p>
                                <strong>Causes déclarées.</strong>{' '}
                                {NODE_BY_ID[e.nodeId].causes.map((c) => `${NODE_BY_ID[c].title} (${NODE_BY_ID[c].year})`).join(' · ')}
                              </p>
                            )}
                            {ecart && (
                              <p className="ct-ko"><Icon name="alert" size={14} /> <span><strong>{ecart.regle} —</strong> {ecart.pourquoi}</span></p>
                            )}
                            {signaux.map((s, i) => (
                              <p key={i} className="ct-warn"><Icon name="flag" size={14} /> <span><strong>{s.regle} —</strong> {s.pourquoi}</span></p>
                            ))}
                            {e.nodeId && (
                              <p><a href={`#/salle/${e.nodeId}`} className="btn btn--ghost btn--sm">Ouvrir la salle {e.annee ?? ''} <Icon name="arrowRight" /></a></p>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ---------------- 4 · REJOUER UNE INCOHÉRENCE ---------------- */}
        <section className="container ct-sec" id="rejouer" aria-labelledby="t-rejouer">
          <h2 className="section-title" id="t-rejouer">Rejouer une incohérence</h2>
          <p className="ct-sec__lead">
            Quatre pannes de données, telles qu’elles arrivent vraiment une nuit de hackathon : une ligne saisie
            deux fois, une date restée vide, deux chiffres inversés, un effet daté avant ses causes. Choisissez-en
            une : elle est injectée dans le registre ci-dessus, et le chiffre en haut de page change sous vos yeux.
          </p>

          <div className="ct-onglets" role="tablist" aria-label="Incohérences rejouables">
            <button
              type="button" role="tab" aria-selected={!scenario}
              className={`ct-onglet ${!scenario ? 'is-on' : ''}`}
              onClick={() => rejouer(null)}
            >
              <span className="mono">00</span> Registre sain
            </button>
            {SCENARIOS.map((s, i) => (
              <button
                key={s.id} type="button" role="tab" aria-selected={scenario === s.id}
                className={`ct-onglet ${scenario === s.id ? 'is-on' : ''}`}
                onClick={() => rejouer(s.id)}
              >
                <span className="mono">{String(i + 1).padStart(2, '0')}</span> {s.genre}
              </button>
            ))}
          </div>

          {!scen ? (
            <p className="ct-vide-note">
              <Icon name="info" size={16} /> Le registre est intact : huit lignes saisies, huit retenues, aucun
              signalement. Choisissez une incohérence ci-dessus pour voir ce qui se casse.
            </p>
          ) : (
            <ScenarioPanneau
              key={scen.id}
              scen={scen}
              auditObserve={auditObserve}
              auditCorrige={auditCorrige}
              vigueur={vigueur}
            />
          )}
        </section>

        {/* ---------------- 5 · VÉRIFIER VOUS-MÊME ---------------- */}
        <Verifier registre={registre} journal={journal} />

        {/* ---------------- 6 · LE JOURNAL ---------------- */}
        <Journal journal={journal} />

      </main>
      <Footer />
    </div>
  );
}

/* ==========================================================================
   Le panneau d'un scénario : la preuve, la comparaison, la décision
   ========================================================================== */

function ScenarioPanneau({ scen, auditObserve, auditCorrige, vigueur }) {
  const [demande, setDemande] = useState(null);
  const [motif, setMotif] = useState('');
  const champ = useRef(null);

  const touchees = scen.touche;
  const lignesTouchees = registreObserve(scen.id).filter((e) => touchees.includes(e.ref));
  const preuves = [...auditObserve.ecartees, ...auditObserve.signalees];

  const soumettre = (choix) => {
    const texte = motif.trim();
    if (!texte) {
      setDemande(choix);
      champ.current?.focus();
      return;
    }
    decider({
      sujet: `scenario:${scen.id}`,
      objet: `${scen.genre} · ${scen.titre}`,
      regle: scen.regle,
      decision: choix,
      motif: texte,
      avant: { annonce: auditObserve.annonce, affiche: auditObserve.affiche, verifie: auditObserve.verifie },
      apres: { annonce: auditCorrige.annonce, affiche: auditCorrige.affiche, verifie: auditCorrige.verifie },
      correction: scen.correctionTitre,
    });
    setMotif('');
    setDemande(null);
  };

  const propositions = demande === 'a-verifier' ? scen.motifsDoute : scen.motifs;

  return (
    <div className="ct-scenario">
      <header className="ct-scenario__head">
        <span className="tag">{scen.regle}</span>
        <div>
          <h3>{scen.titre}</h3>
          <p>{scen.resume}</p>
        </div>
      </header>

      {/* --- la preuve --- */}
      <div className="ct-bloc">
        <h4><Icon name="eye" size={15} /> La preuve, ligne par ligne</h4>
        <ul className="ct-preuve">
          {lignesTouchees.map((e) => (
            <li key={e.ref}>
              <span className="mono ct-preuve__ref">{e.ref}</span>
              <span className="ct-preuve__corps">
                <strong>{e.nom}</strong> — année <span className="mono">{e.annee ?? 'vide'}</span>,
                clé <span className="mono">{normaliser(e.nom) || '—'}</span>,
                saisie par {e.saisiPar} le {quand(e.saisiLe)}.
                <em>{e.source}</em>
              </span>
            </li>
          ))}
        </ul>
        {preuves.map((x, i) => (
          <p key={i} className={x.regle === 'R4' ? 'ct-warn' : 'ct-ko'}>
            <Icon name={x.regle === 'R4' ? 'flag' : 'alert'} size={14} />
            <span><strong>{x.regle} —</strong> {x.pourquoi}</span>
          </p>
        ))}
      </div>

      {/* --- la comparaison --- */}
      <div className="ct-bloc">
        <h4><Icon name="gauge" size={15} /> Ce que le musée afficherait</h4>
        <div className="ct-compare">
          <div className="ct-compare__col is-avant">
            <p className="mono">Aujourd’hui, avec l’anomalie</p>
            <div className="ct-compare__duo">
              <Chiffre valeur={auditObserve.affiche} legende="salles affichées" ton={auditObserve.affiche !== auditCorrige.affiche ? 'faux' : ''} />
              <Chiffre valeur={auditObserve.verifie} legende="retenues au contrôle" ton={auditObserve.verifie !== auditCorrige.verifie ? 'faux' : ''} />
            </div>
            <Chrono audit={auditObserve} touche={touchees} titre="Frise obtenue" />
          </div>

          <div className="ct-compare__fleche" aria-hidden="true"><Icon name="arrowRight" size={22} /></div>

          <div className="ct-compare__col is-apres">
            <p className="mono">Estimé après correction</p>
            <div className="ct-compare__duo">
              <Chiffre valeur={auditCorrige.affiche} legende="salles affichées" ton="vrai" />
              <Chiffre valeur={auditCorrige.verifie} legende="retenues au contrôle" ton="vrai" />
            </div>
            <Chrono audit={auditCorrige} touche={touchees} titre="Frise obtenue" />
          </div>
        </div>

        <p className="ct-effet">
          <Icon name="bolt" size={14} />
          <span>
            <strong>Effet mesuré : </strong>
            {phraseEffet(auditObserve, auditCorrige, scen)}
          </span>
        </p>
      </div>

      {/* --- la correction proposée --- */}
      <div className="ct-bloc ct-bloc--gold">
        <h4><Icon name="wand" size={15} /> Correction proposée</h4>
        <p className="ct-correction">{scen.correctionTitre}</p>
        <p className="ct-correction__preuve">{scen.correctionPreuve}</p>
      </div>

      {/* --- la décision --- */}
      <div className="ct-bloc ct-decision">
        <h4><Icon name="shield" size={15} /> Votre décision</h4>
        {vigueur && (
          <p className={`ct-vigueur ton-${DECISIONS[vigueur.decision].ton}`}>
            <Icon name={DECISIONS[vigueur.decision].icone} size={14} />
            <span>
              En vigueur depuis le {horodate(vigueur.date)} : <strong>{DECISIONS[vigueur.decision].label}</strong>.
              Motif : « {vigueur.motif} ». Vous pouvez revenir dessus — la décision précédente reste au journal.
            </span>
          </p>
        )}

        <label className="ct-label" htmlFor="motif">
          Motif <span className="ct-oblig">obligatoire</span>
          <span className="ct-aide">Il sera consigné avec votre choix et restera consultable.</span>
        </label>
        <textarea
          id="motif" ref={champ} className="ct-textarea" rows={3} value={motif}
          onChange={(e) => setMotif(e.target.value)}
          placeholder="Pourquoi acceptez-vous — ou refusez-vous — cette correction ?"
        />
        <div className="ct-motifs">
          {propositions.map((m) => (
            <button key={m} type="button" className="ct-motif" onClick={() => setMotif(m)}>{m}</button>
          ))}
        </div>

        {demande && !motif.trim() && (
          <p className="ct-ko">
            <Icon name="alert" size={14} />
            <span>Indiquez d’abord un motif : une décision sans raison n’est pas traçable.</span>
          </p>
        )}

        <div className="ct-actions">
          <button type="button" className="btn btn--gold" onClick={() => soumettre('acceptee')}>
            <Icon name="check" /> Accepter la correction ({chiffreAffiche(auditObserve)} → {chiffreAffiche(auditCorrige)})
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => soumettre('a-verifier')}>
            <Icon name="flag" /> Laisser l’anomalie à vérifier
          </button>
        </div>
        <p className="ct-note">
          Accepter applique la correction <strong>à cette page seulement</strong> : le chiffre en haut se répare et
          le registre redevient conforme. Laisser à vérifier garde l’anomalie visible, ici et dans la barre
          supérieure du musée.
        </p>
      </div>
    </div>
  );
}

/* ==========================================================================
   Vérifier une entrée à la main
   ========================================================================== */

const NIVEAU = { ok: 'check', alerte: 'flag', erreur: 'alert' };

function Verifier({ registre, journal }) {
  const [nom, setNom] = useState('');
  const [date, setDate] = useState('');
  const [source, setSource] = useState('');
  const [res, setRes] = useState(null);
  const [motif, setMotif] = useState('');
  const [manque, setManque] = useState(false);

  const vider = () => {
    setRes(null); setNom(''); setDate(''); setSource(''); setMotif(''); setManque(false);
  };

  const lancer = (ev) => {
    ev.preventDefault();
    setRes(verifierSaisie({ nom, date, source }, registre));
    setMotif('');
    setManque(false);
  };

  const tranche = (choix) => {
    if (!motif.trim()) { setManque(true); return; }
    decider({
      sujet: `saisie:${normaliser(res.nom || nom)}`,
      objet: `Vérification manuelle · ${res.nom || nom}${res.annee ? ` (${res.annee})` : ''}`,
      regle: res.constats.find((c) => c.niveau === 'erreur')?.regle
        || res.constats.find((c) => c.niveau === 'alerte')?.regle || '—',
      decision: choix,
      motif: motif.trim(),
      avant: { affiche: res.avant, verifie: res.avant },
      apres: { affiche: res.apres, verifie: res.apres },
      correction: res.titre,
    });
    vider();
  };

  const dejaVu = res ? journal.find((l) => l.sujet === `saisie:${normaliser(res.nom || nom)}`) : null;

  return (
    <section className="container ct-sec" id="verifier" aria-labelledby="t-verifier">
      <h2 className="section-title" id="t-verifier">Vérifier vous-même</h2>
      <p className="ct-sec__lead">
        Nous affirmons avoir contrôlé toutes les dates du musée dans la fenêtre {FENETRE.debut} – {FENETRE.fin}.
        Ne nous croyez pas sur parole : proposez une invention et sa date, le contrôle lui applique
        <strong> exactement les quatre mêmes règles</strong> qu’aux lignes du registre, et vous dit ce que le
        total deviendrait.
      </p>

      <form className="ct-form" onSubmit={lancer}>
        <div className="ct-form__grille">
          <p className="ct-champ">
            <label htmlFor="v-nom">Nom de l’invention</label>
            <input id="v-nom" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Le télescope James-Webb" autoComplete="off" />
          </p>
          <p className="ct-champ">
            <label htmlFor="v-date">Date</label>
            <input id="v-date" value={date} onChange={(e) => setDate(e.target.value)} placeholder="25/12/2021 — ou 2021" autoComplete="off" />
            <span className="ct-aide">Formats acceptés : 2021 · 12/2021 · 25/12/2021 · 2021-12-25</span>
          </p>
          <p className="ct-champ ct-champ--large">
            <label htmlFor="v-src">Source <span className="ct-facultatif">facultative</span></label>
            <input id="v-src" value={source} onChange={(e) => setSource(e.target.value)} placeholder="Qui l’atteste, et où ?" autoComplete="off" />
          </p>
        </div>
        <div className="ct-actions">
          <button type="submit" className="btn"><Icon name="search" /> Lancer le contrôle</button>
          {res && (
            <button type="button" className="btn btn--ghost" onClick={vider}>
              <Icon name="refresh" /> Effacer
            </button>
          )}
        </div>
      </form>

      {res && (
        <div className={`ct-verdict ct-verdict--${res.verdict}`} role="status" aria-live="polite">
          <header>
            <span className="ct-verdict__ic">
              <Icon name={res.verdict === 'admis' ? 'check' : res.verdict === 'doute' ? 'flag' : 'alert'} />
            </span>
            <div>
              <h3>{res.titre}</h3>
              <p>{res.resume}</p>
            </div>
            <div className="ct-verdict__duo">
              <Chiffre valeur={res.avant} legende="total actuel" />
              <Icon name="arrowRight" size={18} />
              <Chiffre valeur={res.apres} legende="total si l’on vous suit" ton={res.apres === res.avant ? '' : 'vrai'} />
            </div>
          </header>

          <ol className="ct-constats">
            {res.constats.map((c, i) => (
              <li key={i} className={`is-${c.niveau}`}>
                <span className="mono">{c.regle}</span>
                <Icon name={NIVEAU[c.niveau]} size={14} />
                <span>{c.texte}</span>
              </li>
            ))}
          </ol>

          {res.entree && (
            <p className="ct-verdict__renvoi">
              Ligne existante : <strong className="mono">{res.entree.ref}</strong> — {res.entree.nom}, {res.entree.annee}.
              {' '}<em>{res.entree.source}</em>
            </p>
          )}

          {dejaVu && (
            <p className="ct-vigueur ton-line">
              <Icon name="book" size={14} />
              <span>Vous vous étiez déjà prononcé sur ce nom le {horodate(dejaVu.date)} : « {dejaVu.motif} ».</span>
            </p>
          )}

          {res.verdict !== 'incomplet' && (
            <div className="ct-decision ct-decision--inline">
              <label className="ct-label" htmlFor="v-motif">
                Votre avis sur ce contrôle <span className="ct-oblig">motif obligatoire</span>
              </label>
              <textarea
                id="v-motif" className="ct-textarea" rows={2} value={motif}
                onChange={(e) => setMotif(e.target.value)}
                placeholder={res.verdict === 'rejet'
                  ? 'Par exemple : « d’accord, cette invention sort de la fenêtre du musée ».'
                  : 'Par exemple : « la source est solide, l’entrée mérite d’être ajoutée ».'}
              />
              {manque && (
                <p className="ct-ko"><Icon name="alert" size={14} /> <span>Un motif est nécessaire pour consigner votre choix.</span></p>
              )}
              <div className="ct-actions">
                <button type="button" className="btn btn--gold" onClick={() => tranche('accord')}>
                  <Icon name="check" /> Je suis d’accord
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => tranche('conteste')}>
                  <Icon name="x" /> Le contrôle se trompe
                </button>
              </div>
              <p className="ct-note">
                Contester n’efface rien : votre objection part au journal, à côté du calcul qu’elle vise, pour que
                la prochaine personne la lise avant de refaire le même contrôle.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ==========================================================================
   Le journal
   ========================================================================== */

function Journal({ journal }) {
  const exporter = () => {
    const blob = new Blob([JSON.stringify(journal, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'musee-causalites-journal-controle.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const vus = new Set();

  return (
    <section className="container ct-sec" id="journal" aria-labelledby="t-journal">
      <div className="ct-sec__head">
        <h2 className="section-title" id="t-journal">Journal des décisions</h2>
        {journal.length > 0 && (
          <div className="ct-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={exporter}>
              <Icon name="file" size={15} /> Exporter en JSON
            </button>
            <button
              type="button" className="btn btn--ghost btn--sm"
              onClick={() => { if (window.confirm('Effacer tout le journal des décisions ?')) viderJournal(); }}
            >
              <Icon name="refresh" size={15} /> Vider
            </button>
          </div>
        )}
      </div>
      <p className="ct-sec__lead">
        Chaque choix est écrit ici avec son motif et son horodatage. Rien n’est réécrit : revenir sur une
        décision ajoute une ligne au-dessus de l’ancienne, qui reste lisible. Seule la plus récente par sujet
        fait foi — elle porte la mention <strong>en vigueur</strong>.
      </p>

      {journal.length === 0 ? (
        <p className="ct-vide-note">
          <Icon name="info" size={16} /> Aucune décision pour l’instant. Rejouez une incohérence ou lancez une
          vérification : vos choix apparaîtront ici.
        </p>
      ) : (
        <div className="ct-table-wrap">
          <table className="ct-table ct-table--journal">
            <caption className="sr-only">Journal des décisions, {journal.length} lignes</caption>
            <thead>
              <tr>
                <th scope="col">Horodatage</th>
                <th scope="col">Objet</th>
                <th scope="col">Effet sur le total</th>
                <th scope="col">Décision</th>
                <th scope="col">Motif</th>
              </tr>
            </thead>
            <tbody>
              {journal.map((l) => {
                const enVigueur = !vus.has(l.sujet);
                vus.add(l.sujet);
                const d = DECISIONS[l.decision] || DECISIONS.acceptee;
                return (
                  <tr key={l.id} className={enVigueur ? 'is-vigueur' : 'is-ancienne'}>
                    <td className="mono ct-saisie">
                      {horodate(l.date)}
                      <br /><span className="ct-ref">{l.id}</span>
                    </td>
                    <td>
                      <strong>{l.objet}</strong>
                      {l.regle && l.regle !== '—' && <span className="ct-cle mono">règle {l.regle}</span>}
                    </td>
                    <td className="mono ct-effet-cell">
                      <span className="ct-effet-duo">
                        {chiffreAffiche(l.avant)} <Icon name="arrowRight" size={12} /> {chiffreAffiche(l.apres)}
                      </span>
                      {l.correction && <span className="ct-cle">{l.correction}</span>}
                    </td>
                    <td>
                      <span className={`chip chip--${d.ton === 'ok' ? 'ok' : d.ton === 'danger' ? 'danger' : 'line'}`}>
                        <Icon name={d.icone} size={12} /> {d.label}
                      </span>
                      {enVigueur
                        ? <span className="ct-vigueur-tag mono">en vigueur</span>
                        : <span className="ct-ref mono">remplacée</span>}
                    </td>
                    <td className="ct-motif-cell">« {l.motif} »</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
