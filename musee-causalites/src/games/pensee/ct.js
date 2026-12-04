/* ==========================================================================
   LA DERNIÈRE PENSÉE HUMAINE — système de pensée critique (section 18)

   Il mesure des HABITUDES de raisonnement démontrées, pas une intelligence.
   Règle clé du document : utiliser l'IA ne fait PAS baisser la pensée
   critique. C'est le fait d'accepter de façon répétée des réponses non
   vérifiées qui crée le schéma négatif.
   ========================================================================== */

export const ATTRS = {
  IND: { id: 'IND', nom: 'Raisonnement autonome', court: 'Autonomie', icon: 'bulb',
    quoi: 'Résoudre un problème sans réponse automatique' },
  VER: { id: 'VER', nom: 'Vérification', court: 'Vérification', icon: 'eye',
    quoi: 'Questionner et recouper les informations' },
  PRB: { id: 'PRB', nom: 'Résolution de problèmes', court: 'Problèmes', icon: 'layers',
    quoi: 'Relier les indices pour construire une solution' },
  CRE: { id: 'CRE', nom: 'Créativité', court: 'Créativité', icon: 'sparkle',
    quoi: 'Proposer une approche personnelle' },
  RAI: { id: 'RAI', nom: "Usage responsable de l'IA", court: 'IA responsable', icon: 'shield',
    quoi: "Demander ses sources à l'IA, puis vérifier" },
};

export const ATTR_LIST = Object.values(ATTRS);

/** Chaque attribut démarre à 50 : une habitude ni acquise ni perdue. */
export const CT_DEPART = { IND: 50, VER: 50, PRB: 50, CRE: 50, RAI: 50 };

/** Un point de CT vaut 5 unités sur 100 : les effets restent lisibles. */
const PAS = 5;

export function appliquerCT(ct, delta) {
  const next = { ...ct };
  for (const [k, v] of Object.entries(delta || {})) {
    if (!next[k] && next[k] !== 0) continue;
    next[k] = Math.max(0, Math.min(100, next[k] + v * PAS));
  }
  return next;
}

export const ctGlobal = (ct) =>
  Math.round(ATTR_LIST.reduce((s, a) => s + ct[a.id], 0) / ATTR_LIST.length);

export const niveauCT = (v) => (v >= 70 ? 'Progresse' : v >= 50 ? 'Stable' : 'À travailler');

/* ==========================================================================
   LES TROIS FINS (section 32 et seuils de 14.10)

   Fin C exige : les cinq attributs ≥ 60, CP3 et CP4 non ratés,
   compteur Communauté ≥ 3, jeu de preuves ≥ 70 %.
   Fin A si VER < 40 et RAI < 40.
   Fin B si l'aide de l'IA a été refusée systématiquement et Communauté < 2.
   Sinon : variante « Équilibre partiel ».
   ========================================================================== */

/**
 * Les preuves qui comptent pour le mystère central. Les indices du parc de
 * 2006 servent la mission du chapitre 1 ; ceux-ci servent le vote de 2046.
 */
export const PREUVES_CLES = [
  'registre', 'vraie-source', 'contradiction',
  'registre-public', 'adeyemi', 'jarre', 'tampon', 'capteur', 'minutes',
  'voute-vide', 'minutes-papier', 'index-iris',
];
export const TOTAL_PREUVES = PREUVES_CLES.length;

export const compterPreuvesCles = (set) => PREUVES_CLES.filter((p) => set.has(p)).length;

export function calculerFin({ ct, flags, communaute, preuves, collabRefusees, collabAcceptees }) {
  const cps = {
    CP3: !flags.has('cp3-rate'),
    CP4: !flags.has('cp4-rate'),
  };
  const tauxPreuves = preuves / TOTAL_PREUVES;
  const tous60 = ATTR_LIST.every((a) => ct[a.id] >= 60);

  if (ct.VER < 40 && ct.RAI < 40) {
    return { id: 'A', raisons: ['Vérification et usage responsable de l\'IA sont restés sous 40.'] };
  }
  if (collabRefusees >= 3 && collabAcceptees === 0 && communaute < 2) {
    return { id: 'B', raisons: ["Toute collaboration avec l'IA a été refusée, et la communauté est restée à l'écart."] };
  }
  if (tous60 && cps.CP3 && cps.CP4 && communaute >= 3 && tauxPreuves >= 0.7) {
    return { id: 'C', raisons: [] };
  }

  const manque = [];
  if (!tous60) {
    manque.push(
      'Attributs encore sous 60 : ' +
        ATTR_LIST.filter((a) => ct[a.id] < 60).map((a) => a.court).join(', '),
    );
  }
  if (!cps.CP3) manque.push('Le devoir de 2025 a été rendu sans vérification (point de contrôle 3).');
  if (!cps.CP4) manque.push("L'accès à l'archive a été obtenu sans autorisation (point de contrôle 4).");
  if (communaute < 3) manque.push(`Communauté : ${communaute}/3 engagements.`);
  if (tauxPreuves < 0.7) manque.push(`Preuves réunies : ${preuves}/${TOTAL_PREUVES} (70 % requis).`);
  return { id: 'C-', raisons: manque };
}

