import { useMemo, useState } from 'react';
import Icon from '../../../components/Icon.jsx';
import { Aura, Bilan, Carte, Defi } from './shell.jsx';

/* ==========================================================================
   CHAPITRE 4 — « La porte verrouillée » (scène 4.8)
   Point de contrôle CP4 : usage responsable (RAI). Trois voies, trois coûts.
   ========================================================================== */

const VOIES = [
  {
    id: 'badge', titre: "Utiliser le badge d'un technicien endormi",
    texte: "Immédiat. Non autorisé.",
    ct: { RAI: -2 }, rate: true,
    bilan: "La porte s'ouvre en deux secondes. L'archive enregistre la visite comme suspecte, et votre nom apparaît dans un rapport d'incident que la conseillère Voss lira avant le vote. Vous avez obtenu la vérité en donnant à vos adversaires la seule chose qui leur manquait : une raison de ne pas vous écouter.",
  },
  {
    id: 'demande', titre: 'Déposer une demande officielle et attendre',
    texte: "Lent. Le vote est vendredi.",
    ct: { RAI: 1, PRB: 1 },
    bilan: "Quarante heures d'attente, et un accusé de réception horodaté. Vous perdez une journée d'enquête et gagnez un document que personne ne pourra contester.",
  },
  {
    id: 'audit', titre: "Demander à AURA Civic d'ouvrir les journaux pour audit",
    texte: "Il faut formuler la demande correctement.",
    ct: { RAI: 2, VER: 1 }, collabAccept: 1,
    bilan: "AURA Civic cite elle-même la règle des registres publics et ouvre la voûte. Ce qui s'y trouve est plus parlant que ce qui n'y est pas : des dossiers vides, à l'endroit exact où devraient être les journaux de dérogation.",
  },
];

export function Archive({ action, fin }) {
  const [res, setRes] = useState(null);

  const choisir = (v) => {
    action({
      ct: v.ct, flags: v.rate ? ['archive-fait', 'cp4-rate'] : ['archive-fait'],
      preuves: ['voute-vide'], collabAccept: v.collabAccept ?? 0,
      notes: [{ section: 'preuves', texte: "Voûte d'archives : à l'emplacement des journaux de dérogation humaine, des dossiers vides. Le registre n'est pas faux. Il est incomplet. Incomplet est pire, parce que ça ressemble à complet." }],
    });
    setRes(v);
  };

  if (res) {
    return (
      <Defi titre="Dans la voûte" competence="Point de contrôle 4 · éthique de l'accès">
        <Aura conf={100}>
          Il n'y a pas de données de dérogation à afficher. La catégorie n'existe plus dans mes registres.
        </Aura>
        <Bilan reussi={!res.rate} titre={res.titre} texte={res.bilan}
          points={[
            "Preuve obtenue : les dossiers de dérogation sont vides, pas absents.",
            res.rate ? "Point de contrôle 4 manqué : l'accès non autorisé pèsera au moment du vote." : "L'accès est traçable : la preuve sera recevable.",
          ]}
          onSuite={fin} labelSuite="Continuer" />
      </Defi>
    );
  }

  return (
    <Defi titre="Archive numérique restreinte" competence="Choix éthique"
      intro="Alex a besoin des journaux d'origine pour les comparer au « registre officiel ». Le terminal demande une habilitation.">
      <Aura conf={91}>
        Je peux vous montrer les résumés. Les journaux de dérogation d'origine ont été archivés sous la
        Loi de Simplification. Leur consultation requiert une demande d'audit.
      </Aura>
      <p className="lht-ligne"><strong>Alex</strong> : « Alors j'en dépose une. Par écrit. »</p>
      <div className="lht-cartes">
        {VOIES.map((v) => (
          <Carte key={v.id} titre={v.titre} texte={v.texte}
            icon={v.id === 'badge' ? 'unlock' : v.id === 'demande' ? 'file' : 'shield'}
            onClick={() => choisir(v)} />
        ))}
      </div>
    </Defi>
  );
}

/* ==========================================================================
   CHAPITRE 4 — « La boîte sept » (scène 4.9)
   Serrure à combinaison : les tours de la spirale donnent les chiffres.
   ========================================================================== */

const CODE = '1971';

function Spirale({ secoue }) {
  // Spirale d'Archimède sur quatre tours ; chaque tour porte des points à compter.
  const { chemin, points } = useMemo(() => {
    const pts = [];
    let d = '';
    for (let i = 0; i <= 420; i++) {
      const a = (i / 420) * Math.PI * 2 * 4;
      const r = 5 + (i / 420) * 56;
      const x = 80 + Math.cos(a) * r;
      const y = 80 + Math.sin(a) * r;
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    const compte = [1, 9, 7, 1];
    compte.forEach((n, tour) => {
      for (let k = 0; k < n; k++) {
        const frac = (tour + (k + 1) / (n + 1)) / 4;
        const a = frac * Math.PI * 2 * 4;
        const r = 5 + frac * 56;
        pts.push({ x: 80 + Math.cos(a) * r, y: 80 + Math.sin(a) * r, tour });
      }
    });
    return { chemin: d, points: pts };
  }, []);

  const COUL = ['#f2c14e', '#e0683f', '#6ba368', '#5ba4e6'];
  return (
    <svg viewBox="0 0 160 170" className={`lht-spirale ${secoue ? 'is-secoue' : ''}`} role="img"
      aria-label="La spirale ouverte du carnet : quatre tours, chacun portant des points à compter.">
      <path d={chemin} fill="none" stroke="#8b5e3c" strokeWidth="1.6" strokeLinecap="round" />
      <text x="138" y="16" fontSize="16" fill="#8b5e3c" fontWeight="700">?</text>
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.1" fill={COUL[p.tour]} stroke="#2b1d12" strokeWidth=".6" />
      ))}
      <text x="80" y="164" textAnchor="middle" fontSize="8" fill="#8b5e3c">
        du centre vers l'extérieur, tour par tour
      </text>
    </svg>
  );
}

