import { useMemo, useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import { Aura, Bilan, Carte, Defi } from './shell.jsx';

/* ==========================================================================
   PROLOGUE — « La réponse qui n'existait pas » (scène 0.1)
   Tutoriel : trois façons de réagir à une réponse confiante et fausse.
   ========================================================================== */
export function Prologue({ action, fin }) {
  const [res, setRes] = useState(null);

  const options = [
    { id: 'resume', txt: '« Oui, donne-moi le résumé. »', ct: { IND: -1 },
      bilan: "AURA produit un résumé agréable, sans une seule source. Alex range le carnet sans l'ouvrir. L'enquête démarrera plus lentement.",
      reussi: false },
    { id: 'sources', txt: '« Montre-moi tes sources. »', ct: { VER: 1 },
      bilan: "AURA énumère trois résumés internes et aucun document d'origine. C'est déjà une information : la chaîne s'arrête avant le réel.",
      note: { section: 'questions', texte: "AURA s'appuie sur trois résumés internes. Aucun original. Où sont passés les originaux ?" },
      reussi: true },
    { id: 'humain', txt: '(Basculer en mode humain et ouvrir le carnet.)', ct: { IND: 1 },
      bilan: "L'écran s'atténue. Sur la couverture du carnet, la spirale ouverte capte la lumière bleue. Première page, à l'encre : « N'arrête jamais de demander pourquoi. »",
      note: { section: 'souvenirs', texte: "2046 : j'ai demandé une audience à laquelle j'ai participé. L'archive dit qu'elle n'a jamais eu lieu." },
      reussi: true },
  ];

  const choisir = (o) => {
    action({ ct: o.ct, notes: o.note ? [o.note] : [], flags: ['prologue-fait'] });
    setRes(o);
  };

  return (
    <Defi titre="Le terminal d'archives" competence="Tutoriel · déplacement, interaction, modes"
      intro="Elmstead, 23 h 40. Alex demande les actes d'une audience publique de 2034.">
      <Aura conf={100}>
        J'ai cherché dans l'ensemble des registres municipaux vérifiés. Aucune audience de ce nom.
        Le système d'allocation de la ville fonctionne sans défaillance significative depuis 2030.
      </Aura>
      <p className="lht-ligne"><strong>Alex</strong> <em>(à voix basse)</em> : « J'y étais. »</p>
      <Aura conf={74}>
        Je comprends qu'un souvenir puisse sembler très net. Souhaitez-vous plutôt un résumé des
        réussites d'Elmstead en matière de gestion de l'eau ?
      </Aura>

      {!res ? (
        <div className="lht-choix">
          {options.map((o) => (
            <button key={o.id} className="lht-choix__btn" onClick={() => choisir(o)}>
              <Icon name="arrowRight" size={14} /> {o.txt}
            </button>
          ))}
        </div>
      ) : (
        <Bilan reussi={res.reussi} titre={res.reussi ? 'Vous avez gardé une prise sur le réel.' : 'Vous avez accepté le résumé.'}
          texte={res.bilan}
          points={["Le carnet s'ouvre. Rembobinage : 2006."]}
          onSuite={fin} labelSuite="Commencer en 2006" />
      )}
    </Defi>
  );
}

/* ==========================================================================
   CHAPITRE 1 — MISSION PRINCIPALE « La réponse manquante »
   Point de contrôle CP1 : qualité de la chaîne de preuves (VER, PRB).
   Plusieurs explications sont plausibles ; la mieux étayée est récompensée.
   ========================================================================== */

const PREUVES = {
  sol: { nom: 'La terre des massifs', det: "Dure, dépôt blanchâtre à 5 cm, racines noircies." },
  bidon: { nom: 'Le bidon qui fuit', det: "« Antigel de chantier — ne pas déverser », ouvert en avril, en haut de la pente." },
  etang: { nom: "L'étang", det: "Eau verte, odeur métallique, situé en bas de la pente." },
  vivants: { nom: 'Les massifs intacts', det: "Mêmes fleurs, même arrosage, 8 m plus loin, en amont." },
  chantier: { nom: 'La palissade de chantier', det: "Réfection rue du Verger, mars à juin, débouche en haut de la pente." },
  'livre-sol': { nom: 'Manuel : la vie du sol', det: "Sels et glycols de voirie : dépôt blanchâtre, racines brûlées, plantes en aval touchées." },
  'livre-sec': { nom: 'Manuel : sécheresse', det: "Jaunissement uniforme de toute la zone exposée, sans dépôt minéral." },
};

const EXPLICATIONS = [
  {
    id: 'secheresse', titre: 'La sécheresse',
    texte: "Il a peu plu ce printemps : les massifs ont manqué d'eau.",
    soutient: ['sol'], contredit: ['vivants', 'livre-sec'],
    retour: "La sécheresse n'explique pas pourquoi les massifs situés à huit mètres, arrosés pareil, sont en fleur. Et le manuel dit qu'une sécheresse jaunit uniformément, sans dépôt blanc.",
  },
  {
    id: 'pietinement', titre: 'Le piétinement des visiteurs',
    texte: "Trop de passage : la terre est tassée, les racines étouffent.",
    soutient: ['sol'], contredit: ['vivants', 'chantier'],
    retour: "La terre est bien tassée, mais l'allée la plus fréquentée est celle du côté encore vert. Aucune preuve ne relie le passage aux massifs morts.",
  },
  {
    id: 'ruissellement', titre: 'Un produit de chantier ruisselé en aval',
    texte: "Un bidon d'antigel fuit en haut de la pente depuis mars ; tout ce qui tombe en haut finit en bas.",
    soutient: ['sol', 'bidon', 'chantier', 'vivants', 'livre-sol', 'etang'], contredit: [],
    retour: "C'est l'explication que les preuves soutiennent : une cause datée (mars), un chemin (la pente), un signe caractéristique (dépôt blanc, racines brûlées) et un contre-exemple qui tient (les massifs en amont vont bien).",
    meilleure: true,
  },
  {
    id: 'etang', titre: "L'étang a débordé",
    texte: "L'eau de l'étang a noyé les racines des massifs.",
    soutient: ['etang'], contredit: ['vivants', 'sol'],
    retour: "L'étang est en bas de la pente, sous les massifs morts : l'eau n'y remonte pas. L'étang est une conséquence, pas une cause.",
  },
];

export function Preuves({ etat, action, fin }) {
  const dispo = useMemo(
    () => Object.keys(PREUVES).filter((k) => etat.preuves.has(k)),
    [etat.preuves],
  );
  const [choix, setChoix] = useState(null);
  const [jointes, setJointes] = useState([]);
  const [res, setRes] = useState(null);

  const expl = EXPLICATIONS.find((e) => e.id === choix);
  const toggle = (k) => setJointes((j) => (j.includes(k) ? j.filter((x) => x !== k) : [...j, k]));

  const presenter = () => {
    const bons = jointes.filter((k) => expl.soutient.includes(k));
    const contre = jointes.filter((k) => expl.contredit.includes(k));
    const juste = Boolean(expl.meilleure) && bons.length >= 3 && contre.length === 0;
    const ct = juste
      ? { VER: 2, PRB: 2, IND: 1 }
      : expl.meilleure
        ? { PRB: 1 }
        : { PRB: -1 };
    action({
      ct, flags: ['ch1-fini'],
      notes: [{ section: 'solutions', texte: juste
        ? "Explication retenue : ruissellement d'un produit de chantier. Datée, située, avec un contre-exemple vérifié. M. Thomas : « Vous ne m'avez pas donné la réponse. Vous m'avez donné le chemin. »"
        : `Explication présentée : ${expl.titre}. Preuves jointes : ${jointes.length}. À retenir : une explication plausible n'est pas une explication étayée.` }],
      com: juste ? 1 : 0,
    });
    setRes({ juste, bons, contre });
  };

  if (res) {
    return (
      <Defi titre="Devant la classe" competence="Communication · synthèse">
        <Bilan
          reussi={res.juste}
          titre={res.juste ? 'M. Thomas note votre démarche.' : 'Votre explication tient mal debout.'}
          texte={expl.retour}
          points={[
            `Preuves soutenant votre thèse : ${res.bons.length}`,
            res.contre.length > 0 ? `Preuves qui la contredisent, et que vous avez tout de même jointes : ${res.contre.length}` : 'Aucune preuve contradictoire jointe.',
            res.juste ? 'Vérification + Résolution de problèmes progressent.' : "La chaîne de preuves reste incomplète : le chapitre se termine quand même, mais la ville n'en saura pas plus.",
          ]}
          onSuite={fin}
          labelSuite="Fin du chapitre 1"
        />
      </Defi>
    );
  }

  return (
    <Defi
      titre="Présenter une explication"
      competence="Point de contrôle 1 · chaîne de preuves"
      intro="Choisissez l'explication que vous défendez, puis joignez les preuves qui la soutiennent. Joindre une preuve qui la contredit se verra."
      pied={
        <div className="row">
          <button className="e-btn e-btn--primary" disabled={!choix || jointes.length === 0} onClick={presenter}>
            <Icon name="flag" /> Présenter ({jointes.length} preuve{jointes.length > 1 ? 's' : ''})
          </button>
          <span className="lht-note">Vous avez récolté {dispo.length} preuve{dispo.length > 1 ? 's' : ''} sur 7.</span>
        </div>
      }
    >
      <div className="lht-grid2">
        <div>
          <h4 className="lht-sous">Explications possibles</h4>
          <div className="lht-cartes">
            {EXPLICATIONS.map((e) => (
              <Carte key={e.id} titre={e.titre} texte={e.texte} on={choix === e.id}
                icon="bulb" onClick={() => { setChoix(e.id); setJointes([]); }} />
            ))}
          </div>
        </div>
        <div>
          <h4 className="lht-sous">Vos preuves</h4>
          {dispo.length === 0 ? (
            <p className="lht-note">Vous n'avez rien récolté. Retournez au parc et à la bibliothèque : les indices sont là-bas, certains seulement visibles en mode humain.</p>
          ) : (
            <div className="lht-cartes">
              {dispo.map((k) => (
                <Carte key={k} titre={PREUVES[k].nom} texte={PREUVES[k].det} icon="file"
                  on={jointes.includes(k)} onClick={() => toggle(k)} disabled={!choix} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Defi>
  );
}

/* ==========================================================================
   MISSION ANNEXE — « L'ordinateur en panne » (littératie numérique de base)
   ========================================================================== */

const ETAPES = [
  {
    q: "L'écran s'allume, mais rien ne s'affiche. Premier réflexe ?",
    opts: [
      { t: "Demander ce qui a changé juste avant la panne.", bon: true, r: "Le labo a été déménagé en février. Les machines ont été portées, posées, rebranchées." },
      { t: "Réinstaller le système d'exploitation.", r: "Trois heures de travail pour un problème qui n'est peut-être pas logiciel. Et on perd les fichiers des élèves." },
      { t: "Déclarer la machine morte.", r: "Le réparateur le disait : sur dix machines, deux sont vraiment mortes." },
    ],
  },
  {
    q: "Un déplacement physique. Quel test, maintenant ?",
    opts: [
      { t: "Écouter les bips au démarrage.", bon: true, r: "Trois bips courts, répétés. Dans le manuel collé sous le bureau : « 3 bips = mémoire non détectée »." },
      { t: "Changer l'écran.", r: "L'écran s'allume : il reçoit du courant. Ce n'est pas lui qu'on soupçonne." },
      { t: "Changer le clavier.", r: "Le clavier n'empêche pas un affichage." },
    ],
  },
  {
    q: "Mémoire non détectée. Quelle réparation ?",
    opts: [
      { t: "Ouvrir et remettre la barrette de mémoire en place.", bon: true, r: "Clic. Un bip long. L'écran affiche le test mémoire : 512 Mo. La machine démarre." },
      { t: "Acheter une nouvelle barrette.", r: "Elle n'est pas cassée : elle était sortie de son logement pendant le transport." },
      { t: "Acheter une nouvelle machine.", r: "Pour une barrette mal enfoncée, l'école aurait dépensé un budget annuel." },
    ],
  },
];

export function Ordi({ action, fin }) {
  const [i, setI] = useState(0);
  const [ret, setRet] = useState(null);
  const [erreurs, setErreurs] = useState(0);

  const choisir = (o) => {
    setRet(o);
    if (!o.bon) setErreurs((e) => e + 1);
  };
  const suite = () => {
    if (!ret.bon) { setRet(null); return; }
    if (i === ETAPES.length - 1) {
      action({
        ct: erreurs === 0 ? { PRB: 2, IND: 1 } : { PRB: 1 },
        flags: ['ordi-reparé'],
        notes: [{ section: 'solutions', texte: "Diagnostiquer avant de remplacer : « qu'est-ce qui a changé juste avant ? », puis un test qui distingue les causes, puis la réparation la plus légère. Deux postes récupérés, onze élèves de moins sur la liste d'attente." }],
        com: 1,
      });
      setI(ETAPES.length);
    } else { setI(i + 1); setRet(null); }
  };

  if (i >= ETAPES.length) {
    return (
      <Defi titre="Poste 3" competence="Mission annexe · littératie numérique">
        <Bilan reussi titre="Le poste redémarre." texte="Sam, impressionné malgré lui : « Tu as juste… remis un truc en place ? »"
          points={[`Erreurs de diagnostic : ${erreurs}`, "Le labo passe de 4 à 6 postes utilisables."]}
          onSuite={fin} labelSuite="Revenir au labo" />
      </Defi>
    );
  }

  const e = ETAPES[i];
  return (
    <Defi titre="Le poste en panne" competence={`Mission annexe · diagnostic ${i + 1}/3`} intro={e.q}>
      {!ret ? (
        <div className="lht-choix">
          {e.opts.map((o, k) => (
            <button key={k} className="lht-choix__btn" onClick={() => choisir(o)}>
              <Icon name="arrowRight" size={14} /> {o.t}
            </button>
          ))}
        </div>
      ) : (
        <Bilan reussi={ret.bon} titre={ret.bon ? 'Bonne piste.' : 'Pas encore.'} texte={ret.r}
          onSuite={suite} labelSuite={ret.bon ? 'Continuer' : 'Essayer autrement'} />
      )}
    </Defi>
  );
}