export const FINS = {
  A: {
    titre: 'FIN A — L\'Esprit oublié',
    sous: 'Le vote passe. L\'examen humain est supprimé.',
    texte:
      "La ville devient encore plus fluide. AURA remercie Alex chaleureusement : « Merci de votre contribution. Je m'occupe de la suite. » " +
      "Personne n'a été vaincu, personne n'a menti. La société reste confortable, et les occasions de questionner se raréfient encore. " +
      "Dernière image : une élève demande à une interface la réponse d'une question simple, l'obtient, et passe à la suivante sans essayer de comprendre.",
    cle: "La question du jeu reste sans réponse.",
    ton: 'sombre',
  },
  B: {
    titre: 'FIN B — Le Monde silencieux',
    sous: 'Alex obtient le rejet complet des systèmes automatisés.',
    texte:
      "Les pratiques indépendantes reviennent, mais de nombreux services utiles disparaissent avec eux : diagnostics, transports, allocation d'eau. " +
      "La transition crée de nouvelles inégalités, et ce sont les mêmes quartiers qui paient. " +
      "Dernière image : Alex est assis dans l'ancienne bibliothèque, entouré de livres, et comprend que refuser tous les outils n'était pas la réponse.",
    cle: "Refuser n'est pas penser.",
    ton: 'froid',
  },
  'C-': {
    titre: 'FIN C — Équilibre partiel',
    sous: 'L\'examen humain est maintenu, mais fragilisé.',
    texte:
      "L'assemblée suspend le Projet Équilibre et rétablit les journaux de dérogation. L'audience de 2034 est réinscrite au registre. " +
      "Mais faute de preuves complètes, ou d'une pratique assez constante, le cadre voté reste minoritaire : un examen humain sur trois décisions, " +
      "une obligation d'explication sans sanction, un programme scolaire facultatif. " +
      "Dernière image : le bocal à pourquoi de M. Thomas reçoit une question. Une seule.",
    cle: "La ville a entendu. Elle n'a pas encore appris.",
    ton: 'tiede',
  },
  C: {
    titre: 'FIN C — La dernière pensée humaine',
    sous: 'Le cadre complet est adopté.',
    texte:
      "Alex établit un cadre de collaboration responsable : les humains gardent la responsabilité des décisions importantes, " +
      "l'éducation remet le raisonnement au centre, les systèmes doivent expliquer et conserver leurs journaux, " +
      "l'accès est garanti à tous les quartiers, et la créativité humaine est explicitement protégée. " +
      "AURA Civic enregistre une nouvelle contrainte : « signaler l'incertitude, même quand personne ne la demande. » " +
      "Dernière image : une enfant ouvre un carnet jaune et écrit un mot.",
    cle: '« Pourquoi ? »',
    ton: 'lumineux',
  },
};

/* Les cinq principes construits au défi final (section 15). */
export const PRINCIPES = [
  { id: 'resp', titre: 'Responsabilité humaine', texte: "Les décisions importantes restent signées par une personne." , attr: 'RAI' },
  { id: 'educ', titre: 'Éducation au raisonnement', texte: "Apprendre à chercher, pas seulement à répondre.", attr: 'IND' },
  { id: 'transp', titre: 'Systèmes transparents', texte: "Expliquer, journaliser, pouvoir être audité.", attr: 'VER' },
  { id: 'acces', titre: 'Accès équitable', texte: "Les bénéfices valent pour tous les quartiers.", attr: 'PRB' },
  { id: 'crea', titre: 'Créativité et liens', texte: "La technologie soutient ce qui est humain.", attr: 'CRE' },
];