export function Boite({ action, fin }) {
  const [saisie, setSaisie] = useState('');
  const [essais, setEssais] = useState(0);
  const [secoue, setSecoue] = useState(false);
  const [ouverte, setOuverte] = useState(false);

  const tenter = () => {
    if (saisie === CODE) {
      action({
        ct: { PRB: 2, IND: 1 },
        flags: ['ch4-fini'],
        preuves: ['minutes-papier', 'photo-panel', 'index-iris'],
        notes: [
          { section: 'preuves', texte: "Boîte 7 : procès-verbal imprimé de l'audience du 18 avril 2034 (copies de Sam), une photo d'Alex devant le comité, et l'index manuscrit de Gran Iris — toutes les questions posées à Elmstead de 1971 à 2019." },
          { section: 'souvenirs', texte: "Carte manuscrite : « Si tu lis ceci, le monde a arrêté de demander. Ne blâme pas les machines. Enseigne les questions. Commence par “Pourquoi ?”. Puis “Comment le sais-tu ?”. Puis “Qu'est-ce qui te ferait changer d'avis ?” »" },
          { section: 'decouvertes', texte: "Gran Iris n'avait pas caché une archive. Elle avait caché une méthode." },
        ],
        com: 1,
      });
      setOuverte(true);
    } else {
      setEssais(essais + 1);
      setSecoue(true);
      setTimeout(() => setSecoue(false), 420);
      setSaisie('');
    }
  };

  if (ouverte) {
    return (
      <Defi titre="Boîte 7" competence="Révélation">
        <Bilan reussi titre="La boîte s'ouvre."
          texte="Des étagères de bois, des fiches cartonnées, une boîte métallique numérotée 7. Dedans : le procès-verbal imprimé du 18 avril 2034, une photo d'Alex devant le comité d'examen, l'index manuscrit de toutes les questions posées à Elmstead entre 1971 et 2019, et une carte."
          points={[
            "« Ne blâme pas les machines. Enseigne les questions. »",
            "« Commence par Pourquoi ? Puis : Comment le sais-tu ? Puis : Qu'est-ce qui te ferait changer d'avis ? »",
            "Gran Iris n'a pas caché une archive. Elle a caché une méthode.",
          ]}
          onSuite={fin} labelSuite="Fin du chapitre 4" />
      </Defi>
    );
  }

  return (
    <Defi titre="La serrure de la boîte 7" competence="Énigme d'inventaire"
      intro="La clé en laiton de Gran Iris tourne. Reste une molette à quatre chiffres, et une spirale dessinée sur le couvercle."
      pied={
        <div className="row">
          <button className="e-btn e-btn--primary" disabled={saisie.length !== 4} onClick={tenter}>
            <Icon name="unlock" /> Essayer la combinaison
          </button>
          {essais >= 2 && (
            <span className="lht-note">
              Indice : le tampon « Demande d'abord » a été gravé l'année où Gran Iris est entrée à la bibliothèque.
            </span>
          )}
          {essais > 0 && essais < 2 && <span className="lht-note">La molette revient en place. {essais} essai{essais > 1 ? 's' : ''}.</span>}
        </div>
      }>
      <div className="lht-grid2">
        <Spirale secoue={secoue} />
        <div>
          <p>Comptez les points de chaque tour, du centre vers l'extérieur.</p>
          <div className="lht-code">
            {[0, 1, 2, 3].map((i) => (
              <input
                key={i} className="lht-code__case e-input" inputMode="numeric" maxLength={1}
                aria-label={`Chiffre ${i + 1}`}
                value={saisie[i] ?? ''}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(-1);
                  const arr = saisie.padEnd(4, ' ').split('');
                  arr[i] = v || ' ';
                  setSaisie(arr.join('').trimEnd());
                  if (v && i < 3) e.target.parentElement?.children[i + 1]?.focus();
                }}
              />
            ))}
          </div>
          <p className="lht-note">
            La spirale apparaît dans le carnet en 2006, sur les tampons de la bibliothèque,
            comme favicon du club en 2012, comme nœud « OPEN_SPIRAL » dans un rapport d'AURA en 2026,
            et ici, gravée dans le couvercle.
          </p>
        </div>
      </div>
    </Defi>
  );
}
