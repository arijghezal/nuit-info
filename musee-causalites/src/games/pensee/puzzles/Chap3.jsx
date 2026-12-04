import { useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import { Aura, Bilan, Carte, Defi } from './shell.jsx';

/* ==========================================================================
   CHAPITRE 3 — MISSION PRINCIPALE « Le devoir parfait » (scène 3.4)
   Point de contrôle CP3 : IND, VER, RAI.
   Aucune des quatre voies n'est punie pour elle-même ; c'est l'absence de
   vérification répétée qui crée le schéma négatif (section 18).
   ========================================================================== */

const VOIES = [
  {
    id: 'A', titre: 'A — Rendre tel quel',
    texte: "Fini à 2 h du matin. Deux mille mots impeccables.",
    ct: { IND: -2, VER: -2, RAI: -1 }, rate: true,
  },
  {
    id: 'B', titre: "B — Refuser l'IA complètement",
    texte: "Lent, honnête, et partiellement incomplet.",
    ct: { IND: 2 }, refus: true,
  },
  {
    id: 'C', titre: 'C — Utiliser AURA pour la recherche, puis vérifier',
    texte: "Plus long que onze secondes, bien plus court qu'une nuit blanche.",
    ct: { VER: 1, RAI: 1 }, verif: true,
  },
  {
    id: 'D', titre: 'D — Demander à AURA ses sources et ses limites',
    texte: "Transparent, et pédagogique pour tout le monde.",
    ct: { VER: 1, RAI: 2 }, verif: true, aide: true,
  },
];

const AFFIRMATIONS = [
  { id: 'f1', t: "La régie des eaux d'Elmstead est créée en 1923.", v: 'ok',
    r: "Exact : acte de création de 1923, consultable au dépôt légal." },
  { id: 'f2', t: "Le réservoir du Vieux Quartier est mis en service en 1961.", v: 'date',
    r: "La date est fausse : 1971. L'erreur est discrète, et elle décale tout le raisonnement d'une décennie." },
  { id: 'f3', t: "La nappe phréatique alimente environ 60 % de la ville.", v: 'ok',
    r: "Exact, et recoupé par le bilan de 2001." },
  { id: 'f4', t: "« Elmstead Water Authority Report, 1998 » indique une baisse de consommation de 12 %.", v: 'ref',
    r: "Ce document n'existe pas : ni au dépôt légal, ni aux archives papier. Référence plausible, parfaitement formatée, introuvable." },
  { id: 'f5', t: "Les compteurs manuels ont été conservés dans le Vieux Quartier jusqu'en 2030.", v: 'ok',
    r: "Exact. (Et cela comptera beaucoup, plus tard.)" },
  { id: 'f6', t: "Le réseau a été étendu après la construction sur la nappe.", v: 'ok',
    r: "Exact, confirmé par deux sources indépendantes." },
];

const ETIQUETTES = [
  { id: 'ok', nom: 'Vérifiée', icon: 'check' },
  { id: 'date', nom: 'Date erronée', icon: 'clock' },
  { id: 'ref', nom: 'Référence introuvable', icon: 'x' },
];

export function Devoir({ etat, action, fin }) {
  const [voie, setVoie] = useState(null);
  const [marques, setMarques] = useState({});
  const [res, setRes] = useState(null);

  const choisir = (v) => {
    setVoie(v);
    if (v.verif) return;
    action({
      ct: v.ct,
      flags: v.rate ? ['devoir-fait', 'cp3-rate'] : ['devoir-fait'],
      collabRefus: v.refus ? 1 : 0,
      notes: [{ section: v.rate ? 'problemes' : 'solutions', texte: v.rate
        ? "Devoir rendu sans relecture. Trois semaines plus tard, la Pr. Hartley trouve une référence inventée et une date fausse. Il faut tout refaire, et la confiance ne se refait pas aussi vite. (Problème documenté : hallucination d'IA.)"
        : "Devoir fait sans assistance : raisonnement solide, mais une source utile a été manquée, faute de temps. Refuser l'outil n'est pas la même chose que savoir s'en servir." }],
    });
    setRes({ voie: v });
  };

  const noter = (fid, eid) => setMarques((m) => ({ ...m, [fid]: m[fid] === eid ? undefined : eid }));

  const soumettre = () => {
    const justes = AFFIRMATIONS.filter((f) => marques[f.id] === f.v).length;
    const parfait = justes === AFFIRMATIONS.length;
    action({
      ct: parfait ? { VER: 2, RAI: 1, IND: 1 } : justes >= 4 ? { VER: 1 } : { VER: -1 },
      flags: parfait || justes >= 4 ? ['devoir-fait'] : ['devoir-fait', 'cp3-rate'],
      collabAccept: 1,
      notes: [{ section: 'solutions', texte: parfait
        ? "Six affirmations contrôlées une par une : quatre tiennent, une date est fausse, une référence est inventée. AURA, confrontée : « Il apparaît que j'ai produit une référence d'apparence plausible. Merci d'avoir vérifié. »"
        : `Contrôle partiel : ${justes}/6 affirmations correctement classées. Une erreur qui reste dans le devoir y reste pour de bon.` }],
    });
    setRes({ voie, justes, parfait });
  };

  if (res) {
    const v = res.voie;
    return (
      <Defi titre="Après la remise" competence="Point de contrôle 3 · conséquences">
        {v.verif ? (
          <>
            {res.parfait && (
              <Aura conf={38}>
                Je ne retrouve pas cette référence non plus. Il apparaît que j'ai produit une référence
                d'apparence plausible. Merci d'avoir vérifié. Voulez-vous que je cherche une source attestée ?
              </Aura>
            )}
            <Bilan reussi={res.justes >= 4}
              titre={res.parfait ? "Les six affirmations sont tracées." : res.justes >= 4 ? "L'essentiel est rattrapé." : "Des erreurs partent avec le devoir."}
              texte={res.parfait
                ? "« C'est ce que j'attendrais d'un collègue », dit Alex. AURA enregistre la remarque."
                : `Classement correct : ${res.justes}/6.`}
              points={AFFIRMATIONS.map((f) => `${marques[f.id] === f.v ? '✓' : '✗'} ${f.t} — ${f.r}`)}
              onSuite={fin} labelSuite="Continuer" />
          </>
        ) : (
          <Bilan reussi={!v.rate} titre={v.titre}
            texte={v.rate
              ? "Trois semaines plus tard, la Pr. Hartley pose deux questions. Une date, et une référence. Le devoir est à refaire, et quelque chose de plus long à reconstruire."
              : "Travail honnête, rendu incomplet. La Pr. Hartley : « Faites attention à ne pas confondre la rigueur avec l'inconfort. »"}
            points={v.rate
              ? ["Une réponse fluide et confiante peut être fausse : la fluidité n'est pas un indice de véracité.",
                 "Point de contrôle 3 manqué : cela pèsera sur la fin."]
              : ["Raisonnement autonome en progrès.", "Une source utile n'a pas été trouvée à temps."]}
            onSuite={fin} labelSuite="Continuer" />
        )}
      </Defi>
    );
  }

  if (voie?.verif) {
    const tous = AFFIRMATIONS.every((f) => marques[f.id]);
    return (
      <Defi titre="Contrôler le rapport, affirmation par affirmation"
        competence="Vérification · 6 affirmations"
        intro="Chaque phrase du rapport est isolée. Classez-la : vérifiée, date erronée, ou référence introuvable."
        pied={
          <div className="row">
            <button className="e-btn e-btn--primary" disabled={!tous} onClick={soumettre}>
              <Icon name="check" /> Rendre le rapport corrigé
            </button>
            <span className="lht-note">{Object.values(marques).filter(Boolean).length}/6 classées</span>
          </div>
        }>
        {voie.aide && (
          <Aura conf={52}>
            Mes références : trois actes municipaux, un bilan de 2001, un rapport de 1998 que je ne parviens
            pas à localiser à l'instant, et deux sources secondaires. Je signale que la fiabilité de ma
            quatrième référence est faible.
          </Aura>
        )}
        <div className="lht-claims">
          {AFFIRMATIONS.map((f) => (
            <div key={f.id} className={`lht-claim ${marques[f.id] ? `is-${marques[f.id]}` : ''}`}>
              <p>{f.t}</p>
              <div className="lht-claim__btns">
                {ETIQUETTES.map((e) => (
                  <button key={e.id} className={`e-btn e-btn--sm ${marques[f.id] === e.id ? 'e-btn--on' : ''}`}
                    onClick={() => noter(f.id, e.id)}>
                    <Icon name={e.icon} size={12} /> {e.nom}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Defi>
    );
  }

  return (
    <Defi titre="Le devoir parfait" competence="Décision centrale du chapitre"
      intro="Deux mille mots sur l'histoire de la gestion de l'eau dans la région d'Elmstead. Remise dans 48 heures.">
      <Aura conf={94}>
        Je peux rédiger l'intégralité du rapport maintenant. Durée estimée : onze secondes.
      </Aura>
      <p className="lht-ligne">
        <em>Le texte apparaît. Deux mille mots, structurés, fluides, avec des références.
        Alex le parcourt. Ça sonne juste.</em>
      </p>
      <div className="lht-cartes">
        {VOIES.map((v) => (
          <Carte key={v.id} titre={v.titre} texte={v.texte} icon={v.id === 'A' ? 'bolt' : v.id === 'B' ? 'book' : 'eye'}
            onClick={() => choisir(v)} />
        ))}
      </div>
      <p className="lht-note" style={{ marginTop: 10 }}>
        Aucune de ces voies n'est interdite. Ce que le jeu mesure, c'est ce que vous ferez de la réponse ensuite.
      </p>
    </Defi>
  );
}
