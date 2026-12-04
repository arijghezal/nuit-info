import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import {
  ATTR_LIST, CT_DEPART, FINS, appliquerCT, calculerFin,
  compterPreuvesCles, ctGlobal, niveauCT,
} from './ct.js';
import { Engine, VIEW_H, VIEW_W } from './engine.js';
import Puzzle from './puzzles/index.jsx';
import { setSon, sonActif, sonChime, sonErreur, sonPorte, sonStylo, sonSucces } from './son.js';
import { AURA_LIGNES, DIALOGUES, INTROS } from './story.js';
import { CHAPITRES, CHAPITRE_BY_N, LOCATIONS } from './world.js';

const CLE = 'musee-causalites:pensee:v1';

const SECTIONS = [
  { id: 'questions', nom: 'Questions', icon: 'bulb' },
  { id: 'decouvertes', nom: 'Découvertes', icon: 'eye' },
  { id: 'preuves', nom: 'Preuves', icon: 'file' },
  { id: 'problemes', nom: 'Problèmes', icon: 'flag' },
  { id: 'solutions', nom: 'Solutions', icon: 'sparkle' },
  { id: 'souvenirs', nom: 'Souvenirs', icon: 'heart' },
];

/* Passages narratifs : sauts dans le temps proposés quand la condition est remplie. */
const TRANSITIONS = [
  { si: (f, l) => f.has('ch2-fini') && !f.has('cle-iris') && l !== 'c2-cimetiere',
    vers: 'c2-cimetiere', label: '2019 · sept ans plus tard' },
  { si: (f, l) => l === 'c2-cimetiere' && f.has('vu:c2-cle'),
    pose: 'cle-iris', label: "Refermer l'enveloppe et revenir" },
  { si: (f, l) => f.has('devoir-fait') && f.has('preuve:registre') && !f.has('preuve:contradiction') && l !== 'c3-appart',
    vers: 'c3-appart', label: '2026 · un an plus tard' },
  { si: (f, l) => f.has('flash-2034') && !f.has('preuve:minutes') && l !== 'c4-audience',
    vers: 'c4-audience', label: 'Souvenir jouable : printemps 2034' },
  { si: (f, l) => l === 'c4-audience' && f.has('preuve:minutes'),
    vers: 'c4-ville', label: 'Revenir en 2046' },
];

const spriteAlex = (an) =>
  an <= 2008 ? 'alex-10' : an <= 2014 ? 'alex-16' : an <= 2022 ? 'alex-24' : an <= 2030 ? 'alex-30' : 'alex-50';

const etatInitial = () => ({
  demarre: false, chapitre: 0, lieu: CHAPITRES[0].depart,
  flags: [], ct: { ...CT_DEPART }, carnet: [], objets: [],
  communaute: 0, collabRefus: 0, collabAccept: 0,
  vus: [], apprisVus: [], fin: null, mode: 'humain',
});

function charger() {
  try {
    const raw = localStorage.getItem(CLE);
    if (raw) return { ...etatInitial(), ...JSON.parse(raw) };
  } catch { /* stockage indisponible */ }
  return etatInitial();
}

/* ========================================================================== */

