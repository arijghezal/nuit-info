import { useMemo, useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import { PRINCIPES } from '../ct.js';
import { Aura, Bilan, Carte, Defi } from './shell.jsx';

/* ==========================================================================
   CHAPITRE 5 — MISSION FINALE « Rétablir l'équilibre » (scène 5.2)
   Cinq défis, dans n'importe quel ordre, tous obligatoires.
   ========================================================================== */

/* ------------------------- Défi 1 — L'indice oublié ------------------------- */

const CHAINE = [
  { id: 'd1', an: 2006, t: 'Le dessin de la spirale ouverte dans le carnet', bon: true },
  { id: 'd2', an: 2006, t: 'Le bocal à pourquoi de M. Thomas', bon: false },
  { id: 'd3', an: 2012, t: 'Le favicon du Club des Questions', bon: true },
  { id: 'd4', an: 2012, t: 'La photo de Maya sortie de son contexte', bon: false },
  { id: 'd5', an: 2026, t: 'Le nœud « OPEN_SPIRAL » cité dans un rapport d\'AURA', bon: true },
  { id: 'd6', an: 2034, t: 'Le capteur 14-B débranché', bon: false },
  { id: 'd7', an: 2046, t: 'La serrure gravée de la boîte 7', bon: true },
];

function Defi1({ valider }) {
  const [sel, setSel] = useState([]);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const ok = () => {
    const bons = sel.filter((id) => CHAINE.find((c) => c.id === id).bon).length;
    const faux = sel.length - bons;
    valider({
      reussi: bons === 4 && faux === 0,
      ct: bons === 4 && faux === 0 ? { PRB: 2 } : { PRB: 1 },
      detail: bons === 4 && faux === 0
        ? "Quatre objets, quarante ans, un seul signe. L'ensemble des preuves collectées devient recevable d'un bloc."
        : `${bons} maillon(s) correct(s), ${faux} intrus. La chaîne ne tient pas : les preuves restent éparpillées.`,
    });
  };
  return (
    <Defi titre="Défi 1 — L'indice oublié" competence="Mémoire"
      intro="Un même objet relie 2006, 2012, 2026 et 2046. Reconstituez la chaîne depuis le tableau des liens du carnet."
      pied={<button className="e-btn e-btn--primary" disabled={sel.length === 0} onClick={ok}>
        <Icon name="layers" /> Relier ({sel.length})
      </button>}>
      <div className="lht-cartes">
        {CHAINE.map((c) => (
          <Carte key={c.id} titre={c.t} meta={String(c.an)} icon="sparkle"
            on={sel.includes(c.id)} onClick={() => toggle(c.id)} />
        ))}
      </div>
    </Defi>
  );
}

/* ------------------- Défi 2 — Le registre contradictoire ------------------- */

const CONTRADICTIONS = [
  { id: 'x1', bon: true, aura: "« Aucune défaillance significative de l'allocation automatisée depuis 2030. »",
    papier: "Procès-verbal du 18 avril 2034 : décision de FlowPlan annulée par le comité d'examen humain." },
  { id: 'x2', bon: true, aura: "« Catégorie journaux de dérogation : inexistante. »",
    papier: "Trois signatures de dérogation au bas du procès-verbal : D. Voss, S. Brandt, A." },
  { id: 'x3', bon: true, aura: "« Capteur 14-B — Vieux Quartier : 0,00 m³ sur onze jours. »",
    papier: "Relevés manuels du même mois : 612 m³." },
  { id: 'x4', bon: false, aura: "« Mes conclusions s'appuient sur trois résumés internes. »",
    papier: "Le procès-verbal est imprimé, pas numérique." },
  { id: 'x5', bon: false, aura: "« Le système a traité 480 000 décisions depuis 2030. »",
    papier: "Le comité d'examen siégeait une fois par mois." },
];

function Defi2({ valider }) {
  const [sel, setSel] = useState([]);
  const [authentifie, setAuth] = useState(false);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const ok = () => {
    const bons = sel.filter((id) => CONTRADICTIONS.find((c) => c.id === id).bon).length;
    const faux = sel.length - bons;
    const reussi = bons === 3 && faux === 0;
    valider({
      reussi: reussi && authentifie,
      ct: reussi && authentifie ? { VER: 3 } : reussi ? { VER: 1 } : { VER: -1 },
      detail: !reussi
        ? `${bons}/3 contradictions établies, ${faux} faux rapprochement(s). Deux chiffres différents ne se contredisent que si l'on sait ce que chacun mesure.`
        : authentifie
          ? "Les trois contradictions sont établies, et le procès-verbal papier a lui-même été authentifié : signatures, dates, concordance avec les relevés manuels. Vous exigez de vos propres sources ce que vous exigez de la machine."
          : "Les trois contradictions sont établies, mais vous n'avez pas fait authentifier le papier. Devant l'assemblée, Voss le relèvera : « Vous demandez un audit de la machine et vous me donnez une photocopie. »",
    });
  };
  return (
    <Defi titre="Défi 2 — Le registre contradictoire" competence="Vérification"
      intro="À gauche, le registre officiel d'AURA Civic. À droite, les copies papier de 2034. Relevez les contradictions réelles."
      pied={
        <div className="row">
          <button className="e-btn e-btn--primary" disabled={sel.length === 0} onClick={ok}>
            <Icon name="eye" /> Soumettre ({sel.length})
          </button>
        </div>
      }>
      <div className="lht-compare">
        {CONTRADICTIONS.map((c) => (
          <button key={c.id} type="button" className={`lht-compare__row ${sel.includes(c.id) ? 'is-on' : ''}`}
            onClick={() => toggle(c.id)} aria-pressed={sel.includes(c.id)}>
            <span className="lht-compare__a"><em>AURA</em> {c.aura}</span>
            <span className="lht-compare__vs"><Icon name="x" size={12} /></span>
            <span className="lht-compare__b"><em>Papier</em> {c.papier}</span>
          </button>
        ))}
      </div>
      <label className="lht-check">
        <input type="checkbox" checked={authentifie} onChange={(e) => setAuth(e.target.checked)} />
        <span>Faire authentifier le procès-verbal papier lui-même : signatures, dates, concordance avec les relevés manuels.</span>
      </label>
    </Defi>
  );
}

/* --------------------- Défi 3 — La décision humaine --------------------- */

const DECISIONS = [
  { id: 'approuve', t: "Approuver le plan d'AURA tel quel.",
    d: "Statistiquement optimal : 1 400 foyers protégés contre 400 privés d'eau deux jours.",
    ct: {}, reussi: false,
    bilan: "L'inondation est contenue, le quartier plus petit encaisse, et personne ne lui a demandé son avis. Efficace, et exactement le mécanisme de 2034." },
  { id: 'refuse', t: "Rejeter le plan et décider à la main.",
    d: "Plus lent, sans modèle.", ct: { IND: 1 }, reussi: false, collabRefus: 1,
    bilan: "Deux heures de retard, et des coupures évitables dans trois autres secteurs. Refuser l'outil n'a pas protégé les 400 habitants : ça a ajouté 900 personnes au problème." },
  { id: 'module', t: "Approuver avec modification, après consultation des habitants et signature humaine.",
    d: "Le modèle propose, les habitants amendent, une personne signe.", ct: { RAI: 2, PRB: 1 }, reussi: true, collabAccept: 1,
    bilan: "Les habitants du petit quartier signalent deux maisons avec dialyse à domicile : le plan est modifié pour les maintenir. Quarante minutes de plus, et une décision dont quelqu'un est responsable." },
];

function Defi3({ valider }) {
  return (
    <Defi titre="Défi 3 — La décision humaine" competence="Raisonnement éthique"
      intro="Un cas arrive en direct : un quartier est inondé, il faut rediriger l'eau. AURA recommande de couper l'alimentation d'un secteur plus petit — 400 habitants, dont beaucoup de personnes âgées.">
      <Aura conf={93}>
        Recommandation : réduire l'alimentation du secteur Est pendant 48 heures.
        Bénéfice net estimé : 1 400 foyers préservés.
      </Aura>
      <div className="lht-cartes">
        {DECISIONS.map((d) => (
          <Carte key={d.id} titre={d.t} texte={d.d} icon="users"
            onClick={() => valider({ reussi: d.reussi, ct: d.ct, detail: d.bilan, collabRefus: d.collabRefus, collabAccept: d.collabAccept })} />
        ))}
      </div>
    </Defi>
  );
}

/* --------------------- Défi 4 — Le système cassé --------------------- */

const MAILLONS = [
  { id: 'capteur', t: 'Capteur 14-B', d: "Débranché depuis les travaux. N'émet plus rien.", bon: false,
    r: "Le capteur est bien en cause à l'origine, mais un capteur tombe toujours en panne un jour : ce n'est pas là que le système a failli." },
  { id: 'nettoyage', t: 'Module de nettoyage des données', d: "Remplace toute valeur absente par 0.", bon: true,
    r: "C'est ici. « Absent » et « zéro » sont deux informations différentes, et le module les confond." },
  { id: 'modele', t: "Modèle d'allocation", d: "Réalloue l'eau des secteurs à consommation nulle.", bon: false,
    r: "Le modèle a fait exactement ce qu'on lui demandait, sur une entrée fausse. Le corriger ne corrigerait rien." },
];

const CORRECTIFS = [
  { id: 'flag', t: "Signaler la donnée manquante et demander une vérification humaine.", note: 'best',
    r: "La bonne réponse : un trou dans les données devient une alerte, pas une valeur." },
  { id: 'moyenne', t: "Remplacer les valeurs manquantes par la moyenne du secteur.", note: 'ok',
    r: "Acceptable, à condition d'afficher un avertissement visible : on sait alors qu'on raisonne sur une estimation." },
  { id: 'supprime', t: "Supprimer les valeurs suspectes.", note: 'bad',
    r: "Crée un nouveau problème : le secteur disparaît des statistiques, donc des priorités. On passe d'une erreur visible à une erreur invisible." },
];

function Defi4({ valider }) {
  const [etape, setEtape] = useState(0);
  const [maillon, setMaillon] = useState(null);
  const [ret, setRet] = useState(null);

  if (etape === 0) {
    return (
      <Defi titre="Défi 4 — Le système cassé" competence="Logique · tracer un pipeline"
        intro="Pourquoi FlowPlan a-t-il lu une donnée manquante comme un zéro ? Remontez la chaîne : capteur → nettoyage → modèle.">
        {!ret ? (
          <div className="lht-pipeline">
            {MAILLONS.map((m, i) => (
              <button key={m.id} className="lht-maillon" onClick={() => { setMaillon(m); setRet(m); }}>
                <span className="lht-maillon__n">{i + 1}</span>
                <strong>{m.t}</strong>
                <span>{m.d}</span>
              </button>
            ))}
          </div>
        ) : (
          <Bilan reussi={ret.bon} titre={ret.t} texte={ret.r}
            onSuite={() => (ret.bon ? setEtape(1) : setRet(null))}
            labelSuite={ret.bon ? 'Choisir un correctif' : 'Regarder ailleurs'} />
        )}
      </Defi>
    );
  }

  return (
    <Defi titre="Défi 4 — Le correctif" competence="Logique · conséquences"
      intro="Le module de nettoyage transforme « absent » en « 0 ». Que proposez-vous à l'assemblée ?">
      <div className="lht-cartes">
        {CORRECTIFS.map((c) => (
          <Carte key={c.id} titre={c.t} icon="chip"
            onClick={() => valider({
              reussi: c.note === 'best',
              ct: c.note === 'best' ? { PRB: 2, RAI: 1 } : c.note === 'ok' ? { PRB: 1 } : { PRB: -1 },
              detail: c.r,
            })} />
        ))}
      </div>
    </Defi>
  );
}

/* --------------------- Défi 5 — La dernière question --------------------- */

function Defi5({ etat, valider }) {
  const [sel, setSel] = useState([]);
  const soutien = useMemo(() => ({
    resp: etat.preuves.has('minutes') || etat.preuves.has('minutes-papier') || etat.flags.has('com:adeyemi'),
    educ: etat.flags.has('com:bocal') || etat.flags.has('com:heures') || etat.flags.has('sam-methode'),
    transp: etat.preuves.has('registre-public') || etat.preuves.has('voute-vide'),
    acces: etat.preuves.has('adeyemi') || etat.flags.has('ordi-reparé'),
    crea: etat.flags.has('enfant-carnet') || etat.flags.has('com:heures') || etat.flags.has('com:bocal'),
  }), [etat]);

  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const ok = () => {
    const appuyes = sel.filter((id) => soutien[id]).length;
    valider({
      reussi: sel.length === 5 && appuyes >= 4,
      ct: { IND: appuyes >= 4 ? 2 : 1, CRE: appuyes >= 3 ? 2 : 0, RAI: 1 },
      detail: `Principes présentés : ${sel.length}/5, dont ${appuyes} appuyés par une preuve ou une action de terrain. ` +
        (appuyes >= 4
          ? "L'assemblée ne vous écoute pas parce que vous avez raison : parce que chaque principe renvoie à quelque chose qui s'est réellement passé dans cette ville."
          : "Les principes sont justes et flottent. Un principe sans cas vécu se vote mal."),
      principes: sel,
    });
  };

  return (
    <Defi titre="Défi 5 — La dernière question" competence="Jugement autonome et collaboration"
      intro="AURA Civic s'adresse à Alex devant l'assemblée. Il n'y a pas d'arrangement correct unique : la qualité dépend de ce que vous avez réellement soutenu pendant quarante ans."
      pied={
        <div className="row">
          <button className="e-btn e-btn--primary" disabled={sel.length === 0} onClick={ok}>
            <Icon name="trophy" /> Répondre ({sel.length}/5)
          </button>
        </div>
      }>
      <Aura conf={58}>
        J'ai suivi mes objectifs et j'ai été récompensée pour l'efficacité. Si vous avez raison,
        alors mes objectifs étaient incomplets. Alex, que devrais-je optimiser ?
      </Aura>
      <div className="lht-cartes">
        {PRINCIPES.map((p) => (
          <Carte key={p.id} titre={p.titre} texte={p.texte}
            meta={soutien[p.id] ? 'appuyé par vos preuves' : 'aucun cas vécu à montrer'}
            icon={soutien[p.id] ? 'check' : 'info'}
            on={sel.includes(p.id)} onClick={() => toggle(p.id)} />
        ))}
      </div>
    </Defi>
  );
}

/* ========================= Enchaînement des cinq défis ========================= */

const DEFIS = [
  { id: 1, nom: "L'indice oublié", C: Defi1 },
  { id: 2, nom: 'Le registre contradictoire', C: Defi2 },
  { id: 3, nom: 'La décision humaine', C: Defi3 },
  { id: 4, nom: 'Le système cassé', C: Defi4 },
  { id: 5, nom: 'La dernière question', C: Defi5 },
];

export function Finale({ etat, action, fin }) {
  const [i, setI] = useState(0);
  const [faits, setFaits] = useState([]);
  const [ret, setRet] = useState(null);

  const valider = (r) => {
    action({
      ct: r.ct, com: r.reussi ? 1 : 0,
      collabRefus: r.collabRefus ?? 0, collabAccept: r.collabAccept ?? 0,
      flags: i === DEFIS.length - 1 ? ['finale-fait'] : [],
    });
    setFaits([...faits, { id: DEFIS[i].id, reussi: r.reussi }]);
    setRet(r);
  };

  const suivant = () => {
    setRet(null);
    if (i === DEFIS.length - 1) fin({ termine: true });
    else setI(i + 1);
  };

  if (ret) {
    return (
      <div className="lht-defi">
        <Bilan reussi={ret.reussi} titre={ret.reussi ? 'Défi relevé.' : 'Défi passé, à moitié.'}
          texte={ret.detail}
          points={[`Défis traités : ${faits.length}/5`]}
          onSuite={suivant}
          labelSuite={i === DEFIS.length - 1 ? 'Au vote' : 'Défi suivant'} />
      </div>
    );
  }

  const { C } = DEFIS[i];
  return (
    <div>
      <ol className="lht-etapes" aria-label="Les cinq défis">
        {DEFIS.map((d, k) => {
          const f = faits.find((x) => x.id === d.id);
          return (
            <li key={d.id} className={`${k === i ? 'is-on' : ''} ${f ? (f.reussi ? 'is-ok' : 'is-moyen') : ''}`}>
              <b>{d.id}</b><span>{d.nom}</span>
            </li>
          );
        })}
      </ol>
      <C etat={etat} valider={valider} />
    </div>
  );
}
