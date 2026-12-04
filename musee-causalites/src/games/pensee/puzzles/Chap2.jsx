import { useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import { Bilan, Carte, Defi, TypeInfo } from './shell.jsx';

/* ==========================================================================
   CHAPITRE 2 — MISSION PRINCIPALE « Le labyrinthe numérique »
   Point de contrôle CP2 : remonter à la source, distinguer populaire et fiable.
   ========================================================================== */

const FLUX = [
  { id: 'p1', qui: 'Sam', quand: 'samedi 21 h 10', partages: 203, type: 'opinion',
    txt: "vous avez vu la photo de Maya ?? 203 partages déjà 😬", parent: 'p2' },
  { id: 'p2', qui: 'Léo', quand: 'samedi 19 h 02', partages: 96, type: 'opinion',
    txt: "je repartage, il faut que ça se sache", parent: 'p3' },
  { id: 'p3', qui: 'Nadia', quand: 'samedi 16 h 40', partages: 31, type: 'incertain',
    txt: "apparemment c'était elle à la fête de vendredi. je dis ce qu'on m'a dit", parent: 'p4' },
  { id: 'p4', qui: 'ElmsteadSecrets', quand: 'samedi 15 h 55', partages: 4, type: 'incertain',
    txt: "voilà ce qui s'est vraiment passé vendredi soir chez L. [photo]", parent: null, anonyme: true },
];

const AFFIRMATIONS = [
  { id: 'a1', txt: "La photo a été prise samedi à 14 h 22, au gymnase.", vrai: true, besoin: 'maya',
    det: "Horodatage du fichier et décor : répétition costumée du samedi." },
  { id: 'a2', txt: "La fête a eu lieu vendredi soir et s'est terminée à 22 h.", vrai: true, besoin: 'heure',
    det: "Deux témoins indépendants, et la capture d'écran affiche samedi 23 h 40." },
  { id: 'a3', txt: "Un témoin présent à la fête affirme que Maya n'y est jamais venue.", vrai: true, besoin: 'fete',
    det: "Témoignage direct, recoupé avec l'absence de Maya sur les autres photos." },
  { id: 'a4', txt: "La publication a 203 partages.", vrai: false,
    det: "Un compteur mesure l'adhésion, pas l'exactitude. Ce n'est pas une contradiction." },
  { id: 'a5', txt: "Maya n'a pas démenti tout de suite.", vrai: false,
    det: "Le silence d'une personne accusée n'est pas une information sur les faits." },
  { id: 'a6', txt: "Le compte d'origine est anonyme.", vrai: false,
    det: "C'est une raison de se méfier, pas une preuve que le contenu est faux. Il fallait autre chose." },
];

export function Feed({ etat, action, fin }) {
  const [vus, setVus] = useState(['p1']);
  const [phase, setPhase] = useState('trace');
  const [sel, setSel] = useState([]);
  const [res, setRes] = useState(null);

  const dernier = FLUX.find((p) => p.id === vus[vus.length - 1]);
  const aLaSource = dernier && dernier.parent === null;

  const remonter = () => {
    if (!dernier?.parent) return;
    setVus([...vus, dernier.parent]);
  };

  const dispo = (a) => !a.besoin || etat.flags.has(`temoin:${a.besoin}`);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const conclure = () => {
    const bons = sel.filter((id) => AFFIRMATIONS.find((a) => a.id === id).vrai);
    const faux = sel.filter((id) => !AFFIRMATIONS.find((a) => a.id === id).vrai);
    const juste = bons.length >= 2 && faux.length === 0;
    action({
      ct: juste ? { VER: 3, PRB: 2 } : faux.length > 0 ? { VER: -1, PRB: 1 } : { PRB: 1 },
      flags: juste ? ['source-trouvee'] : [],
      notes: [{ section: juste ? 'preuves' : 'problemes', texte: juste
        ? "Source de la rumeur : compte anonyme « ElmsteadSecrets », samedi 15 h 55. La photo est réelle, prise samedi 14 h 22 au gymnase. La fête était vendredi. Image authentique, contexte faux."
        : "Remonter la chaîne ne suffit pas : il faut pouvoir dire quelle affirmation contredit quelle autre, et avec quoi on l'a vérifiée." }],
    });
    setRes({ juste, bons, faux });
  };

  if (res) {
    return (
      <Defi titre="Le Flux" competence="Point de contrôle 2 · vérification">
        <Bilan reussi={res.juste}
          titre={res.juste ? "Image authentique, contexte faux." : "Il manque une contradiction nette."}
          texte={res.juste
            ? "La photo n'a pas été truquée : elle a été déplacée dans le temps. C'est la forme de désinformation la plus difficile à corriger, parce que chaque élément pris isolément est vrai."
            : "Vous avez une intuition et une chaîne de partage, mais pas deux faits qui ne peuvent pas être vrais en même temps."}
          points={[
            `Contradictions établies : ${res.bons.length}`,
            res.faux.length > 0 ? `Éléments retenus qui n'en sont pas : ${res.faux.length} (popularité, silence, anonymat)` : 'Aucun faux critère retenu.',
            res.juste ? "Il reste à décider comment le dire." : "Retournez interroger les témoins du couloir avant de revenir.",
          ]}
          onSuite={fin} labelSuite={res.juste ? 'Aller à l\'auditorium' : 'Quitter Le Flux'} />
      </Defi>
    );
  }

  if (phase === 'trace') {
    return (
      <Defi titre="Le Flux" competence="Enquête · remonter à la source"
        intro="Chaque publication vient de quelque part. Remontez jusqu'à celle qui n'a pas de parent."
        pied={
          <div className="row">
            {!aLaSource ? (
              <button className="e-btn e-btn--primary" onClick={remonter}>
                <Icon name="arrowUp" /> D'où vient-elle ?
              </button>
            ) : (
              <button className="e-btn e-btn--primary" onClick={() => setPhase('conclure')}>
                <Icon name="eye" /> Comparer les affirmations
              </button>
            )}
            <span className="lht-note">Profondeur : {vus.length}/4</span>
          </div>
        }>
        <div className="lht-flux">
          {vus.map((id, i) => {
            const p = FLUX.find((x) => x.id === id);
            return (
              <article key={id} className={`lht-post ${p.anonyme ? 'is-anon' : ''}`}>
                <div className="lht-post__head">
                  <span className="lht-post__qui">
                    {p.anonyme && <Icon name="eye" size={12} />} {p.qui}
                  </span>
                  <span className="lht-post__quand">{p.quand}</span>
                  <TypeInfo type={p.type} />
                </div>
                <p>{p.txt}</p>
                <div className="lht-post__pied">
                  <span><Icon name="users" size={12} /> {p.partages} partages</span>
                  {p.parent ? <span className="lht-note">repartagé depuis…</span>
                    : <strong className="lht-post__racine">Publication d'origine · compte sans nom</strong>}
                </div>
                {i === vus.length - 1 && p.parent && <div className="lht-post__fil" aria-hidden="true" />}
              </article>
            );
          })}
        </div>
      </Defi>
    );
  }

  return (
    <Defi titre="Deux faits qui ne tiennent pas ensemble" competence="Vérification · recoupement"
      intro="Sélectionnez uniquement ce qui constitue une contradiction vérifiable. Un compteur de partages n'en est pas une."
      pied={
        <div className="row">
          <button className="e-btn e-btn--primary" disabled={sel.length === 0} onClick={conclure}>
            <Icon name="flag" /> Conclure
          </button>
          <span className="lht-note">{sel.length} élément(s) retenu(s)</span>
        </div>
      }>
      <div className="lht-cartes">
        {AFFIRMATIONS.map((a) => (
          <Carte key={a.id} titre={a.txt}
            texte={dispo(a) ? a.det : "Vous n'avez pas vérifié cela auprès d'un témoin."}
            icon={dispo(a) ? 'file' : 'lock'} on={sel.includes(a.id)}
            disabled={!dispo(a)} onClick={() => toggle(a.id)} />
        ))}
      </div>
    </Defi>
  );
}

/* ==========================================================================
   CHAPITRE 2 — RÉSOLUTION : comment rétablir la vérité (scène 2.5)
   Les trois voies fonctionnent. Pas pour les mêmes personnes.
   ========================================================================== */

const VOIES = [
  {
    id: 'demander', titre: "Demander d'abord à Maya ce qu'elle préfère",
    texte: "Cela coûte dix minutes et change tout le reste.", ct: { RAI: 1, CRE: 1 }, com: 1,
    bilan: "Maya : « L'assemblée, mais c'est moi qui parle. Toi tu montres la chaîne, moi je dis ce que ça fait. » La personne concernée décide de la réparation qui la concerne.",
    prealable: true,
  },
  {
    id: 'assemblee', titre: "Parler devant l'assemblée du lycée",
    texte: "Visible, officiel, intimidant.", ct: { IND: 2, VER: 1 }, com: 1,
    bilan: "Trois cents personnes entendent la même correction en même temps. La rumeur s'arrête net ; Maya devient « la fille de l'affaire », ce qui n'est pas rien.",
  },
  {
    id: 'prive', titre: 'Parler en privé aux personnes clés',
    texte: "Plus doux, plus lent, plus sûr pour Maya.", ct: { RAI: 2 }, com: 1,
    bilan: "Léo et Nadia suppriment leurs publications et expliquent pourquoi. La correction circule dans les mêmes réseaux que la rumeur — c'est ce qui compte — mais une partie du lycée n'en entendra jamais parler.",
  },
  {
    id: 'anonyme', titre: 'Publier la correction anonymement',
    texte: "Même canal, même vitesse, même absence de nom.", ct: { VER: 1, RAI: -1 },
    bilan: "La correction circule vite. Et elle a exactement le même statut que la rumeur : un compte sans nom qui affirme. Deux semaines plus tard, les deux versions coexistent.",
  },
];

export function Rumeur({ etat, action, fin }) {
  const [faits, setFaits] = useState([]);
  const [res, setRes] = useState(null);

  const agir = (v) => {
    const aDemande = faits.includes('demander');
    action({
      ct: v.ct, com: (v.com ?? 0) + (aDemande && v.id !== 'demander' ? 1 : 0),
      flags: v.id === 'demander' ? [] : ['ch2-fini'],
      notes: [{ section: 'solutions', texte: `Correction de la rumeur : ${v.titre.toLowerCase()}. ${v.bilan}` }],
    });
    if (v.id === 'demander') { setFaits([...faits, 'demander']); return; }
    setRes({ v, aDemande });
  };

  if (res) {
    return (
      <Defi titre="Après" competence="Conséquences">
        <Bilan reussi titre={res.v.titre} texte={res.v.bilan}
          points={[
            res.aDemande ? "Vous avez demandé son avis à Maya avant d'agir : la réparation lui appartient aussi." : "Vous avez décidé pour Maya. Cela a marché, et elle ne l'a pas choisi.",
            "Alex comprend que l'accès instantané n'est pas la connaissance exacte.",
          ]}
          onSuite={fin} labelSuite="Fin du chapitre 2" />
      </Defi>
    );
  }

  return (
    <Defi titre="Rétablir la vérité" competence="Responsabilité numérique"
      intro="Vous avez la source et deux contradictions. Reste à choisir comment le dire — les trois voies marchent, mais pas pour les mêmes personnes.">
      <div className="lht-cartes">
        {VOIES.filter((v) => !(v.id === 'demander' && faits.includes('demander'))).map((v) => (
          <Carte key={v.id} titre={v.titre} texte={v.texte} icon={v.prealable ? 'heart' : 'flag'}
            onClick={() => agir(v)} />
        ))}
      </div>
      {faits.includes('demander') && (
        <p className="lht-note" style={{ marginTop: 10 }}>
          <Icon name="check" size={13} /> Maya veut que la chaîne de partage soit montrée, et parler elle-même. Choisissez maintenant le cadre.
        </p>
      )}
    </Defi>
  );
}