export default function PenseeGame({ onWin, completed }) {
  const [s, setS] = useState(charger);
  const [canvasRef, setCanvasRef] = useState(null);
  const moteur = useRef(null);
  const [invite, setInvite] = useState(null);
  const [dialogue, setDialogue] = useState(null);   // { id, i, choixFait }
  const [puzzle, setPuzzle] = useState(null);
  const [panneau, setPanneau] = useState(null);     // 'carnet' | 'carte' | 'aide' | 'ct'
  const [lecture, setLecture] = useState(null);
  const [appris, setAppris] = useState(null);
  const [sonOn, setSonOn] = useState(false);
  const gest = useRef({});

  const flags = useMemo(() => new Set(s.flags), [s.flags]);
  const vus = useMemo(() => new Set(s.vus), [s.vus]);
  const preuves = useMemo(
    () => new Set(s.flags.filter((f) => f.startsWith('preuve:')).map((f) => f.slice(7))),
    [s.flags],
  );
  const loc = LOCATIONS[s.lieu];
  const chap = CHAPITRE_BY_N[s.chapitre];

  const sauver = useCallback((next) => {
    try { localStorage.setItem(CLE, JSON.stringify(next)); } catch { /* ignore */ }
    return next;
  }, []);

  const maj = useCallback((fn) => setS((p) => sauver(typeof fn === 'function' ? fn(p) : { ...p, ...fn })), [sauver]);

  /* ---------------- prédicats des objectifs ---------------- */
  const pred = useMemo(() => ({
    has: (f) => flags.has(f),
    count: (prefix) => [...flags].filter((f) => f.startsWith(`${prefix}:`)).length,
  }), [flags]);

  /* ---------------- moteur ---------------- */
  useEffect(() => {
    if (!canvasRef) return;
    const e = new Engine(canvasRef);
    moteur.current = e;
    return () => { e.destroy(); moteur.current = null; };
  }, [canvasRef]);

  useEffect(() => {
    const e = moteur.current;
    if (!e || !loc) return;
    e.onPrompt = setInvite;
    e.onInteract = (c) => gest.current.interagir?.(c);
    e.onExit = (x) => gest.current.sortir?.(x);
    e.setMode(s.mode);
    e.setHidden(vus);
    e.setLocation(loc, null, spriteAlex(loc.year));
  }, [canvasRef, s.lieu]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!s.demarre || !s.lieu) return;
    if (!flags.has(`lieu:${s.lieu}`)) action({ flags: [`lieu:${s.lieu}`] });
  }, [s.lieu, s.demarre]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { moteur.current?.setMode(s.mode); }, [s.mode]);
  useEffect(() => { moteur.current?.setHidden(vus); }, [vus]);
  useEffect(() => {
    moteur.current?.setPaused(Boolean(dialogue || puzzle || panneau || lecture || appris || s.fin || !s.demarre));
  }, [dialogue, puzzle, panneau, lecture, appris, s.fin, s.demarre]);

  /* ---------------- raccourcis clavier ---------------- */
  useEffect(() => {
    const on = (ev) => {
      const k = ev.key.toLowerCase();
      if (dialogue || puzzle || appris || s.fin) return;
      if (k === 'q' && !ev.repeat) basculer('humain');
      if (k === 'e' && !ev.repeat) basculer('ia');
      if (k === 'c') setPanneau((p) => (p === 'carnet' ? null : 'carnet'));
      if (k === 'm') setPanneau((p) => (p === 'carte' ? null : 'carte'));
      if (k === 'escape') { setPanneau(null); setLecture(null); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [dialogue, puzzle, appris, s.fin]); // eslint-disable-line react-hooks/exhaustive-deps

  const basculer = (m) => {
    maj({ mode: m });
    if (sonActif()) (m === 'humain' ? sonStylo : sonChime)();
  };

  /* ---------------- appliquer un résultat ---------------- */
  const action = useCallback((r) => {
    maj((p) => {
      const nf = new Set(p.flags);
      (r.flags ?? []).forEach((f) => nf.add(f));
      (r.preuves ?? []).forEach((pr) => nf.add(`preuve:${pr}`));
      const notes = (r.notes ?? []).map((n) => ({
        ...n, chapitre: p.chapitre, an: LOCATIONS[p.lieu]?.year ?? 2006, id: `${n.section}-${nf.size}-${Math.random().toString(36).slice(2, 7)}`,
      }));
      return {
        ...p,
        flags: [...nf],
        ct: appliquerCT(p.ct, r.ct),
        carnet: [...p.carnet, ...notes],
        objets: r.objet ? [...p.objets, r.objet] : p.objets,
        communaute: p.communaute + (r.com ?? 0),
        collabRefus: p.collabRefus + (r.collabRefus ?? 0),
        collabAccept: p.collabAccept + (r.collabAccept ?? 0),
      };
    });
  }, [maj]);

  /* ---------------- interactions ---------------- */
  const besoinRempli = (need) =>
    !need || flags.has(need) || preuves.has(need) || flags.has(`preuve:${need}`);

  const interagir = (c) => {
    if (c.t === 'talk') { setDialogue({ id: c.talk, i: 0, phase: 'lignes' }); return; }
    if (!besoinRempli(c.need)) {
      setLecture({ titre: c.label, texte: "Pas encore. Il manque quelque chose : cherchez ailleurs, ou parlez à quelqu'un." });
      if (sonActif()) sonErreur();
      return;
    }
    if (c.t === 'puzzle') { setPuzzle(c.puzzle); return; }
    if (c.t === 'read') { setLecture({ titre: c.label, texte: c.lire }); return; }
    // indice ou objet
    const r = { flags: [`vu:${c.id}`], notes: c.note ? [c.note] : [], preuves: c.preuve ? [c.preuve] : [] };
    if (c.t === 'item') r.objet = c.label;
    action(r);
    maj((p) => ({ ...p, vus: [...new Set([...p.vus, c.id])] }));
    if (sonActif()) (s.mode === 'humain' ? sonStylo : sonChime)();
    setLecture({
      titre: c.label,
      texte: c.note?.texte ?? 'Noté.',
      carnet: c.note?.section,
      preuve: c.preuve,
    });
  };

  /* ---------------- dialogues ---------------- */
  const d = dialogue ? DIALOGUES[dialogue.id] : null;
  useEffect(() => {
    if (!dialogue || dialogue.i !== 0 || dialogue.phase !== 'lignes') return;
    const dd = DIALOGUES[dialogue.id];
    if (dd?.flags?.length) action({ flags: dd.flags });
  }, [dialogue?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const avancerDialogue = () => {
    setDialogue((p) => {
      if (!p) return p;
      const dd = DIALOGUES[p.id];
      const liste = p.phase === 'rep' ? (p.rep ?? []) : dd.lignes;
      if (p.i + 1 < liste.length) return { ...p, i: p.i + 1 };
      if (p.phase === 'lignes' && dd.choix?.length) return { ...p, phase: 'choix', i: 0 };
      return { ...p, phase: 'fin' };
    });
  };

  const choisirDialogue = (ch) => {
    action({
      ct: ch.ct, flags: ch.flags ?? [], notes: ch.note ? [ch.note] : [],
      com: ch.com ? 1 : 0, collabRefus: ch.collabRefus ? 1 : 0, collabAccept: ch.collabAccept ? 1 : 0,
    });
    if (sonActif() && (ch.ct?.IND || ch.ct?.VER)) sonStylo();
    setDialogue((p) => (ch.rep?.length
      ? { ...p, phase: 'rep', rep: ch.rep, i: 0 }
      : { ...p, phase: 'fin' }));
  };

  gest.current.interagir = interagir;
  gest.current.sortir = (x) => { if (sonActif()) sonPorte(); maj({ lieu: x.to }); };

  /* ---------------- fin de chapitre ---------------- */
  useEffect(() => {
    // On attend que le joueur ait refermé ce qu'il lit : jamais deux fenêtres à la fois.
    if (!chap || !s.demarre || puzzle || dialogue || lecture || panneau) return;
    if (chap.fin(pred) && !s.apprisVus.includes(chap.n)) setAppris(chap.n);
  }, [s.flags, s.demarre, chap, puzzle, dialogue, lecture, panneau]); // eslint-disable-line react-hooks/exhaustive-deps

  const fermerAppris = () => {
    const n = appris;
    setAppris(null);
    maj((p) => {
      const suite = CHAPITRE_BY_N[n + 1];
      return {
        ...p,
        apprisVus: [...new Set([...p.apprisVus, n])],
        chapitre: suite ? n + 1 : p.chapitre,
        lieu: suite ? suite.depart : p.lieu,
      };
    });
    if (!CHAPITRE_BY_N[n + 1]) terminer();
  };

  const terminer = () => {
    const resultat = calculerFin({
      ct: s.ct, flags, communaute: s.communaute,
      preuves: compterPreuvesCles(preuves),
      collabRefusees: s.collabRefus, collabAcceptees: s.collabAccept,
    });
    maj({ fin: resultat });
    if (sonActif()) sonSucces();
    if (!completed) onWin?.();
  };

  /* ---------------- passage narratif disponible ---------------- */
  const transition = TRANSITIONS.find((t) => t.si(flags, s.lieu));

  const lieuxChapitre = useMemo(
    () => Object.entries(LOCATIONS).filter(([, l]) => l.chapter === s.chapitre),
    [s.chapitre],
  );

  const resteIci = (id) => {
    const l = LOCATIONS[id];
    const total = (l.things ?? []).length;
    const faits = (l.things ?? []).filter((t) => vus.has(t.id)).length;
    return total - faits;
  };

  const recommencer = () => {
    const init = etatInitial();
    setS(sauver(init));
    setAppris(null); setPuzzle(null); setDialogue(null); setPanneau(null); setLecture(null);
  };

  /* ====================== ÉCRAN TITRE (section 26) ====================== */
  if (!s.demarre) {
    return (
      <div className="lht">
        <div className="lht-menu">
          <div className="lht-menu__monde lht-menu__monde--a" aria-hidden="true" />
          <div className="lht-menu__monde lht-menu__monde--b" aria-hidden="true" />
          <svg className="lht-menu__silhouette" viewBox="0 0 24 40" aria-hidden="true">
            <rect x="9" y="2" width="7" height="7" />
            <rect x="8" y="9" width="9" height="13" />
            <rect x="9" y="22" width="3" height="16" />
            <rect x="13" y="22" width="3" height="16" />
            <rect x="17" y="12" width="3" height="4" fill="#f2c14e" />
          </svg>
          <div className="lht-menu__txt">
            <p className="lht-kicker">Salle annexe · hors chaîne causale · 2006 → 2046</p>
            <h2 className="lht-titre">La dernière pensée humaine</h2>
            <p className="lht-tagline">
              « L'avenir n'a pas besoin que les humains pensent moins.
              Il a besoin qu'ils pensent autrement. »
            </p>
            <p className="lht-menu__desc">
              Aventure pixel 2D en cinq chapitres. Vous suivez Alex, de dix à cinquante ans,
              à travers quarante ans de technologie — et une audience publique que les registres
              de 2046 jurent n'avoir jamais eu lieu.
            </p>
            <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
              <button className="e-btn e-btn--primary" onClick={() => maj({ demarre: true })}>
                <Icon name="play" /> {s.flags.length > 0 ? 'Reprendre' : 'Nouvelle partie'}
              </button>
              {s.flags.length > 0 && (
                <button className="e-btn" onClick={recommencer}><Icon name="refresh" /> Repartir de 2046</button>
              )}
              <button className="e-btn" onClick={() => { setSon(!sonOn); setSonOn(!sonOn); }}>
                <Icon name={sonOn ? 'bolt' : 'moon'} /> Son : {sonOn ? 'activé' : 'coupé'}
              </button>
            </div>
            <dl className="lht-menu__cmd">
              <div><dt>← →</dt><dd>marcher</dd></div>
              <div><dt>Maj</dt><dd>courir</dd></div>
              <div><dt>↑</dt><dd>sauter</dd></div>
              <div><dt>Espace</dt><dd>interagir</dd></div>
              <div><dt>Q / E</dt><dd>mode humain / mode IA</dd></div>
              <div><dt>C / M</dt><dd>carnet / carte</dd></div>
            </dl>
          </div>
        </div>
        <div className="disclaimer">
          <Icon name="info" size={16} />
          <span>
            Les chapitres 1 à 3 s'appuient sur des problèmes <strong>documentés</strong> (fracture numérique,
            désinformation, hallucinations des modèles de langage). Les chapitres 4 et 5 décrivent un
            <strong> scénario de fiction</strong> situé en 2046 : ce n'est pas une prédiction, et aucune
            technologie réelle n'est simulée ici.
          </span>
        </div>
      </div>
    );
  }

  /* ====================== FIN ====================== */
  if (s.fin) {
    const f = FINS[s.fin.id];
    return (
      <div className="lht">
        <div className={`lht-fin lht-fin--${f.ton}`}>
          <p className="lht-kicker">Fin obtenue</p>
          <h2>{f.titre}</h2>
          <p className="lht-fin__sous">{f.sous}</p>
          <p className="lht-fin__texte">{f.texte}</p>
          <p className="lht-fin__cle">{f.cle}</p>
          {s.fin.raisons.length > 0 && (
            <div className="e-sub" style={{ padding: 14, marginTop: 18, textAlign: 'left' }}>
              <strong style={{ display: 'block', marginBottom: 8 }}>Ce qui a manqué pour l'équilibre complet</strong>
              <ul className="lht-bilan__list">{s.fin.raisons.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
          <div className="lht-fin__ct">
            {ATTR_LIST.map((a) => (
              <div key={a.id}>
                <span>{a.court}</span>
                <div className="e-meter"><span style={{ width: `${s.ct[a.id]}%` }} /></div>
                <b>{s.ct[a.id]} · {niveauCT(s.ct[a.id])}</b>
              </div>
            ))}
          </div>
          <p className="lht-note" style={{ marginTop: 14 }}>
            Preuves clés réunies : {compterPreuvesCles(preuves)}/12 · Communauté : {s.communaute} ·
            Entrées de carnet : {s.carnet.length}
          </p>
          <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
            <button className="e-btn" onClick={() => setPanneau('carnet')}><Icon name="book" /> Relire le carnet</button>
            <button className="e-btn e-btn--primary" onClick={recommencer}><Icon name="refresh" /> Rejouer autrement</button>
          </div>
        </div>
        {panneau === 'carnet' && <Carnet s={s} fermer={() => setPanneau(null)} />}
      </div>
    );
  }

  /* ====================== JEU ====================== */
  const objectifCourant = chap?.objectifs.find((o) => !o.fait(pred));
  const auraLignes = AURA_LIGNES[s.lieu];

  return (
    <div className="lht">
      {/* ---------- HUD (section 27) ---------- */}
      <div className="lht-hud">
        <div className="lht-hud__bloc">
          <span className="lht-hud__label">Alex · {loc?.year}</span>
          <strong>Chapitre {chap?.n} — {chap?.titre}</strong>
        </div>
        <div className="lht-hud__bloc lht-hud__bloc--obj">
          <span className="lht-hud__label">Objectif</span>
          <strong>{objectifCourant ? objectifCourant.texte : 'Chapitre terminé'}</strong>
        </div>
        <button className="lht-hud__ct" onClick={() => setPanneau('ct')} title="Détail de la pensée critique">
          <span className="lht-hud__label">Pensée critique</span>
          <div className="e-meter"><span style={{ width: `${ctGlobal(s.ct)}%` }} /></div>
          <strong>{ctGlobal(s.ct)}/100</strong>
        </button>
        <div className="lht-modes" role="group" aria-label="Mode de raisonnement">
          <button className={`lht-mode ${s.mode === 'humain' ? 'is-on' : ''}`} onClick={() => basculer('humain')}>
            <Icon name="book" size={14} /> Humain <kbd>Q</kbd>
          </button>
          <button className={`lht-mode lht-mode--ia ${s.mode === 'ia' ? 'is-on' : ''}`} onClick={() => basculer('ia')}>
            <Icon name="sparkle" size={14} /> IA <kbd>E</kbd>
          </button>
        </div>
        <div className="lht-hud__btns">
          <button className="e-btn e-btn--sm" onClick={() => setPanneau('carnet')}><Icon name="book" size={13} /> Carnet <span className="lht-pastille">{s.carnet.length}</span></button>
          <button className="e-btn e-btn--sm" onClick={() => setPanneau('carte')}><Icon name="map" size={13} /> Carte</button>
          <button className="e-btn e-btn--sm" onClick={() => setPanneau('aide')} aria-label="Aide et commandes"><Icon name="info" size={13} /></button>
          <button className="e-btn e-btn--sm" onClick={() => { setSon(!sonOn); setSonOn(!sonOn); }} aria-label={sonOn ? 'Couper le son' : 'Activer le son'}>
            <Icon name={sonOn ? 'bolt' : 'moon'} size={13} />
          </button>
        </div>
      </div>

      {/* ---------- scène ---------- */}
      <div className={`lht-scene lht-scene--${s.mode} ${loc?.world === 'B' ? 'is-futur' : 'is-passe'}`}>
        <canvas
          ref={setCanvasRef} width={VIEW_W} height={VIEW_H} className="lht-canvas"
          aria-label={`Scène : ${loc?.name}. ${loc?.lieu}. Utilisez les flèches pour marcher et Espace pour interagir.`}
        />
        <div className="lht-scene__lieu">
          <strong>{loc?.name}</strong>
          <span>{loc?.lieu}</span>
        </div>
        {invite && (
          <div className="lht-scene__invite">
            <kbd>Espace</kbd>{' '}
            {invite.t === 'exit' ? `Aller : ${invite.label}` : invite.label}
          </div>
        )}
        {auraLignes && s.mode === 'ia' && (
          <div className="lht-scene__aura">
            <span className="lht-aura__orb" aria-hidden="true" />
            <p>{auraLignes[0].t}{auraLignes[0].conf != null && <em> · confiance {auraLignes[0].conf} %</em>}</p>
          </div>
        )}
        {transition && (
          <button className="lht-scene__flash"
            onClick={() => (transition.pose ? action({ flags: [transition.pose] }) : maj({ lieu: transition.vers }))}>
            <Icon name="clock" size={14} /> {transition.label}
          </button>
        )}
      </div>

      {/* ---------- déplacement tactile / sans clavier ---------- */}
      <div className="lht-tactile" aria-hidden="false">
        <button className="lht-tactile__b" onPointerDown={() => moteur.current?.keys.add('arrowleft')}
          onPointerUp={() => moteur.current?.keys.delete('arrowleft')}
          onPointerLeave={() => moteur.current?.keys.delete('arrowleft')} aria-label="Marcher à gauche">←</button>
        <button className="lht-tactile__b" onPointerDown={() => moteur.current?.keys.add('arrowright')}
          onPointerUp={() => moteur.current?.keys.delete('arrowright')}
          onPointerLeave={() => moteur.current?.keys.delete('arrowright')} aria-label="Marcher à droite">→</button>
        <button className="lht-tactile__b lht-tactile__b--act" onClick={() => moteur.current?.interagir()}
          aria-label="Interagir">{invite ? invite.label.slice(0, 22) : 'Interagir'}</button>
      </div>

      {/* ---------- objectifs du chapitre ---------- */}
      <ol className="lht-objectifs">
        {chap?.objectifs.map((o) => (
          <li key={o.id} className={o.fait(pred) ? 'is-ok' : ''}>
            <Icon name={o.fait(pred) ? 'check' : 'arrowRight'} size={13} stroke={o.fait(pred) ? 3 : 2} />
            {o.texte}
          </li>
        ))}
      </ol>

      {/* ---------- superpositions ---------- */}
      {dialogue && d && (
        <Dialogue d={d} etat={dialogue} avancer={avancerDialogue}
          choisir={choisirDialogue} fermer={() => setDialogue(null)} />
      )}

      {lecture && (
        <div className="lht-overlay" role="dialog" aria-modal="true" aria-label={lecture.titre}>
          <div className="lht-modal lht-modal--petit">
            <h3>{lecture.titre}</h3>
            <p>{lecture.texte}</p>
            {lecture.carnet && (
              <p className="lht-note"><Icon name="book" size={13} /> Noté au carnet, section « {SECTIONS.find((x) => x.id === lecture.carnet)?.nom} ».
                {lecture.preuve && ' Ajouté aux preuves.'}</p>
            )}
            <button className="e-btn e-btn--primary" onClick={() => setLecture(null)} autoFocus>Fermer</button>
          </div>
        </div>
      )}

      {puzzle && (
        <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Défi">
          <div className="lht-modal">
            <Puzzle id={puzzle} etat={{ flags, preuves, ct: s.ct }} action={action}
              fin={() => { setPuzzle(null); if (sonActif()) sonSucces(); }} />
            <button className="lht-modal__x" onClick={() => setPuzzle(null)} aria-label="Fermer le défi"><Icon name="x" /></button>
          </div>
        </div>
      )}

      {panneau === 'carnet' && <Carnet s={s} fermer={() => setPanneau(null)} />}

      {panneau === 'ct' && (
        <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Pensée critique">
          <div className="lht-modal lht-modal--petit">
            <h3>Pensée critique</h3>
            <p className="lht-note">
              Ce système mesure des <strong>habitudes de raisonnement démontrées</strong>, pas une intelligence.
              Utiliser l'IA ne fait pas baisser ces valeurs : accepter de façon répétée des réponses non vérifiées, oui.
            </p>
            <div className="lht-ct">
              {ATTR_LIST.map((a) => (
                <div key={a.id} className="lht-ct__row">
                  <span className="lht-ct__nom"><Icon name={a.icon} size={14} /> {a.nom}</span>
                  <div className="e-meter"><span style={{ width: `${s.ct[a.id]}%` }} /></div>
                  <b>{s.ct[a.id]}</b>
                  <em>{niveauCT(s.ct[a.id])}</em>
                </div>
              ))}
            </div>
            <dl className="lht-stats">
              <div><dt>Communauté</dt><dd>{s.communaute}</dd></div>
              <div><dt>Preuves clés</dt><dd>{compterPreuvesCles(preuves)}/12</dd></div>
              <div><dt>Objets</dt><dd>{s.objets.length}</dd></div>
              <div><dt>Carnet</dt><dd>{s.carnet.length}</dd></div>
            </dl>
            <button className="e-btn e-btn--primary" onClick={() => setPanneau(null)} autoFocus>Fermer</button>
          </div>
        </div>
      )}

      {panneau === 'carte' && (
        <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Carte du chapitre">
          <div className="lht-modal lht-modal--petit">
            <h3>Carte — chapitre {chap?.n}</h3>
            <p className="lht-note">
              {s.mode === 'ia'
                ? "Mode IA : la navigation indique ce qu'il reste à examiner dans chaque lieu."
                : "Mode humain : à vous de vous souvenir de ce que vous avez vu. Passez en mode IA (E) pour un comptage."}
            </p>
            <div className="lht-plan">
              {lieuxChapitre.map(([id, l]) => (
                <button key={id} className={`lht-plan__lieu ${id === s.lieu ? 'is-on' : ''}`}
                  onClick={() => { maj({ lieu: id }); setPanneau(null); }}>
                  <strong>{l.name}</strong>
                  <span>{l.lieu}</span>
                  {s.mode === 'ia' && resteIci(id) > 0 && (
                    <em className="lht-plan__reste">{resteIci(id)} élément(s) non examiné(s)</em>
                  )}
                </button>
              ))}
            </div>
            <button className="e-btn" onClick={() => setPanneau(null)}>Fermer</button>
          </div>
        </div>
      )}

      {panneau === 'aide' && (
        <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Aide">
          <div className="lht-modal lht-modal--petit">
            <h3>Commandes et modes</h3>
            <dl className="lht-menu__cmd">
              <div><dt>← →</dt><dd>marcher · <kbd>Maj</kbd> pour courir</dd></div>
              <div><dt>↑</dt><dd>sauter</dd></div>
              <div><dt>Espace</dt><dd>interagir avec ce qui est surligné</dd></div>
              <div><dt>Q</dt><dd>mode humain : révèle les détails d'environnement (losanges dorés)</dd></div>
              <div><dt>E</dt><dd>mode IA : marqueurs d'AURA, repères de navigation (cadres cyan)</dd></div>
              <div><dt>C / M</dt><dd>carnet · carte du chapitre</dd></div>
            </dl>
            <p className="lht-note">
              Certains indices n'existent que dans un seul mode. L'IA n'a pas toujours tort,
              et l'observation humaine ne voit pas tout : les meilleurs résultats viennent souvent des deux.
            </p>
            <button className="e-btn e-btn--primary" onClick={() => setPanneau(null)} autoFocus>Fermer</button>
          </div>
        </div>
      )}

      {appris != null && <Appris n={appris} s={s} pred={pred} preuves={preuves} fermer={fermerAppris} />}
    </div>
  );
}

/* ========================================================================== */

function Dialogue({ d, etat, avancer, choisir, fermer }) {
  if (etat.phase === 'choix') {
    return (
      <div className="lht-overlay lht-overlay--bas" role="dialog" aria-modal="true" aria-label={d.titre}>
        <div className="lht-dlg">
          <p className="lht-dlg__qui">{d.titre}</p>
          <div className="lht-choix">
            {d.choix.map((c, k) => (
              <button key={k} className="lht-choix__btn" onClick={() => choisir(c)}>
                <Icon name="arrowRight" size={14} /> {c.texte}
              </button>
            ))}
            <button className="lht-choix__btn lht-choix__btn--sortir" onClick={fermer}>
              (Ne rien dire et partir)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (etat.phase === 'fin') {
    return (
      <div className="lht-overlay lht-overlay--bas" role="dialog" aria-modal="true" aria-label={d.titre}>
        <div className="lht-dlg">
          <p className="lht-dlg__qui">{d.titre}</p>
          <button className="e-btn e-btn--primary" onClick={fermer} autoFocus>
            Fin de la conversation
          </button>
        </div>
      </div>
    );
  }

  const liste = etat.phase === 'rep' ? (etat.rep ?? []) : d.lignes;
  const ligne = liste[etat.i];
  if (!ligne) return null;

  return (
    <div className="lht-overlay lht-overlay--bas" role="dialog" aria-modal="true" aria-label={d.titre}>
      <button className="lht-dlg" onClick={avancer} autoFocus>
        <p className="lht-dlg__qui">
          {ligne.qui}
          {ligne.type && <TypeBadge type={ligne.type} />}
        </p>
        <p className="lht-dlg__txt">{ligne.t}</p>
        <span className="lht-dlg__suite">
          {etat.i + 1 < liste.length ? 'cliquez pour continuer ▸' : (etat.phase === 'lignes' && d.choix ? 'répondre ▸' : 'terminer ▸')}
        </span>
      </button>
    </div>
  );
}

function TypeBadge({ type }) {
  const map = { fait: ['Fait', 'ok'], opinion: ['Opinion', 'warn'], incertain: ['Incertain', 'bad'] };
  const [txt, cl] = map[type] ?? [];
  if (!txt) return null;
  return <span className={`lht-type lht-type--${cl}`}>{txt}</span>;
}

/* ---------------- Le carnet (section 19) ---------------- */

function Carnet({ s, fermer }) {
  const [sec, setSec] = useState('questions');
  const entrees = s.carnet.filter((e) => e.section === sec);
  return (
    <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Le carnet jaune">
      <div className="lht-modal lht-carnet">
        <header className="lht-carnet__head">
          <div>
            <p className="lht-kicker">Le carnet de Gran Iris</p>
            <h3>« N'arrête jamais de demander pourquoi. »</h3>
          </div>
          <button className="lht-modal__x" onClick={fermer} aria-label="Fermer le carnet"><Icon name="x" /></button>
        </header>
        <div className="e-tabs lht-carnet__tabs">
          {SECTIONS.map((x) => (
            <button key={x.id} className={`e-btn e-btn--sm ${sec === x.id ? 'e-btn--on' : ''}`} onClick={() => setSec(x.id)}>
              <Icon name={x.icon} size={12} /> {x.nom}
              <span className="lht-pastille">{s.carnet.filter((e) => e.section === x.id).length}</span>
            </button>
          ))}
        </div>
        <div className="lht-carnet__corps">
          {entrees.length === 0 ? (
            <p className="lht-note">Rien dans cette section pour l'instant. Explorez, parlez, et basculez de mode : certains détails n'apparaissent qu'en mode humain, d'autres qu'en mode IA.</p>
          ) : (
            <ul className="lht-carnet__liste">
              {entrees.map((e) => (
                <li key={e.id}>
                  <span className="lht-carnet__an">{e.an} · ch. {e.chapitre}</span>
                  <p>{e.texte}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        {s.objets.length > 0 && (
          <footer className="lht-carnet__sac">
            <strong>Inventaire :</strong> {s.objets.join(' · ')}
          </footer>
        )}
      </div>
    </div>
  );
}

/* ---------------- « Ce que nous avons appris » (section 25) ---------------- */

function Appris({ n, s, pred, preuves, fermer }) {
  const c = CHAPITRE_BY_N[n];
  const attr = n <= 1 ? 'VER' : n === 2 ? 'VER' : n === 3 ? 'RAI' : n === 4 ? 'PRB' : 'IND';
  const a = ATTR_LIST.find((x) => x.id === attr);
  if (n === 0) {
    return (
      <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Prologue terminé">
        <div className="lht-modal lht-modal--petit lht-appris">
          <p className="lht-kicker">{INTROS[1].titre}</p>
          <h3>{INTROS[1].sous}</h3>
          <p>{INTROS[1].texte}</p>
          <button className="e-btn e-btn--primary" onClick={fermer} autoFocus>
            Entrer en 2006 <Icon name="arrowRight" />
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="lht-overlay" role="dialog" aria-modal="true" aria-label="Ce que nous avons appris">
      <div className="lht-modal lht-appris">
        <p className="lht-kicker">Ce que nous avons appris</p>
        <h3>Chapitre {c.n} — {c.titre} · {c.annees}</h3>
        <p className="lht-appris__theme">{c.theme}</p>
        <div className="lht-appris__grid">
          <section><h4>Le problème</h4><p>{c.probleme}</p></section>
          <section><h4>Pourquoi c'est important</h4><p>{c.consequences}</p></section>
          <section className="lht-appris__sol">
            <h4>Solutions possibles</h4>
            <ul>{c.solutions.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </section>
        </div>
        <div className="lht-appris__pied">
          <span className={`lht-type lht-type--${c.type === 'documente' ? 'ok' : 'warn'}`}>
            {c.type === 'documente' ? 'Problème documenté' : 'Scénario de fiction'}
          </span>
          <span><strong>{a.nom}</strong> — {niveauCT(s.ct[attr])} ({s.ct[attr]}/100)</span>
          <span>Preuves : {preuves.size} · Carnet : {s.carnet.length} · Communauté : {s.communaute}</span>
        </div>
        {INTROS[n + 1] && (
          <div className="lht-appris__suite">
            <p className="lht-kicker">{INTROS[n + 1].titre}</p>
            <strong>{INTROS[n + 1].sous}</strong>
            <p>{INTROS[n + 1].texte}</p>
          </div>
        )}
        <button className="e-btn e-btn--primary" onClick={fermer} autoFocus>
          {INTROS[n + 1] ? <>Continuer <Icon name="arrowRight" /></> : <>Voir la fin <Icon name="trophy" /></>}
        </button>
      </div>
    </div>
  );
}
