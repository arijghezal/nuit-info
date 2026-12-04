import { useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';

// « Le Conseil 2035 » : l'automatisation a supprimé une grande part du travail.
// Le joueur compose une politique publique avec un budget limité, puis affronte
// trois évènements qui testent la robustesse de ses choix.

const BUDGET = 100;

const POLICIES = [
  {
    id: 'revenu',
    nom: 'Revenu universel',
    icon: 'coin',
    cout: 34,
    desc: "Un revenu inconditionnel versé à chacun, financé par la taxation de la production automatisée.",
    effets: { securite: 34, cohesion: 14, sens: 4, finances: -10, liberte: 16 },
  },
  {
    id: 'temps',
    nom: 'Semaine de 24 heures',
    icon: 'clock',
    cout: 18,
    desc: "Le temps de travail restant est partagé entre tous plutôt que concentré sur quelques-uns.",
    effets: { securite: 12, cohesion: 16, sens: 16, finances: -6, liberte: 10 },
  },
  {
    id: 'propriete',
    nom: 'Propriété collective des IA',
    icon: 'users',
    cout: 26,
    desc: "Les modèles entraînés sur les données de tous appartiennent en partie à tous : un fonds citoyen en perçoit les revenus.",
    effets: { securite: 16, cohesion: 20, sens: 6, finances: 26, liberte: 4 },
  },
  {
    id: 'formation',
    nom: 'Formation tout au long de la vie',
    icon: 'book',
    cout: 16,
    desc: "Chacun peut se former gratuitement, à tout âge, sans condition de projet professionnel.",
    effets: { securite: 10, cohesion: 8, sens: 22, finances: -4, liberte: 12 },
  },
  {
    id: 'communs',
    nom: 'Maisons des communs',
    icon: 'home',
    cout: 14,
    desc: "Des lieux de quartier : ateliers partagés, soin, culture, entraide et débats citoyens.",
    effets: { securite: 4, cohesion: 26, sens: 20, finances: -4, liberte: 6 },
  },
  {
    id: 'soin',
    nom: 'Métiers du soin revalorisés',
    icon: 'heart',
    cout: 20,
    desc: "Ce que les machines font mal — soigner, accompagner, éduquer — devient mieux payé et reconnu.",
    effets: { securite: 16, cohesion: 16, sens: 20, finances: -10, liberte: 2 },
  },
  {
    id: 'taxe',
    nom: 'Taxe sur les robots',
    icon: 'chip',
    cout: 6,
    desc: "Chaque poste automatisé est taxé pour financer la transition. Les entreprises menacent de partir.",
    effets: { securite: 6, cohesion: 4, sens: 0, finances: 34, liberte: -6 },
  },
  {
    id: 'service',
    nom: 'Service civique obligatoire',
    icon: 'flag',
    cout: 12,
    desc: "Deux ans de contribution imposée à la collectivité. Efficace, mais contraint les parcours de vie.",
    effets: { securite: 8, cohesion: 20, sens: 10, finances: 8, liberte: -30 },
  },
  {
    id: 'statuquo',
    nom: 'Laisser faire le marché',
    icon: 'gauge',
    cout: 0,
    desc: "Aucune intervention : la richesse produite reste là où elle est créée.",
    effets: { securite: -30, cohesion: -24, sens: -10, finances: 20, liberte: 6 },
  },
];

const AXES = [
  { id: 'securite', label: 'Sécurité matérielle', icon: 'shield', desc: 'Personne ne tombe dans la pauvreté.' },
  { id: 'cohesion', label: 'Cohésion sociale', icon: 'users', desc: 'On continue de se parler et de s’entraider.' },
  { id: 'sens', label: 'Sens et utilité', icon: 'bulb', desc: 'Chacun trouve une place qui compte.' },
  { id: 'finances', label: 'Soutenabilité', icon: 'coin', desc: 'Le modèle tient dans la durée.' },
  { id: 'liberte', label: 'Liberté', icon: 'star', desc: 'Chacun choisit sa vie.' },
];

const EVENTS = [
  {
    id: 'vague',
    titre: "Vague d'automatisation",
    texte:
      "Une nouvelle génération d'IA remplace 20 % des emplois restants en dix-huit mois. Les files d'attente s'allongent devant les agences pour l'emploi.",
    test: (s, picked) => (picked.has('revenu') || picked.has('temps') ? 0 : -24),
    reussi: "Le revenu universel et le partage du temps de travail absorbent le choc : pas de crise sociale.",
    echec: "Sans filet de sécurité, le chômage explose et la colère monte.",
    axe: 'securite',
  },
  {
    id: 'exil',
    titre: 'Menace de délocalisation',
    texte:
      "Trois grandes entreprises d'IA annoncent qu'elles déplaceront leurs serveurs si la fiscalité reste aussi élevée.",
    test: (s, picked) => (picked.has('propriete') || !picked.has('taxe') ? 0 : -20),
    reussi: "Le fonds citoyen détient une part des modèles : partir ne les met pas à l'abri. Elles restent.",
    echec: "Taxer sans rien posséder : les entreprises partent et les recettes s'effondrent.",
    axe: 'finances',
  },
  {
    id: 'vide',
    titre: 'Le vide du temps libre',
    texte:
      "Deux ans après la réforme, les études montrent une hausse de la solitude et des troubles dépressifs : le temps libéré ne s'est pas rempli tout seul.",
    test: (s, picked) => (picked.has('communs') || picked.has('soin') || picked.has('formation') ? 0 : -26),
    reussi: "Les maisons des communs et les métiers du soin donnent un cadre : le temps libre devient du temps vivant.",
    echec: "Du temps libre sans lieux ni projets collectifs : l'isolement s'installe.",
    axe: 'sens',
  },
];

const SEUILS = { securite: 60, cohesion: 60, sens: 55, finances: 50, liberte: 50 };

export default function SocieteGame({ onWin, completed }) {
  const [picked, setPicked] = useState(new Set());
  const [phase, setPhase] = useState('compose'); // compose | events | bilan
  const [evIndex, setEvIndex] = useState(0);
  const [log, setLog] = useState([]);

  const cout = useMemo(() => [...picked].reduce((s, id) => s + POLICIES.find((p) => p.id === id).cout, 0), [picked]);
  const base = useMemo(() => {
    const s = { securite: 50, cohesion: 50, sens: 50, finances: 50, liberte: 65 };
    for (const id of picked) {
      const p = POLICIES.find((x) => x.id === id);
      for (const k in p.effets) s[k] = Math.max(0, Math.min(100, s[k] + p.effets[k]));
    }
    return s;
  }, [picked]);

  const scores = useMemo(() => {
    const s = { ...base };
    for (const l of log) s[l.axe] = Math.max(0, Math.min(100, s[l.axe] + l.delta));
    return s;
  }, [base, log]);

  const reste = BUDGET - cout;
  const toggle = (id) => {
    if (phase !== 'compose') return;
    const p = POLICIES.find((x) => x.id === id);
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else if (cout + p.cout <= BUDGET) n.add(id);
      return n;
    });
  };

  const startEvents = () => { setPhase('events'); setEvIndex(0); setLog([]); };

  const resolveEvent = () => {
    const ev = EVENTS[evIndex];
    const delta = ev.test(base, picked);
    const entry = { id: ev.id, axe: ev.axe, delta, ok: delta === 0 };
    const next = [...log, entry];
    setLog(next);
    if (evIndex < EVENTS.length - 1) setEvIndex(evIndex + 1);
    else {
      setPhase('bilan');
      const finals = { ...base };
      for (const l of next) finals[l.axe] = Math.max(0, Math.min(100, finals[l.axe] + l.delta));
      if (AXES.every((a) => finals[a.id] >= SEUILS[a.id]) && !completed) onWin();
    }
  };

  const reussi = AXES.every((a) => scores[a.id] >= SEUILS[a.id]);

  return (
    <div className="so">
      <div className="disclaimer">
        <Icon name="info" size={16} />
        <span>
          Fiction prospective : aucune de ces politiques n'est une prédiction. Les effets chiffrés sont un modèle de jeu,
          inspiré des débats réels sur le revenu universel, la réduction du temps de travail et la taxation de l'automatisation.
        </span>
      </div>

      <div className="so-steps">
        {['Composer le pacte', 'Affronter les crises', 'Bilan 2035'].map((s, i) => (
          <span key={s} className={`so-step ${['compose', 'events', 'bilan'].indexOf(phase) === i ? 'is-on' : ''} ${['compose', 'events', 'bilan'].indexOf(phase) > i ? 'is-done' : ''}`}>
            <b>{i + 1}</b> {s}
          </span>
        ))}
      </div>

      <div className="game-grid-2">
        <div className="stack">
          {phase === 'compose' && (
            <div className="e-panel">
              <div className="e-panel__head">
                <Icon name="users" size={16} /> Mesures proposées au Conseil
                <span style={{ flex: 1 }} />
                <span className={`e-badge ${reste < 0 ? 'e-badge--bad' : ''}`}>{reste} points de budget restants</span>
              </div>
              <div className="e-panel__body so-policies">
                {POLICIES.map((p) => {
                  const on = picked.has(p.id);
                  const trop = !on && cout + p.cout > BUDGET;
                  return (
                    <button
                      key={p.id}
                      className={`so-policy ${on ? 'is-on' : ''} ${trop ? 'is-too' : ''}`}
                      onClick={() => toggle(p.id)}
                      disabled={trop}
                      aria-pressed={on}
                    >
                      <span className="so-policy__head">
                        <Icon name={p.icon} size={18} />
                        <strong>{p.nom}</strong>
                        <span className="e-badge">{p.cout}</span>
                      </span>
                      <span className="so-policy__desc">{p.desc}</span>
                      <span className="so-policy__fx">
                        {AXES.map((a) => {
                          const v = p.effets[a.id] || 0;
                          if (!v) return null;
                          return <i key={a.id} className={v > 0 ? 'pos' : 'neg'}>{a.label.split(' ')[0]} {v > 0 ? '+' : ''}{v}</i>;
                        })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {phase === 'events' && (
            <div className="e-panel">
              <div className="e-panel__head"><Icon name="flag" size={16} /> Crise {evIndex + 1}/{EVENTS.length}</div>
              <div className="e-panel__body stack">
                <h3 style={{ fontSize: '1.3rem' }}>{EVENTS[evIndex].titre}</h3>
                <p>{EVENTS[evIndex].texte}</p>
                <div className="row">
                  <button className="e-btn e-btn--primary" onClick={resolveEvent}>
                    Voir comment la société réagit <Icon name="arrowRight" />
                  </button>
                </div>
                {log.length > 0 && (
                  <div className="stack" style={{ gap: 8, marginTop: 6 }}>
                    {log.map((l) => {
                      const ev = EVENTS.find((e) => e.id === l.id);
                      return (
                        <div key={l.id} className={`ll-check ${l.ok ? 'is-pass' : 'is-fail'}`}>
                          <Icon name={l.ok ? 'check' : 'x'} size={15} stroke={3} />
                          <span>{l.ok ? ev.reussi : ev.echec}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {phase === 'bilan' && (
            <div className="stack">
              <div className={reussi ? 'win-banner' : 'e-panel e-panel__body'} role="status">
                <Icon name={reussi ? 'trophy' : 'flag'} size={26} />
                <div>
                  <strong>{reussi ? 'Le Pacte du temps libre tient debout.' : 'Le pacte n’a pas tenu.'}</strong>
                  <p className="e-note">
                    {reussi
                      ? "Tous les indicateurs sont au-dessus du seuil : une société qui a transformé l'automatisation en temps de vie."
                      : `Indicateurs insuffisants : ${AXES.filter((a) => scores[a.id] < SEUILS[a.id]).map((a) => a.label).join(', ')}.`}
                  </p>
                </div>
              </div>
              <div className="e-panel">
                <div className="e-panel__head"><Icon name="book" size={16} /> Ce que raconte votre 2035</div>
                <div className="e-panel__body">
                  <p>
                    {picked.size === 0
                      ? "Vous n'avez rien voté : le marché a tout décidé."
                      : `Votre société a choisi : ${[...picked].map((id) => POLICIES.find((p) => p.id === id).nom.toLowerCase()).join(', ')}.`}
                  </p>
                  <ul className="oc-issues" style={{ marginTop: 10 }}>
                    {log.map((l) => {
                      const ev = EVENTS.find((e) => e.id === l.id);
                      return <li key={l.id} className={`oc-issue oc-issue--${l.ok ? 'eco' : 'temp'}`}><Icon name={l.ok ? 'check' : 'x'} size={14} /><span><strong>{ev.titre} :</strong> {l.ok ? ev.reussi : ev.echec}</span></li>;
                    })}
                  </ul>
                </div>
              </div>
              <div className="row">
                <button className="e-btn e-btn--primary" onClick={() => { setPhase('compose'); setLog([]); }}>
                  <Icon name="refresh" /> Recomposer le pacte
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="stack">
          <div className="e-panel">
            <div className="e-panel__head"><Icon name="gauge" size={16} /> Indicateurs de la société</div>
            <div className="e-panel__body stack" style={{ gap: 12 }}>
              {AXES.map((a) => {
                const v = scores[a.id];
                const ok = v >= SEUILS[a.id];
                return (
                  <div key={a.id}>
                    <div className="ll-ctrl__top">
                      <span><Icon name={a.icon} size={14} /> {a.label}</span>
                      <strong className="mono" style={{ color: ok ? 'var(--e-ok)' : 'var(--e-bad)' }}>{Math.round(v)}</strong>
                    </div>
                    <div className="e-meter so-meter" style={{ '--seuil': `${SEUILS[a.id]}%` }}>
                      <span style={{ width: `${v}%`, background: ok ? 'var(--e-ok)' : 'var(--e-bad)' }} />
                    </div>
                    <p className="e-note">{a.desc} <em>Seuil : {SEUILS[a.id]}</em></p>
                  </div>
                );
              })}
              {phase === 'compose' && (
                <button className="e-btn e-btn--primary" onClick={startEvents} disabled={picked.size === 0}>
                  Soumettre au Conseil <Icon name="arrowRight" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
